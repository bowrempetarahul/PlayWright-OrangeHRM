import { randomInt } from 'node:crypto';

export function uniqueLastName(prefix: string): string {
  const suffix = Array.from({ length: 7 }, () => String.fromCharCode(97 + randomInt(26))).join('');
  return `${prefix}${suffix}`;
}
