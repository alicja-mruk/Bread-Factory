import { expect, type Page } from '@playwright/test';

import type { TestBread } from './breads';

export const credentials = () => {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;
  return email && password ? { email, password } : null;
};

export const signIn = async (page: Page, email: string, password: string) => {
  await page.goto('/');
  await page.getByLabel('E-mail', { exact: true }).fill(email);
  await page.getByLabel('Hasło', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
  await expect(page.getByText('Moje chleby')).toBeVisible();
};

export const chip = (page: Page, label: string) => page.getByRole('button', { name: label, exact: true });

/** Presses the nth star row of the evaluation section (overall, crust, spring, crumb, aroma, flavor). */
const rate = async (page: Page, row: number, stars: number) => {
  if (stars === 0) return;
  await page.getByLabel(`Ocena: ${stars} z 5`, { exact: true }).nth(row).click();
};

export const addBread = async (page: Page, bread: TestBread) => {
  await page.getByRole('button', { name: 'Dodaj chleb', exact: true }).click();
  await expect(page.getByText('Nowy chleb')).toBeVisible();

  const chooser = page.waitForEvent('filechooser');
  await chip(page, 'Wybierz z galerii').click();
  await (await chooser).setFiles(bread.photo);
  await expect(page.getByLabel('Usuń zdjęcie')).toHaveCount(1);

  await page.getByLabel('Nazwa', { exact: true }).fill(bread.title);
  await chip(page, bread.type).click();
  for (const flour of bread.flourChips) await chip(page, flour).click();

  for (const [i, ingredient] of bread.ingredients.entries()) {
    await chip(page, ingredient.chip ?? 'Inny składnik').click();
    if (!ingredient.chip) await page.getByLabel(`Nazwa ${i + 1}`, { exact: true }).fill(ingredient.name);
    await page.getByLabel(`Ilość ${i + 1}`, { exact: true }).fill(ingredient.grams);
  }

  await chip(page, bread.starterChip).click();
  for (const [label, value] of Object.entries(bread.fields)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }

  if (bread.coldProof) await chip(page, 'Garowanie w lodówce').click();
  await chip(page, bread.vessel).click();
  if (bread.steam) await chip(page, 'Para w piecu').click();

  for (const [row, stars] of bread.ratings.entries()) await rate(page, row, stars);
  await page.getByLabel('Notatki', { exact: true }).fill(bread.notes);

  await page.getByRole('button', { name: 'Dodaj chleb', exact: true }).click();
  await expect(page.getByText('Data wypieku')).toBeVisible();
  await expect(page.getByText(bread.title, { exact: true })).toBeVisible();
};

export const goHome = async (page: Page) => {
  await page.goto('/');
  await expect(page.getByText('Moje chleby')).toBeVisible();
};

export const openBread = async (page: Page, title: string) => {
  await goHome(page);
  await page.getByText(title, { exact: true }).click();
  await expect(page.getByRole('button', { name: 'Usuń chleb' })).toBeVisible();
};
