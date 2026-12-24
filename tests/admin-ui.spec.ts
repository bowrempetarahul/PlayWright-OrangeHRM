import { test, expect } from '../fixtures/test';
import { testData } from '../utils/test-data';

test.describe('Admin and user interface', () => {
  test('TC09 - Verify Admin Add User form fields', async ({ adminUsers }) => {
    await adminUsers.openAddUser();
    for (const field of testData.addUserFields) {
      await expect.soft(adminUsers.fieldLabel(field), `Field: ${field}`).toBeVisible();
    }
  });

  test('TC10 - Verify branding link opens a new tab', async ({ authenticated }) => {
    await expect(authenticated.footerLink).toBeVisible();
    const popup = await authenticated.openBrandingLink();
    try {
      await expect(popup).toHaveURL(/^https?:\/\/(?:[a-z0-9-]+\.)*orangehrm\.com(?:[/:?#]|$)/i);
    } finally {
      await popup.close();
    }
  });

  test('TC11 - Verify sidebar menu items @smoke', async ({ authenticated }) => {
    for (const name of testData.sidebarItems) {
      await expect.soft(authenticated.menuItem(name), `Menu: ${name}`).toBeVisible();
    }
  });
});
