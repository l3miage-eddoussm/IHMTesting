import { Page } from '@playwright/test';
import { TodoListData, Item } from './types';
import { getEtape2List, getEtape1JSON } from './helpers';

export async function extractVisibleList(page: Page): Promise<TodoListData> {
  const items = page.locator('.todoapp .todo-list > li');
  const count = await items.count();
  const result: TodoListData = [];

  for (let i = 0; i < count; i++) {
    const row = items.nth(i);
    const labelLocator = row.locator('label.texte');
    const label = (await labelLocator.textContent())?.trim() ?? '';
    const done = await row.locator('input.toggle[type=checkbox]').isChecked();
    result.push({ label, done });
  }

  return result;
}

export async function extractEtape2List(page: Page): Promise<Item[]> {
  const list = getEtape2List(page);
  const textboxes = list.locator('input[type="text"]');
  const checkboxes = list.locator('input[type="checkbox"]');
  const count = await textboxes.count();
  const result: Item[] = [];

  for (let i = 0; i < count; i++) {
    const label = (await textboxes.nth(i).inputValue()) ?? '';
    const done = await checkboxes.nth(i).isChecked();
    result.push({ label, done });
  }

  return result;
}

export async function extractJSONModel(page: Page): Promise<any> {
  const jsonText = await getEtape1JSON(page).textContent();
  return JSON.parse(jsonText ?? '{}');
}

export async function extractJSONText(page: Page): Promise<string> {
  return (await getEtape1JSON(page).textContent()) ?? '{}';
}

export async function extractTodoCount(page: Page): Promise<number> {
  const countText = await page.locator('.todo-count strong').textContent();
  return parseInt(countText ?? '0', 10);
}

export async function extractQueFaireInputValue(page: Page): Promise<string> {
  return await page.getByPlaceholder('Que faire?').inputValue();
}

export async function extractItemVisibleCount(page: Page, label: string): Promise<number> {
  const items = page.locator('.todoapp .todo-list > li');
  return await items.filter({ hasText: label }).count();
}

export async function isListeAffVide(page: Page): Promise<boolean> {
  const list = await extractVisibleList(page);
  return list.length === 0;
}

export async function isItemInEtape2(page: Page, label: string): Promise<boolean> {
  const items = await extractEtape2List(page);
  return items.some(item => item.label === label);
}

export async function isSupprimerCocheesVisible(page: Page): Promise<boolean> {
  const count = await page.getByRole('button', { name: 'Supprimer cochées' }).count();
  return count > 0;
}

export async function isUndoDisabled(page: Page): Promise<boolean> {
  return await page.getByRole('button', { name: 'Annuler' }).isDisabled();
}

export async function isRedoDisabled(page: Page): Promise<boolean> {
  return await page.getByRole('button', { name: 'Refaire' }).isDisabled();
}
