import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestResult } from '@playwright/test/reporter';

export default class ExecutionReporter implements Reporter {
  private readonly path = 'logs/test-execution.log';
  onBegin(_config: FullConfig, suite: Suite) {
    mkdirSync('logs', { recursive: true });
    writeFileSync(this.path, `${new Date().toISOString()} | Starting ${suite.allTests().length} tests\n`);
  }
  onTestEnd(test: TestCase, result: TestResult) {
    appendFileSync(this.path, `${new Date().toISOString()} | ${result.status.toUpperCase()} | retry=${result.retry} | ${result.duration}ms | ${test.titlePath().join(' > ')}\n`);
  }
  onEnd(result: FullResult) {
    appendFileSync(this.path, `${new Date().toISOString()} | Run finished: ${result.status}\n`);
  }
}
