# backend/routes/registrations.py
# Register, cancel, and view my registrations

from fastapi import APIRouter, HTTPException, Depends
from database import get_db
from middleware.auth import get_current_user

router = APIRouter(tags=["registrations"])


# ── POST /events/:id/register ── register for an event ───────────────────────
@router.post("/events/{event_id}/register", status_code=201)
def register(event_id: int, user: dict = Depends(get_current_user)):
    conn = get_db()

    # Check event exists
    event = conn.execute(
        "SELECT * FROM events WHERE id = ?", (event_id,)
    ).fetchone()
    if not event:
        conn.close()
        raise HTTPException(status_code=404, detail="Event not found.")

    # Check seats available
    registered = conn.execute(
        "SELECT COUNT(*) FROM registrations WHERE event_id = ?", (event_id,)
    ).fetchone()[0]
    if registered >= event["max_seats"]:
        conn.close()
        raise HTTPException(status_code=400, detail="Event is fully booked.")

    # Check already registered
    existing = conn.execute(
        "SELECT id FROM registrations WHERE user_id = ? AND event_id = ?",
        (user["id"], event_id)
    ).fetchone()
    if existing:
        conn.close()
        raise HTTPException(status_code=400, detail="You are already registered for this event.")

    conn.execute(
        "INSERT INTO registrations (user_id, event_id) VALUES (?, ?)",
        (user["id"], event_id)
    )
    conn.commit()
    conn.close()
    return {"message": f"Successfully registered for {event['name']}!"}


# ── DELETE /events/:id/register ── cancel registration ───────────────────────
@router.delete("/events/{event_id}/register")
def cancel_registration(event_id: int, user: dict = Depends(get_current_user)):
    conn = get_db()

    existing = conn.execute(
        "SELECT id FROM registrations WHERE user_id = ? AND event_id = ?",
        (user["id"], event_id)
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="You are not registered for this event.")

    conn.execute(
        "DELETE FROM registrations WHERE user_id = ? AND event_id = ?",
        (user["id"], event_id)
    )
    conn.commit()
    conn.close()
    return {"message": "Registration cancelled successfully."}


# ── GET /my-events ── events the current user is registered for ───────────────
@router.get("/my-events")
def my_events(user: dict = Depends(get_current_user)):
    conn = get_db()
    rows = conn.execute("""
        SELECT
            e.*,
            r.registered_at,
            (SELECT COUNT(*) FROM registrations rx WHERE rx.event_id = e.id) AS registered
        FROM registrations r
        JOIN events e ON e.id = r.event_id
        WHERE r.user_id = ?
        ORDER BY e.date ASC
    """, (user["id"],)).fetchall()
    conn.close()
    return [dict(r) for r in rows]
