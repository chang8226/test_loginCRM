import { test as base, type Page } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { DashboardPage } from '../pages/dashboard.page';
import { ForgotPasswordPage } from '../pages/forgot-password.page';
import { envConfig } from '../utils/env.config';

type AppFixtures = {
  /** LoginPage pre-navigated to /admin/authentication. */
  loginPage: LoginPage;

  /** DashboardPage instance (no pre-navigation). */
  dashboardPage: DashboardPage;

  /** ForgotPasswordPage pre-navigated to /admin/authentication/forgot_password. */
  forgotPasswordPage: ForgotPasswordPage;

  /**
   * A Page that is already authenticated as admin.
   * Use this in tests that require a logged-in state without testing login itself.
   */
  authenticatedPage: Page;
};

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  forgotPasswordPage: async ({ page }, use) => {
    const fp = new ForgotPasswordPage(page);
    await fp.goto();
    await use(fp);
  },

  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(envConfig.adminEmail, envConfig.adminPassword);
    // Perfex CRM redirects to /admin/ after login, not /admin/dashboard
    await page.waitForURL(/\/admin\/(?!authentication)/);
    await use(page);
  },
});

export { expect } from '@playwright/test';
