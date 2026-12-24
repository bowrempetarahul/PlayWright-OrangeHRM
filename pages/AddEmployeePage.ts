import { expect } from '@playwright/test';
import { PimPage } from './PimPage';

export class AddEmployeePage extends PimPage {
  get firstName() { return this.page.locator('input[name="firstName"]'); }
  get lastName() { return this.page.locator('input[name="lastName"]'); }
  get firstNameError() {
    return this.firstName.locator('xpath=ancestor::div[contains(@class,"oxd-input-group")][1]')
      .locator('.oxd-input-field-error-message');
  }
  async fillName(first: string, last: string) {
    await this.firstName.fill(first);
    await this.lastName.fill(last);
  }
  async fillEmployeeId(id: string) {
    await this.page.locator('.oxd-input-group').filter({
      has: this.page.getByText('Employee Id', { exact: true }),
    }).getByRole('textbox').fill(id);
  }
  async save() { await this.page.getByRole('button', { name: 'Save', exact: true }).click(); }
  async expectPersonalDetails() {
    await expect(this.page).toHaveURL(/\/pim\/viewPersonalDetails/);
    await expect(this.page.getByRole('heading', { name: 'Personal Details', exact: true })).toBeVisible();
  }
}
