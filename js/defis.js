/* Défis 30 jours : un exercice par jour, l'objectif monte chaque jour.
   Un jour manqué = retour au jour 1 (le record est gardé). Un seul défi à la fois.
   Clé fluxe_defis = { id, jour, dernier, record } : jour = jours validés (0 à 30),
   dernier = date du dernier jour validé (« AAAA-MM-JJ », heure du téléphone) ou null, record = meilleur jour atteint.
   Écrite seulement quand on commence un défi ; supprimée par « Arrêter ». */
const DEFIS = {
    pompes:  { nom: 'Pompes',  unite: 'pompes', base: 10, pas: 1 },
    squats:  { nom: 'Squats',  unite: 'squats', base: 20, pas: 3 },
    abdos:   { nom: 'Crunchs', unite: 'crunchs', base: 20, pas: 2 }, // pas « Abdos » : ce nom est déjà un groupe musculaire de l'accueil
    planche: { nom: 'Planche', unite: 'planche', base: 20, pas: 5, s: 1 },
    burpees: { nom: 'Burpees', unite: 'burpees', base: 5, pas: 1 },
    chaise:  { nom: 'Chaise',  unite: 'chaise contre un mur', base: 30, pas: 5, s: 1 },
};
const DEFI_JOURS = 30, XP_JOUR_DEFI = 15, XP_DEFI_REUSSI = 100;

// Date du téléphone au format « AAAA-MM-JJ »
function jourLocal(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// Nombre de jours entre deux dates « AAAA-MM-JJ » (b - a), sans souci de changement d'heure
function ecartJours(a, b) {
    const [ya, ma, da] = a.split('-').map(Number), [yb, mb, db] = b.split('-').map(Number);
    return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 864e5);
}

// Objectif du jour n (1 à 30) : « 15 pompes » ou « 25 s de planche »
function objectifDefi(def, n) {
    const valeur = def.base + def.pas * (n - 1);
    return def.s ? `${valeur} s de ${def.unite}` : `${valeur} ${def.unite}`;
}

// Défi en cours, ou null (absent ou abîmé). Seuls les champs connus sont gardés.
function lireDefi() {
    const d = Storage.get('fluxe_defis', null);
    const dateOk = v => v === null || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v));
    const valide = estObjet(d) && Object.prototype.hasOwnProperty.call(DEFIS, d.id)
        && estEntier(d.jour, 0, DEFI_JOURS) && dateOk(d.dernier) && estEntier(d.record, 0, DEFI_JOURS);
    return valide ? { id: d.id, jour: d.jour, dernier: d.dernier, record: d.record } : null;
}

// Jour manqué (dernière validation avant hier, défi pas fini) : retour au jour 1. Renvoie vrai si c'est arrivé.
function verifierJourManque(d) {
    if (!d || d.jour >= DEFI_JOURS || !d.dernier || ecartJours(d.dernier, jourLocal()) <= 1) return false;
    Storage.set('fluxe_defis', { ...d, jour: 0, dernier: null });
    return true;
}

function commencerDefi(id) {
    if (!Object.prototype.hasOwnProperty.call(DEFIS, id)) return;
    const ancien = lireDefi();
    Storage.set('fluxe_defis', { id, jour: 0, dernier: null, record: ancien && ancien.id === id ? ancien.record : 0 });
    afficherDefi();
}

function arreterDefi() { Storage.remove('fluxe_defis'); afficherDefi(); }

function validerJourDefi() {
    const d = lireDefi();
    const aujourdhui = jourLocal();
    if (!d || d.jour >= DEFI_JOURS || d.dernier === aujourdhui) return;
    const jour = d.jour + 1;
    Storage.set('fluxe_defis', { ...d, jour, dernier: aujourdhui, record: Math.max(d.record, jour) });
    gagnerXP(XP_JOUR_DEFI + (jour === DEFI_JOURS ? XP_DEFI_REUSSI : 0));
    Storage.set('fluxe_user_v1', userData);
    updateUI();
    afficherDefi();
    afficherMessage(jour === DEFI_JOURS ? 'Défi réussi ! 🎉' : `Jour ${jour} validé · +${XP_JOUR_DEFI} XP`);
}

// Carte « Défi 30 jours » de l'accueil. Cloison : si elle plante, elle seule affiche « Réessayer ».
function afficherDefi() {
    const zone = document.getElementById('defi');
    try {
        const manque = verifierJourManque(lireDefi());
        zone.replaceChildren(...contenuDefi(lireDefi(), manque));
    } catch (e) {
        const p = document.createElement('p');
        p.textContent = 'Le défi n’a pas pu s’afficher.';
        const b = document.createElement('button');
        b.className = 'bouton-secondaire'; b.textContent = 'Réessayer'; b.dataset.act = 'defiAfficher';
        zone.replaceChildren(p, b);
    }
}

function contenuDefi(d, manque) {
    const bouton = (texte, act, classe = 'bouton-reprendre') => { const b = element('button', classe, texte); b.dataset.act = act; return b; };
    if (!d) {
        const choix = element('div', 'defi-choix');
        choix.append(...Object.keys(DEFIS).map(id => { const b = bouton(DEFIS[id].nom, 'defiCommencer', 'puce-defi'); b.dataset.defi = id; return b; }));
        return [element('span', 'carte-reprise-titre', 'Défi 30 jours'), element('p', 'programme-texte', 'Un exercice par jour, un peu plus chaque jour. Un jour manqué : retour au jour 1.'), choix];
    }
    const def = DEFIS[d.id];
    const barre = element('div', 'barre-xp'); const rempli = element('div', 'barre-xp-remplie'); rempli.style.width = `${(d.jour / DEFI_JOURS) * 100}%`; barre.append(rempli);
    const boutons = element('div', 'programme-boutons');
    const titre = element('span', 'carte-reprise-titre', `Défi 30 jours · ${def.nom}`);
    if (d.jour >= DEFI_JOURS) {
        boutons.append(bouton('Recommencer', 'defiRecommencer'), bouton('Arrêter', 'defiArreter', 'bouton-secondaire'));
        return [titre, element('p', 'programme-nom', 'Défi réussi 🎉'), barre, boutons];
    }
    const contenu = [titre];
    if (manque) contenu.push(element('p', 'defi-alerte', `Jour manqué : retour au jour 1. Ton record : jour ${d.record}.`));
    if (d.dernier === jourLocal()) {
        contenu.push(element('p', 'programme-nom', `Jour ${d.jour} validé ✓`), element('p', 'programme-texte', `Demain : ${objectifDefi(def, d.jour + 1)}`), barre);
        boutons.append(bouton('Arrêter', 'defiArreter', 'bouton-secondaire'));
    } else {
        contenu.push(element('p', 'programme-nom', `Jour ${d.jour + 1}/${DEFI_JOURS}`), element('p', 'programme-texte', `Aujourd’hui : ${objectifDefi(def, d.jour + 1)}`), barre);
        boutons.append(bouton('C’est fait', 'defiValider'), bouton('Arrêter', 'defiArreter', 'bouton-secondaire'));
    }
    contenu.push(boutons);
    return contenu;
}
