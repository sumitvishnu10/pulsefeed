# PulseFeed — Mini Social Post App (MERN)

A mobile-first full-stack social feed application built with **React**, **Vite**, **Material UI**, **Node.js**, **Express**, **MongoDB (Mongoose)**, and **Cloudinary**.

## Tech Stack

- **Frontend:** React 19, Vite, Material UI (`@mui/material`, `@mui/icons-material`), React Router
- **Backend:** Node.js, Express (ES modules), JWT (`jsonwebtoken`), `bcryptjs`, `multer` (in-memory upload), Cloudinary
- **Database:** MongoDB with Mongoose (`users` and `posts` collections only; likes and comments are embedded inside each post with `userId` and `username`)

## Features

- Email + password signup and login with bcrypt password hashing and JWT authentication
- Protected routes and authenticated session restoration (`/api/auth/me`)
- Create posts with text, image, or both (rejects empty posts)
- Direct image upload via Multer memory storage streamed to Cloudinary
- Newest-first paginated public feed (`GET /api/posts?page=1&limit=10`)
- Instant like/unlike and commenting, plus a "Liked by" modal and inline comment threads
- Mobile-first Material UI layout with sticky top bar, bottom navigation, skeleton loading, empty states, and central error handling

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/        # MongoDB connection (db.js) & Cloudinary config
│   │   ├── controllers/   # Auth, posts, likes/comments, health
│   │   ├── middleware/    # JWT auth guard, Multer upload, error handler
│   │   ├── models/        # User & Post Mongoose models
│   │   ├── routes/        # /api/auth, /api/posts, /api/health
│   │   ├── utils/         # Validation & AppError
│   │   ├── app.js         # Express app, CORS (CLIENT_URL), routes
│   │   └── server.js      # Entry point
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/           # Fetch wrapper reading VITE_API_URL
│   │   ├── components/    # TopBar, BottomNav, CreatePostCard, PostCard, etc.
│   │   ├── context/       # AuthContext & useAuth hook
│   │   ├── pages/         # Home, Login, Signup, NotFound
│   │   └── utils/         # Relative timestamp formatting
│   ├── vercel.json        # SPA rewrite rules for React Router
│   └── .env.example
└── package.json           # Root dev/lint/build scripts
```

## Local Setup

1. Install dependencies for root, backend, and frontend:

   ```bash
   npm install
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. Create environment files from the examples:
   - Copy `backend/.env.example` to `backend/.env` and fill in `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
   - Optionally copy `frontend/.env.example` to `frontend/.env` (`VITE_API_URL=/api` works out of the box with Vite's dev proxy).

3. Start both backend and frontend concurrently from the repository root:

   ```bash
   npm run dev
   ```

   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:5000`

## API Endpoints

- `GET /api/health` — Server and MongoDB connection status
- `POST /api/auth/signup` — Register a new user
- `POST /api/auth/login` — Authenticate and receive a JWT
- `GET /api/auth/me` — Get current authenticated user (Bearer token required)
- `GET /api/posts?page=1&limit=10` — Paginated public feed (newest first)
- `POST /api/posts` — Create a post (`multipart/form-data` with `text` and/or `image`, protected)
- `POST /api/posts/:id/like` — Toggle like on a post (protected)
- `POST /api/posts/:id/comments` — Add a comment to a post (protected)

## Deployment

### Backend (Render / Railway / Node Host)

- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start` (`node src/server.js`)
- **Environment Variables:**
  - `PORT` (provided automatically by most hosts, or `5000`)
  - `MONGO_URI` (MongoDB Atlas connection string)
  - `CLIENT_URL` (your deployed frontend URL, e.g. `https://your-app.vercel.app`)
  - `JWT_SECRET` (long random string)
  - `CLOUDINARY_CLOUD_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_API_SECRET`

### Frontend (Vercel)

- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL` = `https://your-backend-service.onrender.com/api`
- `frontend/vercel.json` rewrites all routes to `/index.html` so refreshing `/login` or `/signup` works without `404`.
