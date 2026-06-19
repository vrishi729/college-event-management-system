# backend/database.py
# SQLite database setup — creates all tables and seeds demo data on first run

import sqlite3
import os
from passlib.context import CryptContext

DB_PATH = os.path.join(os.path.dirname(__file__), "database.db")
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = get_db()
    c = conn.cursor()

    c.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            name        TEXT    NOT NULL,
            email       TEXT    NOT NULL UNIQUE,
            password    TEXT    NOT NULL,
            role        TEXT    NOT NULL DEFAULT 'student',
            created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS events (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            name        TEXT    NOT NULL,
            description TEXT    NOT NULL,
            date        TEXT    NOT NULL,
            category    TEXT    NOT NULL,
            venue       TEXT    NOT NULL,
            max_seats   INTEGER NOT NULL DEFAULT 100,
            organiser   TEXT    NOT NULL,
            created_by  INTEGER REFERENCES users(id),
            created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS registrations (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id       INTEGER NOT NULL REFERENCES users(id),
            event_id      INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
            registered_at TEXT    NOT NULL DEFAULT (datetime('now')),
            UNIQUE(user_id, event_id)
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS notifications (
            id         INTEGER PRIMARY KEY AUTOINCREMENT,
            message    TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
    """)

    # Seed users
    existing = c.execute("SELECT COUNT(*) FROM users").fetchone()[0]
    if existing == 0:
        demo_users = [
            ("Admin User",    "admin@edupulse.com",   pwd_context.hash("admin123"),   "admin"),
            ("Riya Sharma",   "student@edupulse.com", pwd_context.hash("student123"), "student"),
            ("Arjun Mehta",   "arjun@edupulse.com",   pwd_context.hash("student123"), "student"),
            ("Priya Nair",    "priya@edupulse.com",   pwd_context.hash("student123"), "student"),
            ("Karan Patel",   "karan@edupulse.com",   pwd_context.hash("student123"), "student"),
            ("Sneha Reddy",   "sneha@edupulse.com",   pwd_context.hash("student123"), "student"),
            ("Vikram Singh",  "vikram@edupulse.com",  pwd_context.hash("student123"), "student"),
            ("Ananya Das",    "ananya@edupulse.com",  pwd_context.hash("student123"), "student"),
            ("Rohit Kumar",   "rohit@edupulse.com",   pwd_context.hash("student123"), "student"),
            ("Meera Joshi",   "meera@edupulse.com",   pwd_context.hash("student123"), "student"),
        ]
        c.executemany(
            "INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)",
            demo_users
        )

    # Seed events
    existing_events = c.execute("SELECT COUNT(*) FROM events").fetchone()[0]
    if existing_events == 0:
        # Use dates relative to now so status tags work correctly
        demo_events = [
            ("HackSphere 2025",
             "A 36-hour hackathon where teams build innovative solutions to real-world problems. Prizes worth Rs 1,50,000 up for grabs! Open to all branches. Team size: 2-4 members. Mentors from top tech companies will be available throughout.",
             "2025-08-15", "Tech", "Main Auditorium", 200, "CSE Department", 1),

            ("Aarohi Cultural Fest",
             "Three days of music, dance, drama, and art. Celebrate the diversity of our campus with performances from across India. Register as a performer or audience member. Food stalls, art exhibitions, and cultural showcases included.",
             "2025-09-02", "Cultural", "Open Air Theatre", 500, "Student Council", 1),

            ("Career Launchpad Summit",
             "Connect with 40+ recruiters from top MNCs including Google, Microsoft, Infosys, and TCS. Includes resume review sessions, mock interviews, and networking dinner. Business formals required. Pre-registration mandatory.",
             "2025-08-28", "Career", "Seminar Hall A", 350, "Placement Cell", 1),

            ("Inter-College Sports Meet",
             "Annual sports tournament featuring cricket, football, basketball, badminton, and athletics. Compete against 12 colleges for the championship trophy. Registration open for both individual and team events.",
             "2025-09-10", "Sports", "Sports Complex", 300, "Sports Committee", 1),

            ("AI & Future Tech Symposium",
             "Expert talks on Generative AI, robotics, and quantum computing. Live demos and hands-on workshops with cutting-edge tools. Industry speakers from ISRO, IITs, and leading AI startups confirmed. Lunch provided.",
             "2025-08-20", "Tech", "Seminar Hall B", 250, "IEEE Chapter", 1),

            ("Entrepreneurship Bootcamp",
             "Three-day intensive bootcamp with mentors from top startups. Build your MVP, get feedback, and pitch to a panel of angel investors on day three. Accommodation available for outstation students.",
             "2025-09-05", "Career", "Innovation Lab", 100, "E-Cell", 1),

            ("Photography Workshop",
             "Hands-on workshop covering composition, lighting, portrait, and street photography. Editing session using Lightroom and Photoshop included. Bring your DSLR or phone camera. All skill levels welcome.",
             "2025-08-25", "Workshop", "Media Room", 60, "Photography Club", 1),

            ("Annual Social Mixer",
             "Semester kickoff social event with games, food stalls, and live music. A great chance to meet new people across departments and make friends. Free entry for all students. Refreshments provided.",
             "2025-08-10", "Social", "College Grounds", 800, "Student Affairs", 1),

            ("Machine Learning Workshop",
             "Beginner-friendly hands-on workshop on Python and machine learning. Topics: data preprocessing, model training, evaluation, and deployment. Laptops required. Datasets and starter code will be provided.",
             "2025-09-15", "Workshop", "Computer Lab 3", 80, "AI Club", 1),

            ("Inter-Department Quiz",
             "Annual academic quiz competition across all departments. Teams of 3. Questions on science, technology, history, sports, and current affairs. Winner gets a trophy and cash prize of Rs 10,000.",
             "2025-08-18", "Academic", "Seminar Hall C", 150, "Quiz Club", 1),
        ]
        c.executemany(
            """INSERT INTO events
               (name, description, date, category, venue, max_seats, organiser, created_by)
               VALUES (?,?,?,?,?,?,?,?)""",
            demo_events
        )

        # Seed realistic registrations to make analytics look good
        # event_id: (list of user_ids to register)
        seed_regs = {
            1: [2, 3, 4, 5, 6, 7, 8, 9, 10],   # HackSphere — 9 regs (many users)
            2: [2, 3, 4, 5, 6],                  # Cultural — 5
            3: [2, 3, 4, 5, 6, 7, 8],            # Career — 7
            4: [3, 4, 5, 6],                      # Sports — 4
            5: [2, 3, 4, 5, 6, 7],               # AI Symposium — 6
            6: [2, 3, 4],                         # Bootcamp — 3
            7: [2, 5, 6],                         # Photography — 3
            8: [2, 3, 4, 5, 6, 7, 8, 9, 10],    # Social Mixer — 9
            9: [2, 3, 4, 5],                      # ML Workshop — 4
            10: [2, 3, 4, 5, 6, 7],              # Quiz — 6
        }
        for event_id, user_ids in seed_regs.items():
            for user_id in user_ids:
                try:
                    c.execute(
                        "INSERT INTO registrations (user_id, event_id) VALUES (?, ?)",
                        (user_id, event_id)
                    )
                except Exception:
                    pass

        # Seed notifications
        notifs = [
            "Welcome to EduPulse! Browse and register for upcoming events.",
            "HackSphere 2025 registrations are now open. Limited seats available!",
            "Career Launchpad Summit: Pre-placement talks start next week. Register now.",
            "Reminder: Photography Workshop is almost full — only 12 seats left!",
        ]
        for msg in notifs:
            c.execute("INSERT INTO notifications (message) VALUES (?)", (msg,))

    conn.commit()
    conn.close()
    print("Database ready at", DB_PATH)
