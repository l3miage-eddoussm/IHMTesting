import { test, expect } from '@playwright/test';
import {
  ListeAffEstVide,
  ajouterItem,
  cocherItem,
  supprimerItem,
  supprimerCochees,
  extractVisibleList,
  extractEtape2List,
  extractJSONText,
  isSupprimerCocheesVisible,
} from './model';

const APP_URL =
  'https://alexdmr.github.io/l3m-2023-2024-angular-todolist/';

test.describe('Scénario: suppression des éléments (X) & Supprimer cochées', () => {
  test('Le X sur un seul élément actif le supprime de toutes les vues', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
    ]);

    let listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'hey')).toBe(true);

    await supprimerItem(page, 'hey');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);

    listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.length).toBe(0);

    const jsonText = await extractJSONText(page);
    expect(jsonText).toContain('"items": []');
  });

  test("Le X supprime uniquement l'élément ciblé et conserve l'ordre des éléments restants", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'a');
    await ajouterItem(page, 'b');
    await ajouterItem(page, 'c');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: false },
      { label: 'b', done: false },
      { label: 'c', done: false },
    ]);

    await supprimerItem(page, 'b');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: false },
      { label: 'c', done: false },
    ]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'a')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'c')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'b')).toBe(false);
  });

  test("Le bouton Supprimer cochées est masqué quand il n'y a aucun élément terminé", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');

    const isVisible = await isSupprimerCocheesVisible(page);
    expect(isVisible).toBe(false);
  });

  test('Supprimer cochées ne supprime que les éléments terminés et met à jour Étape 2 et le JSON', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'hello');
    await ajouterItem(page, 'world');

    await cocherItem(page, 'hello');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey',   done: false },
      { label: 'hello', done: true },
      { label: 'world', done: false },
    ]);

    await supprimerCochees(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey',   done: false },
      { label: 'world', done: false },
    ]);

    const isVisible = await isSupprimerCocheesVisible(page);
    expect(isVisible).toBe(false);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'hey')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'world')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'hello')).toBe(false);
    expect(listeEtape2.length).toBe(2);

    const jsonText = await extractJSONText(page);
    expect(jsonText).toContain('"label": "hey"');
    expect(jsonText).toContain('"label": "world"');
    expect(jsonText).not.toContain('"label": "hello"');
  });
});
