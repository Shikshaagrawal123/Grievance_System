# 🎓 Student Grievance Management System (MERN Stack)

A full-stack web application built with MongoDB, Express.js, React.js, and Node.js.

---

## 📁 Project Structure

```
grievance-system/
├── backend/          ← Node.js + Express + MongoDB
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── .env
└── frontend/         ← React.js
    ├── src/
    │   ├── context/
    │   ├── pages/
    │   ├── api.js
    │   └── App.js
    └── .env
```

---

## 🚀 LOCAL SETUP (Step-by-Step in VS Code)

### STEP 1 — Prerequisites
Make sure you have installed:
- Node.js (v18+): https://nodejs.org
- Git: https://git-scm.com
- VS Code: https://code.visualstudio.com

### STEP 2 — MongoDB Atlas Setup
1. Go to https://mongodb.com/atlas and create a free account
2. Create a **Free Cluster** (M0)
3. Under **Database Access** → Add New Database User
   - Username: `admin`
   - Password: choose a strong password
   - Role: **Atlas Admin**
4. Under **Network Access** → Add IP Address → **Allow Access from Anywhere** (0.0.0.0/0)
5. Under **Clusters** → Click **Connect** → **Connect your application**
6. Copy the connection string (looks like):
   ```
   mongodb+srv://admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### STEP 3 — Configure Backend
1. Open the `backend/` folder in VS Code terminal
2. Open `backend/.env` and replace with your values:
   ```
   MONGO_URI=mongodb+srv://admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/grievanceDB?retryWrites=true&w=majority
   JWT_SECRET=mySecretKey123ChangeMeInProduction
   PORT=5000
   ```

### STEP 4 — Install & Run Backend
```bash
# In VS Code terminal, navigate to backend folder
cd backend
npm install
npm run dev
```
✅ You should see: "MongoDB Connected" and "Server running on port 5000"

### STEP 5 — Install & Run Frontend
Open a **new terminal** in VS Code:
```bash
cd frontend
npm install
npm start
```
✅ Browser will open at http://localhost:3000

---

## 🌐 DEPLOYMENT TO GITHUB + RENDER

### STEP 1 — Push to GitHub

#### Push Backend:
```bash
cd backend
git init
git add .
git commit -m "Initial backend commit"
# Create a new repo on github.com called "grievance-backend"
git remote add origin https://github.com/YOUR_USERNAME/grievance-backend.git
git branch -M main
git push -u origin main
```

#### Push Frontend:
```bash
cd frontend
git init
git add .
git commit -m "Initial frontend commit"
# Create a new repo on github.com called "grievance-frontend"
git remote add origin https://github.com/YOUR_USERNAME/grievance-frontend.git
git branch -M main
git push -u origin main
```

---

### STEP 2 — Deploy Backend on Render

1. Go to https://render.com and sign up/login
2. Click **New** → **Web Service**
3. Connect your **grievance-backend** GitHub repo
4. Configure:
   - **Name**: `grievance-backend`
   - **Region**: Singapore (closest to India)
   - **Branch**: main
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Under **Environment Variables**, add:
   ```
   MONGO_URI = (your MongoDB Atlas connection string)
   JWT_SECRET = mySecretKey123ChangeMeInProduction
   PORT = 5000
   FRONTEND_URL = (add after frontend is deployed)
   ```
6. Click **Create Web Service**
7. Wait ~3-5 minutes for deployment
8. Copy your backend URL: `https://grievance-backend-xxxx.onrender.com`

---

### STEP 3 — Deploy Frontend on Render

1. Open `frontend/.env.production` and update:
   ```
   REACT_APP_API_URL=https://grievance-backend-xxxx.onrender.com/api
   ```
2. Commit and push this change:
   ```bash
   cd frontend
   git add .
   git commit -m "Add production API URL"
   git push
   ```
3. On Render, click **New** → **Static Site**
4. Connect your **grievance-frontend** GitHub repo
5. Configure:
   - **Name**: `grievance-frontend`
   - **Branch**: main
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `build`
6. Under **Environment Variables**, add:
   ```
   REACT_APP_API_URL = https://grievance-backend-xxxx.onrender.com/api
   ```
7. Click **Create Static Site**
8. Your frontend URL: `https://grievance-frontend-xxxx.onrender.com`

---

### STEP 4 — Update Backend CORS (optional but recommended)
Go to Render backend → Environment → Update:
```
FRONTEND_URL = https://grievance-frontend-xxxx.onrender.com
```
Then click **Manual Deploy → Deploy latest commit**

---

## 📡 API ENDPOINTS (for Postman/Thunder Client)

Base URL (local): `http://localhost:5000/api`
Base URL (production): `https://your-backend.onrender.com/api`

### Auth Endpoints (No Token Required)
| Method | Endpoint | Body |
|--------|----------|------|
| POST | `/register` | `{ "name": "John", "email": "john@test.com", "password": "123456" }` |
| POST | `/login` | `{ "email": "john@test.com", "password": "123456" }` |

### Grievance Endpoints (Bearer Token Required)
Add Header: `Authorization: Bearer <token_from_login>`

| Method | Endpoint | Body/Params |
|--------|----------|-------------|
| POST | `/grievances` | `{ "title": "...", "description": "...", "category": "Academic" }` |
| GET | `/grievances` | — |
| GET | `/grievances/:id` | — |
| PUT | `/grievances/:id` | `{ "title": "...", "status": "Resolved" }` |
| DELETE | `/grievances/:id` | — |
| GET | `/grievances/search?title=xyz` | Query param: `title` |

---

## 🛠️ Technologies Used
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, bcryptjs, JWT
- **Frontend**: React.js, React Router v6, Axios, React Hot Toast
- **Deployment**: GitHub, Render
