import { test, expect } from '@playwright/test';
import {
  ListeAffEstVide,
  ajouterItem,
  ajouterItemEtape2,
  cocherItemEtape2,
  modifierLabelEtape2,
  supprimerItemEtape2,
  extractVisibleList,
  extractEtape2List,
  extractJSONModel,
} from './model';

const APP_URL =
  'https://alexdmr.github.io/l3m-2023-2024-angular-todolist/';

test.describe("Scénario: Étape 2 (vue d'édition)", () => {
  test("L'ajout via Étape 2 crée un élément actif partout", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItemEtape2(page, 'hey');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'hey', done: false }]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'hey')).toBe(true);

    const model = await extractJSONModel(page);
    expect(model.items).toEqual([
      expect.objectContaining({ label: 'hey', done: false }),
    ]);
  });

  test("L'ajout de plusieurs éléments via Étape 2 conserve l'ordre et autorise les doublons", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItemEtape2(page, 'a');
    await ajouterItemEtape2(page, 'b');
    await ajouterItemEtape2(page, 'a');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: false },
      { label: 'b', done: false },
      { label: 'a', done: false },
    ]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'a')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'b')).toBe(true);

    const model = await extractJSONModel(page);
    const labels = model.items.map((i: any) => i.label);
    expect(labels).toEqual(['a', 'b', 'a']);
  });

  test("La modification du label dans Étape 2 met à jour la liste principale et le JSON", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'hey', done: false }]);

    let listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'hey')).toBe(true);

    await modifierLabelEtape2(page, 'hey', 'hello');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'hello', done: false }]);

    listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'hello')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'hey')).toBe(false);

    const model = await extractJSONModel(page);
    expect(model.items).toEqual([
      expect.objectContaining({ label: 'hello', done: false }),
    ]);
  });

  test("Le basculement de la case à cocher dans Étape 2 met à jour l'état partout", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'hey', done: false }]);

    await cocherItemEtape2(page, 'hey');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'hey', done: true }]);

    const model = await extractJSONModel(page);
    expect(model.items).toEqual([
      expect.objectContaining({ label: 'hey', done: true }),
    ]);
  });

  test("Le X dans Étape 2 supprime l'élément de l'Étape 2, de la liste principale et du JSON", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'hello');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
      { label: 'hello', done: false },
    ]);

    let listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'hey')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'hello')).toBe(true);

    await supprimerItemEtape2(page, 'hello');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'hey', done: false }]);

    listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'hey')).toBe(true);
    expect(listeEtape2.some(item => item.label === 'hello')).toBe(false);

    const model = await extractJSONModel(page);
    expect(model.items.map((i: any) => i.label)).toEqual(['hey']);
  });
});
