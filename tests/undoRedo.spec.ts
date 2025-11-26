import { test, expect } from '@playwright/test';
import {
  ListeAffEstVide,
  ajouterItem,
  cocherItem,
  supprimerItem,
  modifierLabelEtape2,
  undo,
  redo,
  undoKeyboard,
  redoKeyboard,
  extractVisibleList,
  extractEtape2List,
  extractJSONModel,
  isUndoDisabled,
  isRedoDisabled,
} from './model';

const APP_URL =
  'https://alexdmr.github.io/l3m-2023-2024-angular-todolist/';

test.describe('Scénario: Annuler/Refaire (Undo/Redo)', () => {
  
  test('Au démarrage, Annuler et Refaire sont désactivés', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    const undoDisabled = await isUndoDisabled(page);
    const redoDisabled = await isRedoDisabled(page);
    
    expect(undoDisabled).toBe(true);
    expect(redoDisabled).toBe(true);
  });

  test('Après ajout, Annuler devient actif et Refaire reste désactivé', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);

    let undoDisabled = await isUndoDisabled(page);
    expect(undoDisabled).toBe(true);

    await ajouterItem(page, 'test');

    undoDisabled = await isUndoDisabled(page);
    const redoDisabled = await isRedoDisabled(page);
    
    expect(undoDisabled).toBe(false);
    expect(redoDisabled).toBe(true);
  });

  test('Annuler un ajout supprime l\'élément et désactive Annuler', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'test');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'test', done: false }]);

    await undo(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);

    const undoDisabled = await isUndoDisabled(page);
    expect(undoDisabled).toBe(true);
  });

  test('Après Annuler, Refaire devient actif', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'test');

    await undo(page);

    const undoDisabled = await isUndoDisabled(page);
    const redoDisabled = await isRedoDisabled(page);
    
    expect(undoDisabled).toBe(true);
    expect(redoDisabled).toBe(false);
  });

  test('Refaire restaure l\'élément annulé', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'test');
    await undo(page);

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);

    await redo(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'test', done: false }]);

    const redoDisabled = await isRedoDisabled(page);
    expect(redoDisabled).toBe(true);
  });

  test('Annuler et Refaire avec CTRL-Z et CTRL-Y', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'keyboard test');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'keyboard test', done: false }]);

    await undoKeyboard(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);

    await redoKeyboard(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'keyboard test', done: false }]);
  });

  test('Annuler plusieurs ajouts successifs', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'first');
    await ajouterItem(page, 'second');
    await ajouterItem(page, 'third');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'first', done: false },
      { label: 'second', done: false },
      { label: 'third', done: false },
    ]);

    await undo(page);
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'first', done: false },
      { label: 'second', done: false },
    ]);

    await undo(page);
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'first', done: false },
    ]);

    await undo(page);
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);
  });

  test('Refaire plusieurs actions annulées', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'a');
    await ajouterItem(page, 'b');
    await ajouterItem(page, 'c');

    await undo(page);
    await undo(page);
    await undo(page);

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);

    await redo(page);
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'a', done: false }]);

    await redo(page);
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: false },
      { label: 'b', done: false },
    ]);

    await redo(page);
    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'a', done: false },
      { label: 'b', done: false },
      { label: 'c', done: false },
    ]);
  });

  test('Annuler une suppression restaure l\'élément', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'to delete');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'to delete', done: false }]);

    await supprimerItem(page, 'to delete');

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([]);

    await undo(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'to delete', done: false }]);
  });

  test('Annuler un changement de statut (coché/décoché)', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'toggle me');

    await cocherItem(page, 'toggle me');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'toggle me', done: true }]);

    await undo(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'toggle me', done: false }]);
  });

  test('Annuler une modification de label', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'original');

    await modifierLabelEtape2(page, 'original', 'modified');

    let listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'modified', done: false }]);

    await undo(page);

    listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([{ label: 'original', done: false }]);
  });

  test('Une nouvelle action après Annuler efface l\'historique de Refaire', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'first');
    await ajouterItem(page, 'second');

    await undo(page);

    let redoDisabled = await isRedoDisabled(page);
    expect(redoDisabled).toBe(false);

    await ajouterItem(page, 'new action');

    redoDisabled = await isRedoDisabled(page);
    expect(redoDisabled).toBe(true);

    const listeAff = await extractVisibleList(page);
    expect(listeAff).toEqual([
      { label: 'first', done: false },
      { label: 'new action', done: false },
    ]);
  });

  test('Annuler et Refaire synchronisent avec Étape 2 et JSON', async ({ page }) => {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });

    await ListeAffEstVide(page);
    await ajouterItem(page, 'sync test');

    let listeAff = await extractVisibleList(page);
    let listeEtape2 = await extractEtape2List(page);
    let model = await extractJSONModel(page);

    expect(listeAff).toEqual([{ label: 'sync test', done: false }]);
    expect(listeEtape2.some(item => item.label === 'sync test')).toBe(true);
    expect(model.items.length).toBe(1);

    await undo(page);

    listeAff = await extractVisibleList(page);
    listeEtape2 = await extractEtape2List(page);
    model = await extractJSONModel(page);

    expect(listeAff).toEqual([]);
    expect(listeEtape2.length).toBe(0);
    expect(model.items.length).toBe(0);

    await redo(page);

    listeAff = await extractVisibleList(page);
    listeEtape2 = await extractEtape2List(page);
    model = await extractJSONModel(page);

    expect(listeAff).toEqual([{ label: 'sync test', done: false }]);
    expect(listeEtape2.some(item => item.label === 'sync test')).toBe(true);
    expect(model.items.length).toBe(1);
  });
});
