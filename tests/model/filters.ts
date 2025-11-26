import { Page, expect } from '@playwright/test';

export async function setFilter(
  page: Page,
  filter: 'all' | 'active' | 'completed'
): Promise<void> {
  if (filter === 'all') {
    await page.locator('.filterAll').click();
  }
  if (filter === 'active') {
    await page.locator('.filterActives').click();
  }
  if (filter === 'completed') {
    await page.locator('.filterCompleted').click();
  }
}

export async function isFilterSelected(
  page: Page,
  filter: 'all' | 'active' | 'completed'
): Promise<boolean> {
  let filterClass: string | null = null;
  
  if (filter === 'all') {
    filterClass = await page.locator('.filterAll').getAttribute('class');
  } else if (filter === 'active') {
    filterClass = await page.locator('.filterActives').getAttribute('class');
  } else if (filter === 'completed') {
    filterClass = await page.locator('.filterCompleted').getAttribute('class');
  }
  
  return filterClass?.includes('selected') ?? false;
}

export async function expectFilterSelected(
  page: Page,
  filter: 'all' | 'active' | 'completed'
): Promise<void> {
  if (filter === 'all') {
    await expect(page.locator('.filterAll')).toHaveClass(/selected/);
  }
  if (filter === 'active') {
    await expect(page.locator('.filterActives')).toHaveClass(/selected/);
  }
  if (filter === 'completed') {
    await expect(page.locator('.filterCompleted')).toHaveClass(/selected/);
  }
}
