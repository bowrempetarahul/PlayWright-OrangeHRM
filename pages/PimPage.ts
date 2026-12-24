import { expect, type Page } from '@playwright/test';

export class PimPage {
  constructor(protected readonly page: Page) {}
  async openEmployeeList() {
    await this.page.getByRole('link', { name: 'Employee List', exact: true }).click();
    await expect(this.page).toHaveURL(/\/pim\/viewEmployeeList/);
  }
  async openAddEmployee() {
    await this.page.getByRole('link', { name: 'Add Employee', exact: true }).click();
    await expect(this.page).toHaveURL(/\/pim\/addEmployee/);
  }
}
