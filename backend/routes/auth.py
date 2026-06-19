# backend/routes/auth.py
# POST /auth/login  — verifies credentials, returns JWT
# POST /auth/register — creates a new student account

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from passlib.context import CryptContext
from database import get_db
from middleware.auth import create_token

router = APIRouter(prefix="/auth", tags=["auth"])
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    name:     str
    email:    str
    password: str


@router.post("/login")
def login(body: LoginRequest):
    """
    Authenticate a user.
    Returns a JWT token and basic user info on success.
    """
    conn = get_db()
    user = conn.execute(
        "SELECT * FROM users WHERE email = ?", (body.email.lower().strip(),)
    ).fetchone()
    conn.close()

    # Check user exists and password matches
    if not user or not pwd_context.verify(body.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    user_dict = dict(user)
    token = create_token(user_dict)

    return {
        "token": token,
        "user": {
            "id":    user_dict["id"],
            "name":  user_dict["name"],
            "email": user_dict["email"],
            "role":  user_dict["role"],
        }
    }


@router.post("/login")
def login(body: LoginRequest):
    """Authenticate a user. Returns JWT token and user info."""
    conn = get_db()
    user = conn.execute(
        "SELECT * FROM users WHERE email = ?", (body.email.lower().strip(),)
    ).fetchone()
    conn.close()

    if not user or not pwd_context.verify(body.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )

    user_dict = dict(user)
    token = create_token(user_dict)
    return {
        "token": token,
        "user": {
            "id":    user_dict["id"],
            "name":  user_dict["name"],
            "email": user_dict["email"],
            "role":  user_dict["role"],
        }
    }


@router.post("/register", status_code=201)
def register(body: RegisterRequest):
    """
    Create a new student account.
    - Name must be at least 2 characters
    - Email must not already exist
    - Password must be at least 6 characters
    """
    name     = body.name.strip()
    email    = body.email.lower().strip()
    password = body.password

    # Validate
    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Name must be at least 2 characters.")
    if "@" not in email or "." not in email:
        raise HTTPException(status_code=400, detail="Enter a valid email address.")
    if len(password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    conn = get_db()

    # Check email not already taken
    existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        conn.close()
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    # Insert new student
    hashed = pwd_context.hash(password)
    cursor = conn.execute(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'student')",
        (name, email, hashed)
    )
    conn.commit()
    user_id = cursor.lastrowid
    conn.close()

    user_dict = {"id": user_id, "name": name, "email": email, "role": "student"}
    token = create_token(user_dict)

    return {
        "token": token,
        "user":  user_dict
    }
