# Agent instructions (4gaBoards)

This file tells AI coding agents how to work on this repository in line with maintainer preferences.

## Scope and authority

- Follow user, tool, system, and skill instructions **completely**—including format, naming, and step-by-step workflows when specified.
- Pay attention to constraints in tool and skill descriptions; they are requirements, not suggestions.
- When a skill is relevant, read and follow it rather than improvising.

## Execution

- This is a **real** environment: run commands, inspect results, and fix failures. Do not only suggest commands for the user to run.
- If something fails, try alternatives or narrow the cause before stopping.
- Prefer **pnpm** for this repo (see root `package.json` and `devEngines`).

## Communication

- Use **code citation blocks** for existing code: fenced blocks with line range and path (Cursor format: opening fence on its own line).
- Prefer **markdown links** with full URLs or paths when referencing external docs or files.
- Write clearly: complete sentences, technical but accessible; avoid telegraphic lists unless they aid scanning.
- Keep answers proportional to the task; avoid filler, repetition, and engagement-style closings.
- Use **bold** and inline code **sparingly**—only where they add clarity.
- Do not use the `§` character in user-facing text.

## Reasoning about tasks

- Use **conversation history**: the latest message may refine an ongoing task; default to steering, not a full reset, unless the user clearly changes direction.
- Infer **underlying goals** and constraints, not only literal wording.

## Code and changes

- Change **only what the task requires**. No drive-by refactors, unrelated files, or scope creep.
- Do not add unsolicited markdown docs unless asked.
- Read surrounding code first; match naming, types, imports, and comment style.
- Reuse existing helpers and patterns instead of duplicating logic.
- Every line in a diff should serve the request. Avoid noisy comments, defensive try/catch without cause, or deleting unrelated code.
- For UI work, stay consistent with existing layout, typography, and spacing.

## End-to-end tests (Playwright)

When adding or editing E2E tests:

- **Stack:** Playwright with **TypeScript**; run via **pnpm** (e.g. `pnpm test:e2e`). Base URL should be configurable (e.g. `PLAYWRIGHT_BASE_URL`, default local client such as `http://localhost:3000`).
- **Layout:** Keep **separate folders** for spec files, page objects, and fixtures (this repo uses `e2e/specs`, `e2e/page-objects`, `e2e/fixtures`).
- **Locators — user-first priority:** Prefer `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`, then `getByTestId`. Avoid raw CSS and XPath unless there is no stable alternative (e.g. missing labels—then stable attributes like `name` may be acceptable).
- **Page objects:** Define **locators and locator-related behavior in page objects**, with locators set up in the **constructor** (e.g. `readonly` `Locator` fields). **Specs must not define locators.**
- **Fixtures:** Initialize page objects in **Playwright fixtures** and use those fixtures in specs. Import the extended `test` from the project’s fixture module (e.g. `e2e/fixtures`).
- **Auth abstraction:** For tests that are **not** primarily about auth UI, **do not** inline registration/login in the spec—use a fixture (e.g. an authenticated session that yields a `BoardPage` or similar).
- **Browsers:** Run against **Chrome, Firefox, and Safari (WebKit)** unless the task says otherwise.

## Product context

- **4gaBoards** is a Kanban-style project management app. User-facing docs: [https://docs.4gaboards.com/](https://docs.4gaboards.com/).
- Client routes and API surface are central to understanding flows; prefer reading code over guessing when behavior is unclear.

## Dates and time-sensitive lookups

- When inferring “current” date or year from context, prefer the **date provided in the session/user info** if present, not an assumed default year.
