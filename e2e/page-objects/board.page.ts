import { expect, type Locator, type Page } from '@playwright/test';

import { EN_PLACEHOLDER } from '../fixtures/en-locale';
import { GETTING_STARTED_BOARD_NAME } from '../fixtures/env';

/**
 * Kanban board interactions for the default “Getting started” import.
 */
export class BoardPage {
  readonly page: Page;

  readonly gettingStartedBoardNavButton: Locator;
  /** First board list column ([`List.jsx`](client/src/components/List/List.jsx) list `Draggable`). */
  readonly firstListColumn: Locator;
  /**
   * “Add card” in the first column only. Hidden while that column’s [`CardAdd`](client/src/components/List/CardAdd.jsx) is open ([`List.jsx`](client/src/components/List/List.jsx) `!isAddCardOpen`), so **never** use `page…first()` — that would hit the next column.
   */
  readonly firstAddCardButton: Locator;
  readonly cardComposerNameField: Locator;
  readonly closeCardButton: Locator;
  readonly cardModalRoot: Locator;
  readonly cardNameEditField: Locator;
  /**
   * Card drop areas ([`List.jsx`](client/src/components/List/List.jsx) `Droppable` `droppableId={`list:${id}`}`).
   * `nth(i)` follows board list order but can be wrong if that order ever diverges from “last created list”; prefer {@link BoardPage.listCardDroppableByListName} for a named column.
   */
  readonly listDroppables: Locator;
  readonly addListButton: Locator;
  readonly listNameField: Locator;
  constructor(page: Page) {
    this.page = page;

    this.gettingStartedBoardNavButton = page.getByRole('button', { name: GETTING_STARTED_BOARD_NAME });
    this.firstListColumn = page.locator('[data-rbd-draggable-id^="list:"]').first();
    this.firstAddCardButton = this.firstListColumn.getByRole('button', { name: 'Add card', exact: true });
    this.cardComposerNameField = this.firstListColumn
      .locator('[data-rbd-droppable-id^="list:"]')
      .first()
      .getByPlaceholder(EN_PLACEHOLDER.cardComposerPlaceholder, { exact: true });
    this.closeCardButton = page.getByRole('button', { name: 'Close Card' });
    // Outer [`CardModal.module.scss`](client/src/components/CardModal/CardModal.module.scss) `wrapper` — not `flexContainer` (parent of Close is three levels down). Header title uses line-clamp; `getByText` can be “hidden” while `title={name}` stays reliable.
    this.cardModalRoot = page
      .locator('[class*="CardModal_wrapper"]')
      .filter({ has: page.getByRole('button', { name: 'Close Card' }) });
    this.cardNameEditField = this.closeCardButton.locator('..').locator('textarea');
    this.listDroppables = page.locator('[data-rbd-droppable-id^="list:"]');
    this.addListButton = page.getByRole('button', { name: 'Add list' });
    this.listNameField = page.getByPlaceholder(EN_PLACEHOLDER.listName, { exact: true });
  }

  async openGettingStartedBoard(): Promise<void> {
    await this.gettingStartedBoardNavButton.click();
    await this.page.waitForURL(/\/boards\//);
  }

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

  /**
   * Persisted board card row — excludes `data-rbd-draggable-id^="card:local:"` so filters do not attach to the pre-save row.
   */
  boardPersistedCardRowByName(cardName: string): Locator {
    return this.page
      .locator('[data-rbd-draggable-id^="card:"]:not([data-rbd-draggable-id^="card:local:"])')
      .filter({ hasText: cardName })
      .first();
  }

  async openCardByName(cardName: string): Promise<void> {
    // [`Card.jsx`](client/src/components/Card/Card.jsx): outer wrapper is the RBD drag handle; use the title cell click for `navigate`. Skip `card:local:…` rows ([`createLocalId`](client/src/utils/local-id.js)) so we do not match the optimistic card.
    const row = this.boardPersistedCardRowByName(cardName);
    const title = row.getByTitle(cardName, { exact: true });
    await title.waitFor({ state: 'visible' });
    await title.click();
    await this.closeCardButton.waitFor({ state: 'visible' });
  }

  async renameCardFromModal(currentName: string, nextName: string): Promise<void> {
    await this.cardModalRoot.getByTitle(currentName, { exact: true }).click();
    await this.cardNameEditField.waitFor({ state: 'visible' });
    await this.cardNameEditField.fill(nextName);
    await this.cardNameEditField.press('Enter');
    await this.cardModalRoot.getByTitle(nextName, { exact: true }).waitFor({ state: 'visible' });
  }

  async closeCardModal(): Promise<void> {
    await this.closeCardButton.click();
    await this.closeCardButton.waitFor({ state: 'hidden' });
  }

  async addListColumn(name: string): Promise<void> {
    await this.addListButton.click();
    await this.listNameField.fill(name);
    await this.listNameField.press('Enter');
    await expect(this.page.getByText(name, { exact: true })).toBeVisible();
    await expect(this.listCardDroppableByListName(name)).toBeVisible();
  }

  /**
   * List column root ([`List.jsx`](client/src/components/List/List.jsx) `Draggable`, `data-rbd-draggable-id^="list:"`).
   * Resolves the column via the list header `title={name}` on the name cell — stable across CSS-module hashes (unlike `class*="headerName"`).
   */
  listColumnByListName(listName: string): Locator {
    return this.page.locator('[data-rbd-draggable-id^="list:"]').filter({
      has: this.page.getByTitle(listName, { exact: true }),
    });
  }

  /**
   * Main card `Droppable` inside that column (`droppableId` `list:${id}`).
   */
  listCardDroppableByListName(listName: string): Locator {
    return this.listColumnByListName(listName).locator('[data-rbd-droppable-id^="list:"]').first();
  }

  /**
   * Card `Droppable` for board column `zeroBasedIndex` ([`List.jsx`](client/src/components/List/List.jsx) `list:${id}` inside list `Draggable`).
   * Prefer over `listDroppables.nth` when scoping must follow list columns (same basis as {@link BoardPage.firstListColumn}).
   */
  listCardDroppableAtBoardColumnIndex(zeroBasedIndex: number): Locator {
    return this.page
      .locator('[data-rbd-draggable-id^="list:"]')
      .nth(zeroBasedIndex)
      .locator('[data-rbd-droppable-id^="list:"]')
      .first();
  }

  /**
   * Card rows on the board ([`Card.jsx`](client/src/components/Card/Card.jsx) `Draggable`, `data-rbd-draggable-id^="card:"`).
   * `hasText` follows subtree text (LinkifiedTextRenderer, line-clamp) without relying on `title` or a single text node.
   */
  cardDraggablesWithName(scope: Locator, cardName: string): Locator {
    return scope.locator('[data-rbd-draggable-id^="card:"]').filter({ hasText: cardName });
  }

  /** All board card draggables matching `cardName` (search under `body`; avoids counting modal/header copies of the same string). */
  allCardDraggablesWithName(cardName: string): Locator {
    return this.cardDraggablesWithName(this.page.locator('body'), cardName);
  }

  async dragCardToColumnIndex(cardName: string, zeroBasedColumnIndex: number): Promise<void> {
    const card = this.allCardDraggablesWithName(cardName).first();
    const target = this.listCardDroppableAtBoardColumnIndex(zeroBasedColumnIndex);
    await card.scrollIntoViewIfNeeded();
    await target.scrollIntoViewIfNeeded();
    await card.dragTo(target, { force: true, steps: 15 });
  }

  /**
   * Drag-and-drop move (react-beautiful-dnd). Often flaky under Playwright; prefer {@link BoardPage.moveCardToListViaModal} for cross-list moves in tests.
   */
  async dragCardToListNamed(cardName: string, listName: string): Promise<void> {
    const column = this.listColumnByListName(listName);
    const card = this.allCardDraggablesWithName(cardName).first();
    const target = this.listCardDroppableByListName(listName);
    await column.scrollIntoViewIfNeeded();
    await card.scrollIntoViewIfNeeded();
    await target.scrollIntoViewIfNeeded();
    await card.dragTo(target, {
      force: true,
      steps: 25,
      // Empty lists have a short droppable; aim below the top edge so rbd registers the drop.
      targetPosition: { x: 20, y: 36 },
    });
  }

  /**
   * Move the card via the modal header list [`Dropdown`](client/src/components/CardModal/CardModal.jsx) (`onMove`).
   * Clicks the floating [`dropdownItem`](client/src/components/Utils/Dropdown/Dropdown.jsx) row (`name={item.name}`), not search+Enter — that path often fails to commit `onChange` in automation.
   */
  async moveCardToListViaModal(cardName: string, listName: string): Promise<void> {
    await this.openCardByName(cardName);
    const listPicker = this.cardModalRoot.locator('[class*="headerListFieldWrapper"]');
    await listPicker.scrollIntoViewIfNeeded();
    const dropdownContainer = listPicker.locator('[class*="dropdownContainer"]');
    const listTitleCell = this.cardModalRoot.locator('[class*="headerListField__"]');
    await listTitleCell.click();
    const nameSelector = this.page.locator(`[class*="dropdownItem"][name=${JSON.stringify(listName)}]`);
    await nameSelector.waitFor({ state: 'attached' });
    await this.page.locator('[class*="dropdownMenu"]').last().locator(nameSelector).click();
    await this.closeCardModal();
  }

  /** Visible list title on the board at the given column index (expanded or collapsed header). */
  async listNameAtBoardColumnIndex(zeroBasedIndex: number): Promise<string> {
    const col = this.page.locator('[data-rbd-draggable-id^="list:"]').nth(zeroBasedIndex);
    await col.scrollIntoViewIfNeeded();
    const header = col.locator('[class*="headerName"]').first();
    await header.waitFor({ state: 'visible' });
    return (await header.innerText()).trim();
  }

  /**
   * Reorder within the same column: move `cardToMove` before `referenceCard` in DOM order.
   */
  async dragCardBeforeInColumn(columnIndex: number, cardToMove: string, referenceCard: string): Promise<void> {
    const column = this.listCardDroppableAtBoardColumnIndex(columnIndex);
    const source = this.cardDraggablesWithName(column, cardToMove).first();
    const target = this.cardDraggablesWithName(column, referenceCard).first();
    await source.dragTo(target, { force: true, steps: 35, targetPosition: { x: 16, y: 16 } });
  }

  async expectCardVisibleInColumn(columnIndex: number, cardName: string): Promise<void> {
    const column = this.listCardDroppableAtBoardColumnIndex(columnIndex);
    await column.scrollIntoViewIfNeeded();
    await expect(this.cardDraggablesWithName(column, cardName).first()).toBeVisible();
  }

  async expectCardVisibleInListNamed(listName: string, cardName: string): Promise<void> {
    const column = this.listColumnByListName(listName);
    await column.scrollIntoViewIfNeeded();
    await expect(this.cardDraggablesWithName(column, cardName).first()).toBeVisible();
  }

  async expectCardAbsentFromColumn(columnIndex: number, cardName: string): Promise<void> {
    const column = this.listCardDroppableAtBoardColumnIndex(columnIndex);
    await expect(this.cardDraggablesWithName(column, cardName)).toHaveCount(0);
  }

  /**
   * Asserts `orderedNames` appear in that sequence among card rows (by DOM order). Ignores other cards (e.g. Getting Started samples above E2E cards when new cards append at the bottom).
   */
  async expectCardNamesOrderedInColumn(columnIndex: number, orderedNames: string[]): Promise<void> {
    const column = this.listCardDroppableAtBoardColumnIndex(columnIndex);
    await column.scrollIntoViewIfNeeded();
    const texts = await column.locator('[data-rbd-draggable-id^="card:"]').evaluateAll((nodes) =>
      nodes.map((n) => (n instanceof HTMLElement ? n.innerText : '').replace(/\s+/g, ' ').trim()),
    );
    const indexOf = (label: string) => texts.findIndex((t) => t.includes(label));
    const indices = orderedNames.map(indexOf);
    for (let i = 0; i < indices.length; i++) {
      expect(indices[i]).toBeGreaterThan(-1);
    }
    for (let i = 1; i < indices.length; i++) {
      expect(indices[i - 1]).toBeLessThan(indices[i]);
    }
  }

  async expectCardCountWithName(cardName: string, count: number): Promise<void> {
    await expect(this.allCardDraggablesWithName(cardName)).toHaveCount(count);
  }
}
