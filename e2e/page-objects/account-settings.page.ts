import { expect, type Locator, type Page } from '@playwright/test';

import { E2E_DEFAULT_PASSWORD } from '../fixtures/env';

/**
 * Account settings (username for login-with-username scenarios).
 */
export class AccountSettingsPage {
  private readonly page: Page;

  readonly editUsernameButton: Locator;
  readonly usernameInput: Locator;
  readonly currentPasswordInput: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.editUsernameButton = page.getByRole('button', { name: 'Edit Username' });
    this.usernameInput = page.locator('input[name="username"]');
    this.currentPasswordInput = page.locator('input[name="currentPassword"]');
    this.saveButton = page.getByRole('button', { name: 'Save' });
  }

  async gotoAccount(): Promise<void> {
    await this.page.goto('/settings/account');
    await expect(this.page.getByRole('heading', { name: 'Account' })).toBeVisible();
  }

  async setUsername(username: string, currentPassword: string = E2E_DEFAULT_PASSWORD): Promise<void> {
    await this.editUsernameButton.click();
    await this.usernameInput.fill(username);
    if (await this.currentPasswordInput.isVisible()) {
      await this.currentPasswordInput.fill(currentPassword);
    }
    await this.saveButton.click();
    await expect(this.editUsernameButton).toBeVisible();
  }
}
