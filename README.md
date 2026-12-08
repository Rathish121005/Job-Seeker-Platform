# job-seeker-platform
Full-stack Job Seeker Platform — Quantum Pulse Technologies Buildathon

---

## Member 1 Module: Landing Page & Authentication (`feature/auth`)

Complete MERN authentication and landing experience built with the shared team design system (`#2563EB` primary, `#0F172A` secondary, `#F8FAFC` background, `Inter` typography).

### Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Security & Auth:** `bcrypt`, `jsonwebtoken` (HttpOnly cookies + Bearer fallback), `nodemailer` (Gmail SMTP OTP), `express-validator`, `express-rate-limit`, `helmet`, `cors`, `cookie-parser`

---

## 1. Setup & Installation

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local instance or MongoDB Atlas URI)
- Gmail account with **2-Step Verification** enabled and a **16-character Google App Password**

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env`:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/job_seeker_platform
JWT_SECRET=your_64_char_random_hex_secret
JWT_EXPIRES_IN=1d
JWT_REMEMBER_EXPIRES_IN=7d
GMAIL_USER=your_gmail@gmail.com
GMAIL_APP_PASSWORD=your_16_char_app_password
EMAIL_FROM_NAME=Job Seeker Platform
```

Start the backend server:
```bash
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The frontend runs at `http://localhost:5173` and communicates with the backend at `http://localhost:5000/api` with `withCredentials: true`.

---

## 2. API Documentation (`/api/auth`)

| Method | Endpoint | Auth Required | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register unverified user and send 6-digit Gmail OTP |
| `POST` | `/api/auth/verify-email-otp` | Public | Verify 6-digit OTP and activate user account |
| `POST` | `/api/auth/resend-otp` | Public | Invalidate prior OTP, enforce 60s cooldown, resend OTP |
| `POST` | `/api/auth/login` | Public | Authenticate verified user and set HttpOnly JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear HttpOnly JWT cookie |
| `GET` | `/api/auth/me` | Protected (`protect`) | Return currently authenticated user profile |
| `POST` | `/api/auth/forgot-password` | Public | Send 6-digit password reset OTP (generic response) |
| `POST` | `/api/auth/verify-reset-otp` | Public | Verify reset OTP and return short-lived `resetToken` |
| `POST` | `/api/auth/reset-password` | Public | Reset password via `resetToken` and revoke active sessions |

### Example Payloads
- **POST `/api/auth/signup`**
  ```json
  { "name": "John Doe", "email": "john@example.com", "password": "Password@123" }
  ```
- **POST `/api/auth/verify-email-otp`**
  ```json
  { "email": "john@example.com", "otp": "123456" }
  ```
- **POST `/api/auth/login`**
  ```json
  { "email": "john@example.com", "password": "Password@123", "rememberMe": false }
  ```
- **POST `/api/auth/verify-reset-otp`** -> returns `{ "success": true, "resetToken": "..." }`
- **POST `/api/auth/reset-password`**
  ```json
  { "resetToken": "<token_from_verify_reset_otp>", "newPassword": "NewPassword@123" }
  ```

---

## 3. Postman Testing Checklist

1. **Signup Flow:**
   - `POST http://localhost:5000/api/auth/signup` with valid name/email/strong password -> `201 Created`.
   - Test weak password / invalid email / missing fields -> `400 Bad Request`.
   - Check Gmail inbox for `"Verify Your Job Seeker Platform Account"`.
2. **Email OTP Verification:**
   - Test wrong OTP -> `400` with remaining attempts count (max 5 attempts before lockout).
   - Test `POST /api/auth/resend-otp` within 60 seconds -> `429 Too Many Requests`.
   - Test valid OTP -> `200 OK`, user marked verified.
   - Retry signup with same verified email -> `409 Conflict`.
3. **Login & Protected `/me`:**
   - Login before verifying email -> `403 Forbidden` (`requiresVerification: true`).
   - Login with wrong password or unknown email -> uniform `401 Invalid email or password.`
   - Login with verified account -> `200 OK` and `Set-Cookie: token=...; HttpOnly`.
   - Call `GET http://localhost:5000/api/auth/me` (Postman automatically forwards cookie) -> `200 OK` returning `{ id, name, email, isEmailVerified }`.
   - Call `/api/auth/me` without cookie/token -> `401 Unauthorized`.
4. **Forgot & Reset Password:**
   - `POST /api/auth/forgot-password` with registered or unknown email -> `200 OK` generic message.
   - `POST /api/auth/verify-reset-otp` with 6-digit OTP -> `200 OK` with `resetToken`.
   - `POST /api/auth/reset-password` with `resetToken` + `newPassword` -> `200 OK`.
   - Confirm old password fails (`401`), prior `/api/auth/me` cookie is invalidated (`401`), and new password succeeds (`200`).

---

## 4. Team Integration Notes

- **User Schema (`backend/models/User.js`):** Exposes `name`, `email`, `password` (`select: false`), `isEmailVerified`, `isActive`, `tokenVersion`, `createdAt`, `updatedAt`.
- **Auth Middleware (`backend/middleware/authMiddleware.js`):** Import `{ protect }` to secure Member 2 and Member 3 routes; authenticated user details are attached to `req.user`.
- **Dashboard Redirect (`frontend/src/context/AuthContext.jsx` & `frontend/src/App.jsx`):** Set `VITE_DASHBOARD_ROUTE` (default `/dashboard`) and replace `DashboardIntegrationHandoff` in `frontend/src/App.jsx` with the team's Dashboard component.

---

## 5. Git Commands (`feature/auth`)

```bash
git checkout -b feature/auth
git status
git add .
git commit -m "feat(auth): implement Member 1 landing page, MERN auth, and Gmail OTP verification"
git push -u origin feature/auth
```

