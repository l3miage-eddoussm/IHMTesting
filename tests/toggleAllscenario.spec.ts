import { test, expect } from '@playwright/test';
import {
  ListeAffEstVide,
  ajouterItem,
  cocherItem,
  toggleAll,
  extractVisibleList,
} from './model';

const APP_URL =
  'https://alexdmr.github.io/l3m-2023-2024-angular-todolist/';

test.describe('Scénario: tout basculer (flèche)', () => {
  test('Cas A: des éléments actifs à tous terminés', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'world');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
      { label: 'world', done: false },
    ]);

    await toggleAll(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
      { label: 'world', done: true },
    ]);
  });

  test('Cas B: de tous terminés à tous actifs', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'world');

    await cocherItem(page, 'hey');
    await cocherItem(page, 'world');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
      { label: 'world', done: true },
    ]);

    await toggleAll(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
      { label: 'world', done: false },
    ]);
  });
});
