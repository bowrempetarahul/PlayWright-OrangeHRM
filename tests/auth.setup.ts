// import { test as setup } from '@playwright/test';
// import path from 'path';
// import { LoginPage } from '../pages/LoginPage';
// import { DashboardPage } from '../pages/DashboardPage';

// const authFile = path.join(__dirname, '../playwright/.auth/admin.json');

// setup('authenticate as OrangeHRM Admin', async ({ page }) => {
//   const loginPage = new LoginPage(page);
//   const dashboardPage = new DashboardPage(page);

//   await loginPage.goto();
//   await loginPage.login(
//     process.env.ORANGEHRM_USERNAME || 'Admin',
//     process.env.ORANGEHRM_PASSWORD || 'admin123'
//   );
//   await dashboardPage.expectLoaded();

//   await page.context().storageState({ path: authFile });
// });
