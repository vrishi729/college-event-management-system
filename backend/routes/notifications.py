# backend/routes/notifications.py
# GET /notifications — students fetch broadcast notifications

from fastapi import APIRouter, Depends
from database import get_db
from middleware.auth import get_current_user

router = APIRouter(tags=["notifications"])


@router.get("/notifications")
def get_notifications(user: dict = Depends(get_current_user)):
    """Return the 10 most recent broadcast notifications for all logged-in users."""
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 10"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]
