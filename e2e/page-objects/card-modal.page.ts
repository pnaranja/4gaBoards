import { expect, type Locator, type Page } from '@playwright/test';

import path from 'path';

import { EN_ACTION, EN_PLACEHOLDER } from '../fixtures/en-locale';

/**
 * Card modal / side panel (opened from board or direct route).
 * Title field: prefer DOM chain from Close Card (see PROMPTS_init_tests.md); modal name also matches
 * `EN_PLACEHOLDER.cardModalName` if a placeholder-based locator is needed.
 */
export class CardModalPage {
  private readonly page: Page;

  readonly closeCardButton: Locator;
  readonly root: Locator;
  /** Same row as the card title in the modal header (avoids matching list composers). */
  readonly cardNameEditField: Locator;
  readonly descriptionTextarea: Locator;
  readonly taskNameTextarea: Locator;
  readonly commentTextarea: Locator;
  /** Card modal header ellipsis ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx)); scoped to `root` so board cards are not matched. */
  readonly editCardMenuButton: Locator;
  /** Floating labels picker ([`LabelsStep`](client/src/components/LabelsStep/LabelsStep.jsx)); not the card header label chips. */
  readonly labelsPickerDialog: Locator;
  /** Due date popup ([`DueDateEditStep`](client/src/components/DueDateEditStep/DueDateEditStep.jsx)); title is not a semantic heading. */
  readonly dueDatePickerDialog: Locator;
  /**
   * Tasks row header control ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `handleTaskAddOpen`).
   * Not the in-list [`TaskAdd`](client/src/components/Tasks/Tasks.jsx) button — both use `common.addTask` as accessible name.
   */
  readonly addTaskHeaderButton: Locator;
  /**
   * Attachments row header control ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) header only).
   * Body uses `addAttachmentBody` + same `title` as the icon — `getByTitle('Add Attachment')` matches both.
   */
  readonly addAttachmentHeaderButton: Locator;
  /**
   * Comments row header control ([`Comments.jsx`](client/src/components/CardModal/Comments/Comments.jsx)).
   * Same accessible name as the default “Add comment” control below the header.
   */
  readonly addCommentHeaderButton: Locator;
  /**
   * Labels row header control ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `headerItems` + `common.addLabel`).
   * Picker UI also exposes label-related controls; keep the open action on this row.
   */
  readonly addLabelHeaderButton: Locator;
  /**
   * Due date row header control when the card has no due date ([`CardModal.jsx`](client/src/components/CardModal/CardModal.jsx) `common.addDueDate`).
   * After a date is set the title becomes `common.editDueDate` — use a different flow if needed.
   */
  readonly addDueDateHeaderButton: Locator;
  /**
   * Save for the description editor only ([`DescriptionEdit.jsx`](client/src/components/CardModal/DescriptionEdit.jsx) controls).
   * Scoped via the description placeholder: the module title lives in a sibling `moduleHeader`, so `has: getByText('Description')`
   * can match a row that does not contain Save and never resolves.
   */
  readonly descriptionSaveButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.closeCardButton = page.getByRole('button', { name: 'Close Card' });
    this.root = page
      .locator('[class*="CardModal_wrapper"]')
      .filter({ has: page.getByRole('button', { name: 'Close Card' }) });
    this.cardNameEditField = this.closeCardButton.locator('..').locator('textarea');
    this.descriptionTextarea = this.root.getByPlaceholder(EN_PLACEHOLDER.description, { exact: true });
    this.taskNameTextarea = this.root.getByPlaceholder(EN_PLACEHOLDER.taskDescription, { exact: true });
    this.commentTextarea = this.root.getByPlaceholder(EN_PLACEHOLDER.comment, { exact: true });
    this.editCardMenuButton = this.root.getByRole('button', { name: EN_PLACEHOLDER.editCard, exact: true });
    this.labelsPickerDialog = page.getByRole('dialog').filter({
      has: page.getByPlaceholder(EN_PLACEHOLDER.searchLabels, { exact: true }),
    });
    this.dueDatePickerDialog = page.getByRole('dialog').filter({
      has: page.getByPlaceholder(EN_PLACEHOLDER.enterDueDate, { exact: true }),
    });
    this.addTaskHeaderButton = this.root
      .locator('[class*="moduleHeader"]')
      .filter({ has: page.getByText(EN_PLACEHOLDER.tasksSectionTitle, { exact: true }) })
      .getByRole('button', { name: EN_PLACEHOLDER.addTask, exact: true });
    this.addAttachmentHeaderButton = this.root
      .locator('[class*="moduleHeader"]')
      .filter({ has: page.getByText(EN_PLACEHOLDER.attachmentsSectionTitle, { exact: true }) })
      .getByRole('button', { name: EN_PLACEHOLDER.addAttachmentButton, exact: true });
    this.addCommentHeaderButton = this.root
      .locator('[class*="moduleHeader"]')
      .filter({ has: page.getByText(EN_PLACEHOLDER.commentsSectionTitle, { exact: true }) })
      .getByRole('button', { name: EN_PLACEHOLDER.addComment, exact: true });
    this.addLabelHeaderButton = this.root
      .locator('[class*="headerItems"]')
      .filter({ has: page.getByText(EN_PLACEHOLDER.labelsSectionTitle, { exact: true }) })
      .getByTitle(EN_PLACEHOLDER.addLabel, { exact: true });
    this.addDueDateHeaderButton = this.root
      .locator('[class*="headerItems"]')
      .filter({ has: page.getByText(EN_PLACEHOLDER.dueDateSectionTitle, { exact: true }) })
      .getByTitle(EN_PLACEHOLDER.addDueDate, { exact: true });
    this.descriptionSaveButton = this.root
      .locator('div')
      .filter({ has: page.getByPlaceholder(EN_PLACEHOLDER.description, { exact: true }) })
      .getByRole('button', { name: EN_ACTION.save, exact: true });
  }

  async expectOpen(): Promise<void> {
    await this.closeCardButton.waitFor({ state: 'visible' });
  }

  async setDescription(text: string): Promise<void> {
    const addBody = this.root.getByRole('button', { name: EN_PLACEHOLDER.actionAddDescription, exact: true });
    if ((await addBody.count()) > 0) {
      await addBody.click();
    } else {
      await this.root.getByTitle(EN_PLACEHOLDER.editDescription).first().click();
    }
    await this.descriptionTextarea.fill(text);
    await this.descriptionSaveButton.click();
    await expect(this.root.getByText(text, { exact: true })).toBeVisible();
  }

  async setDueDateViaCalendar(): Promise<void> {
    await this.addDueDateHeaderButton.click();
    const dueField = this.dueDatePickerDialog.getByPlaceholder(EN_PLACEHOLDER.enterDueDate, { exact: true });
    await expect(dueField).toBeVisible();
    await this.dueDatePickerDialog
      .locator('.react-datepicker__day:not(.react-datepicker__day--outside-month)')
      .first()
      .click();
    await this.dueDatePickerDialog.getByRole('button', { name: EN_ACTION.save, exact: true }).click();
    await expect(this.dueDatePickerDialog).toHaveCount(0);
  }

  async addLabelByName(labelName: string): Promise<void> {
    await this.addLabelHeaderButton.click();
    await this.labelsPickerDialog.getByTitle(labelName, { exact: true }).click();
    await this.page.keyboard.press('Escape');
    await expect(this.root.getByTitle(labelName, { exact: true }).first()).toBeVisible();
  }

  async addTaskNamed(taskName: string): Promise<void> {
    await this.addTaskHeaderButton.click();
    await this.taskNameTextarea.fill(taskName);
    await this.taskNameTextarea.press('Enter');
    await expect(this.root.getByText(taskName, { exact: true })).toBeVisible();
  }

  async addComment(text: string): Promise<void> {
    await this.addCommentHeaderButton.click();
    await this.commentTextarea.fill(text);
    await this.commentTextarea.press('Control+Enter');
    await expect(this.root.getByText(text, { exact: true })).toBeVisible();
  }

  async addAttachmentFromFile(filePath: string): Promise<void> {
    const base = path.basename(filePath);
    const fileChooserPromise = this.page.waitForEvent('filechooser');
    await this.addAttachmentHeaderButton.click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(filePath);
    await expect(this.root.getByText(base, { exact: true })).toBeVisible({ timeout: 60_000 });
  }

  async duplicateCardFromActionsMenu(): Promise<void> {
    await this.editCardMenuButton.click();
    await this.page.getByRole('button', { name: EN_ACTION.duplicateCard, exact: true }).click();
  }

  async close(): Promise<void> {
    await this.closeCardButton.click();
    await this.closeCardButton.waitFor({ state: 'hidden' });
  }

  async renameTitleFromModal(currentName: string, nextName: string): Promise<void> {
    await this.root.getByTitle(currentName, { exact: true }).click();
    await this.cardNameEditField.waitFor({ state: 'visible' });
    await this.cardNameEditField.fill(nextName);
    await this.cardNameEditField.press('Enter');
    await this.root.getByTitle(nextName, { exact: true }).waitFor({ state: 'visible' });
  }
}
