# CreativeFlow: Development Phases

## Phase 0: Foundation & Setup
**Goal:** working skeleton, both apps talking to the database.
- Initialize monorepo (`client/`, `server/`), Git, `.gitignore`, `.env.example`.
- Set up Express, MongoDB Atlas connection, Mongoose.
- Scaffold React app with Vite and React Router.
- Add ESLint/Prettier.
- Health-check endpoint.

**Done when:** `GET /api/health` returns OK and the React app renders.

## Phase 1: Authentication & Access Control
**Goal:** secure login with role-based access.
- `User` model with bcrypt hashing.
- Seed script for Admin, SME, Designer accounts.
- `POST /auth/login`, `GET /auth/me`, JWT issue/verify.
- `authMiddleware`, `roleMiddleware`.
- Frontend: Login page, `AuthContext`, Axios interceptor, `ProtectedRoute`, `RoleRoute`.
- Three empty role dashboards with navbar and logout.

**Done when:** each role logs in and lands on its own panel; wrong-role URLs are blocked.

## Phase 2: Tasks & Reference Flow
**Goal:** Admin to SME to Admin reference loop.
- `Task` model and `workflowService` (state machine + history).
- Admin: create task, list tasks, task detail.
- SME: view assigned tasks, add/edit references, submit.
- Admin: approve/reject references with reason; assign Designer via dropdown.
- Status badges and rejection banners.

**Done when:** a task can go CREATED to DESIGN_IN_PROGRESS, including reject-and-resubmit.

## Phase 3: Creative Submission & SME Review
**Goal:** Designer to SME loop.
- Designer: view assigned tasks and approved references; submit creative (links/uploads).
- SME: review creative; approve or reject with reason.
- Designer: see feedback, rework, resubmit (versioned creatives).

**Done when:** task can reach SME_APPROVED, with rejection loops working.

## Phase 4: Final Approval & Completion
**Goal:** close the loop.
- Admin final review: approve to COMPLETED, reject to DESIGN_REJECTED_BY_ADMIN.
- Rejection visible to both SME and Designer.
- Final approved creative visible to all three roles.
- History timeline on task detail.

**Done when:** a task completes end to end and all roles see the correct final state.

## Phase 5: Hardening & Quality
**Goal:** reliability.
- Input validation on all endpoints, consistent error format.
- Ownership checks (users only touch their own tasks).
- Rate limit login, `helmet`, CORS allowlist.
- Loading, empty, and error states in UI.
- Manual test pass for every transition, including invalid ones.
- Basic API tests for the workflow service.

## Phase 6: Deployment & Release
**Goal:** live production environment.
- MongoDB Atlas production cluster and user.
- Deploy API (Render/Railway) with env vars.
- Deploy client (Vercel/Netlify) with `VITE_API_URL`.
- Configure CORS for production domain.
- Run seed script on production DB.
- Smoke test all three roles on the live URL.

## Phase 7: Enhancements (Post-Launch)
Prioritized backlog:
1. Admin-side user management UI polish
2. Cloud file uploads and previews
3. Dashboard statistics
4. Search, filters, sorting
5. Notifications and activity feed
6. Shared calendar for completed tasks
7. Animations and responsive polish

## Milestone Summary
| Phase | Deliverable |
|---|---|
| 0 | Running skeleton |
| 1 | Auth + 3 panels |
| 2 | Reference workflow |
| 3 | Design + SME review |
| 4 | Final approval, end-to-end flow |
| 5 | Hardened app |
| 6 | Live URL |
| 7 | Enhancements |

## Definition of Done (per feature)
- Backend endpoint enforces role + ownership + valid status.
- Frontend handles loading, success, and error.
- Manually tested for happy path and rejection path.
- Merged via reviewed pull request.
