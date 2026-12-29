import { test, expect } from '../fixtures/test';

test.describe('OrangeHRM Network Interception & Mocking @smoke', () => {
  test('TC12: PIM shows "No Records Found" when employee API returns empty list', async ({
    page,
    routes,
  }) => {
    // 1. Register mock BEFORE navigating
    await routes.mockEmptyEmployeeSearch();

    // 2. Login and navigate to PIM
    await page.goto('/web/index.php/auth/login');
    await page.getByPlaceholder('Username').fill(process.env.ORANGEHRM_USERNAME ?? 'Admin');
    await page.getByPlaceholder('Password').fill(process.env.ORANGEHRM_PASSWORD ?? 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();

    await page.getByRole('link', { name: 'PIM' }).click();

    // 3. Fix Strict Mode: target the table header span specifically (ignores the popup toast)
    await expect(page.locator('span').filter({ hasText: 'No Records Found' })).toBeVisible();
  });

  test('TC13: Admin User table reflects modified live status via route.fetch()', async ({
    page,
    routes,
  }) => {
    await routes.forceFirstUserDisabledInLiveList();

    await page.goto('/web/index.php/auth/login');
    await page.getByPlaceholder('Username').fill(process.env.ORANGEHRM_USERNAME ?? 'Admin');
    await page.getByPlaceholder('Password').fill(process.env.ORANGEHRM_PASSWORD ?? 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();

    // Wait for dashboard to finish loading before clicking Admin
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    // Navigate directly or click without waiting for slow demo server assets
    await page.getByRole('link', { name: 'Admin' }).click({ noWaitAfter: true });

    // Verifies the UI renders 'Disabled' from our modified live response
    await expect(page.getByRole('cell', { name: 'Disabled' }).first()).toBeVisible();
  });
});
