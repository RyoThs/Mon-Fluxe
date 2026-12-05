/* Liste des programmes (données seulement ; la logique est dans programme.js).
   Une séance de programme est :
   - soit par groupes : { titre, niveau, groupes, parGroupe } → exercices tirés au hasard dans ces groupes (3 par groupe par défaut),
   - soit ciblée : { titre, niveau, exercices } → ces exercices précis, dans cet ordre (un même nom répété = une série de plus).
   progression : hausse des répétitions par semaine (0,1 = +10 % chaque semaine). */
const HAUT = ['Pectoraux', 'Dos', 'Bras'], BAS = ['Jambes', 'Abdos'], COMPLET = ['Pectoraux', 'Jambes', 'Épaules', 'Abdos'];

// Répète les séances types chaque semaine. niveaux : le niveau de chaque semaine (sinon celui de la séance type).
function semainesDe(nombre, types, niveaux) {
    const seances = [];
    for (let s = 0; s < nombre; s++) types.forEach(t => seances.push({ ...t, niveau: niveaux ? niveaux[s] : t.niveau }));
    return seances;
}
const fois = (nom, n) => new Array(n).fill(nom);
const NIV_4 = ['beginner', 'beginner', 'intermediate', 'intermediate'];

const PROGRAMMES = {
    debuter4: {
        nom: 'Débuter en 4 semaines', semaines: 4, parSemaine: 3, progression: 0,
        texte: '12 séances guidées, 3 par semaine',
        seances: semainesDe(4, [{ titre: 'Haut du corps', groupes: HAUT }, { titre: 'Bas du corps', groupes: BAS }, { titre: 'Corps entier', groupes: COMPLET }], NIV_4),
    },
    reprise: {
        nom: 'Reprise en douceur', semaines: 3, parSemaine: 3, progression: 0.1,
        texte: 'Après une pause : séances courtes et accessibles',
        seances: semainesDe(3, [
            { titre: 'Jambes et abdos', niveau: 'beginner', groupes: ['Jambes', 'Abdos'] },
            { titre: 'Pectoraux et dos', niveau: 'beginner', groupes: ['Pectoraux', 'Dos'] },
            { titre: 'Épaules et bras', niveau: 'beginner', groupes: ['Épaules', 'Bras'] }]),
    },
    objectif50: {
        nom: 'Objectif 50 pompes', semaines: 6, parSemaine: 3, progression: 0.15,
        texte: 'Toujours plus de pompes, semaine après semaine',
        seances: semainesDe(6, [
            { titre: 'Volume pompes', niveau: 'intermediate', exercices: [...fois('Pompes Classiques', 4), 'Planche Haute'] },
            { titre: 'Variantes', niveau: 'intermediate', exercices: ['Pompes Inclinées', 'Pompes Larges', 'Pompes Diamant', 'Pompes Tempo', 'Pompes Inclinées'] },
            { titre: 'Séries longues', niveau: 'intermediate', exercices: [...fois('Pompes Classiques', 3), ...fois('Pompes Genoux', 2)] }]),
    },
    gainage: {
        nom: 'Gainage d’acier', semaines: 4, parSemaine: 3, progression: 0.1,
        texte: 'Une sangle abdominale solide qui protège le dos',
        seances: semainesDe(4, [
            { titre: 'Abdos', groupes: ['Abdos'], parGroupe: 5 },
            { titre: 'Abdos et lombaires', groupes: ['Abdos', 'Dos'] },
            { titre: 'Ceinture complète', groupes: ['Abdos', 'Dos', 'Épaules'], parGroupe: 2 }], NIV_4),
    },
    jambes: {
        nom: 'Jambes de fer', semaines: 4, parSemaine: 3, progression: 0.1,
        texte: 'Cuisses, fessiers et mollets, sans matériel',
        seances: semainesDe(4, [
            { titre: 'Jambes', niveau: 'intermediate', groupes: ['Jambes'], parGroupe: 5 },
            { titre: 'Jambes et abdos', niveau: 'intermediate', groupes: ['Jambes', 'Abdos'] },
            { titre: 'Jambes explosives', niveau: 'intermediate', exercices: ['Squat Jumps', 'Fentes Bulgares', 'Squat Pause', 'Fentes Marchées', 'Squat Jumps', 'Chaise Murale'] }]),
    },
    haut: {
        nom: 'Haut du corps', semaines: 6, parSemaine: 3, progression: 0.08,
        texte: 'Pectoraux, dos, épaules et bras en équilibre',
        seances: semainesDe(6, [
            { titre: 'Poussée et tirage', niveau: 'intermediate', groupes: ['Pectoraux', 'Dos'] },
            { titre: 'Épaules et bras', niveau: 'intermediate', groupes: ['Épaules', 'Bras'] },
            { titre: 'Haut complet', niveau: 'intermediate', groupes: ['Pectoraux', 'Dos', 'Épaules', 'Bras'], parGroupe: 2 }]),
    },
    pistol: {
        nom: 'Premier pistol squat', semaines: 6, parSemaine: 3, progression: 0.1,
        texte: 'Force et équilibre pour un squat sur une jambe',
        seances: semainesDe(6, [
            { titre: 'Préparation', niveau: 'intermediate', exercices: ['Squat Classique', ...fois('Fentes Bulgares', 2), 'Chaise Murale', 'Pont 1 jambe'] },
            { titre: 'Équilibre', niveau: 'intermediate', exercices: ['Fentes Arrière', 'Cossack Squats', 'Skater Squat', 'Montée Mollets'] },
            { titre: 'Tentatives', niveau: 'advanced', exercices: ['Fentes Bulgares', ...fois('Skater Squat', 2), ...fois('Pistol Squat', 2)] }]),
    },
    brule: {
        nom: 'Brûle-graisse', semaines: 4, parSemaine: 4, progression: 0.1,
        texte: 'Tout le corps, rythme soutenu, 4 fois par semaine',
        seances: semainesDe(4, [
            { titre: 'Jambes, pecs, abdos', niveau: 'intermediate', groupes: ['Jambes', 'Pectoraux', 'Abdos'] },
            { titre: 'Jambes, dos, épaules', niveau: 'intermediate', groupes: ['Jambes', 'Dos', 'Épaules'] },
            { titre: 'Abdos, bras, jambes', niveau: 'intermediate', groupes: ['Abdos', 'Bras', 'Jambes'] },
            { titre: 'Corps entier', niveau: 'intermediate', groupes: ['Pectoraux', 'Dos', 'Jambes', 'Abdos', 'Épaules', 'Bras'], parGroupe: 2 }]),
    },
    force6: {
        nom: 'Force 6 semaines', semaines: 6, parSemaine: 4, progression: 0.08,
        texte: '4 séances par semaine, haut et bas du corps',
        seances: semainesDe(6, [
            { titre: 'Haut du corps', niveau: 'intermediate', groupes: HAUT },
            { titre: 'Bas du corps', niveau: 'intermediate', groupes: BAS },
            { titre: 'Épaules, bras, abdos', niveau: 'intermediate', groupes: ['Épaules', 'Bras', 'Abdos'] },
            { titre: 'Corps entier', niveau: 'intermediate', groupes: COMPLET }]),
    },
    elite8: {
        nom: 'Élite 8 semaines', semaines: 8, parSemaine: 4, progression: 0.06,
        texte: 'Variantes difficiles et gros volume',
        seances: semainesDe(8, [
            { titre: 'Haut du corps', niveau: 'advanced', groupes: HAUT },
            { titre: 'Bas du corps', niveau: 'advanced', groupes: BAS, parGroupe: 4 },
            { titre: 'Épaules et bras', niveau: 'advanced', groupes: ['Épaules', 'Bras'], parGroupe: 4 },
            { titre: 'Corps entier', niveau: 'advanced', groupes: COMPLET }]),
    },
};
