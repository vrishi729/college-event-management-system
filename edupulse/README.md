# 🎓 EduPulse — College Event Management System

A full-stack web application for managing college events, built with **React + FastAPI + SQLite**. Supports two roles — Students and Admins — with JWT-based authentication.

> **Team:** Muneeb, Vrishab  
> **Domain:** Software Engineering · Event Management · AI-Assisted Web Applications  
> **SDG Alignment:** SDG 9 — Industry, Innovation and Infrastructure

---

## ✨ Features

### 👨‍🎓 Student
- Browse and search all upcoming events
- Filter by category (Tech, Cultural, Sports, Career, Workshop, Social, Academic)
- Register for events with real-time seat tracking
- Cancel registrations
- AI-powered event recommendations (category-based)
- Schedule conflict detection across registered events
- View admin broadcast notifications

### 🧑‍💼 Admin
- Create, edit, and delete events (with confirmation)
- View all registrations per event (who signed up)
- Analytics dashboard — total events, students, registrations, fill rates
- Category-wise bar chart and donut chart
- Top 5 most popular events leaderboard
- Broadcast notifications to all students
- User management — view and remove student accounts

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Python 3.10+ + FastAPI |
| Database | SQLite (via Python built-in `sqlite3`) |
| Auth | JWT (JSON Web Tokens) via `python-jose` |
| Styling | Custom CSS (no UI library) |
| HTTP Client | Axios |

---

## 🚀 Setup Instructions

### Prerequisites
- **Python 3.10+** — [python.org](https://python.org)
- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **VS Code** — [code.visualstudio.com](https://code.visualstudio.com)

---

### Step 1 — Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/edupulse.git
cd edupulse
```

### Step 2 — Set up the Backend

Open a terminal in VS Code (`Ctrl + `` ` ``):

```bash
cd backend
pip install -r requirements.txt
python server.py
```

The backend starts at **http://localhost:8000**  
Interactive API docs available at **http://localhost:8000/docs**

> The SQLite database (`database.db`) is created automatically with demo data on first run.

### Step 3 — Set up the Frontend

Open a **second terminal** in VS Code:

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**

---

## 🔑 Demo Credentials

| Role | Email | Password |
|---|---|---|
| 👨‍🎓 Student | `student@edupulse.com` | `student123` |
| 🧑‍💼 Admin | `admin@edupulse.com` | `admin123` |

These are shown on the login page — click a card to auto-fill.

---

## 📁 Project Structure

```
edupulse/
├── backend/
│   ├── server.py              # FastAPI app entry point
│   ├── database.py            # SQLite setup + seed data
│   ├── requirements.txt
│   ├── middleware/
│   │   └── auth.py            # JWT create / verify / role guard
│   └── routes/
│       ├── auth.py            # POST /auth/login
│       ├── events.py          # CRUD /events
│       ├── registrations.py   # Register / cancel / my-events
│       ├── admin.py           # Admin-only: users, analytics, notifications
│       └── notifications.py   # Student notifications
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx            # Router
│       ├── index.css          # Global design system
│       ├── api/
│       │   └── axios.js       # Axios with JWT auto-attach
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── ToastContext.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   └── ProtectedRoute.jsx
│       └── pages/
│           ├── LoginPage.jsx
│           ├── EventsPage.jsx        # Student
│           ├── MyDashboard.jsx       # Student
│           ├── AdminDashboard.jsx    # Admin
│           ├── AdminEventsPage.jsx   # Admin
│           ├── AdminUsersPage.jsx    # Admin
│           └── CreateEditEvent.jsx   # Admin
│
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/events` | Any | List all events |
| POST | `/events` | Admin | Create event |
| PUT | `/events/:id` | Admin | Update event |
| DELETE | `/events/:id` | Admin | Delete event |
| POST | `/events/:id/register` | Student | Register |
| DELETE | `/events/:id/register` | Student | Cancel registration |
| GET | `/my-events` | Student | My registered events |
| GET | `/notifications` | Any | Broadcast notifications |
| GET | `/admin/analytics` | Admin | Dashboard stats |
| GET | `/admin/users` | Admin | All users |
| DELETE | `/admin/users/:id` | Admin | Remove user |
| GET | `/admin/events/:id/registrations` | Admin | Who registered |
| POST | `/admin/notifications` | Admin | Send broadcast |

---

## 🤖 AI Features (Simulated)

- **Event Recommendations** — when you filter by category, each card shows "Similar Events" from the same category that you haven't registered for yet
- **Schedule Conflict Detection** — the student dashboard automatically detects when two registered events fall on the same date and warns the user

---

## 💡 Interview Talking Points

1. **JWT Auth** — stateless authentication where role is encoded in the token itself, no DB lookup per request
2. **Role-based access control** — `require_admin` FastAPI dependency rejects students at the API level, not just the UI
3. **SQLite** — zero-config relational database, perfect for development; production would swap to PostgreSQL/MySQL with one line change
4. **React Context** — `AuthContext` and `ToastContext` avoid prop-drilling across the entire component tree
5. **Optimistic UI** — registration count updates instantly in the UI before the API confirms, then rolls back on error
6. **Conflict detection** — O(n²) date comparison across registered events, flags same-date conflicts automatically

---

## 📸 Screenshots

> Add screenshots of your running app here before uploading to GitHub.
> `![Login Page](screenshots/login.png)`

---

## 📄 License

MIT — Free to use for academic and personal projects.
