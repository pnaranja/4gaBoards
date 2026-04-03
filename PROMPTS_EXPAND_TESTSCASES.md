**User**

Lets expand the Test Cases for Authentication and Create, Edit and Move Cards

Refer to `TESTS.MD` and offer suggestions for new test cases or delete unneeded test cases.

Refine the scope to only related to Authentication, and Create, Edit and Move Cards

---

**Cursor**

Reading `TESTS.MD` to review current test cases and suggest refinements for Authentication and Create/Edit/Move Cards.

Checking the app for auth and card features so suggestions match the product.

Noting the register screen uses the translated heading `common.createYourAccount`, logo alt `4ga Boards`, and links to Terms of Service and Privacy Policy (not "Password Policy"). Updating `TESTS.MD` to fix that, add scope, and integrate grounded test suggestions.

---

## Changes to `TESTS.MD` (authentication and cards)

Here is what changed and why, aligned with [`TESTS.MD`](TESTS.MD) and the client (for example [`Register.jsx`](client/src/components/Register/Register.jsx) uses **Privacy Policy**, not "Password Policy", and the logo alt is **4ga Boards**).

### Scope

- Added a short **scope** line so this file only tracks **authentication** and **create / edit / move cards**, and does not imply coverage for boards, notifications, admin, etc.

### Authentication — refinements

- **Fixed** "Non-existant" → **Non-existent** (in substance: "non-existent user").
- **Login:** Added cases that match the real login form: **email or username**, **trim** on the identifier, **empty password**, and **invalid identifier** (neither valid email nor valid username). These mirror `Login.jsx` behavior.
- **Registration:** Corrected **Terms + Privacy Policy** (and external URLs as in the UI). Kept boundary and validation cases; folded the long "invalid email" list into one bullet so it stays one test design, not seven copy-pastes.
- **New:** **Duplicate email**, **weak password** (server errors are mapped in `Register.jsx` — worth covering explicitly).
- **New:** **Login ↔ Registration** navigation (small, high-value flow).
- **New:** **SSO** section marked **optional** so CI does not fail when SSO is off; still documents what to add when it is enabled.
- **Removed / softened:** A separate bullet only for "icon and text" was replaced by a single **branding + accessibility** bullet (logo alt + heading), so you do not maintain two tests for the same screen.

### Cards — refinements

- **Create:** Explicitly ties **max-length success** to "card appears in the list" so the case is end-to-end.
- **Edit:** Split **first-time populate** vs **change existing** to avoid repeating the same sub-bullets; kept labels, due date, description, tasks, attachment, comments, and **duplicate**.
- **Move:** Kept **new column + move** and **three cards reorder**; **added** moving between **two existing columns** (common gap if you only ever add a column in tests).

### What you might still skip or park elsewhere

- **Visual-only** checks (pixel-perfect logo) — better as optional smoke or accessibility-focused assertions.
- **Delete/archive card**, **cover image**, **members** — out of your stated scope; add a different section if you expand scope later.
- **Full SSO E2E** — usually needs a dedicated env or mocks; the doc now treats it as optional.

If you want, we can trim bullets further (for example merge max-length email and password into one "boundary fields" case) to match how many tests you intend to automate in the first milestone.

---

**User**

Remove SSO section since that is not configured in my local

---

**Cursor**

Removed the **SSO (optional)** subsection and its bullet from `TESTS.MD`. The **Login ↔ Registration navigation** block is unchanged and still ends with the `---` before the cards section.
