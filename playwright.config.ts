import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
import type { FullResult, TestCase, TestResult } from '@playwright/test/reporter';

// Dynamically load .env file based on ENV variable (defaults to 'qa')
const env = process.env.ENV || 'qa';
dotenv.config({ path: path.resolve(__dirname, `.env.${env}`) });

const chromiumExecutable = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const firefoxExecutable = process.env.PLAYWRIGHT_FIREFOX_EXECUTABLE_PATH;
//const authFile = path.resolve(__dirname, 'playwright/.auth/admin.json');
const isCI = Boolean(process.env.CI);
const isVSCode = Boolean(process.env.VSCODE_PID || process.env.PW_TEST_REUSE_CONTEXT);
const isExplicitHeaded =
  !isCI &&
  (process.argv.includes('--headed') ||
    process.env.HEADLESS?.toLowerCase() === 'false');

// Used for window maximization (active for --headed, HEADLESS=false, or VS Code)
const useMaximizedWindow = !isCI && (isExplicitHeaded || isVSCode);


export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: process.env.CI ? 1 : 3,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['line'],
    ['dot'],
    ['list'],
    ['html', { open: 'always' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
    ['./reporters/execution-reporter.ts'],
    ['./my-awesome-reporter.ts'],
    // [
    //     'playwright-nodemailer-reporter',
    //     {
    //       host: ['smtp', 'gmail', 'com'].join('.'),
    //       port: 465,
    //       secure: true,
    //       send: 'always',
    //       auth: {
    //         user: process.env.EMAIL_USER,
    //         pass: process.env.EMAIL_PASS,
    //       },
    //       from: process.env.EMAIL_USER,
    //       to: process.env.EMAIL_USER,
    //       subject: (result: FullResult) => {
    //         const envName = (process.env.TEST_ENV || 'QA').toUpperCase();
    //         return `[${envName}] Playwright Execution Report - ${result.status.toUpperCase()}`;
    //       },
    //       html: (result: FullResult, testCases: [TestCase, TestResult][]) => {
    //         const envName = (process.env.TEST_ENV || 'QA').toUpperCase();
    //         const passed = testCases.filter(([, r]) => r.status === 'passed').length;
    //         const failed = testCases.filter(([, r]) => r.status === 'failed').length;
    //         const skipped = testCases.filter(([, r]) => r.status === 'skipped').length;

    //         const rows = testCases
    //           .map(([testCase, testResult]) => {
    //             const errorMsg = testResult.error?.message
    //               ? testResult.error.message.replace(/\u001b\[.*?m/g, '').split('\n')[0]
    //               : '-';

    //             return `
    //               <tr>
    //                 <td style="padding: 8px; border: 1px solid #ddd;">${testCase.title}</td>
    //                 <td style="padding: 8px; border: 1px solid #ddd; color: ${
    //                   testResult.status === 'passed' ? 'green' : testResult.status === 'failed' ? 'red' : 'orange'
    //                 };">
    //                   <b>${testResult.status.toUpperCase()}</b>
    //                 </td>
    //                 <td style="padding: 8px; border: 1px solid #ddd;">${(testResult.duration / 1000).toFixed(2)}s</td>
    //                 <td style="padding: 8px; border: 1px solid #ddd; color: #b00020; font-size: 12px;">${errorMsg}</td>
    //               </tr>`;
    //           })
    //           .join('');

    //         return `
    //           <h2>OrangeHRM Playwright Execution Summary (${envName})</h2>
    //           <p>
    //             <b>Environment:</b> ${envName} | 
    //             <b>Status:</b> ${result.status.toUpperCase()} | 
    //             <b>Total:</b> ${testCases.length} | 
    //             <b style="color: green;">Passed:</b> ${passed} | 
    //             <b style="color: red;">Failed:</b> ${failed} | 
    //             <b>Skipped:</b> ${skipped}
    //           </p>
    //           <table style="border-collapse: collapse; width: 100%; font-family: Arial, sans-serif;">
    //             <thead>
    //               <tr style="background-color: #f4f4f4;">
    //                 <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Test Case</th>
    //                 <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Status</th>
    //                 <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Duration</th>
    //                 <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Error Details</th>
    //               </tr>
    //             </thead>
    //             <tbody>
    //               ${rows}
    //             </tbody>
    //           </table>
    //         `;
    //       },
    //       attachments: [
    //         {
    //           name: 'playwright-report.html',
    //           path: './playwright-report/index.html',
    //         },
    //       ],
    //     },
    //   ],
  ],
  use: {
    baseURL: process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com/web/index.php/',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
    ...(isVSCode ? {} : { headless: !isExplicitHeaded }),
    // launchOptions: {
    //   args: ['--incognito'],
    // },
  },
  projects: [
    //     {
    //   name: 'setup',
    //   testMatch: /.*\.setup\.ts/,
    // },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: useMaximizedWindow ? null : { width: 1920, height: 1080 },
        //storageState: authFile,
        deviceScaleFactor: undefined,
        launchOptions: {
          ...(chromiumExecutable ? { executablePath: chromiumExecutable } : {}),
          args: ['--start-maximized'],
        },
      },
      //dependencies: ['setup'],
    },
    // {
    //   name: 'firefox',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     viewport: null,
    //      storageState: authFile,
    //     deviceScaleFactor: undefined,
    //     launchOptions: firefoxExecutable ? { executablePath: firefoxExecutable } : undefined,
    //   },
    // },
  ],
});
