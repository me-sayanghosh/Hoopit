# Location Tracking Guide

## Overview
Click analytics records visitor country, region, city, coordinates, device, browser, and referrer on each redirect (`GET /:id`) and optionally accepts coordinate updates via `POST /api/create/track-location`.

## How Click Geolocation Works

1. **Edge Geo Headers (Primary)**
   - Reads platform headers when deployed behind Vercel or Cloudflare:
     - `x-vercel-ip-country` / `cf-ipcountry`
     - `x-vercel-ip-country-region`
     - `x-vercel-ip-city`
     - `x-vercel-ip-latitude` / `cf-iplatitude`
     - `x-vercel-ip-longitude` / `cf-iplongitude`

2. **IP Geolocation Fallback**
   - Extracts client IP from `x-forwarded-for` or `req.ip`.
   - Resolves non-local public IPs using `geoip-lite` (returning `Unknown` and `null` coordinates for localhost or private LAN ranges).

3. **Coordinate Update Endpoint (Optional)**
   - External landing pages or clients can submit coordinates for an existing click event using `POST /api/create/track-location`.

## API Endpoints

### `POST /api/create/track-location`
Updates `latitude` and `longitude` on the most recent click event (optionally matched by `visitorId`).

Request body:
```json
{
  "shortUrl": "abc123",
  "latitude": 40.7128,
  "longitude": -74.006,
  "visitorId": "optional-visitor-uuid"
}
```

Response (`200 OK`):
```json
{
  "success": true,
  "message": "Location recorded",
  "updated": true
}
```

### `GET /api/create/analytics`
Authenticated endpoint returning aggregated analytics across the signed-in user's links, including `clickMapPoints`:
```json
{
  "clickMapPoints": [
    {
      "latitude": 40.7128,
      "longitude": -74.006,
      "city": "New York",
      "region": "NY",
      "country": "US",
      "device": "Desktop",
      "clickedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

## Stored Click Event Fields

Each recorded click event in `ShortUrl.clickEvents` stores:
- `clickedAt` (Date)
- `visitorId` (String)
- `country`, `region`, `city` (Strings, default `'Unknown'`)
- `latitude`, `longitude` (Numbers or `null`)
- `device`, `browser`, `referrer` (Strings)
