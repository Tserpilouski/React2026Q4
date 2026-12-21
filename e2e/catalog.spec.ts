import { expect, test } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage.ts';

test('paginates the list and survives a reload', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.open();
  await expect(page).toHaveURL('/?page=1');

  await catalog.button('Next').click();
  await expect(page).toHaveURL('/?page=2');
  await expect(catalog.item('Summer Smith')).toBeVisible();

  await page.reload();
  await expect(catalog.item('Summer Smith')).toBeVisible();

  await page.goBack();
  await expect(catalog.item('Rick Sanchez')).toBeVisible();
});

test('opens and closes a detail view', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.open('/?page=1');

  await catalog.item('Morty Smith').click();
  await expect(page).toHaveURL('/character/2?page=1');
  await expect(catalog.details().getByRole('heading', { name: 'Morty Smith' })).toBeVisible();
  await expect(catalog.item('Rick Sanchez')).toBeVisible();

  await catalog.details().getByRole('link', { name: 'Close' }).click();
  await expect(catalog.details()).toBeHidden();
  await expect(page).toHaveURL('/?page=1');
});

test('opens a nested URL directly', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.open('/character/3?page=2');
  await expect(catalog.details().getByRole('heading', { name: 'Summer Smith' })).toBeVisible();
});

test('searches and resets the page', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.open('/?page=2');

  await catalog.search('rick');
  await expect(page).toHaveURL('/?page=1&search=rick');
  await expect(catalog.item('Rick Sanchez')).toBeVisible();
  await expect(catalog.item('Morty Smith')).toBeHidden();
});

test('shows 404 for an unknown route', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.open('/no/such/page');
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to the catalog' }).click();
  await expect(catalog.item('Rick Sanchez')).toBeVisible();
});
