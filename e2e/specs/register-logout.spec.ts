import { E2E_DEFAULT_PASSWORD, test, uniqueTestEmail, type AppFixtures } from '../fixtures';

test.describe('Register and logout', () => {
  test('registers a new user and logs out', async ({ authPage }: Pick<AppFixtures, 'authPage'>) => {
    const email = uniqueTestEmail();

    await authPage.gotoRegister();
    await authPage.registerWithEmailAndPassword(email, E2E_DEFAULT_PASSWORD);

    await authPage.expectLoggedInShell();
    await authPage.expectNotOnRegisterUrl();

    await authPage.logout();
    await authPage.expectOnLoginUrl();
    await authPage.expectLoginHeadingVisible();
  });
});
