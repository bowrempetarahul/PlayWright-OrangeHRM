import { expect, type Page } from '@playwright/test';

export class DashboardPage {
  constructor(private readonly page: Page) {}
  get header() { return this.page.locator('h6.oxd-topbar-header-breadcrumb-module'); }
  get sidebar() { return this.page.locator('ul.oxd-main-menu'); }
  get footerLink() { return this.page.getByRole('link', { name: 'OrangeHRM, Inc', exact: true }); }
  menuItem(name: string) { return this.sidebar.getByRole('link', { name, exact: true }); }
  async expectLoaded() {
    await expect(this.page).toHaveURL(/\/dashboard\/index/);
    await expect(this.header).toHaveText('Dashboard');
  }
  async openMenu(name: string) { await this.menuItem(name).click(); }
  async openBrandingLink() {
    const [popup] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.footerLink.click(),
    ]);
    return popup;
  }
}
