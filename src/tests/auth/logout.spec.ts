import { test, expect } from '../../fixtures/fixtures';
import { DashboardPage } from '../../pages/dashboard.page';
import { envConfig } from '../../utils/env.config';

/**
 * M4: Logout (🟡 Medium Risk)
 * TC_023 — TC_024
 */
test.describe('M4: Logout — Đăng xuất', () => {

  // ── TC_023 ──────────────────────────────────────────────────────────────────
  test('[TC_023] Đăng xuất từ Dashboard → quay về trang Login', async ({ authenticatedPage }) => {
    const dashboard = new DashboardPage(authenticatedPage);

    await expect(authenticatedPage, 'Pre-condition: phải đang ở admin home trước khi logout')
      .toHaveURL(/\/admin\/(?!authentication)/);

    await dashboard.logout();

    await expect(authenticatedPage, 'Sau logout phải redirect về trang Login')
      .toHaveURL(/authentication/);
    await expect(authenticatedPage.locator('input[name="email"]')).toBeVisible();
  });

  // ── TC_024 ──────────────────────────────────────────────────────────────────
  test('[TC_024] Sau logout, nhấn Back → không quay lại được Dashboard', async ({ browser }) => {
    const context = await browser.newContext();
    const page    = await context.newPage();

    // Login
    await page.goto(envConfig.baseUrl + '/admin/authentication');
    await page.locator('input[name="email"]').fill(envConfig.adminEmail);
    await page.locator('input[name="password"]').fill(envConfig.adminPassword);
    await page.locator('input[type="submit"], button[type="submit"]').click();
    await page.waitForURL(/\/admin\/(?!authentication)/);

    // Logout
    const dashboard = new DashboardPage(page);
    await dashboard.logout();
    await page.waitForURL(/authentication/);

    // Nhấn Back
    await page.goBack();

    // Session đã hủy → không được hiển thị Dashboard dù nhấn Back
    await expect(page, 'Back sau logout không được hiển thị lại Dashboard — session đã hủy')
      .not.toHaveURL(/\/admin\/(?!authentication)/);

    await context.close();
  });

});
