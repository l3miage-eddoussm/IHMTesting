import { test, expect } from '@playwright/test';
import {
  ListeAffEstVide,
  ajouterItem,
  modifierLabelEtape2Edit,
  modifierLabelEtape2Activate,
  modifierLabelEtape2ToEmpty,
  extractVisibleList,
  extractEtape2List,
  extractQueFaireInputValue,
} from './model';

const APP_URL =
  'https://alexdmr.github.io/l3m-2023-2024-angular-todolist/';

test.describe("Scénario: champ de saisie 'Que faire ?'", () => {

  test('Ajoute un élément actif et vide le champ de saisie', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
    ]);

    const inputValue = await extractQueFaireInputValue(page);
    expect(inputValue).toBe('');
  });

  test('Un champ vide crée un élément avec un label vide', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    const input = page.getByPlaceholder('Que faire?');
    await input.press('Enter');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: '', done: false },
    ]);
  });

  test('Un champ contenant uniquement des espaces crée un élément avec un label vide', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    const input = page.getByPlaceholder('Que faire?');
    await input.fill('   ');
    await input.press('Enter');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: '', done: false },
    ]);
  });

  test('Permet de créer deux éléments avec le même label', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hey');
    await ajouterItem(page, 'hey');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
      { label: 'hey', done: false },
    ]);
  });

  test("Crée les éléments dans l'ordre de saisie", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'first');
    await ajouterItem(page, 'second');
    await ajouterItem(page, 'third');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'first',  done: false },
      { label: 'second', done: false },
      { label: 'third',  done: false },
    ]);
  });

  test('La modification du label met à jour la liste principale et le JSON', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'hey');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hey', done: false },
    ]);

    await modifierLabelEtape2Activate(page, 'hey');

    const longLabel = 'hello';
    await modifierLabelEtape2Edit(page, 'hey', longLabel);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: longLabel, done: false },
    ]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === longLabel)).toBe(true);
    expect(listeEtape2.some(item => item.label === 'hey')).toBe(false);
  });

  test("Un élément créé via 'Que faire' apparaît aussi dans Étape 2", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, 'hello');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'hello', done: false },
    ]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'hello')).toBe(true);
  });

  test("Un élément créé via 'Que faire' apparaît aussi dans Étape 2 (Caractères spéciaux)", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    await ajouterItem(page, '#@@@@@°-');

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: '#@@@@@°-', done: false },
    ]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === '#@@@@@°-')).toBe(true);
  });

  test("La modification du label vers une chaîne vide supprime l'élément", async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'delete me');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'delete me', done: false },
    ]);

    await modifierLabelEtape2ToEmpty(page, 'delete me');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);

    const listeEtape2 = await extractEtape2List(page);
    expect(listeEtape2.some(item => item.label === 'delete me')).toBe(false);
  });

  test('Accepte un label très long', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    const longLabel = 'x'.repeat(80000);
    await ajouterItem(page, longLabel);

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: longLabel, done: false },
    ]);
  });
});
