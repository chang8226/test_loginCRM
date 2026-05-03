import { test, expect } from '../../fixtures/fixtures';
import usersData from '../../../test-data/users.json';

test.describe('Authentication — Login', () => {

  // ── Happy Path ──────────────────────────────────────────────────────────────
  test.describe('Valid credentials', () => {
    for (const user of usersData.validUsers) {
      test(`[HAPPY] Login thành công — ${user.description}`, async ({ loginPage, page }) => {
        await loginPage.login(user.email, user.password);

        // Perfex CRM redirects to /admin/ (root admin home) after successful login
        await expect(page, `Expected redirect to admin home after login as ${user.role}`)
          .toHaveURL(/\/admin\/(?!authentication)/);
      });
    }
  });

  // ── Negative Path ───────────────────────────────────────────────────────────
  test.describe('Invalid credentials', () => {
    for (const creds of usersData.invalidCredentials) {
      test(`[NEGATIVE] ${creds.description}`, async ({ loginPage }) => {
        await loginPage.login(creds.email, creds.password);

        await expect(loginPage.errorAlert, `Expected error alert for: "${creds.description}"`)
          .toBeVisible();

        await expect(loginPage['page']).toHaveURL(/authentication/);
      });
    }
  });

  // ── Boundary — Empty Fields ─────────────────────────────────────────────────
  test.describe('Empty field validation', () => {
    for (const testCase of usersData.emptyFieldCases) {
      test(`[BOUNDARY] ${testCase.description}`, async ({ loginPage, page }) => {
        if (testCase.email) {
          await loginPage['fill'](loginPage['emailInput'], testCase.email);
        }
        if (testCase.password) {
          await loginPage['fill'](loginPage['passwordInput'], testCase.password);
        }

        await loginPage.submitEmpty();

        await expect(page, `Page should remain on login screen for: "${testCase.description}"`)
          .toHaveURL(/authentication/);
      });
    }
  });

  // ── Authenticated redirect ──────────────────────────────────────────────────
  test('[HAPPY] Authenticated user visiting /admin/authentication redirects to dashboard', async ({
    authenticatedPage,
  }) => {
    await authenticatedPage.goto('/admin/authentication');

    await expect(authenticatedPage, 'Expected redirect to admin home for already-authenticated user')
      .toHaveURL(/\/admin\/(?!authentication)/);
  });
});
