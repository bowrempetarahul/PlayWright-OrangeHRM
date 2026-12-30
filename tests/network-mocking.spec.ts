import { test, expect } from '../fixtures/test';

test.describe('OrangeHRM Network Interception & Mocking @smoke', () => {
  test('TC12: PIM shows "No Records Found" when employee API returns empty list', async ({
    authenticated, 
    page,
    routes,
  }) => {
    // 1. Register mock BEFORE navigating
    await routes.mockEmptyEmployeeSearch();

    // 2. Navigate directly to PIM (already logged in via storageState!)
    await page.goto('pim/viewEmployeeList');

    // 3. Fix Strict Mode: target the table header span specifically (ignores the popup toast)
    await expect(page.locator('span').filter({ hasText: 'No Records Found' })).toBeVisible();
  });

  test('TC13: Admin User table reflects modified live status via route.fetch()', async ({
    authenticated,
    page,
    routes,
  }) => {
    // 1. Register mock BEFORE navigating
    await routes.forceFirstUserDisabledInLiveList();

    // 2. Navigate directly to Admin User Management (already logged in!)
    await page.goto('admin/viewSystemUsers');

    // 3. Verifies the UI renders 'Disabled' from our modified live response
    await expect(page.getByRole('cell', { name: 'Disabled' }).first()).toBeVisible();
  });

  test('TC14: Injects custom header via route.continue() and recovers from 500 error via route.fallback()', async ({
    authenticated,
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

    // 3. Navigate directly to Add Employee page (already logged in!)
    await page.goto('pim/addEmployee');

    // Confirm route.continue() injected the header on page load API calls
    await expect(page.getByRole('heading', { name: 'Add Employee' })).toBeVisible();
    expect(headerInjected).toBe(true);

    // 4. Trigger first Save -> Fails with 500 ({ times: 1 })
    await page.getByPlaceholder('First Name').fill('Rahul');
    await page.getByPlaceholder('Last Name').fill('Test');
    await page.getByRole('button', { name: 'Save' }).click();

    // Verify error toast appears and wait for loading spinner to clear
    await expect(page.locator('#oxd-toaster_1')).toBeVisible();
    await expect(page.locator('.oxd-form-loader')).toBeHidden();

    // 5. Click Save a second time -> Mock auto-expired, falls back to live server and succeeds!
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
  });
});
