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

  test('TC14: Injects custom header via route.continue() and recovers from 500 error via route.fallback()', async ({
    page,
    routes,
  }) => {
    let headerInjected = false;

    // 1. Register route.continue() to inject custom header into outgoing API calls
    await page.route('**/web/index.php/api/v2/**', async (route) => {
      const headers = {
        ...route.request().headers(),
        'x-qa-automation': 'playwright-orangehrm',
      };
      if (headers['x-qa-automation'] === 'playwright-orangehrm') {
        headerInjected = true;
      }
      return route.continue({ headers });
    });

    // 2. Register route.fallback() + { times: 1 } (runs 1st in LIFO, falls back to #1)
    await routes.mockCreateEmployeeFailureOnce();

    // 3. Login and navigate to PIM
    await page.goto('/web/index.php/auth/login');
    await page.getByPlaceholder('Username').fill(process.env.ORANGEHRM_USERNAME ?? 'Admin');
    await page.getByPlaceholder('Password').fill(process.env.ORANGEHRM_PASSWORD ?? 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await page.getByRole('link', { name: 'PIM' }).click({ noWaitAfter: true });

    // Wait for PIM page to load and confirm route.continue() ran
    await expect(page.getByRole('heading', { name: 'PIM' })).toBeVisible();
    expect(headerInjected).toBe(true);

    // 4. Go to Add Employee and trigger first Save -> Fails with 500 ({ times: 1 })
    await page.getByRole('link', { name: 'Add Employee' }).click();
    await page.getByPlaceholder('First Name').fill('Rahul');
    await page.getByPlaceholder('Last Name').fill('Test');
    await page.getByRole('button', { name: 'Save' }).click();

    // Verify error toast appears on first attempt
    await expect(page.locator('#oxd-toaster_1')).toBeVisible();

    // 5. Click Save a second time -> Mock auto-expired, falls back to live server and succeeds!
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
  });

});
