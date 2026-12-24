import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EmployeeListPage } from '../pages/EmployeeListPage';
import { AddEmployeePage } from '../pages/AddEmployeePage';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { admin } from '../utils/test-data';

type Fixtures = {
  loginPage: LoginPage;
  dashboard: DashboardPage;
  authenticated: DashboardPage;
  employeeList: EmployeeListPage;
  addEmployee: AddEmployeePage;
  adminUsers: AdminUsersPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  dashboard: async ({ page }, use) => { await use(new DashboardPage(page)); },
  authenticated: async ({ loginPage, dashboard }, use) => {
    await loginPage.goto();
    await loginPage.login(admin.username, admin.password);
    await dashboard.expectLoaded();
    await use(dashboard);
  },
  employeeList: async ({ page, authenticated }, use) => {
    await authenticated.openMenu('PIM');
    await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
    await use(new EmployeeListPage(page));
  },
  addEmployee: async ({ page, employeeList }, use) => {
    await employeeList.openAddEmployee();
    await use(new AddEmployeePage(page));
  },
  adminUsers: async ({ page, authenticated }, use) => {
    await authenticated.openMenu('Admin');
    await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
    await use(new AdminUsersPage(page));
  },
});
export { expect } from '@playwright/test';
