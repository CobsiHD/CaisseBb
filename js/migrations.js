// migrations.js — mises à jour de la carte sur des iPads déjà en service.
//
// Le seed (seed.js) ne joue qu'à base vide : sur un iPad qui tourne depuis des
// mois, changer la carte par défaut ne change rien. Ce fichier comble le trou —
// une suite de retouches numérotées, appliquées une fois puis retenues.
//
// Elles passent par store.put / store.del, donc par le crochet de synchro : le
// premier iPad qui démarre après la mise à jour pousse la nouvelle carte sur le
// serveur, les autres la reçoivent par le flux temps réel sans rien faire. Le
// numéro atteint vit dans les réglages (`catalogRev`), qui se synchronisent
// aussi : personne ne rejoue une retouche déjà passée.
//
// Écrire une retouche idempotente est la règle : deux iPads peuvent très bien
// démarrer en même temps et l'appliquer tous les deux. Les mêmes lignes écrites
// avec le même contenu, c'est sans conséquence — le dernier arrivé gagne, et il
// dit la même chose que le premier.
import * as store from './store.js';
import { state, reloadCatalog, reloadTiles } from './state.js';
import { CATEGORIES, PRODUCTS, OPTION_GROUPS, CATALOG_REV } from './seed.js';
import { classeCocktail } from './classement.js';
import { CATEGORIES_22, OPTION_GROUPS_22, PRODUCTS_22 } from './carte22.js';

const KEY = 'catalogRev';

// ── 1 · La carte cuisine du Bluebird ─────────────────────────
// « Snack salé » devient « Cuisine », ses cinq produits d'origine laissent la
// place aux trois sous-familles (The Tapas / The Frites / Pas Mal) et les six
// sauces deviennent une sous-famille partagée.
const REMPLACES = [
  'snack-frites-maison',
  'snack-frites-maison-xxl',
  'snack-chilli-cheese-6-pieces',
  'snack-tenders-de-poulet-4-pieces',
  'snack-plateau-charcuterie-fromage',
];

async function carteCuisine() {
  // La famille garde son id (les couleurs de tuile et le drapeau cuisine s'y
  // accrochent) et tout ce qu'on a pu lui régler sur place : seul le nom change.
  const depuisSeed = CATEGORIES.find((c) => c.id === 'snack');
  const existante = state.categories.find((c) => c.id === 'snack');
  await store.put('categories', { ...depuisSeed, ...existante, name: 'Cuisine' });

  for (const g of OPTION_GROUPS) await store.put('optiongroups', { ...g });

  // On ne retire que les cinq produits nommés : ceux ajoutés à la main sur un
  // iPad depuis la mise en service ne nous appartiennent pas.
  for (const id of REMPLACES) {
    if (state.products.some((p) => p.id === id)) await store.del('products', id);
  }
  // Une tuile perso qui pointait vers l'un d'eux n'ouvrirait plus rien.
  for (const t of state.tiles) {
    if (REMPLACES.includes(t.productId)) await store.del('tiles', t.id);
  }

  // Les rangs du seed (104, 105…) tomberaient au milieu de ce qu'un iPad s'est
  // ajouté depuis. On repose le bloc cuisine après toute la carte : les trois
  // sous-familles restent d'un seul tenant et dans l'ordre voulu.
  const restants = state.products.filter((p) => !REMPLACES.includes(p.id));
  let rang = Math.max(0, ...restants.map((p) => Number(p.order) || 0)) + 1;
  const nouveaux = PRODUCTS.filter((p) => p.categoryId === 'snack');
  await store.bulkPut('products', nouveaux.map((p) => ({ ...p, order: rang++ })));
}

// ── 2 · Le « Nugget » saisi à la main ────────────────────────
// Ajouté sur un iPad avant la nouvelle carte, sans sous-famille, il fait
// doublon avec « Nuggets de Poulet (6 pièces) ». Retouche à part et non fondue
// dans la première : celle-ci était peut-être déjà passée quand on l'a repéré.
async function sansNugget() {
  const id = 'snack-nugget-109';
  if (state.products.some((p) => p.id === id)) await store.del('products', id);
  for (const t of state.tiles) {
    if (t.productId === id) await store.del('tiles', t.id);
  }
}

// ── 3 · Les tuiles du bar refaites sur la carte 6199-2 ───────
// Six familles au lieu de sept : « Sans Alcool » disparaît en tant que tuile et
// devient une sous-famille des cocktails, désormais rangés par alcool de base
// (Gin, Rhum, Vodka, Tequila, Whisky & Cognac, Spritz, Sans Alcool). Une tuile
// Shooters apparaît, les spiritueux affichent le format du verre, et bières et
// softs se remettent à jour de la carte. La cuisine n'est pas touchée.
const FAMILLES_REFAITES = ['cocktails', 'bieres', 'softs', 'shooters', 'spiritueux'];

// Les lignes de l'ancienne carte que la nouvelle ne reprend pas : les trois
// mocktails changent d'id en changeant de famille, la Hoegarden est une blanche
// et non plus une rosée, et le Ballon d'orge a quitté la carte.
const PARTIS = [
  'sans-alcool-roll-the-dice',
  'sans-alcool-cause-and-effect',
  'sans-alcool-virgin-more-much-more',
  'bieres-hoegarden-rose',
  'bieres-la-ballon-d-orge',
];

async function tuilesDuBar() {
  // Chaque famille garde ce qu'on lui a réglé sur place (couleur, drapeaux) :
  // seuls le nom et le rang viennent du seed. La cuisine passe par le même
  // chemin, mais son entrée du seed est déjà la sienne, mot pour mot.
  for (const c of CATEGORIES) {
    const existante = state.categories.find((x) => x.id === c.id);
    await store.put('categories', { ...c, ...existante, name: c.name, order: c.order });
  }
  if (state.categories.some((c) => c.id === 'sans-alcool')) await store.del('categories', 'sans-alcool');

  for (const id of PARTIS) {
    if (state.products.some((p) => p.id === id)) await store.del('products', id);
  }
  // Une tuile perso qui pointait vers l'un d'eux, ou vers la famille dissoute,
  // n'ouvrirait plus rien.
  for (const t of state.tiles) {
    if (PARTIS.includes(t.productId) || t.categoryId === 'sans-alcool') await store.del('tiles', t.id);
  }

  // Les autres gardent leur id : les réécrire suffit à leur poser leur nouvelle
  // sous-famille, leur format et leur prix. Les produits ajoutés à la main sur
  // un iPad ne sont pas dans cette liste et restent où ils sont — leur rang, pris
  // au bout de la carte, les range après le bloc du seed dans leur famille.
  const refaits = PRODUCTS.filter((p) => FAMILLES_REFAITES.includes(p.categoryId));
  await store.bulkPut('products', refaits.map((p) => ({ ...p })));
}

// ── 4 · Les fiches techniques des cocktails ──────────────────
// Huit recettes entrent dans la carte, lisibles d'une touche depuis l'onglet
// Carte (menu.js). Melancholia, la huitième, n'était pas encore en caisse.
// Seuls les cocktails sont réécrits : une rupture ou une couleur posées sur
// l'iPad leur restent, le reste de la carte n'est pas touché.
async function fichesCocktails() {
  const cocktails = PRODUCTS.filter((p) => p.categoryId === 'cocktails');
  await store.bulkPut('products', cocktails.map((p) => {
    const sur = state.products.find((x) => x.id === p.id);
    return { ...p, ...(sur ? { available: sur.available !== false, ...(sur.color ? { color: sur.color } : {}) } : {}) };
  }));
}

// ── 5 · Les fiches des douze classiques ──────────────────────
// ── 6 · Les fiches des trois mocktails ───────────────────────
// Deux retouches, un seul geste : reposer les cocktails du seed pour que les
// fiches qu'il vient de gagner arrivent sur l'iPad. Ce qui a été écrit sur
// place tient — une fiche saisie au comptoir fait foi sur celle du seed depuis
// la retouche 4, et la rupture comme la couleur restent.
async function reposeLesCocktails() {
  const cocktails = PRODUCTS.filter((p) => p.categoryId === 'cocktails');
  await store.bulkPut('products', cocktails.map((p) => {
    const sur = state.products.find((x) => x.id === p.id);
    if (!sur) return { ...p };
    return {
      ...p,
      available: sur.available !== false,
      ...(sur.color ? { color: sur.color } : {}),
      ...(sur.recipe?.ingredients?.length ? { recipe: sur.recipe } : {}),
    };
  }));
}

// ── 7 · La tuile Événement, les dix shots et les mètres ────
// Une famille de plus sur le pavé de touches, qui porte la sélection de shots
// de la soirée du jeudi. Le numéro du shot vit dans son nom (« 26 · Bleu
// Piscine ») : il part ainsi sur le bon papier, sur la note et à l'écran cuisine
// sans que l'agent d'impression ait à connaître quoi que ce soit de neuf.
//
// Les deux mètres à 25 € lisent la même sélection par sous-famille partagée :
// `metre-mixte` (dix parfums cochés) et `metre-unique` (un parfum pris dix
// fois). Elles partent AVANT les produits — un mètre dont la sous-famille
// n'existe pas encore s'ouvrirait sans dialogue de choix, et le barman
// enverrait un mètre vide en cuisine.
//
// La sélection tourne d'une soirée à l'autre : ce que le bar ajoute ou retire
// sur l'iPad lui reste, cette retouche ne repose que ce que porte le seed.
async function soireeShots() {
  const famille = CATEGORIES.find((c) => c.id === 'evenement');
  const surPlace = state.categories.find((c) => c.id === 'evenement');
  await store.put('categories', { ...famille, ...surPlace, name: famille.name, order: famille.order });

  // La liste des shots du mètre se remanie chaque semaine au comptoir : celle
  // qui est sur l'iPad fait foi dès qu'elle a été touchée.
  for (const g of OPTION_GROUPS.filter((x) => x.id.startsWith('metre-'))) {
    const sur = (state.optionGroups || []).find((x) => x.id === g.id);
    await store.put('optiongroups', sur ? { ...g, ...sur } : { ...g });
  }

  const shots = PRODUCTS.filter((p) => p.categoryId === 'evenement');
  await store.bulkPut('products', shots.map((p) => {
    const sur = state.products.find((x) => x.id === p.id);
    if (!sur) return { ...p };
    return {
      ...p,
      available: sur.available !== false,
      ...(sur.color ? { color: sur.color } : {}),
      ...(sur.recipe?.ingredients?.length ? { recipe: sur.recipe } : {}),
    };
  }));
}

// ── 8 · « Bison en Chaleur » devient « Baby Pornstar » ─────
// Simple renommage : le shot n°11 est un Pornstar Martini en version courte, et
// il valait mieux que son nom le dise. L'identifiant, lui, ne bouge PAS — le
// changer poserait un second produit à côté de l'ancien sur les iPads qui ont
// déjà reçu la retouche 7, et casserait une tuile perso qui pointerait dessus.
//
// Reposer les produits suffit pour la touche et le bon papier : le nom vient
// toujours du seed. Les deux listes de choix des mètres, elles, sont préservées
// par la retouche 7 — le bar y remanie sa sélection chaque semaine. On y
// renomme donc le choix sur place, sans écraser ce qui a été touché au comptoir.
const RENOMMES = [['11 · Bison en Chaleur', '11 · Baby Pornstar']];

async function babyPornstar() {
  for (const g of state.optionGroups || []) {
    if (!g.id?.startsWith('metre-')) continue;
    let change = false;
    const choices = (g.choices || []).map((c) => {
      for (const [avant, apres] of RENOMMES) {
        // Le mètre unique suffixe ses choix (« × 10 ») : on renomme le début.
        if (c.label === avant || c.label.startsWith(`${avant} `)) {
          change = true;
          return { ...c, label: c.label.replace(avant, apres) };
        }
      }
      return c;
    });
    if (change) await store.put('optiongroups', { ...g, choices });
  }

  await soireeShots();
}

// ── 9 · La carte d'Halloween ────────────────────────────────
// Une famille éphémère sur le pavé de touches : deux cocktails aux titres de
// Bukowski, avec leurs fiches. Même geste que la retouche 7 — ce
// que le bar a réglé sur place (rupture, couleur, fiche retouchée) lui reste.
// Après la soirée, on la retire au comptoir depuis Produits ; une retouche
// suivante n'aura pas à le faire à sa place.
// Une carte de saison se pose d'un bloc : la famille, puis ses fiches.
async function poseCarteDeSaison(id) {
  const famille = CATEGORIES.find((c) => c.id === id);
  const surPlace = state.categories.find((c) => c.id === id);
  await store.put('categories', { ...famille, ...surPlace, name: famille.name, order: famille.order });

  const fiches = PRODUCTS.filter((p) => p.categoryId === id);
  await store.bulkPut('products', fiches.map((p) => {
    const sur = state.products.find((x) => x.id === p.id);
    if (!sur) return { ...p };
    return {
      ...p,
      available: sur.available !== false,
      ...(sur.color ? { color: sur.color } : {}),
      ...(sur.recipe?.ingredients?.length ? { recipe: sur.recipe } : {}),
    };
  }));
}

const carteHalloween = () => poseCarteDeSaison('halloween');

// ── 10 · La carte d'hiver ───────────────────────────────────
// Même famille éphémère que Halloween. Elle s'ouvre avec une seule fiche, The
// Laughing Heart, posée en touche d'essai avant le reste de la carte.
const carteHiver = () => poseCarteDeSaison('hiver');

// ── 11 · Jane et Death Wants More Death passent l'hiver ─────
// Deux fiches existantes changent de famille : Death Wants More Death quitte
// Halloween, et I Will Remember quitte les Cocktails sous le nom de Jane. Les
// identifiants ne bougent PAS (même raison que la retouche 8) : on déplace la
// fiche, on n'en pose pas une seconde, et le classeur ne la montre qu'une fois.
// Come On In!, un mule à la Ciroc Red Berry, entre par la même retouche.
// Reposer la carte d'hiver suffit : catégorie, nom et ordre viennent du seed.
const carteHiverEtoffee = () => poseCarteDeSaison('hiver');

// ── 12 · Jane et Death Wants More Death reprennent une place ─
// Les places des touches vivent dans une seule carte (`homeSlots`), clé par
// produit et non par famille. Jane gardait la case qu'elle avait chez les
// Cocktails, Death Wants More Death celle d'Halloween : posées si loin dans la
// grille d'hiver, elles y creusaient des cases vides jusqu'à une deuxième page.
// On oublie leur place, elles prennent les premières libres de l'hiver.
const DEMENAGES = ['cocktails-i-will-remember', 'halloween-death-wants-more-death'];

async function placesDeLHiver() {
  const slots = { ...(state.settings.homeSlots || {}) };
  let change = false;
  for (const id of DEMENAGES) {
    if (`prod:${id}` in slots) { delete slots[`prod:${id}`]; change = true; }
  }
  if (!change) return;
  state.settings.homeSlots = slots;
  await store.setSetting('homeSlots', slots);
}

// ── 13 · La carte d'hiver imprime ses recettes ─────────────
// Les cocktails d'hiver sont neufs pour toute l'équipe : leur fiche sort sur le
// bon. On allume l'interrupteur sur ce que porte la famille sur l'iPad, ajouts
// faits au comptoir compris, sans rien réécrire d'autre.
async function recettesDeLHiver() {
  const hiver = state.products.filter((p) => p.categoryId === 'hiver' && !p.printRecipe);
  if (hiver.length) await store.bulkPut('products', hiver.map((p) => ({ ...p, printRecipe: true })));
}

// ── 14 · Les cocktails rangés par type ET par alcool ─────────
// Chaque cocktail reçoit un type (Signature, Création, Classique, Spritz, Sans
// alcool) et ses alcools ; ceux des cartes de saison se montrent aussi dans
// Cocktails. On ne touche qu'aux fiches pas encore rangées : ce qui a été réglé
// au comptoir depuis reste.
//
// Les couleurs changent avec le nouveau style. Une touche ou une famille qui
// portait la couleur par défaut de son ancienne famille la perd : elle suivra
// la nouvelle palette (et, pour un cocktail, la couleur de son alcool). Une
// couleur choisie exprès — donc différente de l'ancien défaut — est gardée.
const ANCIENNES_COULEURS = {
  'cocktails': '#C9A24B', 'shooters': '#5FA8A0', 'vins': '#9B5A6A',
  'spiritueux': '#C98A4B', 'bieres': '#D8A93F', 'softs': '#4F8AC7', 'snack': '#8AA15A',
  'evenement': '#B0566A', 'halloween': '#D9752B', 'hiver': '#6E9BB8',
};
const ancienne = (catId, couleur) => {
  const c = String(couleur || '').toUpperCase();
  return !!c && (c === ANCIENNES_COULEURS[catId] || c === '#4FA3C7');
};

async function rangeLesCocktails() {
  const anciennesFamilles = new Map(state.categories.map((c) => [c.id, c.color]));
  for (const c of state.categories) {
    if (ancienne(c.id, c.color)) await store.put('categories', { ...c, color: '' });
  }
  const retouches = [];
  for (const p of state.products) {
    const patch = {};
    const classe = classeCocktail(p);
    if (classe) {
      if (p.type == null && !Array.isArray(p.alcools)) { patch.type = classe.type; patch.alcools = classe.alcools; }
      if (classe.aussi && !Array.isArray(p.aussi)) patch.aussi = classe.aussi;
    }
    const c = String(p.color || '').toUpperCase();
    if (c && (ancienne(p.categoryId, c) || c === String(anciennesFamilles.get(p.categoryId) || '').toUpperCase())) patch.color = '';
    if (Object.keys(patch).length) retouches.push({ ...p, ...patch });
  }
  if (retouches.length) await store.bulkPut('products', retouches);
}

// ── 15 · La caisse s'aligne sur la carte (questionnaire du 21/11) ─
// La cuisine prend les noms de la carte (avec le nombre de pièces, tenders à 4),
// le Plateau Mix (charcuterie & fromage, 14,50 €) entre en caisse, le Bluebird's
// Hour ne vaut plus que pour les cocktails classiques, le Chardonnay Bphr devient
// Les Jamelles, le Pastis des Alpes
// devient Ricard, et la Syrah, le Studio Blanc et le Lallier quittent la carte
// (le Moët Impérial, déjà en caisse, remplace le Lallier). Seuls les champs
// visés changent : prix et réglages faits au comptoir restent.
const RETIRES = ['vins-syrah', 'vins-studio-blanc', 'vins-lallier'];
const NOMS_DE_LA_CARTE = {
  'spiritueux-pastis-des-alpes': 'Ricard',
  'vins-chardonnay-bphr': 'Les Jamelles',
  'snack-la-barquette': 'Frites maison',
  'snack-frites-xxl': 'Frites maison XXL',
  'snack-tenders-3-pieces': 'Tenders de poulet (4 pièces)',
  'snack-nuggets-de-poulet-6-pieces': 'Nuggets (6 pièces)',
  'snack-oignons-rings-8-pieces': 'Oignons rings (8 pièces)',
  'snack-camemberts-panes-6-pieces': 'Camembert pané (6 pièces)',
  'snack-chili-cheese-6-pieces': 'Chilli cheese (6 pièces)',
};
const SANS_HH = [
  'cocktails-aperol-spritz', 'cocktails-campari-spritz', 'cocktails-italicus-spritz',
  'cocktails-st-germain-spritz', 'cocktails-limoncello-spritz', 'cocktails-melonade-spritz',
  'bieres-bud', 'bieres-hoegarden-blanche', 'bieres-kasteel-framboise', 'bieres-mont-blanc-rousse',
  'bieres-la-bagarre', 'bieres-delirium-tremens', 'bieres-floris-peche',
];

async function carteAlignee() {
  for (const id of RETIRES) {
    if (state.products.some((p) => p.id === id)) await store.del('products', id);
  }
  for (const t of state.tiles) {
    if (RETIRES.includes(t.productId)) await store.del('tiles', t.id);
  }

  const retouches = [];
  for (const p of state.products) {
    if (RETIRES.includes(p.id)) continue;
    const patch = {};
    if (NOMS_DE_LA_CARTE[p.id] && p.name !== NOMS_DE_LA_CARTE[p.id]) patch.name = NOMS_DE_LA_CARTE[p.id];
    if (SANS_HH.includes(p.id) && p.happyHour) patch.happyHour = false;
    if (p.id === 'snack-planche-tapas') {
      const neuve = PRODUCTS.find((x) => x.id === p.id);
      if (neuve) patch.optionGroups = neuve.optionGroups;
    }
    if (Object.keys(patch).length) retouches.push({ ...p, ...patch });
  }
  if (retouches.length) await store.bulkPut('products', retouches);

  if (!state.products.some((p) => p.id === 'snack-plateau-mix')) {
    const plateau = PRODUCTS.find((x) => x.id === 'snack-plateau-mix');
    const planche = state.products.find((p) => p.id === 'snack-planche-tapas');
    await store.put('products', { ...plateau, order: planche ? Number(planche.order) + 0.5 : plateau.order });
  }
}

// ── 16 · Les bouteilles oubliées entrent au bar (24/11) ─────
// 45 spiritueux et apéritifs de la liste du proprio, avec leurs prix, leur dose
// et leurs options (diluant, mule, Red Bull), plus deux sous-familles neuves :
// Vodkas et Apéritifs. Le Bumbu, ajouté au comptoir sans sous-famille, rejoint
// les Rhums en 4 cl. Le Balvenie reste comme il est (choix du proprio).
// Chaque bouteille se range après la dernière de sa sous-famille sur CET iPad :
// les rangs du seed ne valent rien face à une carte retouchée au comptoir.
const BOUTEILLES_AJOUTEES = [
  'spiritueux-planteray-xo-20th', 'spiritueux-eminente-7-ans', 'spiritueux-bumbu-xo', 'spiritueux-trois-rivieres',
  'spiritueux-havana-club-especial', 'spiritueux-havana-club-original', 'spiritueux-sailor-jerry-spiced',
  'spiritueux-havana-club-7-ans', 'spiritueux-havana-club-spiced', 'spiritueux-kraken-roast-coffee', 'spiritueux-kraken',
  'spiritueux-monkey-shoulder-fresh-monkey', 'spiritueux-monkey-shoulder-smokey-monkey',
  'spiritueux-don-julio-reposado', 'spiritueux-codigo-1530-reposado',
  'spiritueux-hendrick-s-orange-cacao', 'spiritueux-hendrick-s-sunspell', 'spiritueux-hendrick-s-amazonia', 'spiritueux-hendrick-s-oasium',
  'spiritueux-chambord', 'spiritueux-hennessy', 'spiritueux-cointreau-noir',
  'spiritueux-absolut-tabasco', 'spiritueux-absolut-vanilia', 'spiritueux-grey-goose', 'spiritueux-renaissance-the-menthe',
  'spiritueux-zubrowka-czarna', 'spiritueux-ciroc-red-berry',
  'spiritueux-martini-rosso', 'spiritueux-martini-bianco', 'spiritueux-suze', 'spiritueux-dolin-dry', 'spiritueux-del-professore-dry',
  'spiritueux-limoncello', 'spiritueux-cachaca', 'spiritueux-italicus', 'spiritueux-campari', 'spiritueux-aperol',
  'spiritueux-melonade', 'spiritueux-fiorente', 'spiritueux-sarti-rosa',
  'spiritueux-disaronno', 'spiritueux-frangelico', 'spiritueux-fernet-branca', 'spiritueux-pimm-s-n1',
];
// Une sous-famille neuve se cale juste après sa voisine.
const VOISINE = { 'Vodkas': 'Gins & Tonic', 'Apéritifs': 'Liqueurs & Autres' };

async function bouteillesDuBar() {
  const deja = new Set(state.products.map((p) => p.id));
  const spiritueux = state.products.filter((p) => p.categoryId === 'spiritueux');
  const dernier = (sub) => Math.max(0, ...spiritueux.filter((p) => (p.sub || '') === sub).map((p) => Number(p.order) || 0));
  const rang = {};
  const prochain = (sub) => {
    if (rang[sub] == null) rang[sub] = VOISINE[sub] ? dernier(VOISINE[sub]) + 0.5 : dernier(sub);
    rang[sub] = Math.round((rang[sub] + 0.01) * 100) / 100;
    return rang[sub];
  };

  const ajouts = [];
  // Le Bumbu passe le premier : il fait partie des Rhums avant que les neufs s'y rangent.
  const bumbu = state.products.find((p) => p.id === 'spiritueux-bumbu-155');
  if (bumbu && bumbu.sub !== 'Rhums') {
    ajouts.push({ ...bumbu, sub: 'Rhums', variants: [{ label: '4cl', price: 10 }], order: prochain('Rhums') });
  }
  for (const id of BOUTEILLES_AJOUTEES) {
    if (deja.has(id)) continue;
    const neuve = PRODUCTS.find((x) => x.id === id);
    if (neuve) ajouts.push({ ...neuve, order: prochain(neuve.sub) });
  }
  if (ajouts.length) await store.bulkPut('products', ajouts);
}

// ── 17 · Les vrais noms des bouteilles (recherches du 24/11) ─
// Les recherches faites pour la carte des saveurs ont relevé six noms faux ou
// approximatifs. Seul le nom change : prix et réglages du comptoir restent.
const VRAIS_NOMS = {
  'spiritueux-mathusalem-15-ans': 'Matusalem 15 Ans',
  'spiritueux-martel-vsop-cognac': 'Martell VSOP Cognac',
  'spiritueux-hendrick-s-orange-cacao': 'Another Hendrick’s',
  'spiritueux-patron-platinum': 'Gran Patrón Platinum',
  'spiritueux-bellevoye-bleue': 'Bellevoye Bleu',
  'spiritueux-bellevoye-blanche': 'Bellevoye Blanc',
};

async function vraisNoms() {
  const retouches = state.products
    .filter((p) => VRAIS_NOMS[p.id] && p.name !== VRAIS_NOMS[p.id])
    .map((p) => ({ ...p, name: VRAIS_NOMS[p.id] }));
  if (retouches.length) await store.bulkPut('products', retouches);
}

// ── 18 · Hot Water Music rejoint la carte d'hiver (02/12) ───
// Rhum épicé, mandarine, caramel salé, vanille et pomme, sous le titre d'un
// recueil de nouvelles de Bukowski. On pose la fiche seulement si l'iPad ne
// l'a pas déjà : rien d'autre de la carte d'hiver ne bouge.
async function hotWaterMusic() {
  if (state.products.some((p) => p.id === 'hiver-hot-water-music')) return;
  const neuve = PRODUCTS.find((p) => p.id === 'hiver-hot-water-music');
  if (neuve) await store.put('products', { ...neuve });
}

// ── 19 · Look Like Flowers, un virgin de plus (02/12) ───────
// Litchi, mûre, fleur de cerisier, citron et limonade : le cousin sans alcool
// de Death Wants More Death. Il se range après le dernier Sans alcool des
// Cocktails sur CET iPad, comme les bouteilles de la retouche 16.
async function lookLikeFlowers() {
  if (state.products.some((p) => p.id === 'cocktails-look-like-flowers')) return;
  const neuve = PRODUCTS.find((p) => p.id === 'cocktails-look-like-flowers');
  if (!neuve) return;
  const virgins = state.products.filter((p) => p.categoryId === 'cocktails' && (p.sub || '') === 'Sans Alcool');
  const apres = Math.max(0, ...virgins.map((p) => Number(p.order) || 0));
  await store.put('products', { ...neuve, order: apres ? Math.round((apres + 0.01) * 100) / 100 : neuve.order });
}

// ── 20 · La carte du 22 entre en caisse (08/12) ─────────────
// D'après menu-1164.pdf : dix familles marquées « seulement au 22 » (le
// Bluebird ne les voit pas), sept sous-familles partagées (diluant, tonic,
// softs des bouteilles, sirops, Red Bull, Jägerbomb, pinte des formules) et
// leurs 249 touches. Tout porte un id en `22-` : on ne pose que ce qui manque,
// une famille ou une touche déjà retouchée sur un iPad garde ses réglages.
// Les familles prennent rang après la dernière du Bluebird.
async function carteDu22() {
  const groupes = new Set((state.optionGroups || []).map((g) => g.id));
  const nouveauxGroupes = OPTION_GROUPS_22.filter((g) => !groupes.has(g.id));
  if (nouveauxGroupes.length) await store.bulkPut('optiongroups', nouveauxGroupes.map((g) => ({ ...g })));

  const familles = new Set(state.categories.map((c) => c.id));
  let rang = Math.max(0, ...state.categories.map((c) => Number(c.order) || 0));
  const nouvellesFamilles = CATEGORIES_22.filter((c) => !familles.has(c.id)).map((c) => ({ ...c, order: ++rang }));
  if (nouvellesFamilles.length) await store.bulkPut('categories', nouvellesFamilles);

  const deja = new Set(state.products.map((p) => p.id));
  const nouvelles = PRODUCTS_22.filter((p) => !deja.has(p.id));
  if (nouvelles.length) await store.bulkPut('products', nouvelles.map((p) => ({ ...p })));
}

// ── 21 · La carte du 22 se range en dossiers (08/12) ────────
// Spiritueux › Gin › Hendrick's, Bières › Pressions… : les sous-familles
// deviennent des dossiers (familles à parent, voir dossiers.js). Le tonic se
// règle sur le dossier Gin, le diluant sur Rhums, Tequilas, Whiskies et
// Cognacs, les deux softs sur la famille Bouteilles : on les retire des
// touches, qui les héritent. Une touche que le comptoir a déjà déplacée
// ailleurs que sa famille d'origine reste où on l'a mise.
async function dossiersDu22() {
  const deja = new Set(state.categories.map((c) => c.id));
  let rang = Math.max(0, ...state.categories.map((c) => Number(c.order) || 0));
  const neufs = CATEGORIES_22.filter((c) => c.parent && !deja.has(c.id)).map((c) => ({ ...c, order: ++rang }));
  if (neufs.length) await store.bulkPut('categories', neufs);

  const bouteilles = state.categories.find((c) => c.id === '22-bouteilles');
  if (bouteilles && !(bouteilles.optionGroups || []).some((g) => g?.ref === '22-softs-bouteille')) {
    await store.put('categories', { ...bouteilles, optionGroups: [...(bouteilles.optionGroups || []), { ref: '22-softs-bouteille' }] });
  }

  const parId = new Map(CATEGORIES_22.map((c) => [c.id, c]));
  const racine = (id) => { let c = parId.get(id); for (let i = 0; c?.parent && i < 12; i++) c = parId.get(c.parent); return c?.id ?? id; };
  const herite = (id) => {
    const refs = new Set();
    for (let c = parId.get(id), i = 0; c && i < 12; c = parId.get(c.parent), i++) {
      for (const g of c.optionGroups || []) if (g?.ref) refs.add(g.ref);
    }
    return refs;
  };

  const retouches = [];
  for (const neuve of PRODUCTS_22) {
    const sur = state.products.find((p) => p.id === neuve.id);
    if (!sur) continue;
    const range = sur.categoryId === racine(neuve.categoryId) && neuve.categoryId !== sur.categoryId;
    const categoryId = range ? neuve.categoryId : sur.categoryId;
    const refs = herite(categoryId);
    const groupes = (sur.optionGroups || []).filter((g) => !(g?.ref && refs.has(g.ref)));
    if (range || groupes.length !== (sur.optionGroups || []).length) {
      retouches.push({ ...sur, categoryId, optionGroups: groupes });
    }
  }
  if (retouches.length) await store.bulkPut('products', retouches);
}

// Le dernier `rev` doit valoir CATALOG_REV : c'est le niveau qu'une base neuve
// reçoit d'emblée, et ce qu'elle sauterait ici.
const MIGRATIONS = [
  { rev: 1, run: carteCuisine },
  { rev: 2, run: sansNugget },
  { rev: 3, run: tuilesDuBar },
  { rev: 4, run: fichesCocktails },
  { rev: 5, run: reposeLesCocktails },
  { rev: 6, run: reposeLesCocktails },
  { rev: 7, run: soireeShots },
  { rev: 8, run: babyPornstar },
  { rev: 9, run: carteHalloween },
  { rev: 10, run: carteHiver },
  { rev: 11, run: carteHiverEtoffee },
  { rev: 12, run: placesDeLHiver },
  { rev: 13, run: recettesDeLHiver },
  { rev: 14, run: rangeLesCocktails },
  { rev: 15, run: carteAlignee },
  { rev: 16, run: bouteillesDuBar },
  { rev: 17, run: vraisNoms },
  { rev: 18, run: hotWaterMusic },
  { rev: 19, run: lookLikeFlowers },
  { rev: 20, run: carteDu22 },
  { rev: 21, run: dossiersDu22 },
  { rev: 22, run: carteDu22 },   // un shot par touche et le mètre libre : ne pose que les touches qui manquent
].filter((m) => m.rev <= CATALOG_REV);

// Applique ce qui manque. À appeler une fois la synchro tentée : avant, les
// écritures ne partiraient pas au serveur, et la première synchro (qui fait foi)
// les écraserait derrière. `catalogRev` repartirait alors à zéro et la retouche
// se rejouerait au démarrage suivant — le retard se rattrape tout seul.
export async function runMigrations() {
  const faite = Number(state.settings?.[KEY] || 0);
  const restantes = MIGRATIONS.filter((m) => m.rev > faite);
  if (!restantes.length) return false;

  for (const m of restantes) {
    await m.run();
    await store.setSetting(KEY, m.rev);
    state.settings[KEY] = m.rev;
  }
  await reloadCatalog();
  await reloadTiles();
  return true;
}
