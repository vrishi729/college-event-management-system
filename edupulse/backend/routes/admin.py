# backend/routes/admin.py
# Admin-only routes: user list, analytics, notifications, event registrations

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from database import get_db
from middleware.auth import require_admin

router = APIRouter(prefix="/admin", tags=["admin"])


# ── GET /admin/users ── all registered users ───────────────────────────────────
@router.get("/users")
def list_users(admin: dict = Depends(require_admin)):
    conn = get_db()
    rows = conn.execute("""
        SELECT
            u.id, u.name, u.email, u.role, u.created_at,
            (SELECT COUNT(*) FROM registrations r WHERE r.user_id = u.id) AS event_count
        FROM users u
        ORDER BY u.created_at DESC
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ── DELETE /admin/users/:id ── remove a student account ──────────────────────
@router.delete("/users/{user_id}")
def delete_user(user_id: int, admin: dict = Depends(require_admin)):
    from fastapi import HTTPException
    conn = get_db()
    user = conn.execute("SELECT role FROM users WHERE id = ?", (user_id,)).fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="User not found.")
    if user["role"] == "admin":
        conn.close()
        raise HTTPException(status_code=400, detail="Cannot delete an admin account.")
    conn.execute("DELETE FROM registrations WHERE user_id = ?", (user_id,))
    conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    return {"message": "User removed successfully."}


# ── GET /admin/analytics ── dashboard stats ────────────────────────────────────
@router.get("/analytics")
def analytics(admin: dict = Depends(require_admin)):
    conn = get_db()

    total_events = conn.execute("SELECT COUNT(*) FROM events").fetchone()[0]
    total_users  = conn.execute("SELECT COUNT(*) FROM users WHERE role='student'").fetchone()[0]
    total_regs   = conn.execute("SELECT COUNT(*) FROM registrations").fetchone()[0]

    # Registrations per category
    cat_rows = conn.execute("""
        SELECT e.category, COUNT(r.id) AS count
        FROM events e
        LEFT JOIN registrations r ON r.event_id = e.id
        GROUP BY e.category
        ORDER BY count DESC
    """).fetchall()

    # Top 5 most popular events
    top_events = conn.execute("""
        SELECT e.name, e.category, e.max_seats,
               COUNT(r.id) AS registered
        FROM events e
        LEFT JOIN registrations r ON r.event_id = e.id
        GROUP BY e.id
        ORDER BY registered DESC
        LIMIT 5
    """).fetchall()

    # Events per category count
    events_by_cat = conn.execute("""
        SELECT category, COUNT(*) AS count
        FROM events
        GROUP BY category
        ORDER BY count DESC
    """).fetchall()

    # Average fill rate
    fill_rows = conn.execute("""
        SELECT e.max_seats, COUNT(r.id) AS registered
        FROM events e
        LEFT JOIN registrations r ON r.event_id = e.id
        GROUP BY e.id
    """).fetchall()
    avg_fill = 0
    if fill_rows:
        rates = [(r["registered"] / r["max_seats"]) * 100 for r in fill_rows if r["max_seats"] > 0]
        avg_fill = round(sum(rates) / len(rates)) if rates else 0

    conn.close()
    return {
        "total_events":    total_events,
        "total_students":  total_users,
        "total_regs":      total_regs,
        "avg_fill_rate":   avg_fill,
        "by_category":     [dict(r) for r in cat_rows],
        "events_by_cat":   [dict(r) for r in events_by_cat],
        "top_events":      [dict(r) for r in top_events],
    }


# ── GET /admin/events/:id/registrations ── who signed up ─────────────────────
@router.get("/events/{event_id}/registrations")
def event_registrations(event_id: int, admin: dict = Depends(require_admin)):
    conn = get_db()
    rows = conn.execute("""
        SELECT u.id, u.name, u.email, r.registered_at
        FROM registrations r
        JOIN users u ON u.id = r.user_id
        WHERE r.event_id = ?
        ORDER BY r.registered_at ASC
    """, (event_id,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ── GET /admin/notifications ── all notifications ─────────────────────────────
@router.get("/notifications")
def get_notifications(admin: dict = Depends(require_admin)):
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 20"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ── POST /admin/notifications ── broadcast a message ─────────────────────────
class NotifBody(BaseModel):
    message: str

@router.post("/notifications", status_code=201)
def send_notification(body: NotifBody, admin: dict = Depends(require_admin)):
    if not body.message.strip():
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Message cannot be empty.")
    conn = get_db()
    conn.execute("INSERT INTO notifications (message) VALUES (?)", (body.message.strip(),))
    conn.commit()
    conn.close()
    return {"message": "Notification sent to all students."}
