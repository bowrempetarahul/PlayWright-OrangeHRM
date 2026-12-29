import { test, expect } from '../fixtures/test';
import { admin, testData } from '../utils/test-data';
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication', () => {
  test.beforeEach(async ({ loginPage }) => { await loginPage.goto(); });

  test('TC01 - Login with valid credentials', {tag:'@sanity'},async ({ loginPage, dashboard }) => {
    //await test.step('Sign in with valid demo credentials', async () => {
      await loginPage.login(admin.username, admin.password);
    //});
    await test.step('Verify the dashboard', async () => { await dashboard.expectLoaded(); });
  });

  for (const [index, user] of testData.invalidLogins.entries()) {
    test(`TC02.${index + 1} - Reject invalid credentials (${user.username})`, async ({ loginPage, page }) => {
      await loginPage.login(user.username, user.password);
      await expect(loginPage.errorAlert).toHaveText('Invalid credentials');
      await expect(page).toHaveURL(/\/auth\/login/);
    });
  }

  test('TC03 - Validate empty login fields', async ({ loginPage }) => {
    await loginPage.loginButton.click();
    await expect(loginPage.requiredMessages).toHaveText(['Required', 'Required']);
  });
});
