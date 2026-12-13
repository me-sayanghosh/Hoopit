<div id="top" align="center">

# Hoopit

**Full-stack URL shortener with click analytics, QR code generation, folder & tag organization, and IP geolocation mapping.**

[![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?style=flat-square&logo=node.js&logoColor=white)](#tech-stack)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=flat-square&logo=express&logoColor=white)](#tech-stack)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](#tech-stack)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)](#tech-stack)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](#tech-stack)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=flat-square&logo=vite&logoColor=white)](#tech-stack)

[Overview](#overview) · [Features](#core-features) · [Architecture](#architecture) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Scripts](#scripts--testing) · [API Reference](#api-reference) · [Deployment](#pwa--deployment) · [Troubleshooting](#troubleshooting)

</div>

---

## Overview

Hoopit pairs a **Node.js + Express 5 + MongoDB** backend with a **React 19 + Vite + Tailwind CSS v4** frontend to turn long URLs into short, trackable links. It supports unauthenticated instant shortening (`/try-now`) as well as a full authenticated workspace with custom aliases, drafts, archives, folders, tags, QR codes, Gemini-assisted metadata suggestions, and real-time click analytics.

<div align="center">
  <img src="./hoopit.png" alt="Hoopit landing page and workspace preview" width="840" />
  <br />
  <sub>Hoopit — Paste, Short, and track all in one place</sub>
</div>

---

## Key Capabilities

| Area | What Hoopit Provides |
|---|---|
| **Link Management** | Shorten `http://`/`https://` URLs with 7-char `nanoid` codes or custom slugs, auto-save drafts on navigation away, archive/restore links, and duplicate or transfer ownership |
| **Organization** | Group links into folders (two-way synced with `Folder.shortUrls` and `ShortUrl.folder`), filter by tags (`/tags/:tag`), search, sort by date/clicks, and toggle between Comfortable & Compact table row density |
| **Analytics & Geo** | Total vs. unique clicks (`hoopit_visitor_id`), rolling 24-hour click buckets, creation growth bar chart, country/city/device/browser/referrer breakdowns, and interactive Leaflet click maps |
| **QR & Sharing** | Server-side QR data URL generation via `qrcode`, clipboard copy, Web Share API support, and prefilled WhatsApp / X / Facebook / LinkedIn / Email share links |
| **AI Assistance** | Authenticated, rate-limited Gemini (`gemini-2.5-flash-lite`) suggestions for `alias`, `tags`, `comments`, `title`, and `description` |
| **Auth & PWA** | `scrypt` password hashing, Google OAuth 2.0, 6-digit SMTP email password reset, HTTP-only JWT cookies + `Bearer` fallback, and installable PWA manifest + service worker |

---

## Core Features

### URL Lifecycle & Link Creation
- **Instant & Authenticated Creation**: Anonymous visitors can shorten links on `/try-now`, while signed-in users get custom aliases (`3–40` alphanumeric/hyphen/underscore characters), metadata (`title`, `description`, `comments`), tags, folders, and QR previews.
- **Keyboard Shortcut & Auto-Draft**: Pressing `C` anywhere in the dashboard jumps to `/create`. Leaving `/create` with an entered destination URL automatically persists a draft to your account via `isDraft: true` and notifies you via toast.
- **Edit, Duplicate, Archive & Delete**: Edit metadata or resume drafts later from `/drafts`, soft-archive links to `/archived` with undoable permanent deletion, or duplicate an existing link's configuration.

### Folders & Tags Organization
- **Synchronized Folders**: Create, rename, and delete folders on `/folders` and `/folders/new` (including quick folder creation directly from the link creation form without losing form state). `Folder.shortUrls` and `ShortUrl.folder` stay synchronized on create, update, move, transfer, and delete.
- **Tag Filtering**: Aggregate link counts per tag (`GET /api/create/tags`) and filter links by tag directly via `/tags` or `/tags/:tag`.

### QR Codes & Multi-Channel Sharing
- **Pre-generated QR Codes**: Every created link generates a `qrcode` data URL before saving so QR modals render immediately without third-party QR image dependencies.
- **Share Modal**: One-click clipboard copy, native Web Share API integration where supported, and direct share targets for WhatsApp, X, Facebook, LinkedIn, and email.

### Analytics & Geolocation Pipeline
- **Zero-Blocking Redirect Resolution**: `GET /:id` resolves geolocation synchronously from edge headers (`x-vercel-ip-*` / `cf-ipcountry` / `cf-iplatitude` / `cf-iplongitude`) first, then `geoip-lite` for public IPs (skipping localhost/private LAN ranges), avoiding external HTTP roundtrips during redirects.
- **Device, Browser & Referrer Parsing**: Extracts device category (`Desktop`, `Mobile`, `Tablet`, `Other`) and browser via `ua-parser-js`, plus normalized referrer hostnames.
- **Atomic Click Recording**: Uses `hoopit_visitor_id` HTTP-only cookies and atomic MongoDB updates (`$addToSet` + conditional `$inc` for `uniqueClicks`, plus `$slice: -5000` on `clickEvents`) to prevent concurrent race conditions and unbounded document growth.
- **Visualizations (`/analytics` & `/analytics/:shortUrl`)**: Rolling 24-hour chronological click timeline, creation growth bar chart (Day / Calendar Week views via `GrowthBarChart`), top country gauge (`ChannelGauge`), city/device/browser/referrer breakdowns, and an interactive Leaflet click map (`GeoMapView`).

### AI Metadata Suggestions
- **Supported Fields**: `POST /api/create/suggest` uses `@google/generative-ai` (`gemini-2.5-flash-lite`) to suggest values for `alias`, `tags`, `comments`, `title`, and `description` from a validated `http://`/`https://` destination URL.
- **Abuse & Rate-Limit Protection**: Protected by `authMiddleware` and a `10 requests / minute` per-user limiter; the frontend queues multi-field generation requests sequentially to avoid rate-limit spikes.

### Security & Authentication
- **Password Hashing (`scrypt`)**: Local passwords are salted with 16 random bytes and hashed via `crypto.scryptSync` on save, verified with `crypto.timingSafeEqual` (including transparent re-hashing for legacy records and strict rejection of passwordless login on Google OAuth accounts).
- **Google OAuth & Account Protection**: Verifies Google ID tokens (`google-auth-library`) with `email_verified === true` and blocks silent hijacking of existing `local` accounts.
- **Session & Cross-Site Cookies**: Issues 30-day JWTs via HTTP-only cookies (`Secure`, `SameSite=None`, `Partitioned` in production) plus `Authorization: Bearer` fallback for Safari ITP. Global `attachUser` resolves the user once per request and `authMiddleware` reuses `req.user` without duplicate DB queries.
- **Input Validation & Rate Limiting**: Enforces `http:`/`https:` protocol checks (`new URL`), slug regex + reserved path blocking (`api`, `health`, `auth`, `folders`, `create`, etc.), rate limiters on auth/reset/AI/tracking endpoints, and sanitized `5xx` error responses in production.

---

## Architecture

The backend follows a **Routes → Controllers → Services → DAOs → Mongoose Models** layering pattern, while the React SPA shares session and notification state via `AuthContext` and `ToastContext`.

```mermaid
flowchart LR
  subgraph Client["Frontend (React 19 + Vite)"]
    UI["Lazy-Loaded Pages & AppShell"]
    Ctx["AuthContext & ToastContext"]
    Axios["Axios Instance (JWT Bearer + 401 Interceptor)"]
    UI --> Ctx
    UI --> Axios
  end

  subgraph Server["Backend (Express 5)"]
    MW["CORS · Cookie Parser · attachUser · Rate Limiter"]
    Routes["/api/auth · /api/create · /api/folders · /:id"]
    Ctrl["Controllers (auth · shortUrl · folder · ai)"]
    Svc["Services (auth · shortUrl · folder)"]
    DAO["DAOs (user · shortUrl · folder)"]
    MW --> Routes --> Ctrl --> Svc --> DAO
  end

  subgraph Data["Persistence & External Services"]
    Mongo[("MongoDB (User · ShortUrl · Folder)")]
    OAuth["Google OAuth 2.0"]
    Gemini["Gemini 2.5 Flash Lite"]
    SMTP["Nodemailer SMTP"]
  end

  Axios --> MW
  DAO --> Mongo
  Svc --> OAuth
  Ctrl --> Gemini
  Svc --> SMTP
```

---

## Tech Stack

| Layer | Technology / Package | Role |
|---|---|---|
| **Backend Runtime & API** | Node.js (ESM), Express `^5.2.1` | HTTP server, routing, middleware, redirects |
| **Database & ODM** | MongoDB, Mongoose `^9.5.0` | Schemas, indexes, atomic click & folder updates |
| **Auth & Email** | `jsonwebtoken`, `google-auth-library`, `nodemailer`, Node `crypto` | JWT cookies, Google OAuth, SMTP reset codes, `scrypt` hashing |
| **Analytics & Utilities** | `geoip-lite`, `ua-parser-js`, `qrcode`, `nanoid` | IP geolocation, device/browser parsing, QR data URLs, short IDs |
| **AI Suggestions** | `@google/generative-ai` (`gemini-2.5-flash-lite`) | Metadata suggestions for links |
| **Frontend UI & Routing** | React `^19.2.5`, React Router `^7.15.1`, Vite `^8.0.10` | Lazy-loaded SPA views & bundling |
| **Styling & Motion** | Tailwind CSS `v4` (`@tailwindcss/vite`), GSAP `^3.15.0`, `lucide-react` | Responsive UI, hero timeline, toast springs, icons |
| **Maps & HTTP** | `leaflet` `^1.9.4`, `react-leaflet` `^5.0.0`, `axios` `^1.15.2` | Interactive click map and JWT/401 request interceptor |

---

## Repository Structure

```text
Hoopit/
├── Backend/
│   ├── app.js                         # Express app, CORS, health checks, and /:id redirect
│   ├── .env.example                   # Backend environment variable template
│   ├── src/
│   │   ├── config/                    # Cookie options (config.js) & MongoDB connection (mongo.config.js)
│   │   ├── controller/                # HTTP controllers (auth, shortUrl, folder, ai)
│   │   ├── dao/                       # MongoDB data access & atomic click tracking
│   │   ├── middleware/                # authMiddleware & in-memory rateLimit middleware
│   │   ├── models/                    # Mongoose schemas (User, ShortUrl, Folder)
│   │   ├── routes/                    # Express routers (/api/auth, /api/create, /api/folders)
│   │   ├── services/                  # Business logic, analytics aggregation & folder sync
│   │   └── utils/                     # JWT/URL helpers, attachUser, Nodemailer, error handling
│   └── tests/                         # Node test runner suites (auth, shortUrl, errorHandler)
└── Frontend/
    ├── index.html                     # Root HTML & service worker registration
    ├── vercel.json                    # SPA rewrite rules for Vercel
    ├── vite.config.js                 # Vite + React + Tailwind v4 + /api proxy config
    ├── public/                        # PWA manifest.json, sw.js, and SVG icons
    └── src/
        ├── api/                       # Axios API clients (shortUrl.api.js, user.api.js)
        ├── components/                # AppShell, forms, charts, Leaflet GeoMapView, modals, toast
        ├── context/                   # AuthContext & ToastContext providers
        ├── hooks/                     # useAuth, useToast, useGoogleAuthFlow
        ├── pages/                     # Route-level lazy-loaded pages
        └── utils/                     # axiosInstance, validation, formatters
```

---

## Frontend Routes & Pages

All route views are lazy-loaded via `React.lazy` in `Frontend/src/App.jsx`, and protected routes are gated by `ProtectedRoute`.

| Route | Access | Page Component | Purpose |
|---|---|---|---|
| `/` | Public | `HomePage` | Landing page with hero animations and feature overview |
| `/try-now` | Public | `TryNowPage` | Anonymous instant URL shortener with clipboard copy |
| `/login` | Public | `LoginPage` | Email/password & Google OAuth sign-in |
| `/register` | Public | `RegisterPage` | Account registration (credentials or Google OAuth) |
| `/forgot-password` | Public | `ForgotPasswordPage` | 3-step email code verification and password reset |
| `/dashboard` | Protected | `DashboardPage` | Searchable, filterable, paginated links & drafts workspace |
| `/create` | Protected | `CreateShortUrlPage` | Create, edit, or duplicate links with AI metadata generation |
| `/analytics` | Protected | `AnalyticsPage` | Aggregated click analytics, charts, and Leaflet map |
| `/analytics/:shortUrl` | Protected | `AnalyticsPage` | Per-link click analytics breakdown |
| `/folders` | Protected | `FoldersPage` | Manage folders and inspect assigned links |
| `/folders/new` | Protected | `CreateFolderPage` | Create/edit folders (plus quick creation mode from `/create`) |
| `/tags`, `/tags/:tag` | Protected | `TagsPage` | Browse tags and filter links by selected tag |
| `/drafts` | Protected | `DraftsPage` | Resume or delete saved link drafts |
| `/archived` | Protected | `ArchivePage` | Restore archived links or permanently delete with undo |
| `/profile` | Protected | `ProfilePage` | Update display name, log out, or permanently delete account |

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (built-in `node --test` and native `crypto.scryptSync` support; verified on `v24.19.0`)
- **npm** `10+`
- **MongoDB** (local instance or MongoDB Atlas connection string)

### 1. Clone the repository

```bash
git clone https://github.com/me-sayanghosh/Hoopit
cd Hoopit
```

### 2. Install and start the backend

```bash
cd Backend
cp .env.example .env
npm ci
npm run dev
```

The API server listens on `http://localhost:3000` (or `PORT` from `Backend/.env`). Verify with `GET http://localhost:3000/health`.

### 3. Install and start the frontend

```bash
cd ../Frontend
cp .env.example .env
npm ci
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Environment Variables

### Backend (`Backend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Enables production cookie flags (`Secure`, `SameSite=None`, `Partitioned`), strict CORS, and sanitized `500` errors when set to `production` |
| `PORT` | No | `3000` | Port the Express server binds to |
| `MONGO_URI` | **Yes** | — | MongoDB connection string |
| `JWT_SECRET` | **Yes** | — | Secret key used to sign and verify 30-day JWTs |
| `APP_URL` | Recommended | — | Public backend base URL (no trailing slash required; e.g. `http://localhost:3000`) used to build full short links and QR codes |
| `FRONTEND_URL` | Recommended | — | Frontend origin allowed by CORS in all environments (e.g. `http://localhost:5173`) |
| `GOOGLE_CLIENT_ID` | Optional | — | Google OAuth 2.0 Client ID for `POST /api/auth/google` |
| `GEMINI_API_KEY` | Optional | — | Google Gemini API key for `POST /api/create/suggest` (`503` if unset) |
| `SMTP_HOST` | Optional | — | SMTP host for password reset emails (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | Optional | — | SMTP port (e.g. `587`; `465` forces TLS) |
| `SMTP_SECURE` | Optional | `false` | Set `true` for implicit TLS |
| `SMTP_USER` | Optional | — | SMTP authentication username |
| `SMTP_PASS` | Optional | — | SMTP authentication password / app password |
| `MAIL_FROM` | Optional | `SMTP_USER` | Sender address for password reset emails |

### Frontend (`Frontend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | Recommended | `http://localhost:3000` (dev) / `https://hoopit.onrender.com` (prod) | Backend API origin used by Axios (`Frontend/src/utils/axiosInstance.js`) |
| `VITE_GOOGLE_CLIENT_ID` | Optional | `""` | Google OAuth 2.0 Client ID passed to `<GoogleOAuthProvider>` in `main.jsx` |

> **Local Dev Proxy:** `Frontend/vite.config.js` proxies `/api` requests to `http://localhost:3000` when running `npm run dev`. In local development, you can point `VITE_API_BASE_URL` at `http://localhost:3000` (matching `APP_URL` and `FRONTEND_URL`).

---

## Scripts & Testing

| Workspace | Command | Description |
|---|---|---|
| `Backend/` | `npm start` | Start the Express server (`node app.js`) |
| `Backend/` | `npm run dev` | Start the Express server with `nodemon` auto-reload |
| `Backend/` | `npm test` | Run backend unit tests via Node's built-in test runner (`node --test`) |
| `Backend/` | `npm run check` | Syntax-check `app.js` and every file under `Backend/src/` |
| `Frontend/` | `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `Frontend/` | `npm run build` | Build optimized production bundle to `Frontend/dist/` |
| `Frontend/` | `npm run preview` | Serve the production build locally |
| `Frontend/` | `npm run lint` | Run ESLint across `Frontend/` |

### Backend Test Coverage (`Backend/tests/`)

- **`auth.test.js`**: `scrypt` password hashing & verification, OAuth passwordless-login rejection, legacy plaintext password upgrade flag, cookie/`Bearer` token extraction, and single-lookup `authMiddleware` reuse.
- **`shortUrl.test.js`**: `http:`/`https:` URL validation, slug format and reserved-path checks, `buildFullShortUrl` slash normalization, and `buildAnalytics` 24-hour rolling bucket aggregation.
- **`errorHandler.test.js`**: Normalization of Mongoose `CastError`, `ValidationError`, duplicate key (`11000`), and production `5xx` message sanitization.

---

## API Reference

> Protected endpoints accept either an HTTP-only `token` cookie or an `Authorization: Bearer <jwt>` header.

### Health & Authentication (`/api/auth`)

| Method | Endpoint | Auth | Rate Limit | Request / Notes |
|---|---|---|---|---|
| `GET` | `/` | Public | — | Service status banner (`200`) |
| `GET` | `/health` | Public | — | Health check (`200`) |
| `POST` | `/api/auth/register` | Public | `30 / 15m` | `{ name, email, password }` → sets cookie & returns `{ message, token }` (`201`) |
| `POST` | `/api/auth/login` | Public | `30 / 15m` | `{ email, password }` → sets cookie & returns `{ message, token }` (`200`) |
| `POST` | `/api/auth/google` | Public | `30 / 15m` | `{ credential }` (Google ID token) → sets cookie & returns `{ message, token }` (`200`) |
| `POST` | `/api/auth/logout` | Public | — | Clears `token` cookie (`200`) |
| `POST` | `/api/auth/forgot-password` | Public | `10 / 15m` | `{ email }` → sends 6-digit reset code via SMTP (`200`, or `503` if SMTP unset) |
| `POST` | `/api/auth/verify-reset-code` | Public | `10 / 15m` | `{ email, code }` → verifies 6-digit reset code (`200`) |
| `POST` | `/api/auth/reset-password` | Public | `10 / 15m` | `{ email, code, password }` → updates hashed password (`200`) |
| `GET` | `/api/auth/me` | Required | — | Returns `{ user: { id, name, email, avatar } }` (`200`) |
| `PUT` | `/api/auth/me` | Required | — | `{ name }` → updates display name (`200`) |
| `DELETE` | `/api/auth/me` | Required | — | Permanently deletes account and clears auth cookie (`200`) |

### Short URLs, Analytics, AI & Redirect (`/api/create`, `/:id`)

| Method | Endpoint | Auth | Rate Limit | Request / Notes |
|---|---|---|---|---|
| `POST` | `/api/create` | Optional | — | `{ url, slug?, customAlias?, tags?, comments?, title?, description?, folder?, isDraft? }` → validates `http:`/`https:` URL & slug, returns `{ shortUrl, qrCodeUrl }` (`201`) |
| `POST` | `/api/create/suggest` | Required | `10 / 1m` | `{ url, field }` (`alias`, `tags`, `comments`, `title`, `description`) → returns `{ suggestion }` (`200`) |
| `POST` | `/api/create/track-location` | Public | `30 / 1m` | `{ shortUrl, latitude, longitude, visitorId? }` → updates coordinates on latest matching click event (`200`) |
| `GET` | `/api/create/mine` | Required | — | Returns `{ urls, drafts }` for the authenticated user (`200`) |
| `GET` | `/api/create/archived` | Required | — | Returns `{ urls }` of archived links (`200`) |
| `GET` | `/api/create/tags` | Required | — | Returns `{ tags: [{ tag, count }] }` (`200`) |
| `GET` | `/api/create/tags/:tag` | Required | — | Returns `{ urls }` matching `:tag` (`200`) |
| `GET` | `/api/create/analytics` | Required | — | Returns aggregated click, geo, device, browser, referrer, and 24h timeline metrics (`200`) |
| `GET` | `/api/create/analytics/:shortUrl` | Required | — | Returns analytics scoped to a single owned short code (`200` or `404`) |
| `PATCH` | `/api/create/:id` | Required | — | Updates allowed fields (`originalUrl`, `alias`, `title`, `description`, `folder`, `tags`, `comments`, `qrCodeUrl`, `archived`, `isDraft`) (`200`) |
| `DELETE` | `/api/create/:id` | Required | — | Deletes owned link and syncs folder membership (`200`) |
| `POST` | `/api/create/:id/transfer` | Required | — | `{ email }` → transfers link ownership to target user (`200`) |
| `GET` | `/:id` | Public | — | Records click metadata (`hoopit_visitor_id`, geo, UA, referrer) and redirects `302` to `originalUrl` |

### Folders (`/api/folders`)

| Method | Endpoint | Auth | Request / Notes |
|---|---|---|---|
| `GET` | `/api/folders` | Required | Lists all folders owned by the user with populated `shortUrls` (`200`) |
| `POST` | `/api/folders` | Required | `{ name, description?, shortUrlIds? }` → creates folder and sets `ShortUrl.folder` (`201`) |
| `PUT` | `/api/folders/:id` | Required | `{ name, description?, shortUrlIds? }` → updates folder and syncs link assignments (`200`) |
| `DELETE` | `/api/folders/:id` | Required | Deletes folder and clears `ShortUrl.folder` on assigned links (`200`) |

<details>
<summary>Example request &amp; response payloads</summary>

**`POST /api/create` — Request**
```json
{
  "url": "https://example.com/launch-post",
  "slug": "launch-26",
  "tags": ["launch", "blog"],
  "folder": "Marketing",
  "title": "Product Launch Post"
}
```

**`POST /api/create` — Response (`201 Created`)**
```json
{
  "shortUrl": "http://localhost:3000/launch-26",
  "qrCodeUrl": "data:image/png;base64,..."
}
```

**`GET /api/create/analytics`**
```json
{
  "totalUrls": 4,
  "totalClicks": 128,
  "uniqueClicks": 94,
  "averageClicks": 32,
  "realtimeClicks": [{ "label": "14:00", "value": 9 }],
  "topReferrers": [{ "label": "Direct", "value": 80 }],
  "trafficByCountry": [{ "label": "United States", "value": 64 }],
  "trafficByCity": [{ "label": "New York, NY", "value": 31 }],
  "trafficByDevice": [{ "label": "Desktop", "value": 85 }],
  "trafficByBrowser": [{ "label": "Chrome", "value": 72 }],
  "clickMapPoints": [
    {
      "shortUrl": "launch-26",
      "city": "New York",
      "region": "NY",
      "country": "United States",
      "latitude": 40.7128,
      "longitude": -74.006,
      "device": "Desktop",
      "clickedAt": "2026-06-10T14:20:00.000Z"
    }
  ]
}
```

</details>

---

## Data Models

| Model | Key Fields | Indexes & Notes |
|---|---|---|
| **`User`** | `name`, `email`, `password` (`scrypt` hash), `googleId`, `authProvider` (`local` \| `google`), `avatar`, `passwordResetCodeHash`, `passwordResetCodeExpires`, `passwordResetVerified` | Unique `email`; sparse unique `googleId`; Gravatar default `avatar`; legacy `avater` read fallback supported in auth responses |
| **`ShortUrl`** | `originalUrl`, `shortUrl`, `alias`, `user`, `title`, `description`, `folder`, `tags`, `comments`, `qrCodeUrl`, `clicks`, `uniqueClicks`, `uniqueVisitors`, `lastClickedAt`, `clickEvents[]`, `archived`, `isDraft` | Unique `shortUrl`; compound index `{ user: 1, archived: 1, isDraft: 1, createdAt: -1 }`; `clickEvents` capped via `$slice: -5000` |
| **`Folder`** | `name`, `description`, `owner`, `shortUrls[]` (`ObjectId` refs to `ShortUrl`), `timestamps` | Unique compound index `{ owner: 1, name: 1 }`; `folder.service.js` keeps `Folder.shortUrls` and `ShortUrl.folder` synchronized |

---

## PWA & Deployment

### Progressive Web App (`Frontend/public/`)
- **Manifest (`manifest.json`)**: Configures standalone installability (`HoopIt`), theme color (`#1c1c2e`), and SVG icons (`192x192`, `512x512`, and maskable).
- **Service Worker (`sw.js`)**: Precaches `/`, `/favicon.svg`, and `/manifest.json`, uses **network-first** caching for `/api/*` requests, and **cache-first** with background refresh for static assets (gracefully falling back when offline).

### Production Deployment Checklist
1. **Backend (`Backend/`)**:
   - Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `APP_URL`, and `FRONTEND_URL` (no trailing slash).
   - Express configures `app.set('trust proxy', true)` so client IPs and `x-vercel-ip-*` / `cf-*` geolocation headers work behind reverse proxies.
   - In production, `localhost` CORS origins are disabled; only `FRONTEND_URL` is allowed, and auth cookies automatically use `secure: true`, `sameSite: 'none'`, and `partitioned: true` (CHIPS).
2. **Frontend (`Frontend/`)**:
   - Deploy static output (`npm run build` → `Frontend/dist/`). `Frontend/vercel.json` rewrites non-file routes to `/index.html` for React Router SPA navigation.
   - Set `VITE_API_BASE_URL` to your deployed backend URL and `VITE_GOOGLE_CLIENT_ID` if Google sign-in is enabled.

---

## Troubleshooting

| Symptom | Likely Cause & Fix |
|---|---|
| `Not allowed by CORS` in production | Verify `FRONTEND_URL` in `Backend/.env` matches the deployed frontend origin (scheme + host, no trailing slash). |
| `503 Email service is not configured` on password reset | Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` in `Backend/.env`. |
| `503 AI services are not configured` on AI Generate | Set `GEMINI_API_KEY` in `Backend/.env`. |
| Map shows `"No coordinate data is available yet"` | Localhost/private LAN IPs resolve to `Unknown` (`null` coordinates); test behind a proxy providing `x-vercel-ip-*`/`cf-*` headers or from a public IP. |
| Google sign-in button missing or disabled | Set `VITE_GOOGLE_CLIENT_ID` in `Frontend/.env` and matching `GOOGLE_CLIENT_ID` in `Backend/.env`. |

---

## Contributing

1. Keep backend changes aligned with the **routes → controller → service → dao → model** layering.
2. Run backend checks and tests (`cd Backend && npm test && npm run check`) and frontend lint/build (`cd Frontend && npm run lint && npm run build`) before opening a PR.

---

<div align="center">

Built by [Sayan Ghosh](https://github.com/me-sayanghosh) · [Back to top](#top)

</div>
