# backend/routes/events.py
# GET /events, GET /events/:id, POST /events, PUT /events/:id, DELETE /events/:id

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from database import get_db
from middleware.auth import get_current_user, require_admin

router = APIRouter(prefix="/events", tags=["events"])


class EventBody(BaseModel):
    name:        str
    description: str
    date:        str
    category:    str
    venue:       str
    max_seats:   int
    organiser:   str


# ── GET /events ── list all events with registration count ─────────────────────
@router.get("")
def list_events(user: dict = Depends(get_current_user)):
    conn = get_db()
    rows = conn.execute("""
        SELECT
            e.*,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered
        FROM events e
        ORDER BY e.date ASC
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# ── GET /events/:id ── single event with registered count ─────────────────────
@router.get("/{event_id}")
def get_event(event_id: int, user: dict = Depends(get_current_user)):
    conn = get_db()
    row = conn.execute("""
        SELECT
            e.*,
            (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered
        FROM events e
        WHERE e.id = ?
    """, (event_id,)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Event not found.")
    return dict(row)


# ── POST /events ── create event (admin only) ─────────────────────────────────
@router.post("", status_code=201)
def create_event(body: EventBody, admin: dict = Depends(require_admin)):
    if body.max_seats < 1:
        raise HTTPException(status_code=400, detail="max_seats must be at least 1.")
    conn = get_db()
    cursor = conn.execute("""
        INSERT INTO events (name, description, date, category, venue, max_seats, organiser, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (body.name, body.description, body.date, body.category,
          body.venue, body.max_seats, body.organiser, admin["id"]))
    conn.commit()
    event_id = cursor.lastrowid
    event = conn.execute("SELECT * FROM events WHERE id = ?", (event_id,)).fetchone()
    conn.close()
    return {**dict(event), "registered": 0}


# ── PUT /events/:id ── update event (admin only) ─────────────────────────────
@router.put("/{event_id}")
def update_event(event_id: int, body: EventBody, admin: dict = Depends(require_admin)):
    conn = get_db()
    existing = conn.execute("SELECT id FROM events WHERE id = ?", (event_id,)).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Event not found.")
    conn.execute("""
        UPDATE events
        SET name=?, description=?, date=?, category=?, venue=?, max_seats=?, organiser=?
        WHERE id=?
    """, (body.name, body.description, body.date, body.category,
          body.venue, body.max_seats, body.organiser, event_id))
    conn.commit()
    event = conn.execute("""
        SELECT e.*, (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered
        FROM events e WHERE e.id = ?
    """, (event_id,)).fetchone()
    conn.close()
    return dict(event)


# ── DELETE /events/:id ── delete event (admin only) ──────────────────────────
@router.delete("/{event_id}")
def delete_event(event_id: int, admin: dict = Depends(require_admin)):
    conn = get_db()
    existing = conn.execute("SELECT id FROM events WHERE id = ?", (event_id,)).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Event not found.")
    conn.execute("DELETE FROM events WHERE id = ?", (event_id,))
    conn.commit()
    conn.close()
    return {"message": "Event deleted successfully."}
