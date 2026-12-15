# CreativeFlow

CreativeFlow is a role-based workflow platform for social media teams that manages the end-to-end lifecycle of a creative asset—from brief creation and reference gathering to design submission, multi-stage review, and final approval.

## Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Axios, Context API
- **Backend:** Node.js (`>=20`), Express, Mongoose, Zod, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Database:** MongoDB Atlas

## Folder Structure

```text
creativeflow/
├── client/
│   ├── public/
│   │   └── _redirects          # Netlify SPA fallback
│   ├── src/
│   │   ├── api/                # Axios instance + API modules
│   │   ├── components/         # AppLayout, Navbar, StatusBadge, Modal, TaskCard, ReferenceList, CreativeList, HistoryTimeline
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── pages/
│   │   │   ├── admin/          # AdminDashboard, AdminTaskDetail
│   │   │   ├── auth/           # LoginPage
│   │   │   ├── designer/       # DesignerDashboard, DesignerTaskDetail
│   │   │   ├── sme/            # SmeDashboard, SmeTaskDetail
│   │   │   ├── NotAuthorizedPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── routes/             # ProtectedRoute, RoleRoute
│   │   ├── utils/              # rolePaths
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json             # Vercel SPA rewrite
│   └── vite.config.js
├── server/
│   ├── config/                 # db.js, env.js
│   ├── controllers/            # authController, taskController, userController
│   ├── middleware/             # auth, role, validate, sanitize, errorHandler
│   ├── models/                 # User, Task
│   ├── routes/                 # authRoutes, taskRoutes, userRoutes
│   ├── seed/                   # seedUsers.js
│   ├── services/               # workflowService.js (central state machine)
│   ├── tests/                  # node --test + supertest suites
│   ├── .env.example
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
└── package.json
```

## Seeded Role Logins

| Role | Email | Password | Panel Route |
|---|---|---|---|
| **Admin** (`ADMIN`) | `admin@test.com` | `Admin@123` | `/admin` |
| **SME** (`SME`) | `sme@test.com` | `Sme@123` | `/sme` |
| **Designer** (`DES`) | `des@test.com` | `Des@123` | `/designer` |

## Environment Variables

### Server (`server/.env`)

| Variable | Required | Example |
|---|---|---|
| `PORT` | No (default `5000`) | `5000` |
| `NODE_ENV` | No | `development` / `production` |
| `MONGO_URI` | Yes | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/creativeflow?retryWrites=true&w=majority` |
| `JWT_SECRET` | Yes | Long random secret string |
| `JWT_EXPIRES_IN` | No (default `1d`) | `1d` |
| `CLIENT_URL` | Yes in prod | `http://localhost:5173` (comma-separated for multiple origins) |

### Client (`client/.env`)

| Variable | Required | Example |
|---|---|---|
| `VITE_API_URL` | Yes in prod | `http://localhost:5000/api` |

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
2. Copy environment templates:
   - `server/.env.example` → `server/.env` (fill in `MONGO_URI` and `JWT_SECRET`)
   - `client/.env.example` → `client/.env`
3. Seed the three default role users (idempotent, safe to re-run):
   ```bash
   npm run seed
   ```
4. Start backend and frontend in separate terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
5. Open `http://localhost:5173` in your browser.

## Testing & Build

```bash
npm run test:server
npm run build:client
npm run lint
npm run format:check
```

## Deployment Steps

### 1. Database (MongoDB Atlas)
- Create a cluster, database user, and Network Access allowlist (or cloud provider IPs).
- Copy the connection string including `/creativeflow?retryWrites=true&w=majority`.

### 2. Backend (Render or Railway)
- Set **Root Directory** to `server`.
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- Set environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, `CLIENT_URL=https://<your-frontend-domain>`.
- Run the seed script once against production: `node seed/seedUsers.js`.

### 3. Frontend (Vercel or Netlify)
- Set **Root Directory** to `client`.
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- Set environment variable: `VITE_API_URL=https://<your-backend-domain>/api`.
- SPA routing fallback is configured via `client/vercel.json` (Vercel) and `client/public/_redirects` (Netlify).
