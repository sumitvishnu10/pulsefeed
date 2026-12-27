# PulseFeed

A mobile-first mini social media web application built with the MERN stack and Material UI.

## Features

- **Authentication**: Email + password signup and login (`bcryptjs` password hashing, JWT bearer auth, protected routes).
- **Posts & Media**: Create posts with text, Cloudinary-hosted image uploads (`multer` memory storage, images only up to 5 MB), or both; view individual post details at `/post/:id`; delete own posts with confirmation.
- **Feed & Discovery**:
  - Public feed tabs: **All Posts**, **Trending** (active 24h boosted posts first, then engagement score `likes + 2 * comments + 2 * shares` over the last 7 days), **Following**, **Most Liked**, and **Most Commented**.
  - **Cursor-based pagination** (`10` posts per page, capped on the server) for chronological feeds (`All Posts`, `Following`, `userId`, `likedBy`) and stable tie-broken sorting (`_id: -1`) for ranked feeds and saved posts.
  - Client-side quick search across loaded posts by username, display name, or post text.
  - **Suggested for you** horizontal user cards with Follow and dismiss actions.
- **Engagement**:
  - Like / unlike posts with optimistic UI updates and a list of users who liked each post.
  - Inline comments with author links and relative/full timestamps.
  - Share posts via Web Share API (or clipboard fallback) with server-tracked share counts.
  - **Boost**: Author-only 24-hour boost (one active boost per user at a time, enforced on the server).
  - **Post Action Bottom Sheet**: Save / Unsave posts, Post Details modal, Copy Link, Report post (`Spam`, `Abuse`, `Inappropriate`, `Other`, one per user per post on others' posts), Boost, and Delete.
- **Profiles**:
  - Own profile (`/profile`) and public user profiles (`/user/:id`) with banner, avatar, display name, `@username`, bio, join date, follower/following counts, Follow/Unfollow toggle, and post tabs (**My Posts / Posts**, **Liked**, and **Saved** on own profile).
  - Editable profile dialog to update display name, bio, avatar, and banner (uploaded to Cloudinary).
- **Responsive UI & Media**:
  - Material UI v7 + centralized theme tokens (`420px` centered app column, soft `20px` cards & images, `16px` inputs, `Oswald` headings + `Inter` body text, segmented tabs with sliding active pill, curved burgundy profile header, and floating bottom navigation).
  - Fixed `420px`-column pattern background (`public/bg-light.jpg` with 60% overlay) and burgundy panel texture (`public/bg-burgundy.jpg`), compressed under 200 KB.
  - Lazy-loaded images and Cloudinary transformation parameters (`f_auto,q_auto` + responsive widths) for feed images, avatars, and banners.

## Tech Stack

- **Frontend**: React 19, Vite, React Router, Material UI (`@mui/material`, `@mui/icons-material`) — zero TailwindCSS.
- **Backend**: Node.js, Express (ES modules), Multer, Cloudinary SDK, `bcryptjs`, `jsonwebtoken`.
- **Database**: MongoDB with Mongoose (`users` and `posts` collections only; likes, comments, and reports are embedded in `posts`).

## Environment Variables

Do **not** commit real `.env` files. Use `.env.example` templates in `backend/` and `frontend/`.

### Backend (`backend/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | Express server port (defaults to `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS (comma-separated supported) |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Frontend (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base API URL (`/api` in local Vite dev with proxy, or deployed backend URL in production) |

## Setup & Scripts

1. Install dependencies in the root, `backend/`, and `frontend/`:

   ```bash
   npm install
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. Copy environment templates and fill in your credentials:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. Run both servers in development:

   ```bash
   npm run dev
   ```

4. Useful workspace commands:

   ```bash
   npm run build         # Production Vite build (frontend)
   npm run lint          # ESLint checks (backend + frontend)
   npm run format        # Format code with Prettier
   npm run format:check  # Verify formatting
   npm --prefix backend start  # Production backend start (node src/server.js)
   ```

## API Routes

All routes below are mounted under `/api`.

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server and MongoDB connection status |

### Auth (`/api/auth`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | Public | Register user (`username`, `email`, `password`) and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`) and return JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user summary |

### Users (`/api/users`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/users/suggestions` | Bearer JWT | List up to 10 suggested users not yet followed |
| `GET` | `/api/users/:id` | Bearer JWT | Get user profile by ID or username (`email` omitted for others) |
| `PATCH` | `/api/users/me` | Bearer JWT | Update own `displayName`, `bio`, `avatar`, and `banner` |
| `POST` | `/api/users/:id/follow` | Bearer JWT | Toggle follow/unfollow for another user |

### Posts (`/api/posts`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/posts` | Optional JWT (`following` & `saved` require JWT) | Paginated posts (`limit` capped at `10`). Supports `tab=all \| trending \| following \| most_liked \| most_commented \| saved`, `userId`, `likedBy`, `cursor`, and `page` |
| `GET` | `/api/posts/:id` | Public | Fetch single post by ID |
| `POST` | `/api/posts` | Bearer JWT | Create post (`text` and/or `image` file field) |
| `DELETE` | `/api/posts/:id` | Bearer JWT | Delete own post |
| `POST` | `/api/posts/:id/like` | Bearer JWT | Toggle like on a post |
| `POST` | `/api/posts/:id/comments` | Bearer JWT | Add a non-empty comment to a post |
| `POST` | `/api/posts/:id/share` | Bearer JWT | Increment share count after share/copy succeeds |
| `POST` | `/api/posts/:id/boost` | Bearer JWT | Boost own post for 24h (max one active boost per user) |
| `POST` | `/api/posts/:id/save` | Bearer JWT | Save or unsave a post in user's `savedPosts` |
| `POST` | `/api/posts/:id/report` | Bearer JWT | Report another user's post (`Spam`, `Abuse`, `Inappropriate`, `Other`) |
