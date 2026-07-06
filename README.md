# Algonex - Intern Management System

A fullstack Intern Placement Readiness Management System built for **Algonex**.

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Python 3.14, FastAPI, Uvicorn |
| **Frontend** | HTML5, Vanilla CSS (Glassmorphism), ES6+ JavaScript |
| **Data Storage** | In-memory Python data structures (List, Tuple, Set, Dict, Nested Dict) |

---

## 📁 Project Structure

```
Antigravity_projects/
├── main.py               # FastAPI server + REST API endpoints
├── intern_manager.py     # Core Python backend logic & data structures
├── static/
│   ├── index.html        # Frontend dashboard HTML
│   ├── style.css         # Premium dark glassmorphism styling
│   └── app.js            # Frontend controller (fetch, render, events)
├── .gitignore
└── README.md
```

---

## ⚙️ Setup & Run

### 1. Install dependencies
```bash
pip install fastapi uvicorn
```

### 2. Start the server
```bash
uvicorn main:app --reload
```

### 3. Open in browser
```
http://127.0.0.1:8000
```

---

## ✨ Features

- ➕ **Add Students** — Register name, CGPA, target role, projects, and skills
- 🔑 **Unique Skills** — Sets automatically remove duplicate skills
- ✅ **Eligibility Check** — CGPA ≥ 7.0 AND must know Python
- 🏆 **Topper Detection** — Auto-finds highest CGPA student
- 🔍 **Real-time Search** — Filter students by name instantly
- 🎯 **Filter View** — Show All / Eligible / Ineligible students
- 🗑️ **Delete Students** — Remove profiles from the database
- 📊 **Dashboard Stats** — Live stats cards (total, eligible %, topper, skills)
- 💡 **Unique Skills Modal** — View all tech skills in one place

---

## 🐍 Python Data Structures Used

| Structure | Usage |
|---|---|
| `list` | Store multiple students, projects |
| `tuple` | Fixed, immutable Student ID key e.g. `(1001,)` |
| `set` | Unique skills per student (auto-removes duplicates) |
| `dict` | Individual student profile |
| `nested dict` | Master student database `{(id,): {profile}}` |

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/students` | Get all student reports |
| `POST` | `/api/students` | Add a new student |
| `DELETE` | `/api/students/{id}` | Delete a student by ID |
| `GET` | `/api/students/search?name=` | Search students by name |
| `GET` | `/api/stats` | Get dashboard stats (topper, eligible count, unique skills) |

---

## 📋 Challenges Implemented

1. **Count total students** — `len(student_db)`
2. **Find topper** — Loop through DB to find max CGPA
3. **Display all unique skills** — Set union across all profiles
4. **Search student by name** — Case-insensitive loop-based search
5. **Convert data to JSON** — Serialize tuples/sets → lists/strings

---

*Built with ❤️ for Algonex Placement Readiness Platform*
