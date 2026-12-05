/* Programmes : choix, lancement d'une séance (avec la progression de la semaine), avancement et carte de l'accueil.
   La liste des programmes est dans programmes.js.
   Progression gardée dans fluxe_programme = { id, faites } (écrit seulement quand on commence). */
const aProgramme = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(PROGRAMMES, id);

// Programme en cours, ou null (absent, abîmé ou nom piégé comme « constructor »)
function lireProgramme() {
    const p = Storage.get('fluxe_programme', null);
    const def = estObjet(p) && aProgramme(p.id) && PROGRAMMES[p.id];
    return def && estEntier(p.faites, 0, def.seances.length) ? p : null;
}

function commencerProgramme(id = 'debuter4') {
    if (!aProgramme(id)) return;
    Storage.set('fluxe_programme', { id, faites: 0 });
    afficherProgramme();
}
function arreterProgramme() { Storage.remove('fluxe_programme'); afficherProgramme(); }

// Semaine (1, 2…) de la séance n° faites, et multiplicateur des répétitions (+progression par semaine)
const semaineDe = (def, faites) => Math.floor(faites / def.parSemaine) + 1;
const multiplicateurDe = (def, faites) => 1 + (def.progression || 0) * (semaineDe(def, faites) - 1);

function lancerSeanceProgramme() {
    const p = lireProgramme();
    if (!p) return;
    const def = PROGRAMMES[p.id];
    const s = def.seances[p.faites];
    if (!s) return;
    levelKey = s.niveau; // niveau imposé pour cette séance (le choix de l'accueil n'est pas modifié)
    afficherNiveau();
    generateWorkout(s.groupes || [], { programme: true, exercices: s.exercices || null, parGroupe: s.parGroupe || 3, multiplicateur: multiplicateurDe(def, p.faites) });
}

// Appelé à la fin d'une séance du programme
function avancerProgramme() {
    const p = lireProgramme();
    if (p && p.faites < PROGRAMMES[p.id].seances.length) Storage.set('fluxe_programme', { ...p, faites: p.faites + 1 });
    afficherProgramme();
}

function boutonProgramme(texte, act, classe = 'bouton-reprendre') { const b = element('button', classe, texte); b.dataset.act = act; return b; }

// Liste repliable des autres programmes (tous sauf « Débuter en 4 semaines », proposé juste au-dessus)
function listeProgrammes() {
    const details = element('details', 'programme-liste');
    details.append(element('summary', '', `Voir ${Object.keys(PROGRAMMES).length - 1} autres programmes`));
    Object.keys(PROGRAMMES).filter(id => id !== 'debuter4').forEach(id => {
        const def = PROGRAMMES[id];
        const b = boutonProgramme('', 'programmeCommencer', 'programme-choix');
        b.dataset.programme = id;
        b.append(element('b', '', def.nom), element('span', '', `${def.semaines} semaines · ${def.parSemaine} séances/sem. · ${def.texte}`));
        details.append(b);
    });
    return details;
}

function afficherProgramme() {
    const zone = document.getElementById('programme');
    const p = lireProgramme();
    if (!p) {
        const def = PROGRAMMES.debuter4;
        zone.replaceChildren(element('span', 'carte-reprise-titre', 'Programme'), element('p', 'programme-nom', def.nom),
            element('p', 'programme-texte', def.texte), boutonProgramme('Commencer', 'programmeCommencer'), listeProgrammes());
        return;
    }
    const def = PROGRAMMES[p.id];
    const total = def.seances.length;
    const barre = element('div', 'barre-xp'); const rempli = element('div', 'barre-xp-remplie'); rempli.style.width = `${(p.faites / total) * 100}%`; barre.append(rempli);
    const boutons = element('div', 'programme-boutons');
    if (p.faites >= total) {
        const recommencer = boutonProgramme('Recommencer', 'programmeCommencer');
        recommencer.dataset.programme = p.id;
        boutons.append(recommencer, boutonProgramme('Arrêter', 'programmeArreter', 'bouton-secondaire'));
        zone.replaceChildren(element('span', 'carte-reprise-titre', def.nom), element('p', 'programme-nom', 'Programme terminé 🎉'), barre, boutons);
        return;
    }
    const s = def.seances[p.faites];
    const contenu = s.groupes ? s.groupes.join(', ') : 'Exercices ciblés';
    boutons.append(boutonProgramme('Lancer', 'programmeLancer'), boutonProgramme('Arrêter', 'programmeArreter', 'bouton-secondaire'));
    zone.replaceChildren(element('span', 'carte-reprise-titre', def.nom), element('p', 'programme-nom', `Séance ${p.faites + 1}/${total} · ${s.titre}`),
        element('p', 'programme-texte', `${contenu} · ${NOM_NIVEAU[s.niveau]} · Semaine ${semaineDe(def, p.faites)}/${def.semaines}`), barre, boutons);
}
