/**
 * Generates a unique email address to avoid test data collisions.
 * Pattern: <prefix>_<timestamp>@testdomain.com
 */
export function generateEmail(prefix: string = 'user'): string {
  return `${prefix}_${Date.now()}@testdomain.com`;
}

/**
 * Generates a unique username with a timestamp suffix.
 */
export function generateUsername(prefix: string = 'user'): string {
  return `${prefix}_${Date.now()}`;
}

/**
 * Returns current timestamp in a filename-safe format: 2026-05-03T14-30-00.
 */
export function timestamp(): string {
  return new Date().toISOString().slice(0, 19).replace(/:/g, '-');
}

/**
 * Pauses execution. Use ONLY for cases where a hard wait is unavoidable
 * (e.g., waiting for a third-party email delivery). Prefer Playwright
 * auto-waiting and expect() assertions in all other situations.
 */
export async function sleep(ms: number): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, ms));
}
