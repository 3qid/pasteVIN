# pasteVIN

A full-stack VIN (Vehicle Identification Number) decoder app with search history, credits system, and vehicle information lookup.

## Tech Stack

- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express, Sequelize ORM
- **Database:** MySQL
- **Auth:** Email/Password + Google OAuth (JWT + cookies)
- **APIs:** NHTSA (VIN decode, safety ratings, recalls, complaints), CarImages (car photos)

## Features

- **VIN Decoding** — Paste a VIN to get year, make, model, engine, and more via NHTSA API
- **Vehicle Info** — Cascading Year → Make → Model dropdowns to browse NHTSA data
- **Car Images** — Automatic car photos via CarImages API
- **Search History** — Save and manage past VIN lookups with notes and favorites
- **Credits System** — Each VIN decode costs 1 credit (starts with 20)
- **Auth** — Email/password signup + Google Sign-In
- **Dark Mode** — Toggle between light and dark themes
- **Responsive** — Works on mobile, tablet, and desktop

## Quick Start

### Prerequisites

- Node.js v18+
- MySQL running locally

### 1. Database

```sql
CREATE DATABASE pastevin;
```

### 2. Server

```bash
cd server
cp .env.example .env    # edit with your credentials
npm install
npm start
```

Server runs on `http://localhost:3000`.

### 3. Client

```bash
cd client
cp .env.example .env    # edit with your Google Client ID
npm install
npm run dev
```

Client runs on `http://localhost:5173`.

## Docker

```bash
docker compose up --build
```

This starts the app on `http://localhost:3000` with a MySQL container.

## Deployment

### Railway

1. Push to GitHub
2. Create a new project on [Railway](https://railway.app)
3. Add a MySQL database plugin
4. Set environment variables:
   - `DATABASE_URL` — Railway provides this automatically
   - `JWT_SECRET` — Generate a random string
   - `CLIENT_URL` — Your Railway domain (e.g. `https://your-app.up.railway.app`)
   - `GOOGLE_CLIENT_ID` — Your Google OAuth client ID
5. Railway auto-deploys on push

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes (prod) | MySQL connection string |
| `JWT_SECRET` | Yes | Secret for JWT signing |
| `CLIENT_URL` | Yes | Frontend URL for CORS (comma-separated for multiple) |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID |
| `NODE_ENV` | No | Set to `production` in prod |
| `PORT` | No | Server port (default: 3000) |

## Scripts

| Command | Location | Description |
|---|---|---|
| `npm start` | root or server/ | Start Express server |
| `npm test` | server/ | Run Jest tests |
| `npm run dev` | client/ | Start Vite dev server |
| `npm run build` | client/ | Build for production |
| `npm run build` | root | Build client (for production) |
| `docker compose up` | root | Start with Docker |

## Project Structure

```
pasteVIN/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Navbar, ErrorBoundary, CarImage
│   │   ├── context/        # AuthContext, ToastContext, ThemeContext
│   │   ├── pages/          # Home, Login, Signup, Search, VehicleInfo, History, Profile, NotFound
│   │   └── api/            # Axios instance
│   └── index.html
├── server/                 # Express backend
│   ├── config/             # Database config
│   ├── controllers/        # Auth, API, NHTSA, History, Credits
│   ├── middleware/          # Auth, validation, rate limiting
│   ├── models/             # User, Vehicle, SearchHistory, CreditTransaction
│   ├── routes/             # Auth, API, NHTSA, History, Credits
│   └── __tests__/          # Jest tests
├── Dockerfile
├── docker-compose.yml
├── Procfile
└── README.md
```
