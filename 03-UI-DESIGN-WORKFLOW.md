# CreativeFlow: UI Design Workflow

## 1. Design Principles
- Clarity first: status and next action visible at a glance.
- Role-focused: each panel shows only what that role can act on.
- Consistent patterns: same card, badge, and modal behavior everywhere.
- Feedback is prominent: rejection reasons are never hidden.

## 2. Design Process
1. Discovery: confirm roles, tasks, and pain points from the PRD.
2. User flows: map each role's journey (Section 5).
3. Wireframes: low-fidelity layouts for each screen (Section 6).
4. Design system: tokens, components, states (Section 3-4).
5. High-fidelity mockups in Figma for key screens.
6. Prototype and review with stakeholders.
7. Handoff: component specs, spacing, states.
8. QA against the design after implementation.

## 3. Design System

### Colors
| Token | Use | Value |
|---|---|---|
| Primary | Buttons, links | `#4F46E5` |
| Success | Approved | `#16A34A` |
| Danger | Rejected | `#DC2626` |
| Warning | Pending review | `#F59E0B` |
| Info | In progress | `#0EA5E9` |
| Neutral 900/600/100 | Text / secondary / background | `#111827` / `#4B5563` / `#F3F4F6` |

### Typography
Inter (or system sans). Sizes: 12 / 14 / 16 / 20 / 24 / 32. Weights: 400, 500, 600.

### Spacing & Shape
8px grid, 8-12px radius, soft shadows for cards.

## 4. Core Components
- **Navbar / Sidebar**: logo, role label, nav links, logout.
- **StatusBadge**: color-coded per status.
- **TaskCard / TaskTable**: title, assignees, status, due action.
- **Modal**: for reject-with-reason and assign-designer.
- **ReferenceList / CreativeList**: type icon, link, note, version.
- **Timeline**: history of transitions with actor, time, reason.
- **Form fields**: input, textarea, select, validation messages.
- **Feedback states**: loading skeleton, empty state, error toast.

### Status Badge Colors
| Status | Color |
|---|---|
| CREATED, DESIGN_IN_PROGRESS | Info |
| REFERENCE_SUBMITTED, DESIGN_SUBMITTED, SME_APPROVED | Warning |
| REFERENCE_APPROVED, COMPLETED | Success |
| *_REJECTED* | Danger |

## 5. User Flows

### Admin
Login → Dashboard → Create Task (assign SME) → Review Reference → Approve (assign Designer) or Reject (reason) → Final Review → Approve or Reject (reason) → Completed.

### SME
Login → My Tasks → Open Task → Add References → Submit → (if rejected: view reason, edit, resubmit) → Review Designer Work → Approve (forward) or Reject (reason) → View final status.

### Designer
Login → My Tasks → Open Task → View Approved References → Upload Creative → Submit → (if rejected: view SME/Admin reason, rework, resubmit) → View final status.

## 6. Screen Inventory & Wireframe Notes

### Shared
- **Login**: centered card, email, password, error message, submit.

### Admin Panel
- **Dashboard**: summary cards (total, pending reference review, pending final review, completed) + recent tasks.
- **Tasks**: table with filters by status; "Create Task" button.
- **Create Task modal**: title, description, SME dropdown.
- **Task Detail**: left = details + references + creatives; right = action panel (Approve/Reject, Assign Designer) + history timeline.
- **Users**: tabs for SMEs and Designers; add/edit user.

### SME Panel
- **My Tasks**: cards grouped by "Needs action", "In review", "Completed".
- **Task Detail**: reference editor (add link/media, remove), submit button, rejection banner, assigned designer, creative review area with Approve/Reject.

### Designer Panel
- **My Tasks**: assigned tasks with status.
- **Task Detail**: read-only approved references, creative upload form (type, URL/file, note), feedback banner (SME or Admin), resubmit.

## 7. Key Interaction Rules
- Reject always opens a modal with a required reason field.
- Action buttons appear only when the task is in a status that role can act on.
- Rejection reason shown as a red banner at the top of the task detail for the relevant role.
- Destructive or irreversible actions require confirmation.
- Toasts confirm success; inline errors for validation.

## 8. Responsive Behavior
- Desktop: sidebar + content.
- Tablet/Mobile: collapsible sidebar, tables become stacked cards.

## 9. Accessibility
- Contrast ratio 4.5:1 minimum, visible focus states, labels on all inputs, keyboard-operable modals, status never conveyed by color alone (icon + text).

## 10. Handoff Checklist
- [ ] All screens in all states (default, loading, empty, error)
- [ ] Component library with variants
- [ ] Spacing and token documentation
- [ ] Interaction notes for modals and transitions
