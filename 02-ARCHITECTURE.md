# CreativeFlow: System Architecture

## 1. Architecture Style
Three-tier web application: React SPA, REST API (Node/Express), MongoDB. Stateless API using JWT.

```
 ┌──────────────┐   HTTPS/JSON    ┌───────────────────┐    Mongoose    ┌───────────┐
 │  React SPA   │ ──────────────▶ │  Express REST API │ ─────────────▶ │  MongoDB  │
 │ (Vite, RRv6) │ ◀────────────── │  Auth + RBAC +    │ ◀───────────── │  (Atlas)  │
 └──────────────┘                 │  Workflow Service │                └───────────┘
                                  └───────────────────┘
```

## 2. Tech Stack
| Layer | Choice |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, Context API |
| Backend | Node.js, Express |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT, bcryptjs |
| Validation | express-validator or Zod |
| Hosting | Frontend: Vercel/Netlify; Backend: Render/Railway; DB: Atlas |
| Language | JavaScript (ES6+) |

## 3. Folder Structure
```
creativeflow/
├── client/
│   └── src/
│       ├── api/            # axios instance + API modules
│       ├── context/        # AuthContext
│       ├── components/     # shared UI (Navbar, StatusBadge, Modal, TaskCard)
│       ├── pages/
│       │   ├── auth/       # Login
│       │   ├── admin/
│       │   ├── sme/
│       │   └── designer/
│       ├── routes/         # ProtectedRoute, RoleRoute
│       └── App.jsx
└── server/
    ├── config/             # db.js, env
    ├── models/             # User, Task, Submission
    ├── controllers/
    ├── services/           # workflowService.js (state machine)
    ├── middleware/         # auth, role, error handler
    ├── routes/
    ├── seed/               # seedUsers.js
    └── server.js
```

## 4. Data Models

### User
| Field | Type | Notes |
|---|---|---|
| name | String | |
| email | String | unique, lowercase |
| password | String | bcrypt hash, `select: false` |
| role | Enum | `ADMIN` / `SME` / `DES` |
| isActive | Boolean | default true |

### Task
| Field | Type | Notes |
|---|---|---|
| title, description | String | |
| createdBy | ObjectId → User | Admin |
| assignedSME | ObjectId → User | |
| assignedDesigner | ObjectId → User | set after reference approval |
| status | Enum | see PRD lifecycle |
| references | [Reference] | `{ type: image/video/link, url, note }` |
| referenceRejectionReason | String | latest |
| creatives | [Creative] | `{ type, url, note, version, submittedAt }` |
| smeRejectionReason | String | latest |
| adminRejectionReason | String | latest |
| history | [HistoryEntry] | `{ from, to, actor, reason, at }` |
| completedAt | Date | |

Indexes: `status`, `assignedSME`, `assignedDesigner`.

## 5. API Design
Base: `/api`

### Auth
| Method | Route | Access |
|---|---|---|
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |

### Users
| Method | Route | Access |
|---|---|---|
| GET | `/users?role=SME\|DES` | Admin |
| POST | `/users` | Admin |
| PATCH | `/users/:id` | Admin |

### Tasks
| Method | Route | Access | Transition |
|---|---|---|---|
| POST | `/tasks` | Admin | → CREATED |
| GET | `/tasks` | All (scoped by role) | |
| GET | `/tasks/:id` | Assigned users / Admin | |
| PUT | `/tasks/:id/references` | SME | edit references |
| POST | `/tasks/:id/references/submit` | SME | → REFERENCE_SUBMITTED |
| POST | `/tasks/:id/references/review` | Admin | → REFERENCE_APPROVED / REFERENCE_REJECTED |
| POST | `/tasks/:id/assign-designer` | Admin | → DESIGN_IN_PROGRESS |
| POST | `/tasks/:id/creative/submit` | Designer | → DESIGN_SUBMITTED |
| POST | `/tasks/:id/creative/sme-review` | SME | → SME_APPROVED / DESIGN_REJECTED_BY_SME |
| POST | `/tasks/:id/creative/admin-review` | Admin | → COMPLETED / DESIGN_REJECTED_BY_ADMIN |

Review endpoints take `{ decision: "APPROVE" | "REJECT", reason }`. `reason` is required on REJECT.

## 6. Authentication & Authorization Flow
1. Client posts credentials to `/auth/login`.
2. Server verifies bcrypt hash, returns JWT (payload: `id`, `role`) plus user object.
3. Client stores token and attaches `Authorization: Bearer <token>` via Axios interceptor.
4. `authMiddleware` verifies the token; `roleMiddleware(...roles)` gates routes.
5. Controllers additionally check ownership (e.g., an SME can only act on tasks assigned to them).
6. Frontend `ProtectedRoute` / `RoleRoute` redirect unauthorized users.

## 7. Workflow Engine (State Machine)
All transitions live in `services/workflowService.js`.

```js
const TRANSITIONS = {
  REFERENCE_SUBMITTED:  { actor: 'ADMIN', allowed: ['REFERENCE_APPROVED', 'REFERENCE_REJECTED'] },
  REFERENCE_APPROVED:   { actor: 'ADMIN', allowed: ['DESIGN_IN_PROGRESS'] },
  DESIGN_SUBMITTED:     { actor: 'SME',   allowed: ['SME_APPROVED', 'DESIGN_REJECTED_BY_SME'] },
  SME_APPROVED:         { actor: 'ADMIN', allowed: ['COMPLETED', 'DESIGN_REJECTED_BY_ADMIN'] },
  // ...
};
```
Each call validates: current status, actor role, ownership, and required reason. On success it updates status and appends to `history`.

## 8. Error Handling
- Central error middleware returns `{ success: false, message, code }`.
- HTTP codes: 400 validation, 401 unauthenticated, 403 forbidden, 404 missing, 409 invalid transition.

## 9. Security
- bcrypt (cost 10+), JWT expiry (e.g., 1d), `helmet`, CORS allowlist, rate limiting on login, input sanitization, secrets in env vars only.

## 10. Deployment
| Component | Platform | Config |
|---|---|---|
| DB | MongoDB Atlas | IP allowlist, DB user |
| API | Render / Railway | `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` |
| Client | Vercel / Netlify | `VITE_API_URL` |

Environments: local, production. Health check at `GET /api/health`.
