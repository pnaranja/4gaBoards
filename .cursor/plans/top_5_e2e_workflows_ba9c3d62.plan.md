---
name: Top 5 E2E workflows
overview: Recommend the five highest-value end-to-end test scenarios for 4gaBoards based on documented product purpose (Kanban PM), primary routes, and the REST/socket surface in this repository.
todos:
  - id: e2e-auth
    content: "Implement E2E: login/register/logout (and SSO variant if required)"
    status: pending
  - id: e2e-nav
    content: "Implement E2E: project → board navigation and board load"
    status: pending
  - id: e2e-kanban
    content: "Implement E2E: create/edit/move card across lists"
    status: pending
  - id: e2e-collab
    content: "Implement E2E: card detail, comment, assign member/task"
    status: pending
  - id: e2e-realtime-or-notify
    content: "Implement E2E: notifications center OR two-tab socket sync"
    status: pending
isProject: false
---

# Top 5 end-to-end workflows to test (4gaBoards)

These are ordered by **business risk** (if broken, the product fails its core promise) and **coverage of the main stack**: React routes ([`client/src/constants/Paths.js`](client/src/constants/Paths.js)), Sails REST ([`server/config/routes.js`](server/config/routes.js)), and real-time updates ([`client/src/sagas/core/watchers/socket.js`](client/src/sagas/core/watchers/socket.js)).

---

### 1. Authentication and session lifecycle

**Flow:** Register (if your instance allows it) or log in with password → land on the app shell → perform one authenticated action → log out (or verify token invalidation).

**Why:** Everything else depends on `POST /api/access-tokens`, Bearer auth, and [`DELETE /api/access-tokens/me`](client/src/api/access-tokens.js). SSO (Google/GitHub/Microsoft/OIDC) is a **separate** E2E track if enabled in your environment—same priority tier but different setup.

---

### 2. Project and board navigation (happy path)

**Flow:** From root, open a **project** (`/projects/:id`) → open a **board** (`/boards/:id`) → confirm lists (columns) and cards render.

**Why:** Validates routing, project/board membership, and initial data loading—the skeleton users see every day. Catches broken deep links and empty-state bugs before you touch Kanban interactions.

---

### 3. Core Kanban: create, edit, and move cards across lists

**Flow:** On a board, **add a card** to a list → **edit** title/description (and optionally due date if exposed) → **move** the card to another column (drag-and-drop or whatever the UI provides).

**Why:** This is the product’s core value proposition. It exercises lists (`/api/lists`, cards `/api/cards`), ordering, and the highest-risk UI pattern (DnD). If you stabilize DnD separately, still keep a path that uses the same APIs (e.g. move via UI control if one exists).

---

### 4. Collaboration on a card (comments + people)

**Flow:** Open a **card** (`/cards/:id` or from board) → add a **comment** → **assign** a user to the card (card membership) and/or add a **task** with an assignee if your workflow uses checklists.

**Why:** Covers [`/api/cards/:cardId/comments`](server/config/routes.js), card memberships, and optionally task memberships—distinct from “moving shapes on a board” and often where permissions and notifications hook in.

---

### 5. Notifications or cross-tab real-time sync (pick one primary)

**Option A – Notifications:** Trigger an event another user cares about (comment, assignment) → open **notifications** (`/notifications`) → mark read or verify badge/count.

**Option B – Real-time (lighter setup):** Two browser contexts or two tabs on the same board → change a card in one → assert the other updates without full refresh (socket path in [`socket.js` watcher](client/src/sagas/core/watchers/socket.js)).

**Why:** Validates the collaboration story beyond REST; many production incidents are “stale UI” or missed notifications. Choose **A** if email/external services are out of scope; choose **B** if you want to stress sockets without multi-user accounts.

---

## What to deprioritize initially (still good for later)

- **Board export** (`/api/boards/:id/export`) — important for some teams but not daily core path.
- **Instance/admin settings** ([`SETTINGS_INSTANCE`](client/src/constants/Paths.js), users) — critical for admins, separate persona.
- **Mail-to-board / API clients** — integration-heavy; better as contract or dedicated integration tests.

---

## Diagram (how the five flows sit in the app)

```mermaid
flowchart LR
  auth[Auth_session]
  nav[Project_Board_nav]
  kanban[Card_CRUD_move]
  collab[Comments_assign]
  rt[Notifications_or_socket]
  auth --> nav
  nav --> kanban
  kanban --> collab
  collab --> rt
```

---

## Note on this repo

There is **no** existing Playwright/Cypress config in the tree from a quick scan; implementing these will mean adding a runner, test data strategy (seed user/project/board), and CI hooks—out of scope for this recommendation-only answer unless you want a follow-up implementation plan.
