/* Plus de programmes (v1.11.0, inspirés de Kardyo) : 10 programmes au lieu d'un, chacun avec sa durée,
   son rythme et une progression semaine après semaine (répétitions en hausse).
   Même clé de stockage qu'avant : fluxe_programme = { id, faites } (les anciennes données « debuter4 » restent valables). */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { demarrer, donner, lireCle, finirSeance } = require('./outils');

let app;
before(async () => { app = await demarrer(); });
after(async () => { await app.fermer(); });

const AUTRES = ['Reprise en douceur', 'Objectif 50 pompes', 'Gainage d’acier', 'Jambes de fer', 'Haut du corps', 'Premier pistol squat', 'Brûle-graisse', 'Force 6 semaines', 'Élite 8 semaines'];

test('accueil : « Débuter en 4 semaines » reste proposé, et 9 autres programmes sont à découvrir', async () => {
  const p = await app.page();
  assert.ok(await p.isVisible('#programme button:has-text("Commencer")'));
  await p.click('#programme summary');
  for (const nom of AUTRES) assert.ok(await p.isVisible(`#programme .programme-choix:has-text("${nom}")`), nom);
  assert.equal(await lireCle(p, 'fluxe_programme'), null);
});

test('aucun programme ne reprend le nom d’un niveau ou d’un groupe (boutons de l’accueil confondus)', async () => {
  const p = await app.page();
  // Les niveaux sont cherchés par texte partiel (« contient Avancé ») ; les groupes par texte exact
  const niveaux = await p.$$eval('#main-screen .bouton-niveau', bs => bs.map(b => b.textContent.trim()));
  const groupes = await p.$$eval('#main-screen .puce-muscle', bs => bs.map(b => b.textContent.trim()));
  const noms = await p.evaluate(() => Object.values(PROGRAMMES).map(d => d.nom)); // eslint-disable-line no-undef
  assert.deepEqual([niveaux.length, groupes.length], [3, 6]);
  assert.deepEqual(noms.filter(n => niveaux.some(r => n.includes(r)) || groupes.includes(n)), []);
});

test('chaque programme est complet : bon nombre de séances, groupes et exercices qui existent', async () => {
  const p = await app.page();
  const problemes = await p.evaluate(() => {
    /* eslint-disable no-undef */
    const soucis = [];
    const noms = new Set(Object.values(exerciseLibrary).flatMap(n => Object.values(n).flat().map(e => e.n)));
    for (const [id, def] of Object.entries(PROGRAMMES)) {
      if (def.seances.length !== def.semaines * def.parSemaine) soucis.push(`${id} : ${def.seances.length} séances`);
      def.seances.forEach((s, i) => {
        if (!NIVEAUX.includes(s.niveau)) soucis.push(`${id} ${i} niveau`);
        (s.groupes || []).forEach(g => { if (!exerciseLibrary[g]) soucis.push(`${id} ${i} groupe ${g}`); });
        (s.exercices || []).forEach(n => { if (!noms.has(n)) soucis.push(`${id} ${i} exercice ${n}`); });
        if (!(s.groupes || []).length && !(s.exercices || []).length) soucis.push(`${id} ${i} vide`);
      });
    }
    return { soucis, nombre: Object.keys(PROGRAMMES).length };
    /* eslint-enable no-undef */
  });
  assert.deepEqual(problemes, { soucis: [], nombre: 10 });
});

test('commencer « Objectif 50 pompes » : enregistré, et la carte affiche la séance 1 sur 18', async () => {
  const p = await app.page();
  await p.click('#programme summary');
  await p.click('#programme .programme-choix:has-text("Objectif 50 pompes")');
  assert.deepEqual(await lireCle(p, 'fluxe_programme'), { id: 'objectif50', faites: 0 });
  const texte = await p.textContent('#programme');
  assert.match(texte, /Objectif 50 pompes/);
  assert.match(texte, /Séance 1\/18/);
  assert.match(texte, /Semaine 1\/6/);
});

test('programme ciblé : les exercices prévus, dans l’ordre, aux répétitions de base la semaine 1', async () => {
  const p = await app.page();
  await donner(p, { fluxe_programme: { id: 'objectif50', faites: 0 } });
  await p.click('#programme button:has-text("Lancer")');
  const s = await p.evaluate(() => currentWorkout.filter(e => !e.t).map(e => `${e.n}:${e.r}`)); // eslint-disable-line no-undef
  assert.deepEqual(s, ['Pompes Classiques:15', 'Pompes Classiques:15', 'Pompes Classiques:15', 'Pompes Classiques:15', 'Planche Haute:25']);
});

test('progression : semaine 3, les répétitions ont augmenté (+15 % par semaine pour les pompes)', async () => {
  const p = await app.page();
  await donner(p, { fluxe_programme: { id: 'objectif50', faites: 6 } }); // 7e séance = semaine 3, séance A
  assert.match(await p.textContent('#programme'), /Semaine 3\/6/);
  await p.click('#programme button:has-text("Lancer")');
  const reps = await p.evaluate(() => currentWorkout.filter(e => !e.t).map(e => e.r)); // eslint-disable-line no-undef
  assert.deepEqual(reps, [20, 20, 20, 20, 33]); // 15 × 1,3 = 19,5 → 20 ; 25 × 1,3 = 32,5 → 33
});

test('programme par groupes : « Jambes de fer » ne propose que des jambes, au niveau prévu', async () => {
  const p = await app.page();
  await donner(p, { fluxe_programme: { id: 'jambes', faites: 0 } });
  await p.click('#programme button:has-text("Lancer")');
  const r = await p.evaluate(() => ({ niveau: levelKey, groupes: [...new Set(currentWorkout.filter(e => !e.t).map(e => e.m))], n: currentWorkout.filter(e => !e.t).length })); // eslint-disable-line no-undef
  assert.deepEqual(r, { niveau: 'intermediate', groupes: ['Jambes'], n: 5 });
});

test('une séance terminée fait avancer le nouveau programme, et « Recommencer » relance le même', async () => {
  const p = await app.page();
  await donner(p, { fluxe_programme: { id: 'gainage', faites: 11 } });
  await p.click('#programme button:has-text("Lancer")');
  await finirSeance(p);
  assert.deepEqual(await lireCle(p, 'fluxe_programme'), { id: 'gainage', faites: 12 });
  assert.match(await p.textContent('#programme'), /Programme terminé/);
  await p.click('#programme button:has-text("Recommencer")');
  assert.deepEqual(await lireCle(p, 'fluxe_programme'), { id: 'gainage', faites: 0 });
});

test('« Plus facile » marche aussi dans un programme ciblé', async () => {
  const p = await app.page();
  await donner(p, { fluxe_programme: { id: 'objectif50', faites: 0 } });
  await p.click('#programme button:has-text("Lancer")');
  while (await p.evaluate(() => !!currentWorkout[currentStepIndex].t)) await p.click('#workout-screen button:has-text("Suivant")'); // eslint-disable-line no-undef
  assert.ok(await p.isVisible('#plus-facile'));
  await p.click('#plus-facile');
  const ex = await p.evaluate(() => currentWorkout[currentStepIndex]); // eslint-disable-line no-undef
  assert.equal(ex.niv, 'beginner');
  assert.equal(ex.m, 'Pectoraux');
});

test('attaque : un programme au nom piégé (constructor, __proto__) est ignoré sans planter', async () => {
  const p = await app.page();
  for (const id of ['constructor', 'toString', '__proto__']) {
    await donner(p, { fluxe_programme: { id, faites: 0 } });
    assert.ok(await p.isVisible('#programme button:has-text("Commencer")'), id);
  }
  assert.deepEqual(p.erreurs, []);
});
