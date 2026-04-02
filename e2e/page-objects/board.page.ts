import { expect, type Locator, type Page } from '@playwright/test';

import { GETTING_STARTED_BOARD_NAME } from '../fixtures/env';

/**
 * Kanban board interactions for the default “Getting started” import.
 */
export class BoardPage {
  private readonly page: Page;

  readonly gettingStartedBoardNavButton: Locator;
  readonly firstAddCardButton: Locator;
  readonly cardComposerNameField: Locator;
  readonly closeCardButton: Locator;
  readonly cardModalRoot: Locator;
  readonly cardNameEditField: Locator;
  readonly listDroppables: Locator;

  constructor(page: Page) {
    this.page = page;

    this.gettingStartedBoardNavButton = page.getByRole('button', { name: GETTING_STARTED_BOARD_NAME });
    this.firstAddCardButton = page.getByRole('button', { name: 'Add card' }).first();
    this.cardComposerNameField = page.getByRole('textbox', { name: 'Enter card name... [Ctrl+' });
    this.closeCardButton = page.getByRole('button', { name: 'Close Card' });
    // Close → headerFirstLine → header → flexContainer (card panel: header + scrollable body).
    this.cardModalRoot = this.closeCardButton.locator('..').locator('..').locator('..');
    // Title editor: only textarea under the same row as Close (not list composers or description).
    this.cardNameEditField = this.closeCardButton.locator('..').locator('textarea');
    this.listDroppables = page.locator('[data-rbd-droppable-id^="list:"]');
  }

  async openGettingStartedBoard(): Promise<void> {
    await this.gettingStartedBoardNavButton.click();
    await this.page.waitForURL(/\/boards\//);
  }

  async addCardToFirstColumn(cardName: string): Promise<void> {
    await this.firstAddCardButton.click();
    await this.cardComposerNameField.fill(cardName);
    await this.cardComposerNameField.press('Enter');
    await this.page.getByText(cardName, { exact: true }).first().waitFor();
  }

  async openCardByName(cardName: string): Promise<void> {
    await this.page.getByText(cardName, { exact: true }).first().click();
    await this.cardModalRoot.getByText(cardName, { exact: true }).first().waitFor();
  }

  async renameCardFromModal(currentName: string, nextName: string): Promise<void> {
    await this.cardModalRoot.getByText(currentName, { exact: true }).first().click();
    // NameField mounts the textarea on the next paint after click; wait so we do not target a hidden duplicate on the board.
    await this.cardNameEditField.waitFor({ state: 'visible' });
    await this.cardNameEditField.fill(nextName);
    await this.cardNameEditField.press('Enter');
    await this.cardModalRoot.getByText(nextName, { exact: true }).first().waitFor();
  }

  async closeCardModal(): Promise<void> {
    await this.closeCardButton.click();
    await this.closeCardButton.waitFor({ state: 'hidden' });
  }

  async dragCardToColumnIndex(cardName: string, zeroBasedColumnIndex: number): Promise<void> {
    const card = this.page.getByText(cardName, { exact: true }).first();
    const target = this.listDroppables.nth(zeroBasedColumnIndex);
    await card.scrollIntoViewIfNeeded();
    await target.scrollIntoViewIfNeeded();
    await card.dragTo(target, { force: true, steps: 15 });
  }

  async expectCardVisibleInColumn(columnIndex: number, cardName: string): Promise<void> {
    const column = this.listDroppables.nth(columnIndex);
    await expect(column.getByText(cardName, { exact: true })).toBeVisible();
  }

  async expectCardAbsentFromColumn(columnIndex: number, cardName: string): Promise<void> {
    const column = this.listDroppables.nth(columnIndex);
    await expect(column.getByText(cardName, { exact: true })).toHaveCount(0);
  }
}
