
# 💰 FinTrack — Smart Personal Finance Manager

![Status](https://img.shields.io/badge/Status-In%20Development-orange)
![Version](https://img.shields.io/badge/Version-0.1.0-brightgreen)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?logo=django)
![React](https://img.shields.io/badge/React-20232A?logo=react)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-38BDF8?logo=tailwindcss&logoColor=white)

## 📌 Overview

FinTrack is a full-stack personal finance management
application designed to help students and working
professionals manage their finances, track expenses,
plan budgets and achieve savings goals.

## 🚀 Planned Features

- Income and expense tracking
- Interactive financial dashboard
- Monthly budget management
- Savings goal tracking
- Financial analytics and visualization
- Smart spending insights
- Recurring expense management
- Budget alerts and notifications
- PDF and CSV report generation
- Secure user authentication
- Responsive light and dark themes

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Backend | Python, Django |
| API | Django REST Framework |
| Development Database | SQLite |
| Planned Production Database | PostgreSQL |
| Version Control | Git and GitHub |

## 📂 Project Structure

FinTrack/
├── backend/
├── frontend/
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md

## ⚙️ Local Installation

### Clone the repository

```bash
git clone https://github.com/rohit3072/FinTrack.git
cd FinTrack
```

### Backend setup (Windows CMD)

```cmd
python -m venv venv
venv\Scripts\activate.bat
pip install -r requirements.txt
copy .env.example .env
```

Generate a new Django secret key:

```cmd
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Update the SECRET_KEY value inside .env.

```cmd
cd backend
python manage.py migrate
python manage.py runserver 8003
```

### Frontend setup

Open a separate terminal in the FinTrack directory.

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

Backend API: http://127.0.0.1:8003/api/status/

## 🔐 Security

- Environment-based configuration
- Sensitive files excluded from version control
- Restricted local CORS origins
- Secure authentication planned

## 📈 Development Roadmap

- [x] V0.1 — Initial full-stack setup
- [ ] V0.2 — Financial dashboard
- [ ] V1.0 — User authentication
- [ ] V1.1 — Transaction management
- [ ] V1.2 — Financial analytics
- [ ] V2.0 — Budgets and savings goals
- [ ] V2.1 — Smart financial insights
- [ ] V3.0 — Production deployment

## 👨‍💻 Developer

**Rohit Roy**

B.Tech Computer Science and Engineering

- GitHub: https://github.com/rohit3072
- LinkedIn: https://www.linkedin.com/in/rohit-roy-069173270

---

Built as a real-world full-stack development project.
