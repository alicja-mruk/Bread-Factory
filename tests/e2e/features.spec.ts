import { readFile } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

import { chip, credentials, goHome, openBread, signIn } from './support/actions';
import { deleteTestBreads } from './support/cleanup';
import { SEED, plannerStart, seedBreads } from './support/seed';

const account = credentials();

const openTool = async (page: Page, title: string) => {
  await page.goto('/tools');
  await page.getByRole('link', { name: title, exact: true }).click();
};

test.describe.serial('tools and insights (needs E2E_EMAIL and E2E_PASSWORD in .env.e2e)', () => {
  test.skip(!account, 'Set E2E_EMAIL and E2E_PASSWORD in .env.e2e to run these tests.');

  let page: Page;

  test.beforeAll(async ({ browser }) => {
    await deleteTestBreads(account!.email, account!.password);
    await seedBreads(account!.email, account!.password);
    const context = await browser.newContext(test.info().project.use);
    page = await context.newPage();
    await signIn(page, account!.email, account!.password);
  });

  test.afterAll(async () => {
    await page?.context().close();
    if (account) await deleteTestBreads(account.email, account.password);
  });

  test('lists the planner and the shopping list in the tools hub', async () => {
    await page.goto('/tools');
    await expect(page.getByRole('link', { name: 'Planer wypieku', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Lista zakupów', exact: true })).toBeVisible();
  });

  test('plans the bake backwards from the ready time', async () => {
    await openTool(page, 'Planer wypieku');
    await page.getByRole('button', { name: SEED.steamA, exact: true }).click();
    await page.getByLabel('Chleb ma być gotowy o', { exact: true }).fill('18:00');
    await expect(page.getByText(`Zacznij o ${plannerStart}`)).toBeVisible();

    for (const stage of ['Autoliza', 'Czas pieczenia'])
      await expect(page.getByText(stage, { exact: true })).toBeVisible();
    await expect(
      page.getByText('Przypomnienia działają tylko w aplikacji na telefonie.'),
    ).toBeVisible();
  });

  test('rejects a time that is not a clock time', async () => {
    await openTool(page, 'Planer wypieku');
    await page.getByRole('button', { name: SEED.steamA, exact: true }).click();
    await page.getByLabel('Chleb ma być gotowy o', { exact: true }).fill('99:99');
    await expect(page.getByText('Wpisz godzinę w formacie 18:00')).toBeVisible();
    await expect(page.getByText(/^Zacznij o /)).toHaveCount(0);
  });

  test('warns when the start time has already passed', async () => {
    await openTool(page, 'Planer wypieku');
    await page.getByRole('button', { name: SEED.steamA, exact: true }).click();
    await chip(page, 'Dziś').click();
    await page.getByLabel('Chleb ma być gotowy o', { exact: true }).fill('00:01');
    await expect(page.getByText('Ten termin już minął', { exact: false })).toBeVisible();
  });

  test('adds up ingredients across breads and scales by batches', async () => {
    await openTool(page, 'Lista zakupów');
    await expect(page.getByText('Zaznacz chleby, a zsumujemy składniki.')).toBeVisible();

    await chip(page, SEED.steamA).click();
    await chip(page, SEED.steamB).click();
    const body = page.locator('body');
    await expect(page.getByText('Do kupienia')).toBeVisible();
    await expect(body).toContainText('750 g');
    await expect(body).toContainText('585 g');
    await expect(body).toContainText('15 g');

    await page.getByRole('button', { name: 'Porcje: 1' }).first().click();
    await expect(page.getByRole('button', { name: 'Porcje: 2' })).toHaveCount(1);
    await expect(body).not.toContainText('750 g');

    await chip(page, SEED.steamA).click();
    await chip(page, SEED.steamB).click();
    await expect(page.getByText('Do kupienia')).toHaveCount(0);
  });

  test('shows what works in the statistics', async () => {
    await page.goto('/stats');
    await expect(page.getByText('Co u ciebie działa')).toBeVisible();
    await expect(
      page.getByText(/Z parą: średnia [\d.]+ wobec [\d.]+ bez niej \(\d+ chlebów\)/),
    ).toBeVisible();
  });

  test('filters favourites and sorts alphabetically', async () => {
    await openBread(page, SEED.dryB);
    await page.getByRole('button', { name: 'Dodaj do ulubionych' }).click();
    await expect(page.getByRole('button', { name: 'Usuń z ulubionych' })).toBeVisible();

    await goHome(page);
    await page.getByRole('button', { name: 'Ulubione' }).click();
    await expect(page.getByText(SEED.dryB, { exact: true })).toBeVisible();
    await expect(page.getByText(SEED.steamA, { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Ulubione' }).click();
    await expect(page.getByText(SEED.steamA, { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Sortowanie' }).click();
    await chip(page, 'Alfabetycznie').click();
    const titles = await page.getByText(/^E2E (Parowy|Suchy) /).allTextContents();
    expect(titles).toEqual([SEED.steamA, SEED.steamB, SEED.dryA, SEED.dryB]);
  });

  test('downloads a JSON backup with the recipes', async () => {
    await goHome(page);
    await page.getByRole('button', { name: 'Ustawienia' }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Kopia zapasowa przepisów (JSON)' }).click();
    const file = await download;

    expect(file.suggestedFilename()).toBe('chlebek.json');
    const json = JSON.parse(await readFile((await file.path())!, 'utf8'));
    expect(json.app).toBe('chlebek');
    expect(json.breads.map((b: { title: string }) => b.title)).toEqual(
      expect.arrayContaining(Object.values(SEED)),
    );
  });

  test('bakes a bread again and shows the history', async () => {
    await openBread(page, SEED.steamA);
    await page.getByRole('button', { name: 'Upiecz ponownie', exact: true }).click();
    await expect(page.getByLabel('Nazwa', { exact: true })).toHaveValue(SEED.steamA);

    await page.getByRole('button', { name: 'Dodaj chleb', exact: true }).click();
    await expect(page.getByText('Historia wypieków')).toBeVisible();
    await expect(page.getByText('Wersja wcześniejsza')).toBeVisible();

    await goHome(page);
    await expect(page.getByText(SEED.steamA, { exact: true })).toHaveCount(2);
  });
});
