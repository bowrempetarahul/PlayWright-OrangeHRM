import { test } from '@playwright/test';

export function step(stepName?: string) {
  return function <This, Args extends any[], Return>(
    target: (this: This, ...args: Args) => Promise<Return>,
    context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>
  ) {
    return async function (this: This, ...args: Args): Promise<Return> {
      // Uses custom name if provided, otherwise defaults to "ClassName.methodName"
      const name = stepName || `${(this as any).constructor.name}.${String(context.name)}`;

      return await test.step(name, async () => {
        return await target.apply(this, args);
      });
    };
  };
}
