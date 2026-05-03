import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class ForgotPasswordPage extends BasePage {
  private readonly emailInput: Locator;
  private readonly confirmButton: Locator;

  readonly alertDanger: Locator;
  readonly alertSuccess: Locator;

  constructor(page: Page) {
    super(page);
    // Perfex CRM /admin/authentication/forgot_password
    this.emailInput    = page.locator('input[name="email"]');
    this.confirmButton = page.locator('input[type="submit"], button[type="submit"]');
    this.alertDanger   = page.locator('.alert-danger');
    this.alertSuccess  = page.locator('.alert-success, .alert-info');
  }

  // ── Navigation ───────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.navigate('/admin/authentication/forgot_password');
  }

  async isLoaded(): Promise<boolean> {
    await this.waitForUrl(/forgot_password/);
    return this.isVisible(this.emailInput);
  }

  // ── Actions ──────────────────────────────────────────────────────────────────

  async submitEmail(email: string): Promise<void> {
    await this.fill(this.emailInput, email);
    await this.click(this.confirmButton);
  }

  async submitEmpty(): Promise<void> {
    await this.click(this.confirmButton);
  }
}
