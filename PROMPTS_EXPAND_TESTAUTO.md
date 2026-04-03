**User**

Automate tests in @TESTS.MD 
Use the style specified in @AGENTS.md 

---

**Cursor**

Reading TESTS.MD and exploring the project's E2E test setup to implement automated tests per AGENTS.md.


Searching the client for auth validation, card limits, and UI strings.


Implementing page objects and specs systematically. Checking how labels appear in the getting-started board:


Implementing page objects and spec files: extending auth and board pages, adding account settings and card modal page objects, and creating authentication and card specs.


---

**User**

Always allow to verify E2E TypeScript compiles

---

**Cursor**

Adding a package script to verify E2E TypeScript compilation and ensuring `tsc` is configured.


Here’s what changed:

1. **`package.json`** — added script:
   - **`pnpm test:e2e:compile`** → runs `tsc -p e2e/tsconfig.json` (no emit, typecheck only).

2. **`e2e/tsconfig.json`** — set **`esModuleInterop: true`** so default imports from Node built-ins like `path` typecheck cleanly with `strict` mode.

You can confirm E2E TypeScript anytime with:

```bash
pnpm test:e2e:compile
```

---

**User**

Finish To-dos

---

**Cursor**

Verifying the E2E setup and marking todos complete.


All related todos are **completed**. Here’s what was already in place and what was verified just now:

| Todo | Status |
|------|--------|
| Extend `auth.page` + `account-settings` + env constants | Done — `auth.page.ts`, `account-settings.page.ts`, `WEAK_PASSWORD` in `env.ts` |
| Extend `board.page` + `card-modal.page` | Done — `board.page.ts`, `card-modal.page.ts` |
| Fixtures (`test.ts`) with page objects | Done — `authPage`, `boardPage`, `cardModalPage`, `accountSettingsPage`, `authenticatedBoardPage` |
| `authentication.spec.ts` + `cards.spec.ts` (TESTS.MD coverage) | Done — 27 tests in 2 files |
| Remove/merge old specs + Playwright | Done — `register-logout.spec.ts` and `card-kanban.spec.ts` removed; `playwright test --project=chromium --list` lists all 27 tests |

**Checks run:** `pnpm test:e2e:compile` exits 0; Playwright discovers **27 tests** under Chromium.

To execute tests against a running app (client + server, default `http://localhost:3000`):

`pnpm test:e2e`  
or only Chromium: `pnpm exec playwright test --project=chromium`

---

**User**

Change cardComposerNameField to what was found to work in @PROMPTS_init_tests.md 
See if other locators would benefit from that strategy

---

**Cursor**

Applying PROMPTS_init_tests.md: use the full list-composer placeholder with `exact: true`, and apply the same pattern to other stable English placeholders (list name, description, task, comment).


Adding a small `en-locale` module (matching `packages/locales/en/core.js`) and updating page objects to use full placeholders with `{ exact: true }`, per PROMPTS_init_tests.md.


Here’s what changed to match [PROMPTS_init_tests.md](PROMPTS_init_tests.md) (full placeholder + `exact: true` for the list composer, tight scoping for the modal).

### 1. `e2e/fixtures/en-locale.ts`
Central English strings aligned with `packages/locales/en/core.js`: `cardComposer`, `cardModalName`, `listName`, `description`, `taskDescription`, `comment` (including the full comment hint `Enter comment... [Ctrl+Enter] - submit`).

### 2. `board.page.ts`
- **`cardComposerNameField`**: `page.getByPlaceholder(EN_PLACEHOLDER.cardComposer, { exact: true })` — same as the doc’s `Enter card name... [Ctrl+Enter] - open`.
- **`listNameField`**: `getByPlaceholder(EN_PLACEHOLDER.listName, { exact: true })` instead of `/Enter list name/`.

**Unchanged (per PROMPTS):** `cardNameEditField` stays `closeCardButton.locator('..').locator('textarea')` so the modal title field doesn’t compete with composers.

### 3. `card-modal.page.ts`
- Constructor locators for **`descriptionTextarea`**, **`taskNameTextarea`**, **`commentTextarea`**: `this.root.getByPlaceholder(..., { exact: true })` using `EN_PLACEHOLDER`, so fields are scoped to the modal and use full strings (no loose regex).
- **`setDescription` / `addTaskNamed` / `addComment`** use those locators instead of ad hoc placeholders or `/Enter comment/`.

### 4. `e2e/fixtures/index.ts`
- Re-exports **`EN_PLACEHOLDER`** for specs/fixtures if needed.

`pnpm test:e2e:compile` passes.

**Note:** `listDroppables` still uses `[data-rbd-droppable-id^="list:"]` — that’s drag-and-drop wiring, not a placeholder; PROMPTS doesn’t suggest a role-based replacement there. Due date still uses the React datepicker day cell (no stable placeholder for picking a day).

---

**User**

Still getting 6 elements from cardComposerNameField

Looks like this works for cardComposerNameField:
    this.cardComposerNameField = page.getByRole('textbox', { name: 'Enter card name... [Ctrl+' });

Adjust EN_PLACEHOLDER and use this name value for cardComposerNameField

---

**Cursor**

Updating `EN_PLACEHOLDER` and `board.page.ts` to use `getByRole('textbox', { name: ... })` with the truncated accessible name.


Updating `EN_PLACEHOLDER.cardComposer` to the truncated accessible name and wiring `board.page.ts` to use it with `getByRole`.


---

**User**

@e2e/page-objects/card-modal.page.ts:62-63 
getByTitle(labelName, {exact: true}) is finding 2 elements


---

**Cursor**

Inspecting the labels popup structure and the full `addLabelByName` method to scope the locator.


Scoping the label click to the labels picker dialog: the card header already shows label chips with the same `title`, so an unscoped `getByTitle` matches both.


Here’s what was going wrong and what we changed.

**Cause:** The same `title` is used on the label **chip in the card header** and on the **row in the labels popup** ([`Item.jsx`](client/src/components/LabelsStep/Item.jsx) uses `title={name}`). `page.getByTitle(labelName)` therefore matched both.

**Change:**
1. **`EN_PLACEHOLDER.searchLabels`** — `'Search labels or create one...'` from [`LabelsStep.jsx`](client/src/components/LabelsStep/LabelsStep.jsx) / `common.searchLabels`.
2. **`labelsPickerDialog`** — `page.getByRole('dialog').filter({ has: page.getByPlaceholder(EN_PLACEHOLDER.searchLabels, { exact: true }) })`. The floating popup from [`with-popup.jsx`](client/src/components/Utils/Popup/with-popup.jsx) uses `useRole({ role: 'dialog' })`, so this targets only the labels picker.
3. **`addLabelByName`** — `this.labelsPickerDialog.getByTitle(labelName, { exact: true }).click()` so the click is limited to the list inside that dialog.
4. **Assertion** — `this.root.getByTitle(labelName, { exact: true }).first()` so we still assert on the header chip even if something else matched.

---

**User**

@e2e/page-objects/card-modal.page.ts:59-60 
This locator is not visible
Maybe it's not techically a header?  The class value for that text is "PopupHeader_content__i14Qi"  
What about verifying placeholder="Enter due date..." is visible?

---

**Cursor**

Checking how the Due Date popup renders and updating the page object.


Adding `enterDueDate` to `EN_PLACEHOLDER` and scoping the due-date flow with a dialog filter (like the labels picker), since `Popup.Header` renders plain text in a `div`, not a heading.


Here’s what was wrong and what we did.

**Why `getByRole('heading', { name: 'Due Date' })` failed:** [`PopupHeader.jsx`](client/src/components/Utils/PopupElements/PopupHeader.jsx) only renders a `div` with the title text (`PopupHeader_content__…`). It is **not** a heading, so there is no `heading` role.

**Changes:**
1. **`EN_PLACEHOLDER.enterDueDate`** — `'Enter due date...'` (same as `common.enterDueDate` in [`DueDateEditStep.jsx`](client/src/components/DueDateEditStep/DueDateEditStep.jsx)).
2. **`dueDatePickerDialog`** — `getByRole('dialog').filter({ has: getByPlaceholder(enterDueDate) })`, same idea as the labels picker so the step stays inside the floating dialog.
3. **`setDueDateViaCalendar`** — Asserts with `expect(dueField).toBeVisible()` on that placeholder, clicks a day **inside** `dueDatePickerDialog`, clicks **Save** on that dialog, then `expect(this.dueDatePickerDialog).toHaveCount(0)` after it closes.

---

**User**

@e2e/page-objects/card-modal.page.ts:55-56 
Finding 2 elements of this locator

---

**Cursor**

Identifying duplicate matches: the description header icon uses `title={common.addDescription}` ('Add Description') and the body CTA uses `title={common.addDescription}` plus visible `action.addDescription` ('Add description'). Scoping to the body button via the distinct accessible name from `action.addDescription`.


Here’s what was going on.

In [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) there are two controls that look like “add description”:

1. **Header** — icon button with `title={t('common.addDescription')}` → **`Add Description`**
2. **Body** — primary button with the same `title` but visible text `t('action.addDescription')` → **`Add description`** (lowercase “d”)

`getByRole('button', { name: 'Add Description' })` matched **both** (title drives the name for the icon-only control).

**Updates:**

1. **`EN_PLACEHOLDER.actionAddDescription`** — `'Add description'` (`action.addDescription`), used for `getByRole('button', { name: …, exact: true })` so only the body CTA is targeted.

2. **`EN_PLACEHOLDER.editDescription`** — `'Edit Description'` for `getByTitle`, with **`.first()`**, because the header pencil and the preview block share that title; either one opens the editor.

3. **`setDescription`** — If a body “Add description” button exists, click it; otherwise click the first “Edit Description” control.

---

**User**

@e2e/page-objects/card-modal.page.ts:81 
This is finding two elements

Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Close Card' }).locator('..').locator('..').locator('..').getByTitle('Add Task') resolved to 2 elements:
    1) <button type="button" title="Add Task" class="Button_button__MyUo6 Button_icon__bTwLt">…</button> aka getByRole('button', { name: 'Add Task' }).first()
    2) <button type="button" title="Add Task" class="Button_button__MyUo6 Button_default__JfKkN Tasks_taskButton__eNGD7">Add Task</button> aka getByText('Add Task')

---

**Cursor**

Targeting the tasks-area default button: header uses an icon-only button titled `common.addTask` (`Add Task`); the list uses `content={common.addTask}`—same accessible name. Scoping to the task row button (e.g. `taskButton` class) avoids the header icon.


Scoping to the Tasks module header: the header icon and the in-list `TaskAdd` button both use `common.addTask` (`Add Task`) for name/title. Clicking the Tasks header icon matches `handleTaskAddOpen` and works when the tasks section is collapsed.


Here’s what was going wrong:

- **Header** ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) ~687): icon button with `title={common.addTask}` → accessible name **Add Task**.
- **Task list** ([`Tasks.jsx`](client/src/components/Tasks/Tasks.jsx) ~149): default button with `content={common.addTask}` → same **Add Task** name.

So `getByTitle('Add Task')` / `getByRole({ name: 'Add Task' })` on `root` matched **both**.

**Change:** Introduced `addTaskHeaderButton`, scoped to the **Tasks** block header only:

- `root.locator('[class*="moduleHeader"]')` (same pattern as hashed `CardModal_moduleHeader__…`)
- `.filter({ has: page.getByText('Tasks', { exact: true }) })` so it’s the row whose header includes the **Tasks** label
- `.getByRole('button', { name: EN_PLACEHOLDER.addTask, exact: true })` → only the **+** in that header

`EN_PLACEHOLDER` now includes **`tasksSectionTitle: 'Tasks'`** and **`addTask: 'Add Task'`** (aligned with `common.tasks` / `common.addTask`).

`addTaskNamed` uses **`addTaskHeaderButton.click()`**, which still goes through **`handleTaskAddOpen`** (expand tasks if needed and open the composer), so behavior stays the same as clicking the header control before.

---

**User**

@e2e/page-objects/card-modal.page.ts:106 
Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Close Card' }).locator('..').locator('..').locator('..').getByTitle('Add Attachment') resolved to 2 elements:
    1) <button type="button" title="Add Attachment" class="Button_button__MyUo6 Button_icon__bTwLt">…</button> aka getByRole('button', { name: 'Add Attachment', exact: true })
    2) <button type="button" title="Add Attachment" class="Button_button__MyUo6 Button_default__JfKkN CardModal_addAttachmentButton__3gsbJ">…</button> aka getByRole('button', { name: 'Add attachment', exact: true })

---

**Cursor**

Scoping to the Attachments module header: only the icon lives there; the default "Add attachment" button is in the body below (`addAttachmentButton`).


Same situation as tasks/description:

- **Header** ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) ~728): icon with `title={common.addAttachmentButton}` → **Add Attachment**
- **Body** (~753): default button with the same `title` plus `common.addAttachment` text → accessible name **Add attachment**

So `getByTitle('Add Attachment')` hit both controls.

**Change:** Added `addAttachmentHeaderButton`, scoped like `addTaskHeaderButton`:

- `moduleHeader` that contains the **Attachments** label (`EN_PLACEHOLDER.attachmentsSectionTitle`)
- `getByRole('button', { name: EN_PLACEHOLDER.addAttachmentButton, exact: true })` — only the **+** in that header (the big “Add attachment …” control lives in the section below, not in that header row)

`EN_PLACEHOLDER` now includes `attachmentsSectionTitle: 'Attachments'` and `addAttachmentButton: 'Add Attachment'`.

`addAttachmentFromFile` clicks `addAttachmentHeaderButton`, which still opens the file picker when the attachments block is collapsed (only the header control is in the DOM).

---

**User**

@e2e/page-objects/card-modal.page.ts:106 
Same for 'Add Comment' locator

Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Close Card' }).locator('..').locator('..').locator('..').getByTitle('Add Comment') resolved to 2 elements:
    1) <button type="button" title="Add comment" class="Button_button__MyUo6 Button_icon__bTwLt">…</button> aka getByRole('button', { name: 'Add comment' }).first()
    2) <button type="button" title="Add comment" class="Button_button__MyUo6 Button_default__JfKkN">Add comment</button> aka getByText('Add comment')

---

**Cursor**

Scoping the Comments header: both controls use `common.addComment` (`Add comment`).


In [`Comments.jsx`](client/src/components/CardModal/Comments/Comments.jsx), the header icon and the default **Add comment** control both use `common.addComment` (`Add comment`), so `getByTitle('Add Comment')` was wrong casing-wise and still matched two nodes.

**Updates:**
- **`EN_PLACEHOLDER.commentsSectionTitle`** → `'Comments'` (`common.comments`)
- **`EN_PLACEHOLDER.addComment`** → `'Add comment'` (`common.addComment`)
- **`addCommentHeaderButton`** — same pattern as tasks/attachments: `moduleHeader` filtered by **Comments**, then `getByRole('button', { name: 'Add comment', exact: true })` (header **+** only)
- **`addComment`** — uses `addCommentHeaderButton.click()` so it still runs `openAddComment` when the block is collapsed

---

**User**

Re-scan @e2e/page-objects/card-modal.page.ts  and see if other locators need that same kind of adjustment

---

**Cursor**

Reading `card-modal.page.ts` and `en-locale.ts` to implement scoped locators.


Implementing scoped locators for Labels and Due Date (`headerItems` rows), a description-scoped Save (avoids multiple Save buttons when comment/task editors are open), and centralizing action strings.


Here’s what was still risky in `card-modal.page.ts` and what we changed.

### Adjustments (same idea as `moduleHeader` + section title)

1. **`addLabelByName`** — `getByTitle('Add Label')` on `root` could overlap with anything else using that title. Labels live in a **`headerItems`** row, not `moduleHeader`, so the pattern is:
   - `root.locator('[class*="headerItems"]').filter({ has: getByText('Labels') }).getByTitle('Add Label')`  
   Exposed as **`addLabelHeaderButton`**.

2. **`setDueDateViaCalendar`** — Same for **`Add Due Date`**: scoped to the **Due Date** `headerItems` row as **`addDueDateHeaderButton`**. This matches cards **without** a due date (title is **`Edit Due Date`** once set).

3. **`setDescription`** — **`root.getByRole('button', { name: 'Save' })`** can match other **`action.save`** buttons (e.g. comment editor). **`descriptionSaveButton`** scopes to the block that contains the **Description** module title and that **Save** control.

### Also centralized copy

- New strings in [`e2e/fixtures/en-locale.ts`](e2e/fixtures/en-locale.ts): `labelsSectionTitle`, `addLabel`, `dueDateSectionTitle`, `addDueDate`, `descriptionSectionTitle`, plus **`EN_ACTION`** (`save`, `duplicateCard`) for `getByRole`.
- Due date dialog **Save** and **Duplicate Card** now use **`EN_ACTION`** with **`exact: true`**.

### Left as-is (low duplicate risk)

- **`editCardMenuButton`** (`getByTitle('Edit Card')`) — single ellipsis trigger in the open modal.
- **`duplicateCardFromActionsMenu`** — still at `page` level; only one **Duplicate Card** in the actions popup; **`exact: true`** tightens the role match.

`pnpm test:e2e:compile` passes. If you later test **changing** due date on a card that already has one, add a second locator (e.g. **`editDueDate`** title) or an `or()`/`getByTitle` branch.

---

**User**

@e2e/page-objects/card-modal.page.ts:108 
This locator is timing out

---

**Cursor**

Investigating the locator: the Description header and the editor (with Save) are siblings, so a `div` filtered by containing "Description" can match the `moduleHeader` div, which has no Save — causing a failed or empty resolution. Checking the file and fixing the locator.


Identifying the issue: the Description label sits in `moduleHeader` while Save sits in a sibling content div. Filtering with `has: getByText('Description')` matches the header row, which has no Save. Scoping to a div that contains the description placeholder (same subtree as the editor controls) fixes it.


Here’s what was going wrong.

**Cause:** In [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx), the **“Description”** label is in a **`moduleHeader`** row, and **Save** is in the **next sibling** (`DescriptionEdit`’s control row). A locator like “`div` that contains the text **Description**” matches that **header** `div`, which **does not** contain the Save button. Depending on how Playwright walks those matches, you can end up with **no** Save (and a **timeout** on click).

**Change:** Scope with the same subtree as the editor: a `div` under `root` that **`has` the description placeholder** (`Enter description...`), then **`getByRole('button', { name: 'Save' })`**. That wrapper is the one that contains both the MD editor and the Cancel/Save row.

Removed the unused **`descriptionSectionTitle`** entry from [`e2e/fixtures/en-locale.ts`](e2e/fixtures/en-locale.ts) since it’s no longer needed.

---

**User**

@e2e/page-objects/card-modal.page.ts:159-160 

editCardMenuButton finds 32 elements
Error: locator.click: Error: strict mode violation: getByTitle('Edit Card') resolved to 32 elements:
    1) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka getByRole('button', { name: 'Edit Card' }).nth(1)
    2) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka getByRole('button', { name: 'Edit Card' }).nth(3)
    3) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka getByRole('button', { name: 'Edit Card' }).nth(5)
    4) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka getByRole('button', { name: 'Edit Card', exact: true }).nth(3)
    5) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka getByRole('button', { name: 'Edit Card', exact: true }).nth(4)
    6) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka getByRole('button', { name: 'Edit Card', exact: true }).nth(5)
    7) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka locator('div:nth-child(2) > .List_outerWrapper__B4Idr > .List_cardsInnerWrapper__t3Hsf > .List_cardsOuterWrapper__lqc2\\+ > div > .List_cards__soDK7 > div:nth-child(2) > .Card_card__zQfcO > .Card_popupWrapper__3a-YJ > div > .Button_button__MyUo6')
    8) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka locator('div:nth-child(2) > .List_outerWrapper__B4Idr > .List_cardsInnerWrapper__t3Hsf > .List_cardsOuterWrapper__lqc2\\+ > div > .List_cards__soDK7 > div:nth-child(3) > .Card_card__zQfcO > .Card_popupWrapper__3a-YJ > div > .Button_button__MyUo6')
    9) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka locator('div:nth-child(2) > .List_outerWrapper__B4Idr > .List_cardsInnerWrapper__t3Hsf > .List_cardsOuterWrapper__lqc2\\+ > div > .List_cards__soDK7 > div:nth-child(4) > .Card_card__zQfcO > .Card_popupWrapper__3a-YJ > div > .Button_button__MyUo6')
    10) <button type="button" title="Edit Card" class="Button_button__MyUo6 Button_icon__bTwLt Card_editCardButton__0U0o1">…</button> aka locator('div:nth-child(3) > .List_outerWrapper__B4Idr > .List_cardsInnerWrapper__t3Hsf > .List_cardsOuterWrapper__lqc2\\+ > div > .List_cards__soDK7 > div > .Card_card__zQfcO > .Card_popupWrapper__3a-YJ > div > .Button_button__MyUo6').first()
    ...

---

**Cursor**

Scoping the edit menu button to the card modal `root` — `page.getByTitle('Edit Card')` matches every card on the board.


Scoping the menu button to `this.root` and centralizing the string in `en-locale.ts`.


**What went wrong:** `editCardMenuButton` used `page.getByTitle('Edit Card')`, so Playwright matched **every** board card’s overflow control ([`Card.jsx`](client/src/components/Card/Card.jsx)), not only the one in the open modal.

**What we changed:** Resolve the control from **`this.root`** (the modal shell derived from **Close Card**) and use **`getByRole('button', { name: … })`**, which matches the same accessible name as `title` for that icon button.

- Added **`EN_PLACEHOLDER.editCard`** (`'Edit Card'`) in [`e2e/fixtures/en-locale.ts`](e2e/fixtures/en-locale.ts) with a note that it must stay scoped to the modal on board views.
- Set **`editCardMenuButton`** to  
  `this.root.getByRole('button', { name: EN_PLACEHOLDER.editCard, exact: true })`  
  in [`e2e/page-objects/card-modal.page.ts`](e2e/page-objects/card-modal.page.ts).

`duplicateCard` stays on `page` for now; with only one actions menu open it should stay unique. If that ever flakes, we can tie it to the floating popup.

---

**User**

@e2e/page-objects/board.page.ts:100-101 
    await expect(column.getByText(cardName, { exact: true })).toBeVisible();

Error: expect(locator).toBeVisible() failed

Locator: locator('[data-rbd-droppable-id^="list:"]').nth(6).getByText('E2E move new col 1775254520278', { exact: true })
Expected: visible
Error: element(s) not found

---

**Cursor**

Tracing how we locate columns and cards in the board page object and in the client UI.


Identifying the issue: using `listDroppables.nth(count - 1)` is fragile—DOM order can diverge from “new list at end,” or the drag may not register onto the intended column. Locating the card droppable by list header name (scoped to the list column `Draggable`) matches how users identify columns and stabilizes the test.


Using the list column's `Draggable` (`data-rbd-draggable-id^="list:"`) plus its header text to find the inner card `Droppable`. `nth(count - 1)` can target the wrong list if DOM order differs or the drag misses the intended column.


Here’s what was going wrong and what we changed.

### Cause
The test used **`listDroppables.nth(count() - 1)`** as both drag target and assertion scope. That assumes the **last** `[data-rbd-droppable-id^="list:"]` node is always the list you just added and that the drop landed there. If **order**, **timing**, or **where the drop hits** is off, the card can stay in the first column while the test looks in **`nth(6)`**, so `getByText(cardName)` finds **nothing** in that droppable.

### Fix
1. **`listCardDroppableByListName(listName)`** — Finds the list **column** via [`List.jsx`](client/src/components/List/List.jsx) **`data-rbd-draggable-id^="list:"`** and **`getByText(listName)`**, then the **inner** card area **`[data-rbd-droppable-id^="list:"]`**. That ties the droppable to the **named** column, not an index.

2. **`dragCardToListNamed(cardName, listName)`** / **`expectCardVisibleInListNamed(listName, cardName)`** — Drag and assert using that locator.

3. **`addListColumn`** — After the title is visible, **`expect(listCardDroppableByListName(name)).toBeVisible()`** so the next step doesn’t run before the new list’s card area exists.

4. **Spec** — The “new column” test now uses **`listName`** instead of **`count - 1`**.

Index-based helpers (`dragCardToColumnIndex`, `expectCardVisibleInColumn`) are unchanged for the other tests. A short comment on **`listDroppables`** notes that **`nth`** is order-based and that **named** columns are safer when you have a title.

---

**User**

@e2e/page-objects/board.page.ts:128-129 
    const droppable = this.listCardDroppableByListName(listName);
    await expect(droppable.getByText(cardName, { exact: true })).toBeVisible();

This expect timed out

---

**Cursor**

Tracing the DOM and drag flow to determine why the assertion times out.


Fixing list column resolution: scoping the list title to the header (avoiding accidental matches) and asserting the card exists anywhere in that column (including the card `Draggable`), since the inner droppable can be a poor query target. Scrolling the column into view before drag and assert for horizontally scrolled boards.


Fixing the filter: `has: column.getByText(...)` isn't scoped per card row. Using an inner locator that resolves inside each `[data-rbd-draggable-id^="card:"]` match:


Simplifying the assertion: with header-scoped columns, `column.getByText(cardName)` should suffice and avoids filter/`has` scoping pitfalls.


Here’s what was going wrong and what we changed.

### Why it timed out
1. **Wrong column** — `.filter({ has: page.getByText(listName) })` on the list `Draggable` matches any column where that string appears **anywhere** (for example another control or, in theory, a card). You can end up dragging to / asserting against **the wrong** `list:` droppable.
2. **Too narrow assert** — Requiring `cardName` under only the **inner** `list:${id}` droppable is brittle with react-beautiful-dnd (placeholder, layout, timing). The card is still under the **list column** subtree.

### What we did
1. **`listColumnByListName(listName)`** — Same `data-rbd-draggable-id^="list:""` root, but `has` is tied to the list title in the name cell:  
   `[class*="headerName"]` + `getByText(listName)` (see [`List.jsx`](client/src/components/List/List.jsx)), so the column is chosen by the **header**, not random text in the column body.

2. **`listCardDroppableByListName`** — Now `listColumnByListName(listName).locator('[data-rbd-droppable-id^="list:"]').first()` so drag targets stay aligned with that column.

3. **`dragCardToListNamed`** — Scrolls the **column** first (helps with horizontal board scroll), then source/target, then `steps: 20`.

4. **`expectCardVisibleInListNamed`** — Scrolls the column, then  
   `expect(column.getByText(cardName, { exact: true })).toBeVisible()`  
   so the card can match anywhere in that column, not only inside the droppable wrapper.

`addListColumn` still waits on `listCardDroppableByListName`, which now uses the header-scoped column, so that wait stays valid.

---

**User**

@e2e/page-objects/board.page.ts:138 
    await expect(column.getByText(cardName, { exact: true })).toBeVisible();

Error: expect(locator).toBeVisible() failed

Locator: locator('[data-rbd-draggable-id^="list:"]').filter({ has: locator('[class*="headerName"]').filter({ has: getByText('E2E List 1775255196787', { exact: true }) }) }).getByText('E2E move new col 1775255196787', { exact: true })
Expected: visible
Error: element(s) not found


---

**Cursor**

Investigating list header structure and drag-drop behavior for empty lists — the card likely isn't landing in the new column or the column locator fails.


Identifying issues:
1. Column scoping via `[class*="headerName"]` can break if CSS modules omit readable names or match the wrong node.
2. `getByText(cardName)` can fail when the title is split across nodes (LinkifiedTextRenderer) or line-clamped.
3. Drag should target the card's `Draggable` (via `title={name}` on the card) for a reliable handle.

Using `getByTitle` for both list and card — List and Card set `title={name}` on the name elements.


Here’s what was going wrong and what we changed.

### Why `column.getByText(cardName)` found nothing
1. **Column locator** — Relying on `[class*="headerName"]` is brittle (builds can drop readable class fragments; `headerNameCollapsed` also matches `*headerName*`). If the filter never matched the real list column, you’d get an empty `column` and any chained query fails.
2. **Text matching** — Card titles use [`LinkifiedTextRenderer`](client/src/components/Utils/LinkifiedTextRenderer/LinkifiedTextRenderer.jsx) and [`-webkit-line-clamp`](client/src/components/Card/Card.module.scss) on `.name`. `getByText(..., { exact: true })` can miss or be flaky compared to a single full string.

### What we use instead
Both the **list** and **card** name nodes set **`title={name}`** ([`List.jsx`](client/src/components/List/List.jsx), [`Card.jsx`](client/src/components/Card/Card.jsx)):

- **`listColumnByListName`** — `filter({ has: page.getByTitle(listName, { exact: true }) })` so the column is chosen by the list header’s `title`, not CSS class hacks.
- **`expectCardVisibleInListNamed`** — `expect(column.getByTitle(cardName, { exact: true })).toBeVisible()` so we assert on that same stable attribute.
- **`dragCardToListNamed`** — Drag the **`[data-rbd-draggable-id^="card:"]`** row that contains `getByTitle(cardName)` (the real card handle), with **`targetPosition: { x: 20, y: 36 }`** on the empty list droppable so drops register more reliably.

**Note:** Two lists with the **same** name would make `listColumnByListName` ambiguous; your timestamps keep names unique, which is fine for these tests.

---

**User**

@e2e/page-objects/board.page.ts:147 
    await expect(column.getByTitle(cardName, { exact: true })).toBeVisible();

Error: expect(locator).toBeVisible() failed

Locator: locator('[data-rbd-draggable-id^="list:"]').filter({ has: getByTitle('E2E List 1775255501721', { exact: true }) }).getByTitle('E2E move new col 1775255501721', { exact: true })
Expected: visible
Error: element(s) not found

Also check @e2e/page-objects/board.page.ts:152 and @e2e/page-objects/board.page.ts:156 might have the same issue

---

**Cursor**

Investigating card DOM structure and improving locators. Drag may be failing, or `getByTitle`/`getByText` may not match the rendered card. Using card draggables scoped by `hasText` for robust matching.


Identifying the issue: `getByTitle`/`getByText` can fail across engines or when the card isn't in the column (drag didn't complete). Scoping to react-beautiful-dnd card rows (`[data-rbd-draggable-id^="card:"]`) and using `filter({ hasText: cardName })` matches visible subtree text regardless of `title` or text-node splitting.


Fixing the type error: `cardDraggablesWithName` expects a `Locator`; using a root locator for page-wide queries.


Here’s what was going wrong and what we changed.

### Why `getByTitle(cardName)` failed
- If the drop never happens, the card never appears under that list column, so **any** locator there will time out.
- Even when the card **is** there, `title` is not always a dependable handle in tests (a11y tree / engine differences), and **`getByText(..., { exact: true })` is brittle** with [`LinkifiedTextRenderer`](client/src/components/Utils/LinkifiedTextRenderer/LinkifiedTextRenderer.jsx) and line-clamped `.name` ([`Card.module.scss`](client/src/components/Card/Card.module.scss)).

### Approach: scope to RBD card rows + `hasText`
Board cards are always in a **`Draggable`** with `data-rbd-draggable-id^="card:"` ([`Card.jsx`](client/src/components/Card/Card.jsx)). Subtree text is what users see, so:

- **`cardDraggablesWithName(scope, cardName)`** → `scope.locator('[data-rbd-draggable-id^="card:"]').filter({ hasText: cardName })`
- **`allCardDraggablesWithName(cardName)`** → same under `page.locator('body')` for **page-wide** queries

### Updates
| Method | Change |
|--------|--------|
| **`expectCardVisibleInListNamed`** | Assert `cardDraggablesWithName(column, cardName).first()` visible |
| **`expectCardAbsentFromColumn`** | `toHaveCount(0)` on `cardDraggablesWithName(column, cardName)` |
| **`expectCardCountWithName`** | `toHaveCount` on **`allCardDraggablesWithName`** — counts **board card rows only**, not extra `getByText` hits (e.g. modal copy of the title) |
| **`expectCardVisibleInColumn`** | Same card-draggable + `hasText` pattern + scroll |
| **`dragCardToColumnIndex` / `dragCardToListNamed`** | Start drag from **`allCardDraggablesWithName(...).first()`** |
| **`dragCardBeforeInColumn`** | Source/target via **`cardDraggablesWithName(column, …)`** |

If the move test still flakes, the next place to harden is **DnD** (e.g. drop target / timing), not the locator — but these assertions should now match the real board cards whenever the card is in that column.

---

**User**

@e2e/page-objects/board.page.ts:157 
    await expect(this.cardDraggablesWithName(column, cardName).first()).toBeVisible();

Error: expect(locator).toBeVisible() failed

Locator: locator('[data-rbd-draggable-id^="list:"]').filter({ has: getByTitle('E2E List 1775255855530', { exact: true }) }).locator('[data-rbd-draggable-id^="card:"]').filter({ hasText: 'E2E move new col 1775255855530' }).first()
Expected: visible
Error: element(s) not found

---

**Cursor**

Investigating alternative ways to move a card: Playwright's `dragTo` often fails with react-beautiful-dnd. Checking the app's move-card UI (modal list dropdown or move step).


Replacing unreliable react-beautiful-dnd `dragTo` with the card modal's list dropdown (`onMove`), which is stable for automation.


Adding `moveCardToListViaModal` using the card modal list dropdown (same code path as `onMove`). Playwright's `dragTo` often doesn't complete drops with react-beautiful-dnd.


Here’s what was going wrong and what we did.

### Root cause
Playwright’s **`dragTo`** often **does not finish a real react-beautiful-dnd drop** (pointer lifecycle / hit targets), so the card **never** lands in the new list. In that situation every assertion scoped to that list (including `cardDraggablesWithName`) will keep failing with **“element(s) not found”** — it’s not mainly a locator bug.

### Fix: move via the same path as the app
The card modal list control is a real **`onMove(list.id)`** ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `Dropdown` with `selectFirstOnSearch`). That path is stable in E2E.

**New helpers in [`board.page.ts`](e2e/page-objects/board.page.ts):**

1. **`moveCardToListViaModal(cardName, listName)`** — Opens the card, clicks the list field (`headerListField`), waits for the dropdown search input, **`fill(listName)`**, **`Enter`** to submit, then **`closeCardModal()`**.

2. **`listNameAtBoardColumnIndex(index)`** — Reads the visible list title from the board so we don’t hardcode Getting Started list names.

**[`dragCardToListNamed`](e2e/page-objects/board.page.ts)** is still there but documented as flaky with RBD.

### Spec updates ([`cards.spec.ts`](e2e/specs/cards.spec.ts))
- **“adds a new column and moves a card into it”** — uses **`moveCardToListViaModal`** instead of drag.
- **“moves a card between two existing columns”** — resolves the second column’s name with **`listNameAtBoardColumnIndex(1)`**, moves with **`moveCardToListViaModal`**, then asserts with **`expectCardVisibleInListNamed`** + **`expectCardAbsentFromColumn(0, …)`**.

The **within-column reorder** test still uses **`dragCardBeforeInColumn`** (same list only); if that flakes too, we can revisit with a product-specific flow later.

---

**User**

@e2e/page-objects/board.page.ts:147 
    await this.cardModalRoot.locator('[class*="headerListField"]').click();

Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Close Card' }).locator('..').locator('..').locator('..').locator('[class*="headerListField"]') resolved to 3 elements:
    1) <div class="CardModal_headerListFieldWrapper__Qgk2U">…</div> aka locator('div').filter({ hasText: /^Getting StartedMove Card To List$/ }).first()
    2) <div title="Getting Started" class="CardModal_headerListField__f5TBr">Getting Started</div> aka getByText('Getting Started').nth(5)
    3) <svg viewBox="0 0 856 512" xmlns="http://www.w3.org/2000/svg" class="Icon_icon__8Hcz6 Icon_size10__IlI9J CardModal_headerListFieldIcon__ziRgG">…</svg> aka getByRole('img', { name: 'Move Card To List' })


---

**Cursor**

Identifying the issue: `[class*="headerListField"]` matches `headerListFieldWrapper`, `headerListField`, and `headerListFieldIcon` because they share the substring. Clicking the wrapper (the intended hit target) fixes it.


Here’s what was wrong:

The selector `[class*="headerListField"]` matches **any** class that contains that substring, including:

- `CardModal_headerListField**Wrapper**…`
- `CardModal_headerListField**__**…` (the real title cell)
- `CardModal_headerListField**Icon**…` (the chevron)

So Playwright found **three** nodes and hit strict mode.

**Change:** Click **`[class*="headerListFieldWrapper"]`** instead. That matches only the list dropdown container in the modal (one per card), and the click still lands on the inner control that opens the dropdown. A short comment in code explains why we avoid the looser `headerListField` substring.

---

**User**

@e2e/page-objects/board.page.ts:150 

Error: locator.waitFor: Test timeout of 7000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Close Card' }).locator('..').locator('..').locator('..').locator('[class*="headerListFieldWrapper"]').locator('[class*="dropdownSearchInput"]') to be visible

Looks like the card details might be hiding the new column

---

**Cursor**

Checking the modal structure: the list control may be off-screen when details are long, or the dropdown input may be present but not considered "visible". Fixing by scrolling the control into view, using a precise click target, and waiting/filling more reliably.


Clicking the wrapper can miss the inner `onClick` handler (padding/empty flex space). Opening via the chevron icon (`Move Card To List`) targets the interactive row reliably. Waiting for the search input with `attached` and using `fill({ force: true })` if visibility checks fail during animation.


Here’s what was going wrong and what we changed.

### Why it hung on `waitFor({ state: 'visible' })`
1. **Opening the dropdown** – A click on **`headerListFieldWrapper`** uses the **wrapper’s** box. The handler is on the **inner** `div` (`onClick={handleDropdownClick}`). The center of the wrapper can land on **padding** or empty flex space, so **nothing runs** and the dropdown (and search `input`) **never mounts**.
2. **“Card details hiding…”** – If the modal body had been scrolled, the list row might not be in view. **`scrollIntoViewIfNeeded()`** on the list picker reduces that risk.

### What we did
1. **`listPicker.scrollIntoViewIfNeeded()`** before opening.
2. **Open via the chevron** – `cardModalRoot.getByRole('img', { name: EN_PLACEHOLDER.moveCardToList, exact: true }).click()` so we always hit the control that sits on the same row as `handleDropdownClick` ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) + `common.moveCardToList` on the [`Icon`](client/src/components/CardModal/CardModal.jsx)).
3. **Wait on `attached`** instead of `visible` so we don’t fail on short animations / visibility quirks.
4. **`fill(listName, { force: true })`** so typing still works if Playwright still treats the field as not “visible”.

Added **`EN_PLACEHOLDER.moveCardToList`** in [`e2e/fixtures/en-locale.ts`](e2e/fixtures/en-locale.ts) (aligned with [`packages/locales/en/core.js`](packages/locales/en/core.js)).

---

**User**

@e2e/page-objects/board.page.ts:152-153 

Error: locator.waitFor: Test timeout of 7000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Close Card' }).locator('..').locator('..').locator('..').locator('[class*="headerListFieldWrapper"]').locator('[class*="dropdownSearchInput"]')

Would closing the card details window help?

---

**Cursor**

Tracing the card modal structure: something may block opening the dropdown or the input may not be where we expect. Checking `AttachmentAddZone` and the modal DOM.


Dropdown may not be opening (click misses or ref), so the search input never mounts under `listPicker`. Waiting for `dropdownContainer` and clicking the list-name cell (the real control target). Adding a fallback click on the chevron.


Opening the dropdown: the search input only exists after the Dropdown switches from `return children` to the full `dropdownContainer` tree. Clicking the list title cell (`headerListField__`) invokes the parent's `onClick` reliably. We'll wait for `[class*="dropdownContainer"]` (appears only when open), then target its `input`. Adding a chevron fallback if the container doesn't attach.


Reducing nested waits: a 5s + 10s catch can exceed a 7s test timeout. Simplifying the open step and increasing the move describe timeout.


Here’s what was going wrong and what we changed.

### Why `dropdownSearchInput` never showed up
While the list **`Dropdown` is closed**, it only renders the trigger ([`Dropdown.jsx`](client/src/components/Utils/Dropdown/Dropdown.jsx) `if (!isOpen && children) return children`). There is **no** search `input` in the tree yet, so waiting for `dropdownSearchInput` under `headerListFieldWrapper` will **never** succeed until the dropdown actually **opens**.

So this wasn’t really “card details hiding the new column”: the **board list** isn’t involved here; the problem was **waiting for a node that doesn’t exist until `open()` runs**.

Closing the card modal would **not** help—you need the modal **open** to use the list control.

### Fixes
1. **Open the dropdown in a reliable way** — Click the **list title cell** only: `[class*="headerListField__"]` (matches `headerListField__…` but **not** `headerListFieldWrapper` / `headerListFieldIcon`). That hits the row whose parent runs `handleDropdownClick` ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx)).

2. **Wait for the right milestone** — Wait for **`[class*="dropdownContainer"]`** inside the wrapper (that node only exists after the dropdown switches to the open layout), then use **`dropdownContainer.locator('input').first()`** instead of hunting for `dropdownSearchInput` alone.

3. **Fallback** — If the container still isn’t attached in 4s, click the **Move Card To List** chevron (`getByRole('img', …)`) and wait up to 8s.

4. **Timeouts** — `playwright.config.ts` uses **`timeout: 7_000`** for the **whole** test (including the **authenticated** fixture). That’s easy to blow past while waiting for the dropdown. The **move** suite now uses **`test.describe.configure({ timeout: 45_000 })`** so those tests can finish without fighting the global cap.

If you want **all** card E2E tests to be stable with registration + board + modal, consider raising the **global** `timeout` as well; 7s is very tight for real flows.

---

**User**

@e2e/page-objects/board.page.ts:156 

Error: locator.click: Test timeout of 7000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Close Card' }).locator('..').locator('..').locator('..').getByRole('img', { name: 'Move Card To List', exact: true })

I see the dropdown open but it's not selecting the new column
Why not use the name attribute like
<div id="1745380171814274199" name="E2E List 1775257130012" class="Dropdown_dropdownItem__maG18" data-prevent-card-switch="true">E2E List 1775257130012</div>

---

**Cursor**

Opening works; selection fails because search + Enter is unreliable. Clicking the dropdown item that has `name={listName}` (and visible text) matches the app. Removing the flaky `getByRole('img')` fallback that can timeout.


Selecting the list by clicking the dropdown row: `Dropdown.jsx` sets `name={item.name}` on each `dropdownItem`. Using `JSON.stringify(listName)` builds a safe attribute selector. Removing the img fallback and the search+Enter path.


Here’s what was going wrong and what we changed.

### Why it didn’t “select” the new column
Typing in the search field and pressing **Enter** doesn’t always line up with how this **`Dropdown`** commits: `selectFirstOnSearch` / focus / blur can leave **`handleSubmit`** out of sync in automation. The reliable path is the same as a user picking a row: **`onClick` → `handleItemClick` → `onChange`**.

### What we do now
Each option is a **`dropdownItem`** with **`name={item.name}`** (same as the label text) in [`Dropdown.jsx`](client/src/components/Utils/Dropdown/Dropdown.jsx). After opening the list control and waiting for **`dropdownContainer`**, we click:

```ts
`[class*="dropdownItem"][name=${JSON.stringify(listName)}]`
```

scoped under **`page.locator('[class*="dropdownMenu"]').last()`** so we hit the **portaled** menu, not `cardModalRoot` only. **`JSON.stringify(listName)`** builds a safe `name="..."` fragment (quotes and escapes).

### Other cleanup
- Removed the **`getByRole('img', 'Move Card To List')`** fallback so we don’t hang when that node isn’t exposed the same way in every browser.
- Dropped **`EN_PLACEHOLDER.moveCardToList`** since nothing uses it anymore.

**Closing the card details modal** isn’t required for this flow; we still close it after the move with **`closeCardModal()`** as before.

---

**User**

@e2e/page-objects/board.page.ts:46 
    await this.cardComposerNameField.fill(cardName);

Locator timeout error

---

**Cursor**

Tracing the add-card flow and how the composer exposes its name field to the accessibility tree.


Replacing fragile `getByRole('textbox', { name: truncated })` with `getByPlaceholder` using the full `enterCardNameWithHint` string and scoping to the first list's card droppable so the locator matches reliably across engines.


Here’s what was wrong and what we changed.

### Cause
`cardComposerNameField` used **`getByRole('textbox', { name: EN_PLACEHOLDER.cardComposer })`** with the **truncated** label (`Enter card name... [Ctrl+`). That string comes from how browsers build the accessible name from the placeholder, and it **isn’t consistent** across Chromium / Firefox / WebKit, so the locator can match **nothing** and time out.

[`CardAdd.jsx`](client/src/components/List/CardAdd.jsx) uses a **`TextArea`** with  
`placeholder={t('common.enterCardNameWithHint')}` → **`Enter card name... [Ctrl+Enter] - open`** ([`core.js`](packages/locales/en/core.js)).

### Fix
1. **`EN_PLACEHOLDER.cardComposerPlaceholder`** — full hint string (replaces `cardComposer`).
2. **`cardComposerNameField`** —  
   `page.locator('[data-rbd-droppable-id^="list:"]').first().getByPlaceholder(..., { exact: true })`  
   so we target the **first list’s** composer (same as `firstAddCardButton`) and avoid relying on a flaky accessible name.
3. **`addCardToFirstColumn`** — **`waitFor({ state: 'visible' })`** after opening the composer so we don’t `fill` before the field is shown.

The “empty title” spec still uses `cardComposerNameField`; Playwright’s **`fill`** action already waits for the element, so it should stay stable.

---

**User**

@e2e/page-objects/board.page.ts:29 
After a card has been added to a column, can this locator find the next Add Card button in that same column?

Test is failing after adding the first card in the column and attempting to add the second card

---

**Cursor**

Checking how "Add card" buttons are rendered per list and in DOM order after cards are added.


Identifying the issue: when the first column's composer is open, `List.jsx` hides that column's Add card button (`!isAddCardOpen &&`). `page.getByRole('button', { name: 'Add card' }).first()` then matches the next column's Add card, while `cardComposerNameField` stays scoped to the first column — mismatch. Scoping the Add card button to the first list column and only clicking it when visible (composer closed); if it's hidden, reuse the already-open composer.


### What went wrong

No — **`page.getByRole('button', { name: 'Add card' }).first()`** is not “the next Add card in the same column.”

In [`List.jsx`](client/src/components/List/List.jsx), while a column’s composer is open, that column’s **Add card** control is **not rendered** (`!isAddCardOpen && …`). So after the first card is added (composer often **stays open** and cleared), the **first** matching “Add card” on the page is in **another list**, while `cardComposerNameField` still pointed at the **first** column’s textarea — wrong column / wrong flow.

### What we changed

1. **`firstListColumn`** — `page.locator('[data-rbd-draggable-id^="list:"]').first()` (list column root, not the inner card droppable).

2. **`firstAddCardButton`** — `firstListColumn.getByRole('button', { name: 'Add card', exact: true })` so it only targets the **first column’s** add control.

3. **`cardComposerNameField`** — same `firstListColumn`, then the inner `[data-rbd-droppable-id^="list:"]` card area + placeholder (aligned with that column).

4. **`addCardToFirstColumn`** — only clicks **`firstAddCardButton` when `count() > 0`**. If the composer is already open (second, third card…), it **skips** the click and fills the existing composer again, which matches [`CardAdd.jsx`](client/src/components/List/CardAdd.jsx) behavior after Enter (stay open, clear, refocus).

---

**User**

@e2e/page-objects/board.page.ts:57 
Error: locator.waitFor: Test timeout of 7000ms exceeded.
Call log:
  - waiting for locator('[data-rbd-draggable-id^="list:"]').first().locator('[data-rbd-droppable-id^="list:"]').first().getByPlaceholder('Enter card name... [Ctrl+Enter] - open', { exact: true }) to be visible
    16 × locator resolved to hidden <textarea name="name" spellcheck="true" placeholder="Enter card name... [Ctrl+Enter] - open" class="TextArea_textarea__p4tNX global_scrollableY__X98fs TextArea_default__CUIci"></textarea>

Multiple Kanban cards are failing with this error

---

**Cursor**

Replacing the `count() > 0` check: when the composer is closed the textarea stays in the DOM but is hidden (`wrapperClosed` → `display: none`), so `waitFor({ state: 'visible' })` times out. We'll open the composer when the field isn't visible, then wait for visibility.


Checking how `CardAdd` toggles visibility of the Add button and composer.


Identifying the issue: when the composer is closed, `CardAdd` keeps the textarea in the DOM but hides it via `wrapperClosed`; the "Add card" button only renders when `!isAddCardOpen`. Relying on `firstAddCardButton.count() > 0` can skip the click during a brief window or mis-detect state. Opening the composer when the textarea isn't visible fixes it. Updating `cancelCardComposer` so we don't click "Add card" when the composer is already open (button isn't rendered).


Composer-related flows are passing on the run we did (create long title, cancel, empty title, move tests that use `addCard`). Here’s what changed and what’s left.

### Cause
With the composer **closed**, [`CardAdd`](client/src/components/List/CardAdd.jsx) still mounts the name `<textarea>`, but the form uses `wrapperClosed` so it stays **`display: none`**. Playwright finds that node and reports it as **hidden**. Relying on `firstAddCardButton.count() > 0` could also skip the click in edge timing right after a card is created (button not mounted yet).

### Change
`addCardToFirstColumn` now:

1. `waitFor({ state: 'attached' })` on the composer field  
2. If `!isVisible()`, `waitFor` + click **Add card**  
3. Then `waitFor({ state: 'visible' })`, fill, Enter  

`cancelCardComposer` uses the same rule so we **don’t** click Add when the composer is already open (the Add control is not rendered in that state per [`List.jsx`](client/src/components/List/List.jsx)).

```53:76:e2e/page-objects/board.page.ts
  async addCardToFirstColumn(cardName: string): Promise<void> {
    // Closed composer keeps the textarea in DOM under `display: none` ([`CardAdd.jsx`](client/src/components/List/CardAdd.jsx)); `count()` on the Add button can be 0 briefly after close.
    await this.cardComposerNameField.waitFor({ state: 'attached' });
    if (!(await this.cardComposerNameField.isVisible())) {
      await this.firstAddCardButton.waitFor({ state: 'visible' });
      await this.firstAddCardButton.click();
    }
    await this.cardComposerNameField.waitFor({ state: 'visible' });
    await this.cardComposerNameField.fill(cardName);
    await this.cardComposerNameField.press('Enter');
    await this.page.getByText(cardName, { exact: true }).first().waitFor();
  }

  /** Closes the inline card composer without creating a card (Escape). */
  async cancelCardComposer(): Promise<void> {
    await this.cardComposerNameField.waitFor({ state: 'attached' });
    if (!(await this.cardComposerNameField.isVisible())) {
      await this.firstAddCardButton.waitFor({ state: 'visible' });
      await this.firstAddCardButton.click();
    }
    await this.cardComposerNameField.waitFor({ state: 'visible' });
    await this.cardComposerNameField.fill('draft-not-saved');
    await this.cardComposerNameField.press('Escape');
    await expect(this.page.getByText('draft-not-saved', { exact: true })).toHaveCount(0);
  }
```

### Local Chromium run
Five tests passed, including the create/cancel/move paths that use `addCardToFirstColumn`. Remaining failures are **not** from this line: `openCardByName` (modal root / title not found under `cardModalRoot`) and the reorder spec (first `list:` droppable not matching the first **list column**). I can tackle those next if you want the full `cards.spec` green.

---

**User**

Tackle those other failures

---

**Cursor**

Investigating modal structure and list-droppable ordering to fix `openCardByName` and the reorder test.


Inspecting CardModal structure and droppable ordering across the board.


Fixing modal waits: header title uses line-clamp and `overflow: hidden`, so Playwright can treat `getByText` as not visible. Waiting for the Close button and using `getByTitle` for title interactions. Adding `listCardDroppableAtBoardColumnIndex` and asserting relative card order for the reorder test (sample cards precede E2E cards when adding at bottom).


Applying the changes.


Clicking the card navigates to `/cards/:id`; we should wait for that URL. The 7s test timeout is too tight for navigation + modal. Fixing `openCardByName` to click the card draggable and wait for the URL, extending the edit suite timeout, and hardening the reorder assertion (drag + `toPass`).


SPA client-side navigation doesn't fire a full `load` event. Using `waitUntil: 'commit'` for `waitForURL`.


Removing `waitForURL`: it’s unreliable with Redux Router (commit may not fire consistently). Relying on the Close button appearing after clicking the card.


Identifying the issue: the card row is the RBD drag handle; clicking it can start a drag instead of firing the inner `div.content` navigation. Unpersisted cards use a `<span>` without `onClick` until the server confirms. Clicking the title cell (`title={name}`) targets the navigation handler, and we'll wait for `draggable="true"` so the card is persisted and editable.


RBD sets `draggable="false"` on card wrappers (custom drag). Optimistic cards use `data-rbd-draggable-id="card:local:…"`; `hasText` was matching the wrong row. Waiting for a persisted row (`card:` but not `card:local:`) and clicking its title.


Moving `boardPersistedCardRowByName` above `openCardByName` so the class reads top-to-bottom.


Here is what was wrong and what we changed.

### 1. Modal / `openCardByName` timeouts
- **Header title** is line-clamped, so `getByText(..., { exact: true })` on the modal was often treated as not visible.
- **`cardModalRoot`** from three parents of “Close Card” pointed at the inner flex container, not the real modal shell.
- **Opening a card**: the RBD **wrapper** is the drag handle; a generic row click often does not run `navigate`. **`hasText` was also matching the optimistic row** `data-rbd-draggable-id="card:local:…"` and then resolving to a **different** persisted card that shared substring overlap in the list.

**Changes:** `cardModalRoot` (and `CardModalPage.root`) use `[class*="CardModal_wrapper"]` filtered by the visible Close button. **`boardPersistedCardRowByName`** excludes `card:local:…`. **`openCardByName`** waits for the title cell and clicks **`getByTitle(cardName)`** on that row, then waits for Close. **`renameCardFromModal`** / **`renameTitleFromModal`** use **`getByTitle`** for edit and for the final check.

### 2. Reorder test
- New cards sit **below** imported “Getting Started” cards, so “first card in column === C” was wrong.
- Column helpers now use **`listCardDroppableAtBoardColumnIndex`** (list column → card droppable) instead of a bare global `list:` droppable list.

**Changes:** **`expectCardNamesOrderedInColumn(0, [c, a, b])`** checks DOM order only for those three titles. **`dragCardBeforeInColumn`** uses more drag steps and a clearer target position. Assertion is wrapped in **`expect(...).toPass({ timeout: 20_000 })`** for RBD updates.

### 3. Timeouts
- **`test.describe.configure({ timeout: 45_000 })`** on **Kanban cards — edit** and **Kanban cards — move** so heavy flows stay under the global 7s default.

`e2e/specs/cards.spec.ts` passes on **chromium, firefox, and webkit** (27 runs total), and `pnpm test:e2e:compile` is clean.

