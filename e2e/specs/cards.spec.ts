import path from 'path';

import { expect, test, type AppFixtures } from '../fixtures';

const sampleAttachmentPath = path.join(process.cwd(), 'e2e/fixtures/files/sample-attachment.txt');

test.describe('Kanban cards — create', () => {
  test('creates a card with a very long title and it appears in the list', async ({
    authenticatedBoardPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage'>) => {
    const longTitle = `E2E long ${'x'.repeat(4000)}`;
    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.addCardToFirstColumn(longTitle);
    await expect(authenticatedBoardPage.page.getByText(longTitle, { exact: true }).first()).toBeVisible();
  });

  test('empty title is blocked when adding a card', async ({
    authenticatedBoardPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage'>) => {
    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.firstAddCardButton.click();
    await authenticatedBoardPage.cardComposerNameField.fill('   ');
    await authenticatedBoardPage.cardComposerNameField.press('Enter');
    await expect(authenticatedBoardPage.cardComposerNameField).toBeVisible();
  });

  test('cancels create flow without persisting a card', async ({
    authenticatedBoardPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage'>) => {
    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.cancelCardComposer();
  });

});

test.describe('Kanban cards — edit', () => {
  test.describe.configure({ timeout: 45_000 });

  test('new card: labels, due date, description, task, attachment, comment; persist and reopen', async ({
    authenticatedBoardPage,
    cardModalPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage' | 'cardModalPage'>) => {
    const cardName = `E2E rich ${Date.now()}`;
    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.addCardToFirstColumn(cardName);
    await authenticatedBoardPage.openCardByName(cardName);

    await cardModalPage.addLabelByName('Sample Label');
    await cardModalPage.setDueDateViaCalendar();
    await cardModalPage.setDescription('E2E description line');
    await cardModalPage.addTaskNamed('E2E task one');
    await cardModalPage.addAttachmentFromFile(sampleAttachmentPath);
    await cardModalPage.addComment('E2E comment body');

    await cardModalPage.close();
    await authenticatedBoardPage.openCardByName(cardName);
    await expect(cardModalPage.root.getByText('E2E description line', { exact: true })).toBeVisible();
    await expect(cardModalPage.root.getByText('E2E comment body', { exact: true })).toBeVisible();
    await expect(cardModalPage.root.getByText('E2E task one', { exact: true })).toBeVisible();
    await expect(cardModalPage.root.getByText('sample-attachment.txt', { exact: true })).toBeVisible();
  });

  test('edits title and fields on an existing card', async ({
    authenticatedBoardPage,
    cardModalPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage' | 'cardModalPage'>) => {
    const cardName = `E2E edit ${Date.now()}`;
    const renamed = `${cardName} renamed`;
    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.addCardToFirstColumn(cardName);
    await authenticatedBoardPage.openCardByName(cardName);
    await cardModalPage.renameTitleFromModal(cardName, renamed);
    await cardModalPage.setDescription('First desc');
    await cardModalPage.close();

    await authenticatedBoardPage.openCardByName(renamed);
    await cardModalPage.setDescription('Updated desc');
    await cardModalPage.close();

    await authenticatedBoardPage.openCardByName(renamed);
    await expect(cardModalPage.root.getByText('Updated desc', { exact: true })).toBeVisible();
  });

  test('duplicates a card; duplicate appears in the same column', async ({
    authenticatedBoardPage,
    cardModalPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage' | 'cardModalPage'>) => {
    const cardName = `E2E dup ${Date.now()}`;
    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.addCardToFirstColumn(cardName);
    await authenticatedBoardPage.openCardByName(cardName);
    await cardModalPage.duplicateCardFromActionsMenu();
    await cardModalPage.close();
    await authenticatedBoardPage.expectCardCountWithName(cardName, 2);
  });
});

test.describe('Kanban cards — move', () => {
  test.describe.configure({ timeout: 45_000 });

  test('adds a new column and moves a card into it', async ({
    authenticatedBoardPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage'>) => {
    const cardName = `E2E move new col ${Date.now()}`;
    const listName = `E2E List ${Date.now()}`;
    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.addCardToFirstColumn(cardName);
    await authenticatedBoardPage.addListColumn(listName);
    await authenticatedBoardPage.moveCardToListViaModal(cardName, listName);
    await authenticatedBoardPage.expectCardVisibleInListNamed(listName, cardName);
  });

  test('moves a card between two existing columns', async ({
    authenticatedBoardPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage'>) => {
    const initialName = `E2E Card ${Date.now()}`;
    const renamed = `${initialName} renamed`;

    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.addCardToFirstColumn(initialName);
    await authenticatedBoardPage.openCardByName(initialName);
    await authenticatedBoardPage.renameCardFromModal(initialName, renamed);
    await authenticatedBoardPage.closeCardModal();

    const secondListName = await authenticatedBoardPage.listNameAtBoardColumnIndex(1);
    await authenticatedBoardPage.expectCardVisibleInColumn(0, renamed);
    await authenticatedBoardPage.moveCardToListViaModal(renamed, secondListName);
    await authenticatedBoardPage.expectCardVisibleInListNamed(secondListName, renamed);
    await authenticatedBoardPage.expectCardAbsentFromColumn(0, renamed);
  });

  test('reorders three cards within a column', async ({
    authenticatedBoardPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage'>) => {
    const a = `E2E order A ${Date.now()}`;
    const b = `E2E order B ${Date.now()}`;
    const c = `E2E order C ${Date.now()}`;
    await authenticatedBoardPage.openGettingStartedBoard();
    await authenticatedBoardPage.addCardToFirstColumn(a);
    await authenticatedBoardPage.addCardToFirstColumn(b);
    await authenticatedBoardPage.addCardToFirstColumn(c);

    await authenticatedBoardPage.dragCardBeforeInColumn(0, c, a);

    await expect(async () => {
      await authenticatedBoardPage.expectCardNamesOrderedInColumn(0, [c, a, b]);
    }).toPass({ timeout: 20_000 });
  });
});
