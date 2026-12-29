import { Page } from '@playwright/test';

export class OrangeHrmRoutes {
  constructor(private readonly page: Page) { }

  // 1. route.abort() -> Block heavy fonts/images across all pages to speed up execution
  async blockHeavyAssets(): Promise<void> {
    await this.page.route('**/*', async (route) => {
      const type = route.request().resourceType();
      if (['image', 'font'].includes(type)) {
        return route.abort();
      }
      return route.fallback(); // Must use fallback() so other routes still run
    });
  }

  // 2. route.continue() -> Inject custom header into live OrangeHRM API requests
  async injectCustomAuditHeader(): Promise<void> {
    await this.page.route('**/web/index.php/api/v2/**', async (route) => {
      const headers = {
        ...route.request().headers(),
        'x-qa-automation': 'playwright-orangehrm',
      };
      return route.continue({ headers });
    });
  }

  // 3. route.fetch() -> Hit live Admin Users API, modify real response, return to UI
  async forceFirstUserDisabledInLiveList(): Promise<void> {
    await this.page.route('**/web/index.php/api/v2/admin/users*', async (route) => {
      if (route.request().method() === 'GET') {
        const response = await route.fetch();
        const json = await response.json();

        if (json.data?.length > 0) {
          json.data[0].status = false; // Force 'Disabled' badge in UI without changing DB
        }

        return route.fulfill({ response, json });
      }
      return route.fallback();
    });
  }

  // 4. route.fulfill() -> Deterministic empty list mock for PIM Employee Search (TC05)
  async mockEmptyEmployeeSearch(): Promise<void> {
    await this.page.route('**/web/index.php/api/v2/pim/employees*', async (route) => {
      if (route.request().method() === 'GET') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: [],
            meta: { total: 0 },
            rels: [],
          }),
        });
      }
      return route.fallback();
    });
  }

  // 5. route.fallback() + { times: 1 } -> Fail POST once, then fall back to live server
  async mockCreateEmployeeFailureOnce(): Promise<void> {
    await this.page.route(
      '**/web/index.php/api/v2/pim/employees',
      async (route) => {
        if (route.request().method() === 'POST') {
          return route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({
              error: { status: 500, message: 'Internal Server Error' },
            }),
          });
        }
        return route.fallback();
      },
      { times: 1 }
    );
  }
}
