import { expect, type Page } from '@playwright/test';

export class AdminUsersPage {
  constructor(private readonly page: Page) {}
  fieldLabel(name: string) { return this.page.locator('label').filter({ hasText: new RegExp(`^${name}$`) }); }
  async openAddUser() {
    await this.page.getByRole('button', { name: /\bAdd$/ }).click();
    await expect(this.page).toHaveURL(/\/admin\/saveSystemUser/);
  }
}
