/**
 * English copy for user-first E2E locators. Must match `packages/locales/en/core.js` and Playwright `locale: 'en-US'`.
 *
 * @see PROMPTS_init_tests.md — list composer vs modal name field.
 */
export const EN_PLACEHOLDER = {
  /**
   * List inline card composer ([`CardAdd.jsx`](client/src/components/List/CardAdd.jsx)) `common.enterCardNameWithHint`.
   * Prefer `getByPlaceholder` + scope to the first list card area in [`BoardPage`](e2e/page-objects/board.page.ts); `getByRole('textbox', { name })` varies by engine (truncation / textarea naming).
   */
  cardComposerPlaceholder: 'Enter card name... [Ctrl+Enter] - open',
  /** Card modal title editor ([`NameField.jsx`](client/src/components/CardModal/NameField.jsx)). */
  cardModalName: 'Enter card name...',
  listName: 'Enter list name...',
  description: 'Enter description...',
  taskDescription: 'Enter task description...',
  /** [`Comments.jsx`](client/src/components/CardModal/Comments/Comments.jsx) `enterComment` + `writeCommentHint`. */
  comment: 'Enter comment... [Ctrl+Enter] - submit',
  /** [`LabelsStep.jsx`](client/src/components/LabelsStep/LabelsStep.jsx) — scopes the labels `dialog` away from card header chips. */
  searchLabels: 'Search labels or create one...',
  /** [`DueDateEditStep.jsx`](client/src/components/DueDateEditStep/DueDateEditStep.jsx) `common.enterDueDate`. */
  enterDueDate: 'Enter due date...',
  /**
   * Card modal body CTA ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `action.addDescription`).
   * Distinct from the header icon, which only has `common.addDescription` (`Add Description`) as `title`.
   */
  actionAddDescription: 'Add description',
  /** [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `common.editDescription` on header + preview button. */
  editDescription: 'Edit Description',
  /** [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) tasks block `common.tasks`. */
  tasksSectionTitle: 'Tasks',
  /** [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `common.addTask` (header icon + list button share the name). */
  addTask: 'Add Task',
  /** [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) attachments block `common.attachments`. */
  attachmentsSectionTitle: 'Attachments',
  /** Header + icon `title` ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `common.addAttachmentButton`). */
  addAttachmentButton: 'Add Attachment',
  /** [`Comments.jsx`](client/src/components/CardModal/Comments/Comments.jsx) block `common.comments`. */
  commentsSectionTitle: 'Comments',
  /** [`Comments.jsx`](client/src/components/CardModal/Comments/Comments.jsx) `common.addComment` (header icon + body button). */
  addComment: 'Add comment',
  /** [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) labels `headerItems` row `common.labels` (title context). */
  labelsSectionTitle: 'Labels',
  /** [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `common.addLabel` on the labels row icon. */
  addLabel: 'Add Label',
  /** [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) due date row `common.dueDate_title`. */
  dueDateSectionTitle: 'Due Date',
  /** [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `common.addDueDate` when the card has no due date yet. */
  addDueDate: 'Add Due Date',
  /**
   * [`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `common.editCard` (ellipsis → actions menu).
   * Board [`Card.jsx`](client/src/components/Card/Card.jsx) uses the same `title`; always scope with modal `root`, not `page`.
   */
  editCard: 'Edit Card',
} as const;

/** [`packages/locales/en/action.js`](packages/locales/en/action.js) — shared action labels for `getByRole`. */
export const EN_ACTION = {
  save: 'Save',
  duplicateCard: 'Duplicate Card',
} as const;
