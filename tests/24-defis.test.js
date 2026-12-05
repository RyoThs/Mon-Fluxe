/* Défis 30 jours (v1.10.0) : un exercice par jour, l'objectif monte chaque jour,
   un jour manqué = retour au jour 1. Clé de stockage : fluxe_defis = { id, jour, dernier, record }
   (jour = nombre de jours validés, dernier = date du dernier jour validé « AAAA-MM-JJ », record = meilleur jour atteint). */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { demarrer, donner, lireCle } = require('./outils');

// Date locale « AAAA-MM-JJ », décalée de n jours (0 = aujourd'hui, -1 = hier)
function cleJour(n = 0) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

let app;
before(async () => { app = await demarrer(); });
after(async () => { await app.fermer(); });

test('accueil : la carte « Défi 30 jours » propose les défis, et rien n’est enregistré avant de commencer', async () => {
  const p = await app.page();
  assert.match(await p.textContent('#defi'), /Défi 30 jours/);
  for (const nom of ['Pompes', 'Squats', 'Crunchs', 'Planche', 'Burpees', 'Chaise']) {
    assert.ok(await p.isVisible(`#defi button:text-is("${nom}")`), nom);
  }
  assert.equal(await lireCle(p, 'fluxe_defis'), null);
});

test('aucun défi ne porte le nom d’un groupe musculaire (deux boutons « Abdos » prêteraient à confusion)', async () => {
  const p = await app.page();
  const muscles = await p.$$eval('#main-screen .puce-muscle', bs => bs.map(b => b.textContent.trim()));
  const defis = await p.$$eval('#defi button', bs => bs.map(b => b.textContent.trim()));
  assert.ok(muscles.length === 6 && defis.length === 6);
  assert.deepEqual(defis.filter(d => muscles.includes(d)), []);
});

test('commencer un défi : jour 1 sur 30 et son objectif du jour', async () => {
  const p = await app.page();
  await p.click('#defi button:text-is("Pompes")');
  assert.deepEqual(await lireCle(p, 'fluxe_defis'), { id: 'pompes', jour: 0, dernier: null, record: 0 });
  const texte = await p.textContent('#defi');
  assert.match(texte, /Jour 1\/30/);
  assert.match(texte, /10 pompes/);
});

test('valider le jour : +1 jour, +15 XP, et une seule fois par jour', async () => {
  const p = await app.page();
  await p.click('#defi button:text-is("Pompes")');
  await p.click('#defi button:has-text("C’est fait")');
  assert.deepEqual(await lireCle(p, 'fluxe_defis'), { id: 'pompes', jour: 1, dernier: cleJour(0), record: 1 });
  assert.match(await p.textContent('#defi'), /Jour 1 validé/);
  assert.equal(await p.isVisible('#defi button:has-text("C’est fait")'), false);
  assert.equal((await lireCle(p, 'fluxe_user_v1')).xp, 15);
  // l'en-tête suit
  assert.match(await p.textContent('#xp-texte'), /^15 \//);
});

test('le lendemain : jour suivant avec un objectif plus grand', async () => {
  const p = await app.page();
  await donner(p, { fluxe_defis: { id: 'pompes', jour: 5, dernier: cleJour(-1), record: 5 } });
  const texte = await p.textContent('#defi');
  assert.match(texte, /Jour 6\/30/);
  assert.match(texte, /15 pompes/);
});

test('jour manqué : retour au jour 1, le record est gardé', async () => {
  const p = await app.page();
  await donner(p, { fluxe_defis: { id: 'squats', jour: 12, dernier: cleJour(-2), record: 12 } });
  assert.match(await p.textContent('#defi'), /retour au jour 1/i);
  assert.match(await p.textContent('#defi'), /Jour 1\/30/);
  assert.deepEqual(await lireCle(p, 'fluxe_defis'), { id: 'squats', jour: 0, dernier: null, record: 12 });
});

test('jour 30 validé : défi réussi (+100 XP de bonus), puis recommencer ou arrêter', async () => {
  const p = await app.page();
  await donner(p, { fluxe_defis: { id: 'pompes', jour: 29, dernier: cleJour(-1), record: 29 } });
  await p.click('#defi button:has-text("C’est fait")');
  assert.match(await p.textContent('#defi'), /Défi réussi/);
  // 15 + 100 = 115 XP depuis le niveau 1 (100 XP requis) : niveau 2 avec 15 XP de reste
  const u = await lireCle(p, 'fluxe_user_v1');
  assert.deepEqual({ lvl: u.lvl, xp: u.xp }, { lvl: 2, xp: 15 });
  await p.click('#defi button:has-text("Recommencer")');
  assert.deepEqual(await lireCle(p, 'fluxe_defis'), { id: 'pompes', jour: 0, dernier: null, record: 30 });
  await p.click('#defi button:has-text("Arrêter")');
  assert.equal(await lireCle(p, 'fluxe_defis'), null);
  assert.ok(await p.isVisible('#defi button:text-is("Pompes")'));
});

test('exercice tenu (planche) : objectif affiché en secondes', async () => {
  const p = await app.page();
  await p.click('#defi button:text-is("Planche")');
  assert.match(await p.textContent('#defi'), /20 s de planche/);
});

test('l’XP du défi fait passer de niveau en gardant le surplus', async () => {
  const p = await app.page();
  await donner(p, { fluxe_user_v1: { lvl: 1, xp: 90, logs: [], streak: 0 }, fluxe_defis: { id: 'abdos', jour: 0, dernier: null, record: 0 } });
  await p.click('#defi button:has-text("C’est fait")');
  const u = await lireCle(p, 'fluxe_user_v1');
  assert.deepEqual({ lvl: u.lvl, xp: u.xp }, { lvl: 2, xp: 5 });
});

test('défi abîmé dans le stockage : ignoré sans planter', async () => {
  const p = await app.page();
  await donner(p, { fluxe_defis: { id: 'inconnu', jour: 'beaucoup', dernier: 42 } });
  assert.ok(await p.isVisible('#defi button:text-is("Pompes")'));
  await donner(p, { fluxe_defis: { id: 'pompes', jour: 99, dernier: null, record: 0 } });
  assert.ok(await p.isVisible('#defi button:text-is("Pompes")'));
  assert.deepEqual(p.erreurs, []);
});

test('attaque : un défi piégé (__proto__, texte HTML) ne s’exécute pas et ne pollue rien', async () => {
  const p = await app.page();
  await p.evaluate(() => localStorage.setItem('fluxe_defis', '{"__proto__":{"pollue":1},"id":"<img src=x onerror=alert(1)>","jour":1,"dernier":null,"record":0}'));
  await p.reload();
  assert.ok(await p.isVisible('#defi button:text-is("Pompes")'));
  assert.equal(await p.evaluate(() => ({}).pollue), undefined);
  assert.equal(await p.$('#defi img'), null);
  assert.deepEqual(p.messages, []);
});

test('cloison : si la carte plante, elle affiche « n’a pas pu s’afficher · Réessayer » sans casser l’accueil', async () => {
  const p = await app.page();
  await p.evaluate(() => {
    const vrai = window.element;
    window.element = () => { throw new Error('panne simulée'); };
    afficherDefi(); // eslint-disable-line no-undef
    window.element = vrai;
  });
  assert.match(await p.textContent('#defi'), /n’a pas pu s’afficher/);
  await p.click('#defi button:has-text("Réessayer")');
  assert.ok(await p.isVisible('#defi button:text-is("Pompes")'));
  assert.ok(await p.isVisible('#main-screen button:has-text("Activer le Fluxe")'));
});
