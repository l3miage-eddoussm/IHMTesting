import { test, expect } from '@playwright/test';
import {
  ListeAffEstVide,
  ajouterItem,
  cocherItem,
  setFilter,
  undo,
  redo,
  cocherItemEtape2,
  extractVisibleList,
  extractTodoCount,
  isFilterSelected,
  extractItemVisibleCount,
} from './model';

const APP_URL =
  'https://alexdmr.github.io/l3m-2023-2024-angular-todolist/';

test.describe('Scénario: case à cocher des éléments', () => {
  test('Marque un élément comme terminé depuis la liste principale', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'world');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
      { label: 'world', done: false },
    ]);

    await cocherItem(page, 'hey');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
      { label: 'world', done: false },
    ]);

    const count = await extractTodoCount(page);
    expect(count).toBe(1);
  });

  test('Décoche un élément terminé pour le remettre actif', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');

    await cocherItem(page, 'hey');
    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
    ]);

    await cocherItem(page, 'hey');
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
    ]);

    const count = await extractTodoCount(page);
    expect(count).toBe(1);
  });

  test('Basculer un élément ne modifie pas les autres', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'a');
    await ajouterItem(page, 'b');
    await ajouterItem(page, 'c');

    await cocherItem(page, 'b');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: false },
      { label: 'b', done: true },
      { label: 'c', done: false },
    ]);
  });

  test('Basculer la case à cocher dans Étape 2 met à jour la liste principale et le JSON', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
    ]);

    await cocherItemEtape2(page, 'hey');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
    ]);
  });

  test("Avec le filtre Actifs, cocher un élément le cache de la liste active et l'affiche dans complétés", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'world');

    await setFilter(page, 'active');
    let filterSelected = await isFilterSelected(page, 'active');
    expect(filterSelected).toBe(true);

    let heyCount = await extractItemVisibleCount(page, 'hey');
    let worldCount = await extractItemVisibleCount(page, 'world');
    expect(heyCount).toBe(1);
    expect(worldCount).toBe(1);

    await cocherItem(page, 'hey');

    heyCount = await extractItemVisibleCount(page, 'hey');
    worldCount = await extractItemVisibleCount(page, 'world');
    expect(heyCount).toBe(0);
    expect(worldCount).toBe(1);

    const count = await extractTodoCount(page);
    expect(count).toBe(1);

    await setFilter(page, 'completed');
    filterSelected = await isFilterSelected(page, 'completed');
    expect(filterSelected).toBe(true);

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
    ]);
  });

  test('Avec le filtre Complétés, décocher un élément le déplace vers la liste active', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'world');

    await cocherItem(page, 'hey');
    await cocherItem(page, 'world');

    await setFilter(page, 'completed');
    let filterSelected = await isFilterSelected(page, 'completed');
    expect(filterSelected).toBe(true);

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
      { label: 'world', done: true },
    ]);

    await cocherItem(page, 'hey');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'world', done: true },
    ]);

    await setFilter(page, 'active');
    filterSelected = await isFilterSelected(page, 'active');
    expect(filterSelected).toBe(true);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
    ]);
  });

  test('Annuler et refaire le basculement de case à cocher', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
    ]);

    await cocherItem(page, 'hey');
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
    ]);

    await undo(page);
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
    ]);

    await redo(page);
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: true },
    ]);
  });
});
