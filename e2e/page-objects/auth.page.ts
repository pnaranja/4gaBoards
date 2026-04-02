import { expect, type Locator, type Page } from '@playwright/test';

import { GETTING_STARTED_BOARD_NAME } from '../fixtures/env';

/**
 * Login / register flows. Form fields use `name` attributes (no associated HTML labels).
 */
export class AuthPage {
  private readonly page: Page;

  readonly registerHeading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly policyCheckbox: Locator;
  readonly submitRegisterButton: Locator;
  readonly dashboardTitle: Locator;
  readonly profileMenuTrigger: Locator;
  readonly logOutButton: Locator;
  readonly loginHeading: Locator;
  readonly gettingStartedBoardNavButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.registerHeading = page.getByRole('heading', { name: 'Create your account' });
    this.emailInput = page.locator('input[name="email"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.policyCheckbox = page.getByRole('checkbox');
    this.submitRegisterButton = page.getByRole('button', { name: 'Register' });
    this.dashboardTitle = page.getByText('Dashboard', { exact: true });
    this.profileMenuTrigger = page.getByTitle('Profile and Settings');
    this.logOutButton = page.getByRole('button', { name: 'Log Out' });
    this.loginHeading = page.getByRole('heading', { name: 'Log in' });
    this.gettingStartedBoardNavButton = page.getByRole('button', { name: GETTING_STARTED_BOARD_NAME });
  }

  async gotoRegister(): Promise<void> {
    await this.page.goto('/register');
    await this.registerHeading.waitFor();
  }

  async registerWithEmailAndPassword(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.policyCheckbox.check();
    await this.submitRegisterButton.click();
  }

  async expectLoggedInShell(): Promise<void> {
    await this.dashboardTitle.waitFor();
  }

  async expectNotOnRegisterUrl(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/register/);
  }

  async expectGettingStartedBoardVisible(options?: { timeout?: number }): Promise<void> {
    await expect(this.gettingStartedBoardNavButton).toBeVisible(options);
  }

  async openUserMenu(): Promise<void> {
    await this.profileMenuTrigger.click();
  }

  async logout(): Promise<void> {
    await this.openUserMenu();
    await this.logOutButton.click();
    await this.page.waitForURL(/\/login/, { timeout: 60_000 });
  }

  async expectOnLoginUrl(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
  }

  async expectLoginHeadingVisible(): Promise<void> {
    await expect(this.loginHeading).toBeVisible();
  }
}
