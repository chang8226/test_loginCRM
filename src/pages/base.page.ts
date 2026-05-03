import { type Page, type Locator, expect } from '@playwright/test';

/**
 * BasePage — thin wrapper around Playwright's Page API.
 *
 * Rules:
 * - Every public method is async and returns a meaningful value or void.
 * - No hard waits (waitForTimeout). Rely on Playwright's auto-waiting.
 * - Locators are passed in by child pages; this class stays locator-agnostic.
 */
export class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Navigation ──────────────────────────────────────────────────────────────

  async navigate(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /** Waits until the URL matches the given string or pattern. */
  async waitForUrl(urlOrPattern: string | RegExp): Promise<void> {
    await this.page.waitForURL(urlOrPattern);
  }

  // ── Interactions ─────────────────────────────────────────────────────────────

  /** Clears the field first, then types the value — prevents stale content. */
  async fill(locator: Locator, value: string): Promise<void> {
    await locator.clear();
    await locator.fill(value);
  }

  async click(locator: Locator): Promise<void> {
    await locator.click();
  }

  async selectOption(locator: Locator, value: string): Promise<void> {
    await locator.selectOption(value);
  }

  async check(locator: Locator): Promise<void> {
    await locator.check();
  }

  // ── Queries ──────────────────────────────────────────────────────────────────

  async getText(locator: Locator): Promise<string> {
    return locator.innerText();
  }

  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  async isEnabled(locator: Locator): Promise<boolean> {
    return locator.isEnabled();
  }

  // ── Assertions (re-exported for convenience in page classes) ─────────────────

  /** Asserts the element is visible within the default timeout. */
  async assertVisible(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeVisible();
  }

  /** Asserts the page URL matches the expected pattern. */
  async assertUrl(urlOrPattern: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(urlOrPattern);
  }
}
