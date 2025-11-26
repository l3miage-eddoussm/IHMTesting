import { Page } from '@playwright/test';

export function getEtape2List(page: Page) {
  return page
    .getByRole('heading', { name: 'Étape 2' })
    .locator('xpath=following::ul[1]');
}

export function getEtape1JSON(page: Page) {
  return page
    .getByRole('heading', { name: 'Étape 1' })
    .locator('xpath=following::pre[1]');
}
