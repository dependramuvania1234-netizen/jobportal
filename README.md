# JobHub — Full Stack Job Portal + Startup Ideas Platform

A complete full-stack web application built with **React + Django** featuring job management, AI-based resume matching, and a community startup ideas voting system.

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Redux Toolkit, React Router v7, shadcn/ui, Tailwind CSS v4 |
| Backend | Django 6, Django REST Framework, JWT Auth |
| Database | SQLite (dev) / MySQL (production) |
| AI | PDF resume parsing, TF-IDF job matching |

## 📁 Project Structure

```
jobportal/
├── frontend/        # React Vite app
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── pages/        # Page components (admin/recruiter/jobseeker)
│       ├── store/        # Redux store + slices
│       └── services/     # Axios API client
└── backend/         # Django REST API
    ├── accounts/    # Custom user model + auth
    ├── jobs/        # Job + Application models
    ├── startups/    # Startup ideas + voting
    └── ai_features/ # Resume analysis + job matching
```

## 🔑 User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Dashboard analytics, approve/reject jobs & ideas, manage users |
| **Recruiter** | Post jobs, view applicants with AI match scores, submit ideas |
| **Job Seeker** | Browse/apply to jobs, vote on ideas, get AI recommendations |

## ⚙️ Setup Instructions

### Backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
# Uses SQLite by default, set USE_SQLITE=True in .env
python manage.py migrate
python manage.py createsuperuser  # Create admin user
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Create Demo Users (optional)

```bash
cd backend
python manage.py shell
```
```python
from accounts.models import User

# Create admin
admin = User.objects.create_superuser('admin', 'admin@test.com', 'admin123')
admin.role = 'admin'
admin.save()

# Create recruiter
r = User(username='recruiter1', email='r@test.com', role='recruiter', company_name='Acme Corp')
r.set_password('pass123')
r.save()

# Create job seeker
js = User(username='seeker1', email='s@test.com', role='job_seeker')
js.set_password('pass123')
js.save()
```

### MySQL Setup (Production)

1. Create database: `CREATE DATABASE jobportal_db CHARACTER SET utf8mb4;`
2. Update `.env`: Set `USE_SQLITE=False` and configure `DB_*` variables
3. Install MySQL client: `pip install mysqlclient`
4. Run migrations: `python manage.py migrate`

## 🌐 API Endpoints

| Endpoint | Description |
|---------|-------------|
| `POST /api/auth/register/` | Register new user |
| `POST /api/auth/login/` | Login + get JWT tokens |
| `GET /api/jobs/` | List approved jobs (with filters) |
| `POST /api/jobs/<id>/apply/` | Apply with resume upload |
| `GET /api/jobs/recommended/` | AI job recommendations |
| `POST /api/startups/<id>/vote/` | Vote on startup idea |
| `GET /api/auth/admin/dashboard/` | Admin statistics |

## 🤖 AI Features

- **Resume Analysis**: Extracts skills from PDF using keyword matching
- **Match Score**: Compares resume skills vs job requirements (0-100%)
- **Recommendations**: Suggests jobs based on extracted resume skills
