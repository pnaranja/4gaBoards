# Test Cases

**Scope:** Authentication (local account flows). Card operations: create, edit, and move only. Omit boards, lists, projects, notifications, admin, and other areas unless a case below explicitly needs them as setup.

---

## Authentication

### Login

- Register a new user; after success the user is logged in; logout completes and returns to the login experience.
- Existing user can log in with the correct password.
- Non-existent user cannot log in (expect appropriate error).
- Existing user cannot log in with an incorrect password (expect appropriate error).
- Login accepts **email or username** in the identifier field when the value is valid for each (matches client validation: email format or username rules).
- Leading/trailing spaces on the identifier are trimmed before submit (client trims `emailOrUsername`).
- Submit with empty password shows validation/error as implemented (focus or message).
- Identifier that is neither a valid email nor a valid username cannot submit (client-side validation).

### Registration (create account)

- Registration view shows expected branding: logo with accessible name (e.g. alt **4ga Boards**) and primary heading for **create your account** (or current i18n string).
- Invalid email cannot register: missing `@` or `.`, missing local or domain parts, and other cases covered by the same validation as the app.
- Blank email cannot register (validation or error as implemented).
- Blank password cannot register (validation or error as implemented).
- Register with email already in use shows **email already in use** (or translated equivalent).
- **Weak password** rejected by server shows the corresponding error (and UI focuses/errors as implemented).
- Maximum email length: success at limit; at limit+1 cannot register with clear error (if enforced).
- Maximum password length: success at limit; at limit+1 cannot register with clear error (if enforced).
- Password with special characters allowed when policy permits (align with product password rules).
- Password visibility toggle shows/hides the password field.
- **Terms of Service** and **Privacy Policy** links open the expected external pages (URLs as in the register UI).
- Acceptance of terms/privacy is required; submitting without acceptance shows **policy not accepted** (or translated equivalent).

### Login ↔ Registration navigation

- From login, open registration; from registration, open login; both navigations work without a full reload if the app behaves that way.

---

## Create, edit, and move cards

Assume a board and at least one list exist (fixture or setup steps), unless the case is explicitly about creating columns for move tests.

### Create cards

- Create a card whose title is at the maximum allowed length; card appears in the list.
- Create a card with title length **max+1**; creation is blocked with a clear error.
- Create a card with an empty title; blocked with a clear error.
- Cancel/dismiss create flow without persisting a card (no new card appears).

### Edit cards

- On a **new** card, add or set: labels, due date, description, tasks, attachment, and a comment; persist and reopen to confirm values.
- **Edit** an existing card: change title, labels, due date, description, tasks; remove or adjust as the product allows (e.g. delete attachment, edit/delete comment).
- **Duplicate card**; duplicate appears in the expected list/column and copies relevant fields per product rules.

### Move cards

- Add a **new column** (if the product allows) and move an existing card into it; order and column membership update correctly.
- With **three cards** in one column, reorder them (move to different positions within the column); final order matches actions.
- Move a card between **two existing** columns (no new column); source and destination lists update correctly.
