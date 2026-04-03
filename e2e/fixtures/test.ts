import { test as base } from '@playwright/test';

import { AccountSettingsPage } from '../page-objects/account-settings.page';
import { AuthPage } from '../page-objects/auth.page';
import { BoardPage } from '../page-objects/board.page';
import { CardModalPage } from '../page-objects/card-modal.page';
import { E2E_DEFAULT_PASSWORD, uniqueTestEmail } from './env';

export type AppFixtures = {
  authPage: AuthPage;
  boardPage: BoardPage;
  cardModalPage: CardModalPage;
  accountSettingsPage: AccountSettingsPage;
  /**
   * New account + dashboard + getting-started import; yields `BoardPage` for the same browser tab.
   * Use for tests that need a logged-in user without encoding register/login in the spec.
   */
  authenticatedBoardPage: BoardPage;
};

export const test = base.extend<AppFixtures>({
  authPage: async ({ page }, use) => {
    await use(new AuthPage(page));
  },
  boardPage: async ({ page }, use) => {
    await use(new BoardPage(page));
  },
  cardModalPage: async ({ page }, use) => {
    await use(new CardModalPage(page));
  },
  accountSettingsPage: async ({ page }, use) => {
    await use(new AccountSettingsPage(page));
  },
  authenticatedBoardPage: async ({ authPage, boardPage }, use) => {
    const email = uniqueTestEmail();
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
    await authPage.expectGettingStartedBoardVisible({ timeout: 120_000 });
    await use(boardPage);
  },
});

export { expect } from '@playwright/test';
