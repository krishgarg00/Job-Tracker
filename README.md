# 🚀 JobVault × SkillSync — AI-Powered Career Management & Job Tracker

JobVault is a full-stack career management platform that combines **job application tracking, application analytics, a multi-template resume builder, and SkillSync's AI-powered resume analysis** into a single web application.

## 🌐 Live Deployment

- **Frontend (Vercel - React `FE`):** https://job-tracker-frontend-three-tau.vercel.app/
- **Backend API (Render - Express `CE2`):** https://job-tracker-d40a.onrender.com/

---

## 📌 Overview

JobVault streamlines the entire job-search workflow from building a resume to tailoring it for roles and tracking every application.

Users can:

- Sign up and log in with **Email/Password** or **Google OAuth 2.0**
- Add, view, edit, and delete job applications with company, role, location, job type, date, URL, and notes
- Track application progress across statuses (`Applied`, `Interview`, `Offer`, `Rejected`, `Selected`)
- Monitor job-search metrics and visual status breakdowns on the **Dashboard**
- Build, edit, preview, and manage multiple resumes across **4 resume templates**
- **Upload PDF resumes** or **select saved JobVault resumes** in the **SkillSync Resume Analyser**
- Receive **AI-driven ATS & Job Compatibility scores**, matched/missing skills, strengths, weaknesses, and actionable recommendations
- Prefill job descriptions directly from tracked applications and revisit past analysis reports

---

## ✨ Features

### 🔐 Authentication & Session Management

- Email/password registration and login (`bcryptjs` password hashing + JWT authentication)
- **Continue with Google** via Google Identity Services (`@react-oauth/google` + `google-auth-library`)
- Protected frontend routes and authenticated backend endpoints
- Session persistence and logout

### 📋 Job Application Tracking

Create, edit, and manage applications with:

- Company name & job role
- Location & job type
- Application status (`Applied`, `Interview`, `Offer`, `Rejected`, `Selected`)
- Application date, job posting URL, and notes

### 📊 Dashboard & Application Analytics

- Overview cards for total applications, active applications, interviews, and offers
- Recent applications activity feed and dynamic status insights
- Interactive **Chart.js** pie chart breaking down application statuses

### 📄 Resume Builder & Templates

- Create and manage multiple resumes in **My Resumes**
- Structured editor for personal info, summary, education, experience, skills, and projects
- **4 customizable templates** (`Template1` – `Template4`) with live preview

### 🤖 SkillSync AI Resume Analyser

Powered by **Microsoft Foundry**, **Azure Document Intelligence**, and **Azure Blob Storage**:

- **Dual Input Modes**: Upload a PDF resume (up to 4 MB) to **Azure Blob Storage** + extract text via **Azure Document Intelligence** (`prebuilt-read`), or analyze any saved resume directly from **My Resumes**
- **Job Description Matching**: Paste any target job description or prefill details from a tracked JobVault application
- **AI Insights**:
  - **ATS Compatibility Score** (`/ 100`) & **Job Compatibility Score** (`/ 100`)
  - **Matched Skills** & **Missing Skills** (skill-gap identification)
  - **Strengths**, **Areas to Improve**, and **Recommended Actions**
- **Saved Analysis History**: Per-user analysis reports stored in MongoDB so you can reopen or delete past evaluations anytime

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React 19, Vite 6, React Router v7 | Single-page application & routing |
| UI & Charts | Bootstrap 5, Custom CSS, Chart.js | Responsive UI & status analytics |
| Auth | JWT, `bcryptjs`, `@react-oauth/google`, `google-auth-library` | Email/password & Google Sign-In |
| Backend | Node.js, Express 5, `multer`, `dotenv` | REST API, file uploads, & config |
| Database | MongoDB & Mongoose | Users, applications, resumes, & analysis history |
| Cloud Storage | Azure Blob Storage (`@azure/storage-blob`) | Uploaded PDF resume storage |
| Document Parsing | Azure Document Intelligence (`@azure/ai-form-recognizer`) | PDF text extraction (`prebuilt-read`) |
| AI Engine | Microsoft Foundry / Azure OpenAI (`openai` SDK) | Resume scoring, skill extraction, & job matching |
| Deployment | Vercel (Frontend) & Render (Backend) | Production hosting |

---

## 📸 Screenshots

### 🏠 Home Dashboard

![Home Dashboard](./screenshots/home.png)

### 🔐 Login

![Login Page](./screenshots/login.png)

### 📝 Sign Up

![Sign Up Page](./screenshots/signup.png)

### 📋 Applications

![Applications Page](./screenshots/applications.png)

### ➕ Add Application

![Add Application](./screenshots/add-application.png)

### ✏️ Edit Application

![Edit Application](./screenshots/edit-application.png)

### 📄 Resume Builder

![Resume Builder](./screenshots/resume-builder.png)

---

## 📂 Project Structure

```text
Job-Tracker/
│
├── CE1/                         # Continuous Evaluation 1 (HTML, CSS, Vanilla JS + JSON API)
│   ├── assets/
│   ├── css/
│   ├── html/
│   ├── js/
│   ├── db.json
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── CE2/                         # Continuous Evaluation 2 (Express + MongoDB MVC Backend)
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── analyzer.controller.js
│   │   ├── application.controller.js
│   │   ├── auth.controller.js
│   │   └── resume.controller.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── models/
│   │   ├── Application.js
│   │   ├── Resume.js
│   │   ├── ResumeAnalysis.js
│   │   └── User.js
│   ├── routes/
│   │   ├── analyzer.routes.js
│   │   ├── application.routes.js
│   │   ├── auth.routes.js
│   │   └── resume.routes.js
│   ├── services/
│   │   └── skillsync.service.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── FE/                          # React Frontend Project (Converted from CE1)
│   ├── src/
│   │   ├── components/
│   │   │   ├── templates/
│   │   │   │   ├── Template1.jsx
│   │   │   │   ├── Template2.jsx
│   │   │   │   ├── Template3.jsx
│   │   │   │   └── Template4.jsx
│   │   │   ├── ApplicationModal.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── GoogleAuthButton.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── StatusPieChart.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── ApplicationsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyResumesPage.jsx
│   │   │   ├── ResumeAnalyzerPage.jsx
│   │   │   ├── ResumeBuilderPage.jsx
│   │   │   ├── ResumeInputPage.jsx
│   │   │   ├── ResumePreviewPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   └── TemplateSelectPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vercel.json
│   └── vite.config.js
│
├── screenshots/
│   ├── add-application.png
│   ├── applications.png
│   ├── edit-application.png
│   ├── home.png
│   ├── login.png
│   ├── resume-builder.png
│   └── signup.png
│
├── .gitignore
└── README.md
```

---

## ⚙️ Environment Setup

### CE1 (`CE1/` — Standalone Vanilla JS + JSON Storage)

```powershell
cd CE1
npm install
npm start
# Opens at http://localhost:3000
```

### CE2 Backend (`CE2/.env`)

See [CE2/.env.example](./CE2/.env.example):

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
FRONTEND_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_oauth_client_id

AZURE_STORAGE_CONNECTION_STRING=your_azure_storage_connection_string
AZURE_STORAGE_CONTAINER_NAME=resumes
AZURE_DOCUMENT_INTELLIGENCE_ENDPOINT=your_document_intelligence_endpoint
AZURE_DOCUMENT_INTELLIGENCE_KEY=your_document_intelligence_key
AZURE_FOUNDRY_ENDPOINT=your_foundry_endpoint
AZURE_FOUNDRY_API_KEY=your_foundry_api_key
AZURE_FOUNDRY_MODEL=gpt-4.1-mini
```

### FE React Frontend (`FE/.env`)

See [FE/.env.example](./FE/.env.example):

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

### Run CE2 + FE Locally

```powershell
# Terminal 1 - CE2 Backend
cd CE2
npm install
npm run dev

# Terminal 2 - FE React Frontend
cd FE
npm install
npm run dev
```
