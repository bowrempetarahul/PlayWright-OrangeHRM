import { type Page } from '@playwright/test';
import { step } from '../utils/decorators';

export class LoginPage {
  constructor(private readonly page: Page) {}
  get username() { return this.page.locator('input[name="username"]'); }
  get password() { return this.page.locator('input[name="password"]'); }
  get loginButton() { return this.page.getByRole('button', { name: 'Login', exact: true }); }
  get errorAlert() { return this.page.locator('.oxd-alert-content-text'); }
  get requiredMessages() { return this.page.locator('.oxd-input-field-error-message'); }

  @step('Navigate to OrangeHRM login page')
  async goto() { await this.page.goto('./auth/login'); }
  @step() // Automatically logs as "LoginPage.login" in the Playwright HTML report
  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}
