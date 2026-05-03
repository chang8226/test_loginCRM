import { test, expect } from '../../fixtures/fixtures';

/**
 * M5: Security (🔴 High Risk)
 * TC_025 — TC_030: SQL Injection, XSS, CSRF, Brute-force, Error message consistency
 */
test.describe('M5: Security — Bảo mật trang Login', () => {

  // ── TC_025 ──────────────────────────────────────────────────────────────────
  test("[TC_025] SQL Injection vào trường Email — hệ thống không bị bypass", async ({ loginPage, page }) => {
    await loginPage.login("' OR 1=1 --", 'anything');

    await expect(page, 'SQL Injection không được bypass authentication')
      .not.toHaveURL(/\/admin\/(?!authentication)/);
    await expect(page, 'Server không được trả lỗi 500')
      .not.toHaveURL(/500|error/i);
  });

  // ── TC_026 ──────────────────────────────────────────────────────────────────
  test('[TC_026] XSS Script Injection vào trường Email — script không được execute', async ({ page }) => {
    await page.goto('/admin/authentication');

    let dialogTriggered = false;
    page.on('dialog', async dialog => {
      dialogTriggered = true;
      await dialog.dismiss();
    });

    await page.locator('input[name="email"]').fill("<script>alert('XSS')</script>");
    await page.locator('input[name="password"]').fill('123456');
    await page.locator('input[type="submit"], button[type="submit"]').click();

    await page.waitForTimeout(1000);

    expect(dialogTriggered, 'Script XSS không được execute — không có alert dialog').toBe(false);
    await expect(page).not.toHaveURL(/\/admin\/(?!authentication)/);
  });

  // ── TC_027 ──────────────────────────────────────────────────────────────────
  test("[TC_027] SQL Injection vào trường Password — hệ thống không bị bypass", async ({ loginPage, page }) => {
    await loginPage.login('admin@example.com', "' OR '1'='1");

    await expect(page, 'SQL Injection trong password không được bypass authentication')
      .not.toHaveURL(/\/admin\/(?!authentication)/);
    await expect(page, 'Server không được trả lỗi 500')
      .not.toHaveURL(/500|error/i);
    await expect(loginPage.errorAlert).toBeVisible();
  });

  // ── TC_028 ──────────────────────────────────────────────────────────────────
  test('[TC_028] CSRF token bị thay đổi → form submit bị từ chối', async ({ page }) => {
    await page.goto('/admin/authentication');

    // Dùng string-based evaluate để tránh TS lỗi DOM types trong node context
    await page.evaluate(`
      (() => {
        const fields = Array.from(document.querySelectorAll('input[type="hidden"]'));
        const csrf = fields.find(f => f.name.toLowerCase().includes('csrf'));
        if (csrf) csrf.value = 'invalid_token_12345';
      })()
    `);

    await page.locator('input[name="email"]').fill('admin@example.com');
    await page.locator('input[name="password"]').fill('123456');
    await page.locator('input[type="submit"], button[type="submit"]').click();

    await expect(page, 'CSRF protection phải từ chối request khi token bị thay đổi')
      .not.toHaveURL(/\/admin\/(?!authentication)/);
  });

  // ── TC_029 ──────────────────────────────────────────────────────────────────
  test('[TC_029] Brute-force — đăng nhập sai 10 lần liên tiếp không crash', async ({ loginPage, page }) => {
    for (let i = 1; i <= 10; i++) {
      await loginPage.goto();
      await loginPage.login('admin@example.com', `SaiPass_${i}`);

      await expect(page, `Lần ${i}: Server không được trả lỗi 500`)
        .not.toHaveURL(/500|error/i);
      await expect(page, `Lần ${i}: Không được đăng nhập thành công`)
        .not.toHaveURL(/\/admin\/(?!authentication)/);
    }

    // Ghi nhận: Perfex CRM không có account lockout (AMB-01)
    await expect(page).toHaveURL(/authentication/);
  });

  // ── TC_030 ──────────────────────────────────────────────────────────────────
  test('[TC_030] Thông báo lỗi nhất quán — không tiết lộ email tồn tại hay không', async ({ loginPage }) => {
    await loginPage.login('admin@example.com', 'WrongP@ss1');
    await expect(loginPage.errorAlert).toBeVisible();
    const messageA = (await loginPage.getErrorMessage()).trim();

    await loginPage.goto();
    await loginPage.login('khongtontai@example.com', 'WrongP@ss1');
    await expect(loginPage.errorAlert).toBeVisible();
    const messageB = (await loginPage.getErrorMessage()).trim();

    expect(messageA, 'Thông báo lỗi cho email tồn tại và không tồn tại phải giống nhau').toBe(messageB);
    expect(messageA).toContain('Invalid email or password');
  });

});
