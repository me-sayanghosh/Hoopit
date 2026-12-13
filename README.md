# Hoopit

A full-stack URL shortener with click analytics, QR code generation, folder/tag organization, and IP geolocation mapping.

![Hoopit preview](./hoopit.png)

## Features

- **URL Management**: Shorten long URLs, set custom aliases, save drafts, archive links, and generate QR codes.
- **Organization**: Group links into folders and filter by tags.
- **Analytics**: Track total and unique clicks, device/browser/referrer breakdowns, hourly trends, and geographic click maps via Leaflet.
- **Authentication**: Email/password registration and login, Google OAuth, password reset via email code, and HTTP-only JWT cookies.

## Tech Stack

- **Backend**: Node.js, Express 5, MongoDB, Mongoose, `jsonwebtoken`, `geoip-lite`, `ua-parser-js`, `qrcode`, `nodemailer`, `google-auth-library`, `@google/generative-ai`
- **Frontend**: React 19, Vite, React Router 7, Tailwind CSS v4, Axios, `react-leaflet` / Leaflet, GSAP, `lucide-react`

## Project Structure

```text
Hoopit/
├── Backend/
│   ├── app.js
│   └── src/
│       ├── config/
│       ├── controller/
│       ├── dao/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── utils/
└── Frontend/
    ├── public/
    └── src/
        ├── api/
        ├── components/
        ├── pages/
        └── utils/
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/me-sayanghosh/Hoopit
cd Hoopit
```

### 2. Configure and start the backend

```bash
cd Backend
npm install
```

Create `Backend/.env` based on `Backend/.env.example`:

```bash
NODE_ENV=development
PORT=3000
MONGO_URI=your_mongodb_connection_string
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
GEMINI_API_KEY=your_gemini_api_key
MAIL_FROM="Hoopit <no-reply@example.com>"
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email
SMTP_PASS=your_app_password
```

Start the backend server:

```bash
npm run dev
```

### 3. Configure and start the frontend

```bash
cd ../Frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Available Scripts

| Workspace | Script | Description |
|---|---|---|
| Backend | `npm start` | Start Express server with Node.js |
| Backend | `npm run dev` | Start Express server with nodemon |
| Backend | `npm test` | Run backend tests |
| Frontend | `npm run dev` | Start Vite dev server |
| Frontend | `npm run build` | Build production bundle |
| Frontend | `npm run preview` | Preview production bundle |
| Frontend | `npm run lint` | Run ESLint |

## API Overview

### Authentication (`/api/auth`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Log in with email and password |
| `POST` | `/api/auth/google` | Sign in with Google OAuth |
| `POST` | `/api/auth/logout` | Clear auth cookie |
| `POST` | `/api/auth/forgot-password` | Request a password reset code |
| `POST` | `/api/auth/verify-reset-code` | Verify a password reset code |
| `POST` | `/api/auth/reset-password` | Reset password with verified code |
| `GET` | `/api/auth/me` | Get authenticated user profile |
| `PUT` | `/api/auth/me` | Update authenticated user profile |
| `DELETE` | `/api/auth/me` | Delete authenticated account |

### Short URLs & Analytics (`/api/create` and `/:id`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/create` | Create a short URL (optional custom alias, folder, tags, draft) |
| `POST` | `/api/create/suggest` | Generate AI metadata suggestions for a URL |
| `POST` | `/api/create/track-location` | Update coordinates on a recorded click event |
| `GET` | `/api/create/mine` | List active and draft links for current user |
| `GET` | `/api/create/archived` | List archived links for current user |
| `GET` | `/api/create/tags` | List tags and counts for current user |
| `GET` | `/api/create/tags/:tag` | List links matching a tag |
| `GET` | `/api/create/analytics` | Get aggregated analytics for current user |
| `GET` | `/api/create/analytics/:shortUrl` | Get analytics for a specific short code |
| `PATCH` | `/api/create/:id` | Update a short URL |
| `DELETE` | `/api/create/:id` | Delete a short URL |
| `POST` | `/api/create/:id/transfer` | Transfer link ownership |
| `GET` | `/:id` | Redirect to original URL and record click |

### Folders (`/api/folders`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/folders` | List folders for current user |
| `POST` | `/api/folders` | Create a new folder |
| `PUT` | `/api/folders/:id` | Update a folder |
| `DELETE` | `/api/folders/:id` | Delete a folder |

## Deployment Notes

- Set `NODE_ENV=production`, `APP_URL`, `FRONTEND_URL`, `MONGO_URI`, and `JWT_SECRET` in production.
- Configure `VITE_API_BASE_URL` and `VITE_GOOGLE_CLIENT_ID` in `Frontend/.env`.
