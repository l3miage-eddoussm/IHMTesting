import { Page, expect } from '@playwright/test';
import { TodoListData } from './types';
import { extractVisibleList, extractEtape2List, extractJSONModel, extractJSONText } from './extractors';
import { getEtape2List } from './helpers';

export async function ListeAffEstVide(page: Page): Promise<void> {
  const list = await extractVisibleList(page);
  expect(list.length).toBe(0);
}

export async function ListeAffEstEquivalentA(
  page: Page,
  expected: TodoListData
): Promise<void> {
  const list = await extractVisibleList(page);
  expect(list).toEqual(expected);
}

export async function expectItemEtape2Visible(page: Page, label: string): Promise<void> {
  const items = await extractEtape2List(page);
  const found = items.some(item => item.label === label);
  
  if (!found) {
    throw new Error(`Item "${label}" not found in Étape 2`);
  }
  
  const list = getEtape2List(page);
  const textboxes = list.locator('input[type="text"]');
  const count = await textboxes.count();

  for (let i = 0; i < count; i++) {
    const tb = textboxes.nth(i);
    const value = await tb.inputValue();
    if (value === label) {
      await expect(tb).toBeVisible();
      return;
    }
  }
}

export async function expectItemEtape2NotVisible(page: Page, label: string): Promise<void> {
  const items = await extractEtape2List(page);
  const found = items.some(item => item.label === label);
  
  if (found) {
    throw new Error(`Item "${label}" is still visible in Étape 2`);
  }
}

export async function expectEtape2ListCount(
  page: Page,
  expectedCount: number
): Promise<void> {
  const items = await extractEtape2List(page);
  expect(items.length).toBe(expectedCount);
}

export async function expectTodoCountStrong(
  page: Page,
  expectedCount: string
): Promise<void> {
  await expect(page.locator('.todo-count strong')).toHaveText(expectedCount);
}

export async function expectItemVisibleCount(
  page: Page,
  label: string,
  expectedCount: number
): Promise<void> {
  const items = page.locator('.todoapp .todo-list > li');
  await expect(items.filter({ hasText: label })).toHaveCount(expectedCount);
}

export async function expectUndoDisabled(page: Page): Promise<void> {
  await expect(page.getByRole('button', { name: 'Annuler' })).toBeDisabled();
}

export async function expectRedoDisabled(page: Page): Promise<void> {
  await expect(page.getByRole('button', { name: 'Refaire' })).toBeDisabled();
}

export async function expectSupprimerCocheesVisible(
  page: Page,
  shouldBeVisible: boolean
): Promise<void> {
  const expectedCount = shouldBeVisible ? 1 : 0;
  await expect(
    page.getByRole('button', { name: 'Supprimer cochées' })
  ).toHaveCount(expectedCount);
}

export async function expectJSONModel(
  page: Page,
  expected: Partial<{ items: any[] }>
): Promise<void> {
  const model = await extractJSONModel(page);
  
  if (expected.items) {
    expect(model.items).toEqual(expected.items);
  }
}

export async function expectJSONItemLabels(
  page: Page,
  expectedLabels: string[]
): Promise<void> {
  const model = await extractJSONModel(page);
  const labels = model.items.map((i: any) => i.label);
  expect(labels).toEqual(expectedLabels);
}

export async function expectJSONContainsLabel(
  page: Page,
  label: string
): Promise<void> {
  const jsonText = await extractJSONText(page);
  expect(jsonText).toContain(`"label": "${label}"`);
}

export async function expectJSONContainsLabels(
  page: Page,
  labels: string[]
): Promise<void> {
  const jsonText = await extractJSONText(page);
  for (const label of labels) {
    expect(jsonText).toContain(`"label": "${label}"`);
  }
}

export async function expectJSONContainsText(
  page: Page,
  text: string
): Promise<void> {
  const jsonText = await extractJSONText(page);
  expect(jsonText).toContain(text);
}

export async function expectJSONNotContainsText(
  page: Page,
  text: string
): Promise<void> {
  const jsonText = await extractJSONText(page);
  expect(jsonText).not.toContain(text);
}
