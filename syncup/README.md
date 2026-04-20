# ⚡ SyncUp — Smart Study Planner

A focused MERN stack application that helps students organize tasks intelligently by aligning work with their natural energy rhythms.

---

## 📁 Project Structure

```
syncup/
├── backend/
│   ├── middleware/
│   │   └── auth.js              # JWT protect middleware
│   ├── models/
│   │   ├── User.js              # User schema (name, email, password, energyPreference)
│   │   └── Task.js              # Task schema (title, subject, deadline, difficulty, etc.)
│   ├── routes/
│   │   ├── auth.js              # POST /register, POST /login, GET /me
│   │   ├── tasks.js             # Full CRUD + /today + /suggestions + /analytics
│   │   └── users.js             # GET /profile, PUT /profile
│   ├── server.js                # Express app entry point
│   ├── .env.example             # Environment variable template
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx       # Sidebar + responsive shell
    │   │   ├── TaskCard.jsx     # Task display card with status toggle
    │   │   ├── TaskForm.jsx     # Create / edit task modal
    │   │   ├── KanbanBoard.jsx  # 3-column kanban (To Do / In Progress / Done)
    │   │   ├── StatCard.jsx     # Reusable analytics stat tile
    │   │   └── EmptyState.jsx   # Empty list placeholder
    │   ├── context/
    │   │   └── AuthContext.jsx  # Global auth state + token management
    │   ├── pages/
    │   │   ├── Login.jsx        # Sign-in page
    │   │   ├── Register.jsx     # Sign-up with energy preference picker
    │   │   ├── Dashboard.jsx    # Today's tasks + suggested tasks
    │   │   ├── Tasks.jsx        # Full task manager (list + kanban)
    │   │   ├── Analytics.jsx    # Stats + weekly bar chart
    │   │   └── Settings.jsx     # Profile + energy preference
    │   ├── utils/
    │   │   └── api.js           # Axios instance + auth/task/user API helpers
    │   ├── App.jsx              # Routes + protected route wrappers
    │   ├── main.jsx             # React DOM entry
    │   └── index.css            # Tailwind + custom component classes
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js           # Vite + /api proxy to :5000
    └── package.json
```

---

## 🚀 Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd syncup

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
# Edit .env — set your MONGO_URI and a strong JWT_SECRET
```

### 3. Start MongoDB

```bash
# Local MongoDB
mongod

# Or use MongoDB Atlas — paste your connection string in .env
```

### 4. Run both servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🧠 Energy-Based Scheduling Logic

This is the core USP. When a task is created or updated, the backend automatically assigns it an `energySlot` based on:

| Task Difficulty | Assigned Slot |
|-----------------|---------------|
| **High**        | User's peak energy time |
| **Medium**      | Next slot (neutral) |
| **Low**         | Remaining slot (low energy) |

**Example — Night Owl user:**
- High difficulty → 🌙 Night
- Medium difficulty → ☀️ Morning
- Low difficulty → 🌤 Afternoon

**Example — Morning Person:**
- High difficulty → ☀️ Morning
- Medium difficulty → 🌤 Afternoon
- Low difficulty → 🌙 Night

The `/api/tasks/suggestions` endpoint returns up to 6 non-completed tasks sorted by how well they match the user's current energy preference.

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT |
| GET  | `/api/auth/me` | Get current user |

### Tasks (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/tasks` | List all tasks (filter by status/difficulty) |
| GET    | `/api/tasks/today` | Tasks due today or overdue |
| GET    | `/api/tasks/suggestions` | Energy-sorted task suggestions |
| GET    | `/api/tasks/analytics` | Stats + weekly progress data |
| POST   | `/api/tasks` | Create task (auto-assigns energySlot) |
| PUT    | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Users (protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile` | Get user profile |
| PUT | `/api/users/profile` | Update name / energyPreference |

---

## 🗄️ MongoDB Schemas

### User
```js
{
  name:             String,   // required, 2–50 chars
  email:            String,   // required, unique
  password:         String,   // bcrypt-hashed, never returned
  energyPreference: String,   // 'morning' | 'afternoon' | 'night'
  createdAt, updatedAt        // timestamps
}
```

### Task
```js
{
  userId:        ObjectId,  // ref: User
  title:         String,    // required, max 120
  subject:       String,    // required
  deadline:      Date,      // required
  difficulty:    String,    // 'low' | 'medium' | 'high'
  estimatedTime: Number,    // hours, 0.5–24
  status:        String,    // 'pending' | 'inprogress' | 'completed'
  energySlot:    String,    // auto-assigned: 'morning' | 'afternoon' | 'night'
  createdAt, updatedAt
}
```

---

## ✨ Features

- **Task Manager** — Create, edit, delete with rich metadata (deadline, difficulty, subject, estimated time)
- **List + Kanban Views** — Toggle between list and 3-column kanban board
- **Energy Scheduling** — Auto-assigns tasks to morning/afternoon/night based on difficulty + your peak
- **Dashboard** — Today's tasks, suggested tasks, quick stats
- **Analytics** — Completion rate, weekly bar chart, difficulty + status breakdowns
- **Settings** — Update name and energy preference

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| Charts | Recharts |
| HTTP client | Axios |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Dev server proxy | Vite → Express |
