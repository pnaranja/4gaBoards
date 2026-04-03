import { expect, type Locator, type Page } from '@playwright/test';

import { GETTING_STARTED_BOARD_NAME } from '../fixtures/env';

/**
 * Login / register flows. Form fields use `name` attributes (no associated HTML labels).
 */
export class AuthPage {
  private readonly page: Page;

  readonly registerHeading: Locator;
  readonly loginHeading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly policyCheckbox: Locator;
  readonly submitRegisterButton: Locator;
  readonly dashboardTitle: Locator;
  readonly profileMenuTrigger: Locator;
  readonly logOutButton: Locator;
  readonly gettingStartedBoardNavButton: Locator;

  readonly emailOrUsernameInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly submitLoginButton: Locator;
  readonly createAccountButton: Locator;
  readonly backToLoginButton: Locator;

  readonly logo: Locator;
  readonly termsOfServiceLink: Locator;
  readonly privacyPolicyLink: Locator;
  readonly passwordVisibilityToggle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.registerHeading = page.getByRole('heading', { name: 'Create your account' });
    this.loginHeading = page.getByRole('heading', { name: 'Log in' });
    this.emailInput = page.locator('input[name="email"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.policyCheckbox = page.getByRole('checkbox');
    this.submitRegisterButton = page.getByRole('button', { name: 'Register' });
    this.dashboardTitle = page.getByText('Dashboard', { exact: true });
    this.profileMenuTrigger = page.getByTitle('Profile and Settings');
    this.logOutButton = page.getByRole('button', { name: 'Log Out' });
    this.gettingStartedBoardNavButton = page.getByRole('button', { name: GETTING_STARTED_BOARD_NAME });

    this.emailOrUsernameInput = page.locator('input[name="emailOrUsername"]');
    this.loginPasswordInput = page.locator('input[name="password"]').first();
    this.submitLoginButton = page.getByRole('button', { name: 'Log in' });
    this.createAccountButton = page.getByRole('button', { name: 'Create an account' });
    this.backToLoginButton = page.getByRole('button', { name: 'Back to login page' });

    this.logo = page.getByRole('img', { name: '4ga Boards' });
    this.termsOfServiceLink = page.getByRole('link', { name: 'Terms of Service' });
    this.privacyPolicyLink = page.getByRole('link', { name: 'Privacy Policy' });
    this.passwordVisibilityToggle = page.getByTitle('Toggle password visibility');
  }

  async gotoRegister(): Promise<void> {
    await this.page.goto('/register');
    await this.registerHeading.waitFor();
  }

  async gotoLogin(): Promise<void> {
    await this.page.goto('/login');
    await this.loginHeading.waitFor();
  }

  async registerWithEmailAndPassword(email: string, password: string, acceptPolicy = true): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    if (acceptPolicy) {
      await this.policyCheckbox.check();
    }
    await this.submitRegisterButton.click();
  }

  async loginWithEmailOrUsernameAndPassword(identifier: string, password: string): Promise<void> {
    await this.emailOrUsernameInput.fill(identifier);
    await this.loginPasswordInput.fill(password);
    await this.submitLoginButton.click();
  }

  async openRegistrationFromLogin(): Promise<void> {
    await this.createAccountButton.click();
    await this.page.waitForURL(/\/register/);
    await this.registerHeading.waitFor();
  }

  async openLoginFromRegister(): Promise<void> {
    await this.backToLoginButton.click();
    await this.page.waitForURL(/\/login/);
    await this.loginHeading.waitFor();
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

  async expectMessage(text: string | RegExp): Promise<void> {
    await expect(this.page.getByText(text)).toBeVisible();
  }
}
