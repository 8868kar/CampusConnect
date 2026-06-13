# CampusConnect Event Management Web App

## Overview

CampusConnect is a **MERN** (MongoDB, Express, React, Node.js) web application that allows a college community to:
- Browse upcoming events
- Register for events with a QR‑code ticket
- Manage events (admin) with live statistics
- Login via **manual email/password** or **Google OAuth**
- Get AI‑powered assistance for event queries (powered by OpenAI)

The UI features a modern glass‑morphic design, dark/light theme toggle, and responsive layout.

## Repository

- GitHub: https://github.com/8868kar/CampusConnect
- Default branch: `master`

## Prerequisites

- **Node.js** >= 18.x
- **npm** (comes with Node) or **yarn**
- **MongoDB** instance (local or Atlas)
- A **Google OAuth** client ID (for Google Sign‑In)
- (Optional) **OpenAI API key** for the AI chat feature

## Setup (Local Development)

1. **Clone the repo** (already done) and navigate to the project root.
   ```bash
   cd "C:/Users/Kartik/Desktop/Event-Management-Web-main (2)/Event-Management-Web-main"
   ```
2. **Create a `.env` file** in the `backend` folder (copy from `.env.example` if present) with the following variables:
   ```dotenv
   PORT=5000                 # Backend port (default 5000)
   MONGO_URI=mongodb://localhost:27017/campusconnect   # Adjust if using Atlas
   JWT_SECRET=your_jwt_secret_here
   GOOGLE_CLIENT_ID=your_google_client_id_here
   OPENAI_API_KEY=your_openai_api_key_here   # Optional, can be left empty
   ```
3. **Install dependencies** for both frontend and backend:
   ```bash
   # Backend
   cd backend
   npm install

   # Frontend
   cd ../frontend
   npm install
   ```
4. **Run the development servers** (the backend runs on `http://localhost:5000`, the frontend on `http://localhost:5173` by default):
   ```bash
   # In one terminal for backend
   cd backend
   npm run dev

   # In another terminal for frontend
   cd frontend
   npm run dev
   ```
   The UI will automatically open in the browser.

## Building for Production

```bash
# Build the frontend static assets
cd frontend
npm run build   # Generates `dist` folder

# Serve the built files with the backend (already configured)
cd ../backend
npm start       # Uses NODE_ENV=production, serves static files from `frontend/dist`
```

## Deployment Guide

1. **Choose a host** that supports Node.js (e.g., Render, Vercel, Railway, Fly.io).
2. **Add environment variables** on the hosting platform matching those in the `.env` file.
3. **Configure the GitHub repository** as the source for automatic deployments.
4. Ensure the platform runs `npm install` in both `backend` and `frontend` directories and uses the `npm start` script in `backend`.
5. Set up a **custom domain** with HTTPS (most hosts provide this automatically).

## Google Authentication Setup

- Go to the Google Cloud Console → APIs & Services → Credentials.
- Create an **OAuth 2.0 Client ID** (Web application).
- Add the authorized JavaScript origins (e.g., `http://localhost:5173` for local dev, `https://yourdomain.com` for production).
- Add the authorized redirect URI (e.g., `https://yourdomain.com` – the app uses the @react‑oauth/google library which handles the redirect internally).
- Put the client ID into `backend/.env` as `GOOGLE_CLIENT_ID`.

## OpenAI AI Assistant (Optional)

The frontend includes a tiny AI chat that answers event‑related questions. It uses the **OpenAI Chat Completion API**. Provide an API key in `backend/.env` as `OPENAI_API_KEY`. If you do not want this feature, leave the variable empty.

## License

This project is licensed under the MIT License.

---

**Enjoy managing campus events!** If you encounter any issues, feel free to open an issue on the GitHub repository.
