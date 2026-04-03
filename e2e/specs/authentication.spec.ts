import { E2E_DEFAULT_PASSWORD, expect, test, uniqueTestEmail, WEAK_PASSWORD, type AppFixtures } from '../fixtures';

test.describe('Authentication — login', () => {
  test('registers, logs out, then existing user logs in with email and password', async ({
    authPage,
  }: Pick<AppFixtures, 'authPage'>) => {
    const email = uniqueTestEmail();
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
    await authPage.logout();
    await authPage.loginWithEmailOrUsernameAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
  });

  test('non-existent user sees invalid credentials message', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoLogin();
    await authPage.loginWithEmailOrUsernameAndPassword(uniqueTestEmail(), E2E_DEFAULT_PASSWORD);
    await authPage.expectMessage(/Invalid username or password/);
  });

  test('wrong password shows invalid credentials', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    const email = uniqueTestEmail();
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
    await authPage.logout();
    await authPage.loginWithEmailOrUsernameAndPassword(email, `${E2E_DEFAULT_PASSWORD}wrong`);
    await authPage.expectMessage(/Invalid username or password/);
  });

  test('login accepts email or username when set', async ({
    authPage,
    accountSettingsPage,
  }: Pick<AppFixtures, 'authPage' | 'accountSettingsPage'>) => {
    const email = uniqueTestEmail();
    const username = `u${Date.now()}`.slice(0, 12);
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
    await accountSettingsPage.gotoAccount();
    await accountSettingsPage.setUsername(username);
    await authPage.logout();
    await authPage.loginWithEmailOrUsernameAndPassword(username, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
  });

  test('leading and trailing spaces on identifier are trimmed on submit', async ({
    authPage,
  }: Pick<AppFixtures, 'authPage'>) => {
    const email = uniqueTestEmail();
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
    await authPage.logout();
    await authPage.gotoLogin();
    await authPage.loginWithEmailOrUsernameAndPassword(`  ${email}  `, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
  });

  test('empty password focuses password field', async ({ page, authPage }) => {
    await authPage.gotoLogin();
    await authPage.emailOrUsernameInput.fill(uniqueTestEmail());
    await authPage.submitLoginButton.click();
    await expect(page.locator('input[name="password"]').first()).toBeFocused();
  });

  test('invalid identifier blocks submit and focuses identifier field', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoLogin();
    await authPage.emailOrUsernameInput.fill('ab');
    await authPage.loginPasswordInput.fill(E2E_DEFAULT_PASSWORD);
    await authPage.submitLoginButton.click();
    await expect(authPage.emailOrUsernameInput).toBeFocused();
  });
});

test.describe('Authentication — registration', () => {
  test('registration view shows branding and primary heading', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoRegister();
    await expect(authPage.logo).toBeVisible();
    await expect(authPage.registerHeading).toBeVisible();
  });

  test('invalid email is rejected', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword('not-an-email', E2E_DEFAULT_PASSWORD);
    await expect(authPage.emailInput).toBeFocused();
  });

  test('blank email shows validation', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoRegister();
    await authPage.passwordInput.fill(E2E_DEFAULT_PASSWORD);
    await authPage.policyCheckbox.check();
    await authPage.submitRegisterButton.click();
    await expect(authPage.emailInput).toBeFocused();
  });

  test('blank password shows validation', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoRegister();
    await authPage.emailInput.fill(uniqueTestEmail());
    await authPage.policyCheckbox.check();
    await authPage.submitRegisterButton.click();
    await expect(authPage.passwordInput).toBeFocused();
  });

  test('duplicate email shows email already in use', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    const email = uniqueTestEmail();
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
    await authPage.logout();
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectMessage(/Email already in use/);
  });

  test('weak password shows server error message', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(uniqueTestEmail(), WEAK_PASSWORD);
    await authPage.expectMessage(/stronger password/i);
  });

  test('special characters in password are allowed when strong enough', async ({
    authPage,
  }: Pick<AppFixtures, 'authPage'>) => {
    const email = uniqueTestEmail();
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);
    await authPage.expectLoggedInShell();
  });

  test('password visibility toggle changes field type', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoRegister();
    const pwd = authPage.passwordInput;
    await expect(pwd).toHaveAttribute('type', 'password');
    await authPage.passwordVisibilityToggle.click();
    await expect(pwd).toHaveAttribute('type', 'text');
  });

  test('terms and privacy links point to product pages', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoRegister();
    await expect(authPage.termsOfServiceLink).toHaveAttribute('href', 'https://4gaboards.com/terms-of-service');
    await expect(authPage.privacyPolicyLink).toHaveAttribute('href', 'https://4gaboards.com/privacy-policy');
  });

  test('submitting without policy acceptance shows policy error', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(uniqueTestEmail(), E2E_DEFAULT_PASSWORD, false);
    await authPage.expectMessage(/Terms of Service and Privacy Policy/);
  });
});

test.describe('Authentication — login ↔ registration navigation', () => {
  test('navigates between login and registration without full reload', async ({ page, authPage }) => {
    await authPage.gotoLogin();
    const loginEntries = await page.evaluate(() => performance.getEntriesByType('navigation').length);
    await authPage.openRegistrationFromLogin();
    await expect(authPage.registerHeading).toBeVisible();
    await authPage.openLoginFromRegister();
    await expect(authPage.loginHeading).toBeVisible();
    const afterEntries = await page.evaluate(() => performance.getEntriesByType('navigation').length);
    expect(afterEntries).toBe(loginEntries);
  });
});
