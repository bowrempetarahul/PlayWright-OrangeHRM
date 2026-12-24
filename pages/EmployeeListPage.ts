import { expect } from '@playwright/test';
import { PimPage } from './PimPage';

export class EmployeeListPage extends PimPage {
  get nameInput() {
    return this.page.locator('.oxd-input-group').filter({
      has: this.page.locator('label').filter({ hasText: /^Employee Name$/ }),
    }).locator('input');
  }
  get results() { return this.page.locator('.oxd-table-body'); }
  get rows() { return this.results.locator('.oxd-table-card'); }
  get options() { return this.page.locator('.oxd-autocomplete-option'); }

  async firstEmployee() {
    const cells = this.rows.first().locator('.oxd-table-cell');
    const id = (await cells.nth(1).innerText()).trim();
    const firstAndMiddleName = (await cells.nth(2).innerText()).trim();
    const lastName = (await cells.nth(3).innerText()).trim();
    return { id, name: `${firstAndMiddleName} ${lastName}` };
  }

  async searchByName(name: string, existing: boolean) {
    await this.nameInput.fill(name);
    if (existing) {
      const option = this.options.filter({ hasText: name }).first();
      await expect(option).toBeVisible();
      await option.click();
    } else {
      await expect(this.options.filter({ hasText: 'No Records Found' })).toBeVisible();
    }
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(this.options).toHaveCount(0);
  }

  async expectEmployeeId(id: string) {
    await expect(this.rows).toHaveCount(1);
    await expect(this.rows.first().locator('.oxd-table-cell').nth(1)).toHaveText(id);
  }
  async expectNoRecords() {
    await expect(this.page.getByText('No Records Found', { exact: true }).first()).toBeVisible();
    await expect(this.rows).toHaveCount(0);
  }
}
