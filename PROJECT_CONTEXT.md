# Hoopit - Architecture Overview

Hoopit is a full-stack URL shortener with link organization (folders, tags, drafts, archives), QR code generation, and click analytics (device, browser, referrer, and IP-based geolocation).

## Tech Stack

- **Backend**: Node.js (ESM), Express 5, MongoDB with Mongoose, JWT (`jsonwebtoken`) + HTTP-only cookies, `geoip-lite`, `ua-parser-js`, `qrcode`, `nodemailer`, `google-auth-library`, `@google/generative-ai`.
- **Frontend**: React 19, Vite, React Router 7, Tailwind CSS v4 (`@tailwindcss/vite`), Axios, Leaflet / `react-leaflet`, GSAP, `lucide-react`, `@react-oauth/google`.

## Repository Layout

- `Backend/app.js`: Express entrypoint, CORS/cookie/auth middleware setup, API routes, and `GET /:id` short URL redirect handler.
- `Backend/src/config/`: Environment configuration (`cofig.js` -> `config.js`) and MongoDB connection (`mongo.config.js`).
- `Backend/src/models/`: Mongoose schemas (`user.model.js`, `shorturl.model.js`, `folder.model.js`).
- `Backend/src/dao/`: Persistence helpers (`user.dao.js`, `shortUrl.js`, `folder.js`).
- `Backend/src/services/`: Business logic (`auth.service.js`, `shortUrl.service.js`).
- `Backend/src/controller/`: HTTP route controllers (`auth.controller.js`, `shortUrl.controller.js`, `folder.controller.js`, `ai.controller.js`).
- `Backend/src/routes/`: Express routers mounted at `/api/auth`, `/api/create`, and `/api/folders`.
- `Backend/src/middleware/` & `Backend/src/utils/`: JWT auth, request attachment, email helper, and error handling.
- `Frontend/src/`: React application (`api/`, `components/`, `pages/`, `utils/`).

## Core API Surface

- **Auth (`/api/auth`)**: `POST /register`, `POST /login`, `POST /google`, `POST /logout`, `POST /forgot-password`, `POST /verify-reset-code`, `POST /reset-password`, `GET /me`, `PUT /me`, `DELETE /me`.
- **Links & Analytics (`/api/create`)**: `POST /`, `POST /suggest`, `POST /track-location`, `GET /mine`, `GET /analytics`, `GET /analytics/:shortUrl`, `PATCH /:id`, `DELETE /:id`, `POST /:id/transfer`, `GET /archived`, `GET /tags`, `GET /tags/:tag`.
- **Folders (`/api/folders`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`.
- **Redirect**: `GET /:id` resolves `ShortUrl.shortUrl` (or `customAlias`), records click metadata, and returns `302` to `originalUrl`.

## Data Models

- **User**: `name`, `email`, `password` (optional for Google OAuth), `googleId`, `authProvider` (`local` | `google`), avatar field, and password reset fields (`resetPasswordCodeHash`, `resetPasswordExpiresAt`).
- **ShortUrl**: `originalUrl`, `shortUrl`, `customAlias`, `user`, `title`, `description`, `folder`, `tags`, `comments`, `qrCodeUrl`, `isDraft`, `archived`, `clicks`, `uniqueClicks`, `uniqueVisitors`, and `clickEvents` (`clickedAt`, `visitorId`, `country`, `region`, `city`, `latitude`, `longitude`, `device`, `browser`, `referrer`).
- **Folder**: `name`, `description`, `owner`, `shortUrls` (refs to `ShortUrl`).
