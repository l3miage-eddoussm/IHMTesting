import { test, expect } from '@playwright/test';
import {
  ListeAffEstVide,
  ajouterItem,
  cocherItem,
  setFilter,
  extractVisibleList,
  extractEtape2List,
  extractJSONModel,
  isFilterSelected,
} from './model';

const APP_URL =
  'https://alexdmr.github.io/l3m-2023-2024-angular-todolist/';

test.describe('Scénario: filtres Tous / Actifs / Complétés', () => {
  test('Avec uniquement des éléments actifs, les filtres se comportent correctement', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'hey2');
    await ajouterItem(page, 'wo');

    let filterSelected = await isFilterSelected(page, 'all');
    expect(filterSelected).toBe(true);

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey',  done: false },
      { label: 'hey2', done: false },
      { label: 'wo',   done: false },
    ]);

    await setFilter(page, 'active');
    filterSelected = await isFilterSelected(page, 'active');
    expect(filterSelected).toBe(true);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey',  done: false },
      { label: 'hey2', done: false },
      { label: 'wo',   done: false },
    ]);

    await setFilter(page, 'completed');
    filterSelected = await isFilterSelected(page, 'completed');
    expect(filterSelected).toBe(true);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);
  });

  test('Chaque filtre affiche le bon sous-ensemble pour des éléments mixtes', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'a');
    await ajouterItem(page, 'b');
    await ajouterItem(page, 'c');

    await cocherItem(page, 'b');

    await setFilter(page, 'all');
    let filterSelected = await isFilterSelected(page, 'all');
    expect(filterSelected).toBe(true);

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: false },
      { label: 'b', done: true  },
      { label: 'c', done: false },
    ]);

    await setFilter(page, 'active');
    filterSelected = await isFilterSelected(page, 'active');
    expect(filterSelected).toBe(true);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: false },
      { label: 'c', done: false },
    ]);

    await setFilter(page, 'completed');
    filterSelected = await isFilterSelected(page, 'completed');
    expect(filterSelected).toBe(true);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'b', done: true },
    ]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'a')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'b')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'c')).toBe(true);
  });

  test("L'ajout d'un élément sous Complétés garde la liste filtrée mais le modèle et les vues restent cohérents", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'a');
    await ajouterItem(page, 'b');
    await cocherItem(page, 'a');

    await setFilter(page, 'completed');
    let filterSelected = await isFilterSelected(page, 'completed');
    expect(filterSelected).toBe(true);

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: true },
    ]);

    await ajouterItem(page, 'c');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: true },
    ]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'a')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'b')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'c')).toBe(true);

    const model = await extractJSONModel(page);
    const labels = model.items.map((i: any) => i.label);
    expect(labels).toEqual(['a', 'b', 'c']);

    await setFilter(page, 'all');
    filterSelected = await isFilterSelected(page, 'all');
    expect(filterSelected).toBe(true);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: true  },
      { label: 'b', done: false },
      { label: 'c', done: false },
    ]);
  });
});
