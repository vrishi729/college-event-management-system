# backend/server.py
# Main FastAPI application — registers all routes and starts the server

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routes.auth import router as auth_router
from routes.events import router as events_router
from routes.registrations import router as reg_router
from routes.admin import router as admin_router
from routes.notifications import router as notif_router
from routes.profile import router as profile_router

# ── App setup ─────────────────────────────────────────────────────────────────
app = FastAPI(
    title="EduPulse API",
    description="College Event Management System — Backend API",
    version="1.0.0",
)

# Allow the React frontend (port 5173) to talk to this backend (port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register all route groups ─────────────────────────────────────────────────
app.include_router(auth_router)
app.include_router(events_router)
app.include_router(reg_router)
app.include_router(admin_router)
app.include_router(notif_router)
app.include_router(profile_router)


# ── Root health check ─────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "EduPulse API is running", "docs": "/docs"}


# ── Startup: initialise database ──────────────────────────────────────────────
@app.on_event("startup")
def startup():
    init_db()


# ── Run directly with: python server.py ───────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
