import { Page, expect } from '@playwright/test';
import { getEtape2List } from './helpers';

export async function ajouterItem(page: Page, label: string): Promise<void> {
  const input = page.getByPlaceholder('Que faire?');
  await input.fill(label);
  await input.press('Enter');
}

export async function ajouterItemEtape2(page: Page, label: string): Promise<void> {
  const input = page.locator('h2:text("Étape 2")').locator('xpath=following::input[1]');
  await input.fill(label);
  await input.press('Enter');
}

export async function cocherItem(page: Page, label: string): Promise<void> {
  const row = page.locator('li', { hasText: label });
  await row.locator('input[type=checkbox]').click();
}

export async function cocherItemEtape2(page: Page, label: string): Promise<void> {
  const list = page
    .locator('h2:text("Étape 2")')
    .locator('xpath=following::ul[1]');

  const row = list.locator('li').first();
  const checkbox = row.locator('input[type=checkbox]');
  await expect(checkbox).toBeVisible();
  await checkbox.click();
}

export async function toggleAll(page: Page): Promise<void> {
  await page.getByText('Mark all as complete').click();
}

export async function supprimerItem(page: Page, label: string): Promise<void> {
  const row = page
    .locator('.todoapp .todo-list > li', { hasText: label })
    .first();

  await row.hover();

  const destroyButton = row.locator('button.destroy');
  await expect(destroyButton).toBeVisible();
  await destroyButton.click();
}

export async function supprimerItemEtape2(page: Page, label: string): Promise<void> {
  const list = getEtape2List(page);
  const items = list.locator('li');
  const count = await items.count();

  for (let i = 0; i < count; i++) {
    const item = items.nth(i);
    const input = item.locator('input[type="text"]');
    const value = await input.inputValue();
    if (value === label) {
      await item.getByRole('button', { name: 'X' }).click();
      return;
    }
  }

  throw new Error(`Item "${label}" not found in Étape 2`);
}

export async function supprimerCochees(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Supprimer cochées' }).click();
}

export async function modifierLabelEtape2(
  page: Page,
  oldLabel: string,
  newLabel: string
): Promise<void> {
  const list = getEtape2List(page);
  const inputs = list.locator('input[type="text"]');
  const count = await inputs.count();

  for (let i = 0; i < count; i++) {
    const input = inputs.nth(i);
    const value = await input.inputValue();
    if (value === oldLabel) {
      await input.fill(newLabel);
      await input.press('Enter');
      return;
    }
  }

  throw new Error(`Item "${oldLabel}" not found in Étape 2`);
}

export async function modifierLabelEtape2Activate(page: Page, label: string): Promise<void> {
  const row = page.locator('.todoapp .todo-list > li', { hasText: label }).first();
  await row.dblclick();

  const input = row.locator('input.edit');
  await input.waitFor({ state: 'visible', timeout: 8000 });
}

export async function modifierLabelEtape2Edit(
  page: Page,
  oldLabel: string,
  newLabel: string
): Promise<void> {
  const input = page.locator('.todoapp .todo-list > li input.edit').first();
  await input.fill(newLabel);
  await input.press('Enter');
}

export async function modifierLabelEtape2ToEmpty(page: Page, label: string): Promise<void> {
  await modifierLabelEtape2Activate(page, label);

  const input = page.locator('.todoapp .todo-list > li input.edit').first();
  await input.fill('');
  await input.press('Enter');
}

export async function undo(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Annuler' }).click();
}

export async function redo(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Refaire' }).click();
}

export async function undoKeyboard(page: Page): Promise<void> {
  await page.keyboard.press('Control+z');
}

export async function redoKeyboard(page: Page): Promise<void> {
  await page.keyboard.press('Control+y');
}
