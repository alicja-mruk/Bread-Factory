import { expect, test, type Page } from '@playwright/test';

import { addBread, chip, credentials, goHome, openBread, signIn } from './support/actions';
import { BREADS, TITLE_PREFIX } from './support/breads';
import { deleteTestBreads } from './support/cleanup';

const account = credentials();

test.describe.serial('breads (needs E2E_EMAIL and E2E_PASSWORD in .env.e2e)', () => {
  test.skip(!account, 'Set E2E_EMAIL and E2E_PASSWORD in .env.e2e to run the bread tests.');

  let page: Page;

  test.beforeAll(async ({ browser }) => {
    await deleteTestBreads(account!.email, account!.password);
    const context = await browser.newContext(test.info().project.use);
    page = await context.newPage();
    await signIn(page, account!.email, account!.password);
  });

  test.afterAll(async () => {
    await page?.context().close();
    if (account) await deleteTestBreads(account.email, account.password);
  });

  for (const bread of BREADS) {
    test(`adds "${bread.title}" with a photo, formula and ratings`, async () => {
      await goHome(page);
      await addBread(page, bread);

      const body = page.locator('body');
      await expect(page.getByText('Nawodnienie', { exact: true })).toBeVisible();
      await expect(body).toContainText(bread.expected.hydration);
      if (bread.expected.bakeLoss) {
        await expect(page.getByText('Ubytek wypiekowy')).toBeVisible();
        await expect(body).toContainText(bread.expected.bakeLoss);
      }
      for (const row of bread.expected.formulaRows) await expect(body).toContainText(row);
      await expect(page.getByText(bread.notes)).toBeVisible();
      await expect(page.getByText(bread.vessel)).toBeVisible();
      await expect(page.locator('img').first()).toBeVisible();
    });
  }

  test('lists all four breads on the home screen', async () => {
    await goHome(page);
    for (const bread of BREADS)
      await expect(page.getByText(bread.title, { exact: true })).toBeVisible();
    await expect(page.getByText(new RegExp(`^${TITLE_PREFIX} `))).toHaveCount(BREADS.length);
  });

  test('shows the photo again after a reload', async () => {
    await openBread(page, BREADS[0].title);
    await page.reload();
    const photo = page.locator('img').first();
    await expect(photo).toBeVisible();
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  });

  test('finds breads by name, flour and ingredient', async () => {
    await goHome(page);
    const search = page.getByPlaceholder('Szukaj po nazwie, mące lub składniku…');

    for (const [index, bread] of BREADS.entries()) {
      for (const query of bread.searchHits) {
        await search.fill(query);
        await expect(
          page.getByText(bread.title, { exact: true }),
          `"${query}" finds ${bread.title}`,
        ).toBeVisible();
        for (const [otherIndex, other] of BREADS.entries()) {
          if (otherIndex === index || other.searchHits.includes(query)) continue;
          if (['zakwas', 'typ 650'].includes(query)) continue;
          await expect(page.getByText(other.title, { exact: true })).toHaveCount(0);
        }
      }
    }

    await search.fill('croissant');
    await expect(page.getByText('Nic nie znaleziono')).toBeVisible();
    await page.getByRole('button', { name: 'Wyczyść wyszukiwanie' }).click();
    await expect(page.getByText(BREADS[0].title, { exact: true })).toBeVisible();
  });

  test('edits a bread and keeps the changes', async () => {
    await openBread(page, BREADS[0].title);
    await page.getByRole('button', { name: 'Edytuj' }).click();
    await expect(page.getByText('Edytuj chleb')).toBeVisible();

    await page.getByLabel('Notatki', { exact: true }).fill('Poprawiona notatka po zmianie.');
    await page.getByLabel('Ocena: 3 z 5', { exact: true }).first().click();
    await page.getByRole('button', { name: 'Zapisz zmiany', exact: true }).click();

    await expect(page.getByText('Poprawiona notatka po zmianie.')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Poprawiona notatka po zmianie.')).toBeVisible();
  });

  test('opens the calendar and changes the bake date', async () => {
    await openBread(page, BREADS[1].title);
    await page.getByRole('button', { name: 'Edytuj' }).click();
    await page.getByRole('button', { name: /^Data wypieku:/ }).click();
    await page.getByRole('button', { name: 'Poprzedni miesiąc' }).click();
    await page.getByRole('button', { name: /^1 /, exact: false }).first().click();
    await page.getByRole('button', { name: 'Zapisz zmiany', exact: true }).click();
    await expect(page.getByText('Data wypieku')).toBeVisible();
  });

  test('switches the language and remembers it', async () => {
    await goHome(page);
    await page.getByRole('button', { name: 'Ustawienia' }).click();
    await chip(page, 'English').click();
    await expect(page.getByText('Appearance')).toBeVisible();

    await page.reload();
    await expect(page.getByText('Appearance')).toBeVisible();

    await chip(page, 'Polski').click();
    await expect(page.getByText('Wygląd')).toBeVisible();
  });

  test('asks before deleting and then removes the bread', async () => {
    const bread = BREADS[3];
    await openBread(page, bread.title);

    await page.getByRole('button', { name: 'Usuń chleb' }).click();
    await expect(page.getByText('Usunąć chleb?')).toBeVisible();
    await page.getByRole('button', { name: 'Anuluj', exact: true }).click();
    await expect(page.getByText('Usunąć chleb?')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Usuń chleb' })).toBeVisible();

    await page.getByRole('button', { name: 'Usuń chleb' }).click();
    await page.getByRole('button', { name: 'Usuń', exact: true }).click();
    await expect(page.getByText('Moje chleby')).toBeVisible();
    await expect(page.getByText(bread.title, { exact: true })).toHaveCount(0);
    await expect(page.getByText(BREADS[0].title, { exact: true })).toBeVisible();
  });
});
