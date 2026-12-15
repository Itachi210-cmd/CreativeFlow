# CreativeFlow: Product Requirements Document (PRD)

## 1. Overview
CreativeFlow is a web-based workflow platform for social media teams. It manages the full lifecycle of a creative asset: task creation, reference gathering, design production, and multi-stage approval, with clear ownership and a feedback trail at every step.

## 2. Problem Statement
Social media teams run creative work over chat and email. References get lost, feedback is scattered, nobody knows the current status of a post, and rework cycles are hard to trace. CreativeFlow gives one structured pipeline with accountability.

## 3. Goals
- Single source of truth for every creative task and its status.
- Enforced approval stages so nothing is published unreviewed.
- Every rejection carries a reason, visible to everyone involved.
- Role-specific panels so each user sees only what they need.

## 4. Non-Goals (v1)
- Direct publishing to social platforms.
- Billing, multi-tenant orgs, or client-facing portals.
- Native mobile apps.

## 5. User Roles & Personas
| Role | Who | Primary Need |
|---|---|---|
| Admin | Marketing head / account manager | Control, oversight, final sign-off |
| SME (Social Media Executive) | Content strategist | Gather references, quality-check designs |
| Designer (DES) | Graphic / video designer | Clear briefs, clear feedback |

## 6. Functional Requirements

### 6.1 Authentication & Access
- FR-1: Email + password login; passwords hashed.
- FR-2: JWT-based sessions; protected routes on frontend and backend.
- FR-3: Role-based access; each role sees only its own panel and permitted actions.

### 6.2 Admin
- FR-4: View all SMEs and Designers.
- FR-5: Create and manage SME/DES accounts.
- FR-6: Create tasks and assign to an SME.
- FR-7: Review SME reference submissions; approve, or reject with a mandatory reason.
- FR-8: Assign a Designer (dropdown) after reference approval.
- FR-9: Final review of SME-approved creatives; approve, or reject with a mandatory reason.
- FR-10: View all tasks with status and assignees.

### 6.3 SME
- FR-11: View assigned tasks.
- FR-12: Add references (images, videos, links) and submit to Admin.
- FR-13: See approval status and rejection reasons; edit and resubmit.
- FR-14: See assigned Designer.
- FR-15: Review Designer submissions; approve (forwards to Admin) or reject with reason.
- FR-16: See Admin's final decision.

### 6.4 Designer
- FR-17: View assigned tasks and Admin-approved references.
- FR-18: Upload creative work (images, videos, PDFs, links) and submit to SME.
- FR-19: See SME and Admin feedback; rework and resubmit.

### 6.5 Workflow Engine
- FR-20: Status transitions enforced by the backend only; invalid transitions are rejected.
- FR-21: Every transition is recorded with actor, timestamp, and reason (if any).
- FR-22: Loop continues until Admin gives final approval; then task = Completed.

## 7. Task Status Lifecycle
| Status | Meaning | Next Actor |
|---|---|---|
| `CREATED` | Task assigned to SME | SME |
| `REFERENCE_SUBMITTED` | Awaiting Admin review | Admin |
| `REFERENCE_REJECTED` | Needs SME changes | SME |
| `REFERENCE_APPROVED` | Awaiting designer assignment | Admin |
| `DESIGN_IN_PROGRESS` | Designer assigned | Designer |
| `DESIGN_SUBMITTED` | Awaiting SME review | SME |
| `DESIGN_REJECTED_BY_SME` | Needs rework | Designer |
| `SME_APPROVED` | Awaiting final review | Admin |
| `DESIGN_REJECTED_BY_ADMIN` | Needs rework | Designer |
| `COMPLETED` | Final approved | None |

## 8. Non-Functional Requirements
- Security: bcrypt hashing, JWT expiry, input validation, role checks on every endpoint.
- Performance: list pages load under 2s with typical data volume.
- Reliability: consistent error responses; no unhandled crashes.
- Usability: responsive layout, clear status badges, empty/loading/error states.
- Maintainability: modular code, environment-based config.

## 9. Success Metrics
- Average time from task creation to final approval.
- Average rework cycles per task.
- Percentage of tasks completed without status confusion (zero invalid transitions).
- Weekly active users per role.

## 10. Future Scope
- Shared content calendar for approved tasks.
- Rich file previews and cloud storage uploads.
- Notifications (email / in-app) and activity feed.
- Search, filters, analytics dashboard.
- Social platform publishing integrations.

## 11. Risks & Mitigations
| Risk | Mitigation |
|---|---|
| Large media uploads slow the app | Use cloud storage with signed URLs; link-based fallback |
| Workflow bugs from scattered logic | Centralize transitions in one service |
| Unauthorized access | Middleware-enforced RBAC + ownership checks |
