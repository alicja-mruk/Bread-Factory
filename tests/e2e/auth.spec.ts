import { expect, test, type Page } from '@playwright/test';

const emailField = (page: Page) => page.getByLabel('E-mail', { exact: true });
const passwordField = (page: Page) => page.getByLabel('Hasło', { exact: true });

const openSignIn = async (page: Page) => {
  await page.goto('/');
  await expect(page.getByText('Witaj z powrotem').last()).toBeVisible();
};

test.describe('sign-in screen', () => {
  test('is shown in Polish to a signed-out visitor', async ({ page }) => {
    await openSignIn(page);
    await expect(page.getByRole('button', { name: 'Zaloguj się', exact: true })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Załóż konto' })).toBeVisible();
    await expect(emailField(page)).toBeVisible();
    await expect(passwordField(page)).toBeVisible();
  });

  test('does not move the form when switching between sign-in and register', async ({ page }) => {
    await openSignIn(page);
    const measure = async (submit: string) => ({
      email: await emailField(page).boundingBox(),
      password: await passwordField(page).boundingBox(),
      submit: await page.getByRole('button', { name: submit, exact: true }).boundingBox(),
    });

    const signIn = await measure('Zaloguj się');
    await page.getByRole('tab', { name: 'Załóż konto' }).click();
    await expect(page.getByText('Dołącz do Chlebka').last()).toBeVisible();
    const register = await measure('Załóż konto');

    for (const field of ['email', 'password', 'submit'] as const) {
      expect(register[field]!.y).toBeCloseTo(signIn[field]!.y, 0);
      expect(register[field]!.height).toBeCloseTo(signIn[field]!.height, 0);
    }

    await page.getByRole('tab', { name: 'Zaloguj się' }).click();
    const back = await measure('Zaloguj się');
    expect(back.submit!.y).toBeCloseTo(signIn.submit!.y, 0);
  });

  test('asks for both fields before contacting the server', async ({ page }) => {
    await openSignIn(page);
    await page.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Podaj e-mail i hasło');
  });

  test('keeps the error toast near the top while it appears', async ({ page }) => {
    await openSignIn(page);
    await page.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
    const toast = page.getByRole('alert');
    await expect(toast).toBeVisible();

    const viewport = page.viewportSize()!;
    for (let sample = 0; sample < 12; sample++) {
      const box = await toast.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y).toBeLessThan(160);
      expect(box!.y).toBeGreaterThan(-60);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
      await page.waitForTimeout(60);
    }
  });

  test('shows an error message for an account that does not exist', async ({ page }) => {
    await openSignIn(page);
    await emailField(page).fill('e2e-no-such-user@example.com');
    await passwordField(page).fill('not-a-real-password');
    await page.getByRole('button', { name: 'Zaloguj się', exact: true }).click();

    const toast = page.getByRole('alert');
    await expect(toast).toContainText('Nie udało się zalogować');
    await expect(toast).toContainText('Nieprawidłowy e-mail lub hasło');
  });

  test('shows and hides the password', async ({ page }) => {
    await openSignIn(page);
    await passwordField(page).fill('sekret123');
    await expect(passwordField(page)).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Pokaż hasło' }).click();
    await expect(passwordField(page)).not.toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Ukryj hasło' }).click();
    await expect(passwordField(page)).toHaveAttribute('type', 'password');
  });

  test('keeps what was typed when switching mode', async ({ page }) => {
    await openSignIn(page);
    await emailField(page).fill('ktos@example.com');
    await page.getByRole('tab', { name: 'Załóż konto' }).click();
    await expect(emailField(page)).toHaveValue('ktos@example.com');
  });

  test('moves to the password field when Enter is pressed in the e-mail field', async ({
    page,
  }) => {
    await openSignIn(page);
    await emailField(page).fill('ktos@example.com');
    await emailField(page).press('Enter');
    await expect(passwordField(page)).toBeFocused();
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('switches between the light and dark theme, and remembers it', async ({ page }) => {
    await openSignIn(page);
    await page.getByRole('button', { name: 'Włącz ciemny motyw' }).click();
    await expect(page.getByRole('button', { name: 'Włącz jasny motyw' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Włącz jasny motyw' })).toBeVisible();

    await page.getByRole('button', { name: 'Włącz jasny motyw' }).click();
    await expect(page.getByRole('button', { name: 'Włącz ciemny motyw' })).toBeVisible();
  });

  test('does not let a signed-out visitor open the app screens', async ({ page }) => {
    await page.goto('/bread/edit');
    await expect(page.getByText('Witaj z powrotem').last()).toBeVisible();
    await expect(page.getByText('Nowy chleb')).toHaveCount(0);
  });
});

test.describe('signed-out access', () => {
  for (const route of ['/tools/planner', '/tools/shopping', '/stats', '/starters']) {
    test(`${route} asks for sign-in`, async ({ page }) => {
      await page.goto(route);
      await expect(page.getByText('Witaj z powrotem').last()).toBeVisible();
    });
  }
});

test.describe('unknown routes', () => {
  test('an address that does not exist ends on the sign-in screen when signed out', async ({
    page,
  }) => {
    await page.goto('/this/does/not/exist');
    await expect(page.getByText('Witaj z powrotem').last()).toBeVisible();
    await expect(page.getByText('Unmatched Route')).toHaveCount(0);
  });
});
