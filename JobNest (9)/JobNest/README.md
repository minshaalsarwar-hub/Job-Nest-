# 🌍 JobNest — Global Job Portal

React + Node.js + MongoDB + JWT + Gmail SMTP

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+ → https://nodejs.org
- MongoDB → https://www.mongodb.com/try/download/community

### 1. Setup Gmail (for email verification)

1. Go to → https://myaccount.google.com/security
2. Enable **2-Step Verification**
3. Go to → https://myaccount.google.com/apppasswords
4. App name: `JobNest` → Create → Copy the 16-char password
5. Open `server/.env` → paste into `GMAIL_APP_PASSWORD`

### 2. Install & Run

```bash
npm run install-all     # install all packages
npm run seed            # create admin account (re-run any time to reset)
npm run dev             # start server + client
```

Open → http://localhost:5173

---

## 🔗 URLs

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Homepage |
| http://localhost:5173/register | Register (3-step with email verify) |
| http://localhost:5173/login | Login |
| http://localhost:5173/admin-sunset-river | **Admin Panel (secret URL)** |

---

## 🔑 Admin Credentials

| Email | Password |
|-------|----------|
| admin@jobnest.com | Admin@JobNest2024! |

> Run `npm run seed` any time to reset admin password.

---

## 🔒 How Logout Works

1. Server: `refreshToken` in DB set to `''` → cookie can never refresh again
2. Server: httpOnly cookie cleared
3. Client: localStorage token removed
4. Client: hard redirect → all JS state reset

---

## 🛠 Commands

```bash
npm run install-all   # first time setup
npm run seed          # create/reset admin
npm run dev           # run everything
```
