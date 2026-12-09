

```markdown
# Job Seeker Platform

> **"Your journey matters. Your next opportunity is waiting."**

A full-stack MERN **Job Seeker Platform** combining secure OTP-verified authentication, onboarding & resume skill extraction, intelligent job discovery with rule-based skill matching, saved jobs management, visual application journey tracking, and an animated SaaS frontend built with React, Tailwind CSS, and Framer Motion.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Frontend Routes](#frontend-routes)
- [API Endpoints](#api-endpoints)
- [Security & Architecture Highlights](#security--architecture-highlights)

---

## Key Features

### 1. Animated Landing & Design System
- **Theme**: Deep midnight purple (`#1A103D`), lavender/violet gradients (`#7C3AED` – `#A78BFA`), warm peach (`#FDBA74`) & coral (`#FB7185`) accents, and cream (`#FDFBF7`) surfaces with glassmorphism.
- **Landing Experience**: Motivational hero section with animated job search bar, parallax 3D-inspired career staircase illustration, floating ambient badges, feature cards, 3-step workflow, and call-to-action banner.
- **Micro-Interactions**: Framer Motion page transitions, scroll reveals, staggered card grids, animated numeric counters, gradient progress bars, click ripple buttons, shimmer loading skeletons, celebratory milestone bursts, and `prefers-reduced-motion` support (`MotionConfig reducedMotion="user"`).

### 2. Authentication & Account Security
- **Email + OTP Signup Flow**: Account registration with password strength checklist, 6-digit Gmail SMTP OTP verification, and 60-second resend cooldown.
- **Session Management**: `bcrypt` password hashing, JWT stored in `HttpOnly` cookies (with 7-day "Remember me" option), CSRF origin verification, and token-version invalidation on password reset.
- **Password Recovery**: 3-step Forgot Password flow (Email → 6-digit OTP verification → New Password reset).

### 3. Onboarding, Profile & Resume Management
- **Profile Completion Gate**: Redirects newly verified users to `/onboarding` until required profile details are completed.
- **Rich Career Profile**: Personal details, profile picture upload (JPG/PNG/WebP up to 2 MB), education, technical skills, work experience, projects, and certifications.
- **Resume Parsing**: Upload PDF or DOCX resumes (up to 5 MB) with upload progress bar, automatic skill extraction (`pdf-parse` & `mammoth`), download, and deletion.

### 4. Creative Job Seeker Dashboard & Job Discovery
- **Personalized Career Hub**: Welcome banner with user avatar, live KPI counters (Open Opportunities, Applications Sent, Saved Opportunities, Positive Milestones), Profile Readiness progress meter, Application Journey stage breakdown, and Recent Activity feed powered by live API data.
- **Search & Multi-Criteria Filtering**: Debounced keyword and location search, URL query parameter synchronization, category shortcuts, and filters for job type, experience level, work mode, skills, salary range, date posted, and sorting.
- **Recommendations & Skill Match**: Featured opportunities, recently viewed jobs, customizable career preferences modal, and transparent rule-based skill match scoring (`60%` skills, `20%` experience, `10%` location/remote, `10%` job type) showing matching and missing skills.

### 5. Saved Jobs & Application Tracking
- **Saved Jobs**: Bookmark/unbookmark jobs from any listing or detail view and manage them on `/saved-jobs`.
- **Job Applications**: Apply directly via modal with profile defaults, optional portfolio/resume link, and validated cover letter.
- **Visual Application Journey**: Track applications on `/applications` with search, status filters, expandable cover letter preview, 5-stage visual progress tracker (`Applied` → `Under Review` → `Shortlisted` → `Interview` → `Selected`), persisted status history timeline, and celebratory animations for positive milestones.

---

## Tech Stack

### Frontend
- **Framework**: React 18, Vite
- **Routing**: React Router DOM v6
- **Styling**: Tailwind CSS (`Plus Jakarta Sans` & `Inter` typography)
- **Animations**: Framer Motion (`framer-motion`)
- **Icons & HTTP**: Lucide React, Axios (`withCredentials: true`)

### Backend
- **Runtime & Framework**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Auth & Security**: `bcrypt`, `jsonwebtoken`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `express-validator`
- **Email & File Processing**: `nodemailer` (Gmail SMTP), `multer`, `pdf-parse`, `mammoth`

---

## Project Structure

```text
Job-Seeker-Platform/
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB connection
│   ├── controllers/
│   │   ├── applicationController.js   # Apply & track applications
│   │   ├── authController.js          # Signup, OTP, login, logout, password reset
│   │   ├── jobController.js           # Listings, featured, recommended, preferences
│   │   ├── profileController.js       # Onboarding, profile CRUD, picture & resume
│   │   └── savedJobController.js      # Save / unsave / list bookmarked jobs
│   ├── middleware/
│   │   ├── authMiddleware.js          # JWT protect + CSRF origin verification
│   │   ├── errorMiddleware.js         # 404 & centralized error handler
│   │   ├── optionalAuth.js            # Optional auth for personalized public job views
│   │   └── uploadMiddleware.js        # Multer upload rules for pictures & resumes
│   ├── models/                        # Mongoose schemas (User, Profile, Job, Application, SavedJob, etc.)
│   ├── routes/                        # Express route definitions (/api/auth, /api/profile, /api/jobs, etc.)
│   ├── seeds/
│   │   └── seedJobs.js                # Sample job listings seeder
│   ├── services/                      # Email (Nodemailer) & Resume text/skill extraction
│   ├── utils/                         # OTP, JWT, password validator, rule-based job matching
│   ├── validators/                    # Express-validator chains
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── illustrations/         # 3D-inspired SVG career & celebration illustrations
    │   │   ├── jobs/                  # DashboardOverview, JobCard, JobFilters, SkillMatchCard, Modals, Timeline
    │   │   ├── motion/                # Framer Motion primitives (PageTransition, ScrollReveal, Skeletons, etc.)
    │   │   └── ...                    # Navbar, Footer, Button, Card, Input, Alert, Badge, ProfileForm, Resume*
    │   ├── context/
    │   │   └── AuthContext.jsx        # Session state & DASHBOARD_ROUTE config
    │   ├── hooks/
    │   │   └── useDebounce.js
    │   ├── pages/                     # Landing, Auth pages, Onboarding, Profile, JobDashboard, JobDetails, SavedJobs, MyApplications
    │   ├── services/                  # Axios client & API service modules
    │   ├── styles/
    │   │   └── index.css
    │   ├── utils/
    │   │   └── jobFormatters.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string)
- **Gmail account** with 2-Step Verification enabled and a **16-character Google App Password** (for OTP emails)

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd Job-Seeker-Platform
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB URI, JWT secret, and Gmail App Password, then optionally seed sample jobs and start the server:
```bash
# Seed sample job listings
npm run seed:jobs

# Start development server (port 5000)
npm run dev
```

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The frontend runs at `http://localhost:5173` and connects to `http://localhost:5000/api`.

### Available Scripts

| Location | Command | Description |
| :--- | :--- | :--- |
| `backend/` | `npm run dev` | Run Express server with `nodemon` |
| `backend/` | `npm start` | Run Express server with `node` |
| `backend/` | `npm run seed:jobs` | Seed job listings into MongoDB |
| `frontend/` | `npm run dev` | Start Vite development server |
| `frontend/` | `npm run build` | Build production bundle into `frontend/dist` |
| `frontend/` | `npm run preview` | Preview production build locally |

---

## Environment Variables

### `backend/.env`
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/job_seeker_platform
JWT_SECRET=replace_with_a_64_char_random_hex_secret_key
JWT_EXPIRES_IN=1d
JWT_REMEMBER_EXPIRES_IN=7d
GMAIL_USER=your_gmail_address@gmail.com
GMAIL_APP_PASSWORD=your_16_char_gmail_app_password
EMAIL_FROM_NAME=Job Seeker Platform
```

### `frontend/.env`
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_DASHBOARD_ROUTE=/dashboard
```

---

## Frontend Routes

| Route | Access | Page |
| :--- | :--- | :--- |
| `/` | Public | `Landing` |
| `/jobs` | Public | `JobDashboard` (Public Discovery) |
| `/jobs/:id` | Public | `JobDetails` |
| `/signup` | Guest Only | `Signup` |
| `/login` | Guest Only | `Login` |
| `/verify-otp` | Public | `VerifyOTP` |
| `/forgot-password` | Public | `ForgotPassword` |
| `/reset-password` | Public | `ResetPassword` |
| `/onboarding` | Protected | `Onboarding` |
| `/dashboard` | Protected + Profile Gate | `JobDashboard` (Full Career Hub) |
| `/profile` | Protected | `Profile` |
| `/profile/edit` | Protected | `EditProfile` |
| `/saved-jobs` | Protected | `SavedJobs` |
| `/applications` | Protected | `MyApplications` |

---

## API Endpoints

### Health Check
- `GET /api/health` — Returns service health status.

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register user and send 6-digit email OTP |
| `POST` | `/api/auth/verify-email-otp` | Public | Verify email OTP and activate account |
| `POST` | `/api/auth/resend-otp` | Public | Resend verification OTP (60s cooldown) |
| `POST` | `/api/auth/login` | Public | Login and set `HttpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Protected | Get currently authenticated user |
| `POST` | `/api/auth/forgot-password` | Public | Send 6-digit password reset OTP |
| `POST` | `/api/auth/verify-reset-otp` | Public | Verify reset OTP and issue `resetToken` |
| `POST` | `/api/auth/reset-password` | Public | Reset password and invalidate prior sessions |

### Profile & Resume (`/api/profile`)
All `/api/profile/*` routes require authentication (`protect`).
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/profile/onboarding` | Create initial profile (multipart support for picture & resume) |
| `GET` | `/api/profile/me` | Fetch current user's profile |
| `PUT` | `/api/profile/me` | Update profile details and assets |
| `GET` | `/api/profile/picture` | Retrieve uploaded profile picture |
| `POST` | `/api/profile/resume` | Upload PDF/DOCX resume and extract skills |
| `GET` | `/api/profile/resume` | Get resume metadata & extracted skills |
| `GET` | `/api/profile/resume/download` | Download stored resume file |
| `DELETE` | `/api/profile/resume` | Delete stored resume |

### Jobs (`/api/jobs`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/jobs` | Optional | Search, filter, sort, and paginate jobs |
| `GET` | `/api/jobs/featured` | Optional | Get featured job openings |
| `GET` | `/api/jobs/recommended` | Optional | Get rule-based personalized job recommendations |
| `GET` | `/api/jobs/recently-viewed` | Protected | Get user's recently viewed jobs |
| `GET` | `/api/jobs/preferences` | Protected | Get user's matching skills & job preferences |
| `PUT` | `/api/jobs/preferences` | Protected | Update matching skills & job preferences |
| `GET` | `/api/jobs/:id` | Optional | Get full job details & skill match breakdown |
| `GET` | `/api/jobs/:id/related` | Optional | Get similar job opportunities |

### Applications (`/api/applications`)
All `/api/applications/*` routes require authentication (`protect`).
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/applications/my` | List user's applications with status & keyword filters |
| `POST` | `/api/applications/:jobId` | Submit an application for an active job |
| `GET` | `/api/applications/:applicationId` | Get details for a specific application |
| `GET` | `/api/applications/:applicationId/status` | Get status and status history for an application |

### Saved Jobs (`/api/saved-jobs`)
All `/api/saved-jobs/*` routes require authentication (`protect`).
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/saved-jobs` | List all jobs bookmarked by the user |
| `POST` | `/api/saved-jobs/:jobId` | Save a job |
| `DELETE` | `/api/saved-jobs/:jobId` | Remove a job from saved jobs |

---

## Security & Architecture Highlights
- **HTTP & CSRF Protections**: Configured with `helmet`, strict `cors` (`credentials: true`), `express.json({ limit: '10kb' })`, global API rate limiting, per-endpoint auth rate limiters, and origin validation on cookie-authenticated requests.
- **File Upload Validation**: Validates both MIME types and file signatures for profile images (`JPG`, `PNG`, `WebP` ≤ 2 MB) and resumes (`PDF`, `DOCX` ≤ 5 MB).
- **Accessible Motion**: All frontend animations respect OS reduced-motion settings automatically via Framer Motion's `MotionConfig` and CSS `@media (prefers-reduced-motion: reduce)`.
```

