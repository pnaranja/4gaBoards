import { test, type AppFixtures } from '../fixtures';

test.describe('Kanban card flow', () => {
  test('creates a card, edits the title, and moves it to another list', async ({
    authenticatedBoardPage,
  }: Pick<AppFixtures, 'authenticatedBoardPage'>) => {
    const initialName = `E2E Card ${Date.now()}`;
    const renamed = `${initialName} renamed`;

    await authenticatedBoardPage.openGettingStartedBoard();

    await authenticatedBoardPage.addCardToFirstColumn(initialName);
    await authenticatedBoardPage.openCardByName(initialName);
    await authenticatedBoardPage.renameCardFromModal(initialName, renamed);
    await authenticatedBoardPage.closeCardModal();

    await authenticatedBoardPage.expectCardVisibleInColumn(0, renamed);

    await authenticatedBoardPage.dragCardToColumnIndex(renamed, 1);

    await authenticatedBoardPage.expectCardVisibleInColumn(1, renamed);
    await authenticatedBoardPage.expectCardAbsentFromColumn(0, renamed);
  });
});
