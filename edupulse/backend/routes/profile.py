# backend/routes/profile.py
# PUT /profile/name    — update display name
# PUT /profile/password — change password

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from passlib.context import CryptContext
from database import get_db
from middleware.auth import get_current_user

router = APIRouter(prefix="/profile", tags=["profile"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class NameBody(BaseModel):
    name: str


class PasswordBody(BaseModel):
    old_password: str
    new_password: str


@router.put("/name")
def update_name(body: NameBody, user: dict = Depends(get_current_user)):
    name = body.name.strip()
    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Name must be at least 2 characters.")
    conn = get_db()
    conn.execute("UPDATE users SET name = ? WHERE id = ?", (name, user["id"]))
    conn.commit()
    conn.close()
    return {"message": "Name updated.", "name": name}


@router.put("/password")
def update_password(body: PasswordBody, user: dict = Depends(get_current_user)):
    if len(body.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")
    conn = get_db()
    row = conn.execute("SELECT password FROM users WHERE id = ?", (user["id"],)).fetchone()
    if not row or not pwd_context.verify(body.old_password, row["password"]):
        conn.close()
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    conn.execute(
        "UPDATE users SET password = ? WHERE id = ?",
        (pwd_context.hash(body.new_password), user["id"])
    )
    conn.commit()
    conn.close()
    return {"message": "Password changed successfully."}
