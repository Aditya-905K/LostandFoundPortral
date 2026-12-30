# Lost and Found Portal

A web app where people report lost or found items, see possible matches and claim their belongings. An admin verifies each claim. 
This project helps us understand the concept of git how two developers devlope a single reposeritry.
This is a 3-teir system architecture : Client (Web browser and mobile app). 
                                       API (fastAPI, to connect frontend and backend).
                                       Database (Here we use postgreSQL).

[![Architecture diagram of aditya-905k/lostandfoundportral](https://gitdiagram.com/aditya-905k/lostandfoundportral/diagram.png)](https://gitdiagram.com/aditya-905k/lostandfoundportral?utm_source=readme&utm_medium=picture)



<img width="1231" height="1600" alt="image" src="https://github.com/user-attachments/assets/fb09cc81-3559-4a67-a5de-75276a49e9f9" />



## Features
- Report a lost or found item with images
- Browse and filter reports by type, category, location and date
- Suggested matches between lost and found items
- Claim an item, with admin approval or rejection
- Register and log in

## Tech Stack
- Frontend: React (Vite)
- Backend: Python, FastAPI
- Database: PostgreSQL

## Project Structure
```
lost-found-portal/
├── frontend/src/
│   ├── pages/          ReportForm, BrowseReports, ReportDetails, AdminDashboard
│   ├── components/     ImageUploader
│   └── services/       api.js
├── backend/app/
│   ├── main.py, database.py
│   ├── models/, schemas/
│   ├── routes/         auth, reports, claims, admin
│   └── services/       matching, media
├── storage/uploads/    (ignored by Git)
├── database/schema.sql
├── tests/
├── .env.example
├── requirements.txt
└── README.md
```

## Setup
Requirements: Python 3.10+, a current Node.js LTS release and PostgreSQL.

### 1. Database
```bash
createdb lost_found
psql -d lost_found -f database/schema.sql
```

### 2. Environment
- change the user and password as per your database
- eg. for postgreSQL : (user)- postgres , (PASSWORD) - your_password
- Copy `.env.example` to `.env` and fill in the values.
```
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/lost_found
SECRET_KEY=change-me
UPLOAD_DIR=storage/uploads
```

### 3. Backend
Run from the project root.
```bash
python -m venv venv
# Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --app-dir backend --reload
```

### 4. Frontend
```bash
cd frontend
npm install
npm run dev
```

## API
| Method | Endpoint | Purpose |
|------|----------------------|-------------------|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET  | `/api/categories` | List categories |
| POST | `/api/reports` | Create a report |
| GET  | `/api/reports?type=&category=&location=&from=&to=` | List and filter reports |
| GET  | `/api/reports/{id}` | View a report |
| PATCH | `/api/reports/{id}/status` | Update report status |
| POST  | `/api/reports/{id}/images` | Upload an image |
| GET   | `/api/reports/{id}/matches` | Get possible matches |
| POST  | `/api/reports/{id}/claims` | Submit a claim |
| GET   | `/api/claims` | List claims (admin) |
| PATCH | `/api/claims/{id}` | Approve or reject a claim (admin) |

## Testing
```bash
pytest tests/
```

## Team
| Developer | Area |
|---|---|
| Developer 1 ( Reshav Wanjare ) | Reports, image upload, browsing, login pages |
| Developer 2 ( Aditya Kumar ) | Claims, matching, admin, report details |

Shared: database setup, authentication, `api.js` and integration.
