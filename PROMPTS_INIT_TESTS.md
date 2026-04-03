**User**

I'm assigned to do End-End testing for this product

Given this code for a project management tool using Kanban (https://docs.4gaboards.com/), what are the top 5 workflows that should be tested?

---

**Cursor**

Exploring the product documentation and codebase to identify core user flows and recommend the top five E2E test scenarios.



Docs fetch timed out; we inferred workflows from the codebase (routes in [`client/src/constants/Paths.js`](client/src/constants/Paths.js), API in [`server/config/routes.js`](server/config/routes.js), and the explore summary). Creating a concise plan listing the five highest-value E2E scenarios.

---
# Top 5 E2E workflows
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

## Top 5 end-to-end workflows to test (4gaBoards)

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


---

**User**

I'm going to pick two E2E scenarios
1. Register new user and logout
2. Create/Edit/Move card across lists

I need these E2E tests in Playwright/Typescript.
Since the package.json references pnpm, I should be able to use pnpm to run the tests.

These tests will be running on my local server localhost:3000, but it should be easy to change the URL

For Playwright tests:
Have seperate folders for the tests(spec files), page objects and the fixtures

For locators, prefer a "User First" philosophy with priority:
getByRole, getByLabel, getByPlaceholder, getByText and getByTestId
Avoid direct CSS and XPATH as much as possible.

Run these tests on Chrome, Firefox and Safari


---

**Cursor**

Exploring the project structure and UI for registration, logout, and Kanban card flows so we can add Playwright tests.



Creating the Playwright setup and implementing page objects and specs.



Here’s what was added and how to use it.

### Layout
- [`playwright.config.ts`](playwright.config.ts) – `testDir: e2e/specs`, **Chrome / Firefox / WebKit**, `baseURL` from `PLAYWRIGHT_BASE_URL` (default **`http://localhost:3000`**).
- [`e2e/specs/register-logout.spec.ts`](e2e/specs/register-logout.spec.ts) – register → dashboard → log out → `/login`.
- [`e2e/specs/card-kanban.spec.ts`](e2e/specs/card-kanban.spec.ts) – register → wait for **Learn 4ga Boards** (imported “Getting started” project) → add card → rename in modal → drag to the second list.
- [`e2e/page-objects/auth.page.ts`](e2e/page-objects/auth.page.ts), [`e2e/page-objects/board.page.ts`](e2e/page-objects/board.page.ts).
- [`e2e/fixtures/env.ts`](e2e/fixtures/env.ts) – strong password + `uniqueTestEmail()`.
- [`e2e/tsconfig.json`](e2e/tsconfig.json) for TypeScript.
- Root [`package.json`](package.json) scripts: `test:e2e`, `test:e2e:ui`, `test:e2e:install`; devDeps: `@playwright/test`, `typescript`.
- [`.gitignore`](.gitignore) – Playwright report/output dirs.

### Locators
- Prefer **`getByRole` / `getByPlaceholder` / `getByTitle`** where the UI supports it.
- Register/login fields use **`input[name="email"]` / `input[name="password"]`** because there are no real `<label>` associations (only div labels).

### User menu
The header avatar button’s **accessible name is initials**, not “Profile and Settings”, so the flow uses **`getByTitle('Profile and Settings')`** (matches the `title` on the button).

### Run (with pnpm)
```bash
pnpm install
pnpm exec playwright install   # or: pnpm test:e2e:install
pnpm test:e2e
```

Another origin:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:4173 pnpm test:e2e
```

### Requirements
1. **Client + API** running so registration and the getting-started import work (`localRegistrationEnabled`, etc.).
2. Card test assumes the **English** template: sidebar board **Learn 4ga Boards** (from the bundled getting-started data).

This environment couldn’t run `pnpm` (no `pnpm`/`corepack` in PATH), so run the commands locally to confirm.

---

**User**

Place all locators and locator-related methods in page objects with their definition in the constructor.
No locators should be defined in the specs.

Define initialization of page objects in fixtures and use these fixtures in the specs.

Outside of directly related auth tests, all Account creation and login should be abstracted in fixtures



---

**Cursor**

Refactoring E2E tests: moving locators into page-object constructors, adding Playwright fixtures for page objects and authenticated sessions, and slimming specs to fixture-only usage.



Implementing page objects with constructor-defined locators, a Playwright `test` extension with fixtures, and slim specs.



Replacing the `void registeredUser` hack with an `authenticatedBoardPage` fixture that performs registration and yields the `BoardPage` instance.



Adding explicit fixture typing so specs type-check when Playwright types resolve:



Here’s what changed:

### Page objects — locators in the constructor
- **[`e2e/page-objects/auth.page.ts`](e2e/page-objects/auth.page.ts)** — `readonly` `Locator` fields (`registerHeading`, `emailInput`, `passwordInput`, `policyCheckbox`, `submitRegisterButton`, `dashboardTitle`, `profileMenuTrigger`, `logOutButton`, `loginHeading`, `gettingStartedBoardNavButton`) are created in the constructor. Flow methods use those fields. Assertions that used `expect` + URLs/headings live here (`expectNotOnRegisterUrl`, `expectGettingStartedBoardVisible`, `expectOnLoginUrl`, `expectLoginHeadingVisible`).
- **[`e2e/page-objects/board.page.ts`](e2e/page-objects/board.page.ts)** — Same pattern: `gettingStartedBoardNavButton`, `firstAddCardButton`, `cardComposerNameField`, `closeCardButton`, `cardModalRoot`, `cardNameEditField`, `listDroppables`. Added `openGettingStartedBoard()`, `expectCardVisibleInColumn()`, and `expectCardAbsentFromColumn()` so specs don’t touch locators or `expect`.

### Shared data
- **[`e2e/fixtures/env.ts`](e2e/fixtures/env.ts)** — `GETTING_STARTED_BOARD_NAME` is defined next to the password helper so page objects don’t hard-code the board title string twice in different files (both POs still each define their own locator that uses this constant).

### Fixtures
- **[`e2e/fixtures/test.ts`](e2e/fixtures/test.ts)** — Extends Playwright’s `test` with:
  - `authPage` — `new AuthPage(page)`
  - `boardPage` — `new BoardPage(page)`
  - `authenticatedBoardPage` — registers a new user, waits for dashboard + getting-started board, then `use(boardPage)` so non-auth tests only ask for this fixture (no register/login steps in the spec).

### Specs
- **[`e2e/specs/register-logout.spec.ts`](e2e/specs/register-logout.spec.ts)** — Imports `test` from `../fixtures`, uses `{ authPage }` only; still uses `uniqueTestEmail` / `E2E_DEFAULT_PASSWORD` as test data (not locators).
- **[`e2e/specs/card-kanban.spec.ts`](e2e/specs/card-kanban.spec.ts)** — Only `{ authenticatedBoardPage }`; no auth calls in the spec.

### Exports
- **[`e2e/fixtures/index.ts`](e2e/fixtures/index.ts)** — Re-exports `test`, `expect`, env helpers, and `AppFixtures`.

### Typing
- Specs annotate the fixture argument with `Pick<AppFixtures, ...>` so parameters stay typed.
- **`e2e/tsconfig.json`** — `baseUrl: ".."` so TypeScript can resolve `@playwright/test` from the repo root after `pnpm install`.

If the IDE still reports missing `@playwright/test`, run `pnpm install` at the repo root so the dependency is present.

---

**User**

@e2e/page-objects/board.page.ts:27-29
Need a better locator for cardNameEditField.  With Just by placeholder, it finds 6 other instances.  The other 2 locators cannot be found

---

**Cursor**

Inspecting how the card name editor is rendered in the modal so we can scope the locator.



Scoping the modal name field to `cardModalRoot` and using the short placeholder `Enter card name...` (modal `NameField` uses `common.enterCardName`). The composer uses `enterCardNameWithHint` — `Enter card name... [Ctrl+Enter] - open` — so exact placeholder distinguishes them.



Here’s what was going wrong and what we changed.

### Cause
The app uses **two different placeholders** (see [`packages/locales/en/core.js`](packages/locales/en/core.js)):
- **List “add card” composer** ([`CardAdd.jsx`](client/src/components/List/CardAdd.jsx)): `enterCardNameWithHint` → **`Enter card name... [Ctrl+Enter] - open`**
- **Card modal title** ([`NameField.jsx`](client/src/components/CardModal/NameField.jsx)): `enterCardName` → **`Enter card name...`**

A loose placeholder like `/Enter card name/i` matches every field that starts with that text, so you get many hits.

### Fix
1. **`cardNameEditField`** — Chain off **`cardModalRoot`** and use the **short** placeholder with **`exact: true`**, so you only get the modal title field:
   - `this.cardModalRoot.getByPlaceholder('Enter card name...', { exact: true })`
2. **`cardComposerNameField`** — Use the **full** hint string with **`exact: true`**, so it targets the list composer, not the modal:
   - `page.getByPlaceholder('Enter card name... [Ctrl+Enter] - open', { exact: true })`

`getByRole('presentation')` was a poor fit here; the modal editor is a normal textarea with a stable, distinct placeholder once scoped to the modal.

---

**User**

@e2e/page-objects/board.page.ts:27
This is still timing out when attempting to rename the card

---

**Cursor**

Tracing the rename flow and current locators to find why the field isn't found.



Scoping the name field to the modal and waiting for it after the title click. A global `getByPlaceholder` can resolve to a hidden textarea elsewhere on the page (e.g. another list), causing `fill()` to time out.



Here’s what was going wrong and what we changed.

### Why it timed out
`page.getByPlaceholder('Enter card name...')` is **not** scoped to the card modal. On the board there are other textareas (list “add card” UI, etc.) that use the same or overlapping placeholders. Playwright can attach to a **non-visible** node first; `fill()` then waits until that element is actionable and **hits the default timeout**.

So the failure was almost certainly **wrong/hidden match**, not a missing field.

### Fixes
1. **`cardNameEditField`** — Define it as **`this.cardModalRoot.getByPlaceholder('Enter card name...', { exact: true })`** so only the modal title editor is targeted (same pattern as before, but tied to the modal in the constructor).
2. **`renameCardFromModal`** — After clicking the title, **`await this.cardNameEditField.waitFor({ state: 'visible' })`** before `fill()`, so the `NameField` textarea is mounted and shown after the React update.
3. **`cardComposerNameField`** — Restored the full list-composer placeholder string so it stays distinct from the modal field.

After this, rename should resolve the visible textarea inside the open card panel instead of a hidden one on the board.

---

**User**

cardNameEditField still cannot be found.
Is there another unique reference that can be used before placeholder?

---

**Cursor**

Tracing the CardModal DOM structure to find why the scoped placeholder fails and what unique selectors exist.



Identifying the issue: `cardModalRoot` used `div.filter({ has: Close Card }).first()`, which matches the earliest ancestor in document order (often `#app` or a layout wrapper), so the scoped placeholder could resolve to the wrong textarea or none inside that huge subtree. Anchoring off the Close Card button matches the CardModal DOM: Close sits in `headerFirstLine` beside `headerTitleWrapper`; the title `textarea` is a descendant of that row, not a distant cousin.



Here’s what was wrong and what we changed.

### Why placeholder + `cardModalRoot` failed
`page.locator('div').filter({ has: Close Card }).first()` tends to match a **very high** ancestor (often the first `div` in the tree that contains the close button, e.g. a root/layout node). That subtree is not a tight “card modal” scope, so `getByPlaceholder` still competed with the rest of the page or matched nothing useful.

### Stronger approach (no placeholder for the title field)
Use the **real DOM shape** from [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx):

- The **Close Card** control is a direct child of `headerFirstLine`, next to the title `NameField`.
- The inline title editor is the **only** `textarea` under that row (list “add card” and description editors live elsewhere).

So:

1. **`cardNameEditField`** = `closeCardButton.locator('..').locator('textarea')`
   → parent of Close = `headerFirstLine` → `textarea` = modal title field.

2. **`cardModalRoot`** = `closeCardButton.locator('..').locator('..').locator('..')`
   → `headerFirstLine` → `header` → **`flexContainer`**, which is the panel that wraps the modal header + main scroll area (and stays out of the board’s DOM).

3. **`cardComposerNameField`** is set again to the full list placeholder: `Enter card name... [Ctrl+Enter] - open`.

Placeholders are no longer used for `cardNameEditField`; the unique anchor is **Close Card → parent row → textarea**.

---

**User**

Create an AGENTS.md file based on the preferences I mentioned

---

**Cursor**

Reviewing your project docs and Cursor guidance for AGENTS.md format.



Creating `AGENTS.md` that consolidates your stated preferences from user rules and the E2E work documented in `PROMPTS.md`.



Created [`AGENTS.md`](AGENTS.md) at the repo root. It captures:

- **Instructions & skills** — Follow rules fully; use skills when they apply.
- **Execution** — Prefer running commands yourself; use **pnpm**; don’t stop after a single failure.
- **Communication** — Code citations, full links, clear prose, light formatting, no `§`.
- **Task reasoning** — Use thread context and implied goals.
- **Code changes** — Small, focused diffs; match existing style; no extra docs unless asked.
- **E2E (your stated prefs)** — Playwright + TypeScript, folder split (`specs` / `page-objects` / `fixtures`), user-first locators, locators only in page object constructors, fixtures for PO setup, auth hidden in fixtures outside auth specs, Chrome/Firefox/WebKit, configurable base URL.
- **Product** — Short 4gaBoards + docs link.
- **Dates** — Prefer session/user “today” when relevant.

If you want `.cursor/rules` entries that mirror sections of this file for automatic scoping, say which parts should be always-on vs `e2e`-only.

