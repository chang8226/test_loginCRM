import { test, expect } from '../../fixtures/fixtures';
import { LoginPage } from '../../pages/login.page';
import { envConfig } from '../../utils/env.config';

/**
 * M2: Login Authentication — các TC chưa được login.spec.ts bao phủ
 * TC_009: Email sai định dạng — HTML5 validation
 * TC_012: Email sai + Password đúng
 * TC_013: Remember me — session persist sau khi "đóng browser"
 * TC_014: Không remember me — session expire sau khi "đóng browser"
 * TC_015: Boundary — Email cực dài (1001+ ký tự)
 * TC_016: Boundary — Password cực dài (1001+ ký tự)
 */
test.describe('M2: Login Authentication — Session & Boundary', () => {

  // ── TC_009 ──────────────────────────────────────────────────────────────────
  test('[TC_009] Email sai định dạng (thiếu @) — HTML5 chặn form submit', async ({ page }) => {
    await page.goto('/admin/authentication');
    await page.locator('input[name="email"]').fill('invalidemail');
    await page.locator('input[name="password"]').fill('123456');
    await page.locator('input[type="submit"], button[type="submit"]').click();

    await expect(page).toHaveURL(/authentication/);
    await expect(page).not.toHaveURL(/\/admin\/(?!authentication)/);
  });

  // ── TC_012 ──────────────────────────────────────────────────────────────────
  test('[TC_012] Email sai + Password đúng → "Invalid email or password"', async ({ loginPage }) => {
    await loginPage.login('wrong_admin@example.com', '123456');

    await expect(loginPage.errorAlert).toBeVisible();
    await expect(loginPage.errorAlert).toContainText('Invalid email or password');
  });

  // ── TC_013 ──────────────────────────────────────────────────────────────────
  test('[TC_013] Remember me — persistent cookie tồn tại, session hoạt động sau "browser restart"', async ({ browser }) => {
    const context = await browser.newContext();
    const page    = await context.newPage();
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.loginWithRememberMe(envConfig.adminEmail, envConfig.adminPassword);
    // Perfex CRM redirects to /admin/ after login
    await page.waitForURL(/\/admin\/(?!authentication)/);

    const cookies = await context.cookies();
    const persistentCookies = cookies.filter(c => c.expires > 0);

    expect(persistentCookies.length, 'Phải có ít nhất 1 persistent cookie sau login với Remember me')
      .toBeGreaterThan(0);

    // Simulate "browser restart": new context chỉ với persistent cookies
    const context2 = await browser.newContext();
    await context2.addCookies(persistentCookies);
    const page2 = await context2.newPage();
    await page2.goto(envConfig.baseUrl + '/admin/');

    await expect(page2, 'Session phải còn hiệu lực sau khi restore persistent cookies')
      .toHaveURL(/\/admin\/(?!authentication)/);

    await context.close();
    await context2.close();
  });

  // ── TC_014 ──────────────────────────────────────────────────────────────────
  test('[TC_014] Không tick Remember me — fresh context (no cookies) redirect về Login', async ({ browser }) => {
    // Simulate "browser restart" = new context không có cookies nào
    const freshContext = await browser.newContext();
    const page = await freshContext.newPage();
    await page.goto(envConfig.baseUrl + '/admin/');

    await expect(page, 'Không có session → phải redirect về trang Login')
      .toHaveURL(/authentication/);

    await freshContext.close();
  });

  // ── TC_015 ──────────────────────────────────────────────────────────────────
  test('[TC_015] Boundary — Email cực dài (1001 ký tự) không crash server', async ({ loginPage, page }) => {
    const longEmail = 'a'.repeat(989) + '@example.com'; // 1001 ký tự
    await loginPage.login(longEmail, '123456');

    await expect(page).not.toHaveURL(/500|error/i);
    await expect(page, 'Không được đăng nhập thành công với email cực dài không tồn tại')
      .not.toHaveURL(/\/admin\/(?!authentication)/);
  });

  // ── TC_016 ──────────────────────────────────────────────────────────────────
  test('[TC_016] Boundary — Password cực dài (1001 ký tự) không crash server', async ({ loginPage, page }) => {
    const longPassword = 'Aa1!' + 'x'.repeat(997); // 1001 ký tự
    await loginPage.login('admin@example.com', longPassword);

    await expect(page).not.toHaveURL(/500|error/i);
    await expect(page, 'Không được đăng nhập thành công với password sai dù cực dài')
      .not.toHaveURL(/\/admin\/(?!authentication)/);
  });

});
