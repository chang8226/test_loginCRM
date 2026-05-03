import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class DashboardPage extends BasePage {
  readonly userMenu: Locator;

  constructor(page: Page) {
    super(page);
    this.userMenu = page.locator('.staff-profile-image, .top-bar-user');
  }

  // ── Queries ──────────────────────────────────────────────────────────────────

  async isLoaded(): Promise<boolean> {
    // Perfex CRM redirects to /admin/ (root) after login, not /admin/dashboard
    await this.waitForUrl(/\/admin\/(?!authentication)/);
    return this.isVisible(this.userMenu);
  }

  // ── Actions ──────────────────────────────────────────────────────────────────

  /** Navigates directly to the logout URL — more reliable than clicking the dropdown. */
  async logout(): Promise<void> {
    await this.navigate('/admin/authentication/logout');
  }
}
