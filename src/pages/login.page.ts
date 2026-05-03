import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitButton: Locator;
  private readonly rememberMeCheckbox: Locator;

  readonly forgotPasswordLink: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    super(page);
    // Locators verified against Perfex CRM /admin/authentication
    this.emailInput        = page.locator('input[name="email"]');
    this.passwordInput     = page.locator('input[name="password"]');
    this.submitButton      = page.locator('input[type="submit"], button[type="submit"]');
    this.rememberMeCheckbox = page.locator('input[name="remember"]');
    this.forgotPasswordLink = page.locator('a[href*="forgot_password"]');
    this.errorAlert        = page.locator('.alert-danger');
  }

  // ── Navigation ───────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.navigate('/admin/authentication');
  }

  // ── Actions ──────────────────────────────────────────────────────────────────

  async login(email: string, password: string): Promise<void> {
    await this.fill(this.emailInput, email);
    await this.fill(this.passwordInput, password);
    await this.click(this.submitButton);
  }

  async loginWithRememberMe(email: string, password: string): Promise<void> {
    await this.fill(this.emailInput, email);
    await this.fill(this.passwordInput, password);
    await this.check(this.rememberMeCheckbox);
    await this.click(this.submitButton);
  }

  async submitEmpty(): Promise<void> {
    await this.click(this.submitButton);
  }

  async clickForgotPassword(): Promise<void> {
    await this.click(this.forgotPasswordLink);
  }

  // ── Queries ──────────────────────────────────────────────────────────────────

  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorAlert);
  }

  async isErrorVisible(): Promise<boolean> {
    return this.isVisible(this.errorAlert);
  }

  async getPasswordInputType(): Promise<string | null> {
    return this.passwordInput.getAttribute('type');
  }
}
