import { test, expect } from '../../fixtures/fixtures';

/**
 * M1: Login Form UI (🟢 Low Risk)
 * TC_001 — TC_004: Kiểm tra giao diện trang Login
 */
test.describe('M1: Login Form UI — Giao diện trang Login', () => {

  // ── TC_001 ──────────────────────────────────────────────────────────────────
  test('[TC_001] Trang Login hiển thị đầy đủ các thành phần giao diện', async ({ page }) => {
    await page.goto('/admin/authentication');

    await expect(page.locator('input[name="email"]'), 'Trường Email Address phải hiển thị').toBeVisible();
    await expect(page.locator('input[name="password"]'), 'Trường Password phải hiển thị').toBeVisible();
    await expect(page.locator('input[name="remember"]'), 'Checkbox "Remember me" phải hiển thị').toBeVisible();
    await expect(
      page.locator('input[type="submit"], button[type="submit"]'),
      'Nút Login phải hiển thị',
    ).toBeVisible();
    await expect(page.locator('a[href*="forgot_password"]'), 'Link "Forgot Password?" phải hiển thị').toBeVisible();
  });

  // ── TC_002 ──────────────────────────────────────────────────────────────────
  test('[TC_002] Trường Password hiển thị dạng masked (type="password")', async ({ page }) => {
    await page.goto('/admin/authentication');
    await page.locator('input[name="password"]').fill('TestPassword123');

    const inputType = await page.locator('input[name="password"]').getAttribute('type');
    expect(inputType, 'Trường Password phải có type="password" — ký tự không được hiển thị plaintext').toBe('password');
  });

  // ── TC_003 ──────────────────────────────────────────────────────────────────
  test('[TC_003] CSRF token hidden field tồn tại và có value không rỗng', async ({ page }) => {
    await page.goto('/admin/authentication');

    // String-based evaluate tránh lỗi TS DOM types trong node test context
    const csrfValue = await page.evaluate(`
      (() => {
        const fields = Array.from(document.querySelectorAll('input[type="hidden"]'));
        const csrf = fields.find(f => f.name.toLowerCase().includes('csrf'));
        return csrf ? csrf.value : null;
      })()
    `) as string | null;

    expect(csrfValue, 'CSRF token hidden field phải tồn tại trong form Login').not.toBeNull();
    expect(csrfValue!.length, 'CSRF token phải là chuỗi token dài hơn 10 ký tự').toBeGreaterThan(10);
  });

  // ── TC_004 ──────────────────────────────────────────────────────────────────
  test('[TC_004] Giao diện responsive — mobile 390×844', async ({ page }) => {
    await page.goto('/admin/authentication');
    await page.setViewportSize({ width: 390, height: 844 });

    await expect(page.locator('input[name="email"]'), 'Trường Email phải hiển thị trên viewport 390×844').toBeVisible();
    await expect(page.locator('input[name="password"]'), 'Trường Password phải hiển thị trên viewport 390×844').toBeVisible();
    await expect(
      page.locator('input[type="submit"], button[type="submit"]'),
      'Nút Login phải hiển thị trên viewport 390×844',
    ).toBeVisible();
  });

});
