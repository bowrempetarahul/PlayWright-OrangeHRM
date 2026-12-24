# OrangeHRM | Playwright UI Automation

[![Playwright UI Tests](https://github.com/YoussefRabei/orangehrm-playwright-automation/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/YoussefRabei/orangehrm-playwright-automation/actions/workflows/playwright.yml)

A TypeScript UI automation framework for the public [OrangeHRM demo](https://opensource-demo.orangehrmlive.com/web/index.php/auth/login). The project recreates 11 scenarios from a Selenium / Java graduation project using Playwright Test.

## Features

- Page Object Model and reusable typed fixtures
- Data-driven positive and negative tests (JSON)
- Auto-waiting and web-first assertions; no hard-coded sleeps
- Isolated browser contexts, parallel execution and two retries
- Chromium and Firefox support
- Playwright HTML and Allure reporting, execution log, failure screenshots/videos and retry traces
- GitHub Actions CI and smoke / E2E tags

## Test coverage

| ID | Scenario | Module |
| --- | --- | --- |
| TC01 | Valid login | Authentication |
| TC02.1–3 | Invalid credentials (three data sets) | Authentication |
| TC03 | Empty login fields | Authentication |
| TC04 | Existing employee search | PIM |
| TC05 | Non-existing employee search | PIM |
| TC06 | Open Add Employee page | PIM |
| TC07 | Empty First Name validation | PIM |
| TC08 | Create and find a uniquely named employee | PIM |
| TC09 | Admin Add User fields | Admin |
| TC10 | Footer branding link opens a new tab | UI |
| TC11 | Expected sidebar items | UI |

**11 scenarios / 13 test executions per browser** (before retries).

## Verified test results

Executed against the public OrangeHRM demo on 29 November 2026 using Playwright 1.65.1, one worker, and zero retries.

| Browser | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| Chromium 156.0.8078.79 | 13 | 0 | 0 |
| Firefox 159.0 | 13 | 0 | 0 |
| **Total** | **26** | **0** | **0** |

The combined run completed in 3.1 minutes. Reproduce it with `npm run test:all -- --workers=1 --retries=0`.

## Project structure

```text
.github/workflows/playwright.yml   # CI workflow
fixtures/test.ts                   # Typed fixtures and authenticated setup
pages/                            # Page objects
reporters/                        # Execution log reporter
test-data/orangehrm.json            # JSON test data
tests/                            # Authentication, PIM, Admin/UI suites
utils/                            # Credentials and unique test data
playwright.config.ts              # Browser, retries, reporters, timeout settings
package.json                      # Scripts and dependencies
tsconfig.json                     # TypeScript compiler options
```

## Getting started

Node.js 20+ (22 recommended), npm and internet access are required.

```bash
npm ci
npx playwright install chromium
npm run typecheck
npm test
```

| Command | Purpose |
| --- | --- |
| `npm test` | Chromium suite |
| `npm run test:headed` | Visible Chromium browser |
| `npm run test:ui` | Interactive Playwright UI |
| `npm run test:smoke` | Chromium smoke tests |
| `npm run test:list` | List tests for both browsers |
| `npm run report` | Open Playwright HTML report |

For Firefox and cross-browser execution:

```bash
npx playwright install firefox
npm run test:firefox
npm run test:all
```

Use `npm test -- --workers=1` if the shared demo becomes unstable. Override the base URL (include a trailing slash), username or password with `ORANGEHRM_BASE_URL`, `ORANGEHRM_USERNAME`, and `ORANGEHRM_PASSWORD` environment variables. The default credentials are public demo credentials, not private secrets.

To use an installed Chromium executable, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its absolute path before running the Chromium suite.
For a custom Firefox launcher, set `PLAYWRIGHT_FIREFOX_EXECUTABLE_PATH` to its absolute path. The launcher must use a Playwright-compatible Firefox build.

## Reports

Playwright writes its HTML report to `playwright-report/index.html` and the Allure reporter writes raw results to `allure-results/`. Screenshots and videos are retained for failures, traces are captured on the first retry, and execution status is recorded in `logs/test-execution.log`.

```bash
npm run report
# Optional Allure report (requires Java installed)
npm run allure:generate
npm run allure:open
```

Start with an empty `allure-results/` directory when generating a report for a single run. Allure appends raw results across runs.

GitHub Actions runs both browser projects and uploads the HTML report, generated Allure report, raw Allure results, execution log, and any failure attachments in the `playwright-test-results` artifact. Generated output is ignored by Git.

## Known limitations

This is a public, shared demo. Employee records and credentials may change. The existing employee search selects a record from the live employee list. TC08 creates a synthetic employee with a unique name and ID and leaves the record in the demo, matching the original scenario. Run this write test only against the demo or a designated test instance. The branding-link test depends on an external website.

## Reference

Scenario coverage adapted from the [original Selenium graduation project](https://github.com/yousef01157598367-web/automation-testing-graduation-project). This repository contains a fresh TypeScript implementation of the scenario coverage.
