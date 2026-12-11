// comptoir22.js — le comptoir du 22 sur iPad, rangé en cards.
//
// À droite, l'accueil montre une touche par grande famille. Une famille ouvre
// SA page : une grille de 6 × 6 cases où les produits sont regroupés en cards
// (Blondes, IPA, Fruitées…), toutes visibles d'un coup. Une card peut ouvrir
// une autre page (Spiritueux › Gin tonic). La disposition se règle au comptoir
// même, en mode « Disposition » (derrière le PIN) : déplacer, agrandir, créer
// ou effacer une card, ranger, ordonner, cacher ou créer un produit. Elle est
// enregistrée dans cartes22.js / le réglage synchronisé `cartes-22`.
//
// Ce qui ne change pas : une touche pose exactement la ligne de la salle
// (makeItem, optionsKey), les formats sont DANS la touche (25/50 cl, 2/4 cl),
// les sous-choix s'enchaînent dans le panneau du bas, et tout ajout se
// rattrape par « Annuler ».
//
// Les shooters ont un mode « Mètre de 10 » : on touche dix shots, de types
// mélangés (sauf Jägerbomb), et le mètre part au ticket au prix de la somme
// des parts (`p.metre`, le dixième du mètre de son type).
//
// À gauche, le ticket : − / + / Retirer sur chaque ligne, la grosse touche
// « Imprimer le bon », l'envoi vers une table, et « Diviser la note » — par
// article (on sélectionne ce qu'un client paie, total affiché, « Payée ·
// suivant » passe au suivant avec le reste à payer) ou en parts égales.
import { state, emit, money, lineUnit, lineTotal, tableLabel, areaName, tableTotal, reloadCatalog } from './state.js';
import { h, clear, toast } from './ui.js';
import * as store from './store.js';
import { isTableType } from './elements.js';
import { catColor, tileStyle } from './pos.js';
import { catById, deepProducts, ancestors } from './dossiers.js';
import { unsentCount, hasCuisineLines, printTicket, printBill } from './kitchen.js';
import { makeItem } from './note.js';
import { servedGroups, optionsKey, optionLabel } from './options.js';
import { visibleCategories } from './profile.js';
import { requirePin } from './app.js';
import { editProduct } from './catalog.js';
import { CLE_CARTES, DISPOSITION_22, METRE_22, tuileProduit, COLS, ROWS } from './cartes22.js';

// ── État de l'écran (survit aux redessins provoqués par la synchro) ─────────
let selection = [];
let page = null;          // null = l'accueil
let recherche = '';
let modeMetre = false;
let metre = [];           // ids des shots du mètre en cours
let edition = false;      // mode Disposition
let choisi = null;        // { carte } | { carte, i } | { accueil } | { ranger }
let dernier = null;       // { avant, label } : de quoi annuler
let eclair = null;
let annulerTimer = null;
let div = null;           // la division de la note en cours

let root = null, ticketEl = null, rightEl = null, sheetEl = null, undoEl = null, ovEl = null;

const prix = (x) => money(x).replace(/,00\s/, ' ');
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const produit = (id) => state.products.find((p) => p.id === id) || null;

// ── La disposition ───────────────────────────────────────────
function dispo() { return state.settings[CLE_CARTES] || DISPOSITION_22; }

async function changerDispo(fn) {
  const d = JSON.parse(JSON.stringify(dispo()));
  d.pages ||= {}; d.caches ||= []; d.accueil ||= [];
  fn(d);
  state.settings[CLE_CARTES] = d;
  dessinerDroite();
  await store.setSetting(CLE_CARTES, d);
}

const cartesDe = (id) => dispo().pages?.[id]?.cartes || [];
const carteParId = (id) => cartesDe(page).find((k) => k.id === id) || null;

function nomPage(id) { return dispo().pages?.[id]?.nom || catById(id)?.name || 'Page'; }
function couleurPage(id) { return dispo().pages?.[id]?.couleur || catColor(id); }

// La page d'où l'on vient : celle dont une card ouvre `id`, sinon l'accueil.
function pageParente(id) {
  for (const [pid, pg] of Object.entries(dispo().pages || {})) {
    if ((pg.cartes || []).some((k) => k.dossier === id)) return pid;
  }
  return null;
}

// Les pages de l'accueil : celles de la disposition, puis toute famille du 22
// créée depuis Produits qui n'y est pas encore (elle arrive au bout).
function pagesAccueil() {
  const d = dispo();
  const existe = (id) => catById(id) && deepProducts(id).length;
  const liste = (d.accueil || []).filter(existe);
  const dansUnePage = new Set(Object.values(d.pages || {}).flatMap((pg) => (pg.cartes || []).map((k) => k.dossier)).filter(Boolean));
  for (const c of visibleCategories()) {
    if (!liste.includes(c.id) && !dansUnePage.has(c.id) && deepProducts(c.id).length) liste.push(c.id);
  }
  return liste;
}

// Ce qui est posé quelque part (ou caché exprès).
function poses() {
  const d = dispo();
  const s = new Set(d.caches || []);
  for (const pg of Object.values(d.pages || {})) for (const k of pg.cartes || []) for (const t of k.tuiles || []) s.add(tuileProduit(t));
  return s;
}

// La page qui « possède » un produit : la plus proche de sa famille.
function pageDuProduit(p) {
  const d = dispo();
  const chaine = ancestors(p.categoryId).map((c) => c.id).reverse();
  return chaine.find((id) => d.pages?.[id] || (d.accueil || []).includes(id)) || chaine[chaine.length - 1];
}

// Produits de la page qui ne sont dans aucune card : la bande « À ranger ».
function aRanger(id) {
  const pl = poses();
  return deepProducts(id).filter((p) => !pl.has(p.id) && pageDuProduit(p) === id);
}
const caches = (id) => {
  const c = new Set(dispo().caches || []);
  return deepProducts(id).filter((p) => c.has(p.id) && p.id !== METRE_22);
};

// Combien de produits une touche d'accueil ou un dossier ouvre vraiment : ni
// les cachés, ni ceux qu'une autre touche de l'accueil montre déjà (Apéritifs
// vit dans Spiritueux mais a sa propre touche).
function nbProduits(id) {
  const d = dispo();
  const cache = new Set(d.caches || []);
  const accueil = new Set(pagesAccueil());
  return deepProducts(id).filter((p) => {
    if (cache.has(p.id) || p.id === METRE_22) return false;
    const proche = ancestors(p.categoryId).map((c) => c.id).reverse().find((x) => accueil.has(x));
    return !proche || proche === id || !accueil.has(id);
  }).length;
}

function libre(cartes, c, r, w, hh, sauf = null) {
  if (c < 1 || r < 1 || c + w - 1 > COLS || r + hh - 1 > ROWS) return false;
  return !cartes.some((k) => k.id !== sauf && c < k.c + k.w && k.c < c + w && r < k.r + k.h && k.r < r + hh);
}

// ── Écran ────────────────────────────────────────────────────
export function renderComptoir22(container) {
  clear(container);
  if (page && !catById(page)) page = null;
  ticketEl = h('div', { class: 'ticket' });
  rightEl = h('div', { class: 'c22-right' });
  sheetEl = h('div', { class: 'c22-sheet', hidden: true });
  undoEl = h('div', { class: 'c22-undo', hidden: true });
  ovEl = h('div', { class: 'c22-ov', hidden: true });
  root = h('div', { class: 'home-screen c22' }, ticketEl, rightEl, undoEl, ovEl);
  container.append(root);
  dessinerTicket();
  dessinerDroite();
  if (div) dessinerDivision();
}

function ouvrir(id) {
  page = id; modeMetre = false; metre = []; choisi = null; recherche = '';
  fermerChoix();
  dessinerDroite();
}

function dessinerDroite() {
  if (!rightEl) return;
  clear(rightEl);
  rightEl.append(entete());
  if (edition) rightEl.append(inspecteur());
  if (page && modeMetre) rightEl.append(bandeMetre());
  if (recherche.trim()) rightEl.append(resultats());
  else if (!page) rightEl.append(accueil());
  else {
    const cartes = cartesDe(page);
    const reste = aRanger(page);
    if (!cartes.length && !edition) rightEl.append(grilleLibre(reste));
    else {
      if (reste.length) rightEl.append(bandeRanger(reste));
      rightEl.append(grille());
    }
  }
  rightEl.append(sheetEl);
  if (edition) requestAnimationFrame(signalerTropPetites);
}

// ── En-tête ──────────────────────────────────────────────────
function entete() {
  const bar = h('div', { class: 'c22-head' });
  if (!page) {
    const input = h('input', {
      class: 'input c22-search', type: 'search', value: recherche, placeholder: '🔍 Chercher dans toute la carte…',
      oninput: () => {
        recherche = input.value;
        dessinerDroite();
        const i = rightEl.querySelector('.c22-search');
        i.focus(); i.setSelectionRange(i.value.length, i.value.length);
      },
    });
    bar.append(h('div', { class: 'c22-title' }, 'Le 22'), input);
  } else {
    const parent = pageParente(page);
    bar.append(
      h('button', { class: 'btn btn-ghost c22-back', onclick: () => ouvrir(parent) }, `‹ ${parent ? nomPage(parent) : 'Accueil'}`),
      h('span', { class: 'c22-dot', style: `background:${couleurPage(page)}` }),
      h('div', { class: 'c22-title' }, nomPage(page)));
  }
  bar.append(h('div', { class: 'spacer' }));
  if (page && !edition && deepProducts(page).some((p) => p.metre)) {
    bar.append(h('div', { class: 'c22-seg' },
      h('button', { class: modeMetre ? '' : 'on', onclick: () => { modeMetre = false; metre = []; dessinerDroite(); } }, 'À l’unité'),
      h('button', { class: modeMetre ? 'on' : '', onclick: () => { modeMetre = true; metre = []; dessinerDroite(); } }, 'Mètre de 10, panaché')));
  }
  bar.append(h('button', { class: `btn c22-edit ${edition ? 'on' : ''}`, onclick: basculerEdition }, edition ? '✓ Terminer' : '✎ Disposition'));
  return bar;
}

async function basculerEdition() {
  if (!edition && state.settings.pin && !(await requirePin('Disposition du comptoir'))) return;
  edition = !edition;
  choisi = null; modeMetre = false; metre = [];
  fermerChoix();
  dessinerDroite();
}

// ── Accueil ──────────────────────────────────────────────────
function accueil() {
  const ids = pagesAccueil();
  const grid = h('div', { class: 'c22-home' });
  for (const id of ids) {
    const sel = edition && choisi?.accueil === id;
    grid.append(h('button', {
      class: `c22-hometile ${sel ? 'sel' : ''}`, style: tileStyle(couleurPage(id)),
      onclick: () => (edition ? choisir({ accueil: id }) : ouvrir(id)),
    }, h('span', { class: 'c22-nm' }, nomPage(id)), h('small', {}, `${nbProduits(id)} produits`)));
  }
  return grid;
}

// ── Grille d'une page ────────────────────────────────────────
function grille() {
  const cartes = cartesDe(page);
  const g = h('div', { class: `c22-page ${edition ? 'edit' : ''}` });
  if (edition) {
    for (let r = 1; r <= ROWS; r++) for (let c = 1; c <= COLS; c++) {
      if (!libre(cartes, c, r, 1, 1)) continue;
      g.append(h('button', { class: 'c22-vide', style: `grid-column:${c};grid-row:${r}`, 'aria-label': 'Créer une card ici', onclick: () => creerCarte(c, r) }, '+'));
    }
  }
  for (const k of cartes) g.append(carte(k));
  return g;
}

function carte(k) {
  const couleur = k.couleur || couleurPage(page);
  const sel = edition && choisi?.carte === k.id && choisi.i == null;
  const style = `grid-column:${k.c}/span ${k.w};grid-row:${k.r}/span ${k.h};--c:${couleur}`;
  if (k.dossier) {
    return h('div', { class: `c22-card dossier ${sel ? 'sel' : ''}`, style, dataset: { carte: k.id } },
      h('button', { class: 'c22-folder', style: tileStyle(couleur), onclick: () => (edition ? choisir({ carte: k.id }) : ouvrir(k.dossier)) },
        h('small', {}, `Dossier · ${nbProduits(k.dossier)} produits`),
        h('span', { class: 'c22-nm' }, `${k.nom || nomPage(k.dossier)} ›`)));
  }
  const prods = (k.tuiles || []).map((t) => ({ t, p: produit(tuileProduit(t)) })).filter((x) => x.p);
  const grise = modeMetre && !prods.some((x) => x.p.metre);
  return h('div', { class: `c22-card ${sel ? 'sel' : ''} ${grise ? 'grise' : ''}`, style, dataset: { carte: k.id } },
    h('button', { class: 'c22-card-h', onclick: edition ? () => choisir({ carte: k.id }) : null },
      h('span', { class: 'nm' }, k.nom), h('span', { class: 'inf' }, infoCarte(prods))),
    h('div', { class: 'c22-card-b' },
      ...prods.map(({ t, p }) => tuile(p, t, k, k.tuiles.indexOf(t))),
      edition ? h('button', { class: 'c22-plus', onclick: () => ajouterDansCarte(k) }, '+ produit') : null));
}

function infoCarte(prods) {
  if (!prods.length) return edition ? 'vide' : '';
  const ps = prods.map((x) => x.p);
  if (ps.every((p) => p.metre)) return `${prix(ps[0].variants[0]?.price)} · mètre ${prix(ps[0].metre * 10)}`;
  const uns = ps.every((p) => (p.variants || []).length === 1);
  const vals = new Set(ps.map((p) => p.variants?.[0]?.price));
  return uns && vals.size === 1 ? prix([...vals][0]) : '';
}

// Le nom sur la touche : sans le nom de la card qui le précède déjà
// (« Hendrick's Flora Adora » dans la card Hendrick's → « Flora Adora »).
function nomTuile(p, t, k) {
  if (typeof t === 'object' && t.nom) return t.nom;
  const pre = k?.pre || k?.nom || '';
  if (pre && p.name.startsWith(pre + ' ') && p.name.length > pre.length + 1) return p.name.slice(pre.length + 1);
  return p.name;
}
const cleTuile = (p, t) => p.id + (typeof t === 'object' && t.choix ? '|' + t.choix : '');

function compte(p, t) {
  if (modeMetre) return metre.filter((id) => id === p.id).length;
  const choix = typeof t === 'object' ? t.choix : null;
  return selection.filter((it) => it.productId === p.id && (!choix || (it.options || []).some((o) => o.label === choix)))
    .reduce((s, it) => s + it.qty, 0);
}

function tuile(p, t, k, i) {
  const off = p.available === false;
  const formats = p.variants || [];
  const n = compte(p, t);
  const sel = edition && (k ? choisi?.carte === k.id && choisi?.i === i : choisi?.ranger === p.id);
  const enMetre = modeMetre && !edition;
  const fractionne = !edition && !enMetre && formats.length >= 2 && formats.length <= 3 && !off;
  const viser = () => choisir(k ? { carte: k.id, i } : { ranger: p.id });
  const nom = nomTuile(p, t, k);
  return h('div', {
    class: `c22-tile ${off || (enMetre && !p.metre) ? 'off' : ''} ${sel ? 'sel' : ''}`,
    style: tileStyle(k?.couleur || couleurPage(page || pageDuProduit(p))), dataset: { cle: cleTuile(p, t) },
  },
  h('span', { class: 'c22-badge', hidden: !n }, String(n)),
  fractionne
    ? [h('div', { class: 'c22-nm' }, nom),
      h('div', { class: 'c22-vars' }, formats.map((v) => h('button', {
        class: 'c22-var', onclick: () => taper(p, v, t),
      }, h('small', {}, v.label || '—'), h('b', {}, prix(v.price)))))]
    : h('button', {
      class: 'c22-one',
      onclick: () => (edition ? viser() : formats.length > 3 && !enMetre ? choisirFormat(p) : taper(p, formats[0], t)),
    },
    h('span', { class: 'c22-nm' }, nom),
    h('span', { class: 'c22-foot' },
      h('small', {}, off ? 'Rupture' : formats.length > 3 ? `${formats.length} formats` : formats.length > 1 ? formats.map((v) => v.label).join(' / ') : (formats[0]?.label || (servedGroups(p).length && !t?.choix ? 'au choix' : ''))),
      h('b', {}, formats.length > 1 ? `dès ${prix(Math.min(...formats.map((v) => v.price)))}` : prix(formats[0]?.price)))));
}

// Une page sans card (une famille toute neuve) : ses produits en vrac.
function grilleLibre(prods) {
  const g = h('div', { class: 'c22-grid' });
  if (!prods.length) g.append(h('div', { class: 'empty' }, h('div', { class: 'big' }, 'Rien ici'), h('div', {}, 'Cette famille est vide.')));
  for (const p of prods) g.append(tuile(p, p.id, null));
  return g;
}

function bandeRanger(prods) {
  return h('div', { class: 'c22-ranger' },
    h('div', { class: 'c22-ranger-t' }, edition ? 'À ranger · touche-le, puis « Ranger dans… »' : 'Pas encore rangés'),
    h('div', { class: 'c22-ranger-b' }, prods.map((p) => tuile(p, p.id, null))));
}

function resultats() {
  const mots = norm(recherche).split(/\s+/).filter(Boolean);
  const vus = new Set();
  const prods = pagesAccueil().flatMap((id) => deepProducts(id))
    .filter((p) => !vus.has(p.id) && vus.add(p.id) && p.id !== METRE_22)
    .filter((p) => mots.every((m) => norm(`${p.name} ${p.sub || ''} ${p.desc || ''}`).includes(m)));
  if (!prods.length) return h('div', { class: 'c22-grid' }, h('div', { class: 'empty' }, h('div', { class: 'big' }, 'Rien trouvé'), h('div', {}, 'Aucun produit ne correspond.')));
  return grilleLibre(prods);
}

// Les pastilles se mettent à jour sans redessiner les cards (et sans perdre
// le défilement d'une card longue).
function majPastilles() {
  if (!rightEl) return;
  rightEl.querySelectorAll('.c22-tile[data-cle]').forEach((el) => {
    const [id, choix] = el.dataset.cle.split('|');
    const p = produit(id); if (!p) return;
    const n = compte(p, choix ? { p: id, choix } : id);
    const b = el.querySelector('.c22-badge');
    b.textContent = String(n); b.hidden = !n;
  });
}

// ── Ajout ────────────────────────────────────────────────────
function taper(p, variant, t) {
  if (p.available === false) { toast(`${p.name} est en rupture`); return; }
  if (modeMetre) { if (p.metre) versLeMetre(p); else toast('Pas de mètre pour ce produit'); return; }
  const choix = typeof t === 'object' ? t.choix : null;
  let groupes = servedGroups(p);
  const pris = [];
  if (choix) {
    const g = groupes.find((x) => x.choices.some((c) => c.label === choix));
    if (g) {
      const c = g.choices.find((x) => x.label === choix);
      pris.push({ label: c.label, delta: c.delta, group: g.name });
      groupes = groupes.filter((x) => x !== g);
    }
  }
  if (groupes.length) ouvrirChoix(p, variant, groupes, pris);
  else ajouter(p, variant, pris);
}

function ajouter(p, variant, options) {
  const avant = selection.map((it) => ({ ...it }));
  const key = optionsKey(options);
  let item = selection.find((it) => it.productId === p.id && it.variantLabel === variant.label
    && it.price === variant.price && optionsKey(it.options) === key && !it.note);
  if (item) item.qty += 1;
  else { item = makeItem(p, variant, options); selection.push(item); }
  dernier = { avant, label: `${p.name}${variant.label ? ' ' + variant.label : ''}${options.length ? ' · ' + options.map(optionLabel).join(', ') : ''}` };
  eclair = item;
  fermerChoix();
  dessinerTicket();
  majPastilles();
  montrerAnnuler(`Ajouté : ${dernier.label}`);
}

function choisirFormat(p) {
  ouvrirPanneau(p.name, 'Quel format ?', '', p.variants.map((v) => ({
    label: v.label || '—', sous: prix(v.price), onclick: () => taper(p, v),
  })));
}

// ── Le mètre de shots ────────────────────────────────────────
function versLeMetre(p) {
  metre.push(p.id);
  if (metre.length < 10) { dessinerDroite(); return; }
  const parShot = new Map();
  for (const id of metre) parShot.set(id, (parShot.get(id) || 0) + 1);
  const total = Math.round(metre.reduce((s, id) => s + (produit(id)?.metre || 0), 0) * 100) / 100;
  const porteur = produit(METRE_22) || { id: METRE_22, name: 'Mètre de shots', sub: 'Mètre', categoryId: '22-shooters', variants: [] };
  const options = [...parShot].map(([id, n]) => ({ label: produit(id)?.name || id, delta: 0, group: 'Shots', ...(n > 1 ? { qty: n } : {}) }));
  metre = [];
  dessinerDroite();
  ajouter(porteur, { label: '10 shots', price: total }, options);
}

function bandeMetre() {
  const total = metre.reduce((s, id) => s + (produit(id)?.metre || 0), 0);
  return h('div', { class: 'c22-metre' },
    h('div', { class: 'c22-metre-t' }, h('b', {}, `Mètre · ${metre.length}/10`),
      h('small', {}, metre.length ? `${money(total)} pour l’instant` : 'Touche dix shots, mélange libre')),
    h('div', { class: 'c22-metre-cases' }, Array.from({ length: 10 }, (_, i) => {
      const p = produit(metre[i]);
      return h('div', { class: `c22-metre-case ${p ? 'on' : ''}` }, p ? p.name : String(i + 1));
    })),
    h('button', { class: 'btn btn-ghost', disabled: !metre.length, 'aria-label': 'Retirer le dernier shot', onclick: () => { metre.pop(); dessinerDroite(); } }, '↶'),
    h('button', { class: 'btn btn-ghost', disabled: !metre.length, onclick: () => { metre = []; dessinerDroite(); } }, 'Recommencer'));
}

// ── Panneau des sous-choix ───────────────────────────────────
// Un groupe à choix unique : un appui choisit et passe au suivant. Un groupe à
// plusieurs choix ou compté (2 softs offerts) : on coche puis « Valider ».
// Un groupe facultatif a toujours « Passer ».
function ouvrirChoix(p, variant, groupes, pris = []) {
  let i = 0;
  const etape = () => {
    if (i >= groupes.length) { ajouter(p, variant, pris); return; }
    const g = groupes[i];
    const simple = !g.multi && !g.count;
    const coches = new Map();
    const poids = () => [...coches.values()].reduce((s, n) => s + n, 0);
    const suivant = () => {
      for (const c of g.choices) {
        const q = coches.get(c.label);
        if (q) pris.push({ label: c.label, delta: c.delta, group: g.name, ...(g.repeat ? { qty: q } : {}) });
      }
      i++; etape();
    };
    const ok = () => (g.count ? poids() === g.count : !g.required || poids() > 0);
    const valider = h('button', { class: 'btn btn-primary', disabled: true, onclick: suivant }, 'Valider');
    const choix = g.choices.map((c) => ({
      label: c.label, sous: c.delta ? `+${prix(c.delta)}` : '',
      onclick: (btn) => {
        if (simple) { coches.set(c.label, 1); suivant(); return; }
        const q = coches.get(c.label) || 0;
        if (g.repeat) {
          if (poids() >= g.count) return;
          coches.set(c.label, q + 1);
        } else if (q) coches.delete(c.label);
        else { if (g.count && poids() >= g.count) return; coches.set(c.label, 1); }
        btn.classList.toggle('on', !!coches.get(c.label));
        const qn = coches.get(c.label) || 0;
        btn.querySelector('.q').textContent = g.repeat && qn ? `× ${qn}` : '';
        if (g.count && poids() === g.count) suivant();
        else valider.disabled = !ok();
      },
    }));
    const actions = [];
    if (!simple) actions.push(valider);
    if (!g.required) actions.push(h('button', { class: 'btn btn-ghost', onclick: () => { coches.clear(); suivant(); } }, 'Passer'));
    const etapeTxt = groupes.length > 1 ? `Choix ${i + 1} sur ${groupes.length}` : '';
    const indice = g.count ? `${g.count} ${g.repeat ? 'à répartir' : 'au choix'}` : g.multi ? 'plusieurs possibles' : g.required ? '' : 'facultatif';
    ouvrirPanneau(`${p.name}${variant.label ? ' · ' + variant.label : ''}`, g.name + (indice ? ` · ${indice}` : ''), etapeTxt, choix, actions);
  };
  etape();
}

function ouvrirPanneau(titre, question, etape, choix, actions = []) {
  clear(sheetEl);
  sheetEl.append(
    h('div', { class: 'c22-sheet-head' },
      h('div', { class: 'c22-sheet-t' }, titre),
      etape ? h('span', { class: 'muted' }, etape) : null,
      h('div', { class: 'spacer' }),
      ...actions,
      h('button', { class: 'btn btn-ghost', onclick: fermerChoix }, 'Fermer')),
    question ? h('div', { class: 'c22-sheet-q' }, question) : null,
    h('div', { class: 'c22-choices' }, choix.map((c) => {
      const b = h('button', { class: 'c22-choice', onclick: () => c.onclick(b) },
        h('span', {}, c.label), c.sous ? h('small', {}, c.sous) : null, h('span', { class: 'q' }));
      return b;
    })));
  sheetEl.hidden = false;
}

function fermerChoix() { if (sheetEl) { sheetEl.hidden = true; clear(sheetEl); } }

// ── Annuler ──────────────────────────────────────────────────
function montrerAnnuler(texte) {
  clear(undoEl);
  undoEl.append(h('span', {}, texte),
    dernier ? h('button', { class: 'btn btn-sm', onclick: annuler }, 'Annuler') : null);
  undoEl.hidden = false;
  clearTimeout(annulerTimer);
  annulerTimer = setTimeout(() => { undoEl.hidden = true; eclair = null; dernier = null; dessinerTicket(); }, 3200);
}

function annuler() {
  if (!dernier) return;
  selection = dernier.avant;
  dernier = null; eclair = null;
  clearTimeout(annulerTimer);
  undoEl.hidden = true;
  dessinerTicket();
  majPastilles();
}

// Un changement du ticket qui se rattrape : retirer une ligne, vider.
function modifierTicket(fn, texte) {
  const avant = selection.map((it) => ({ ...it }));
  fn();
  dernier = { avant, label: texte };
  eclair = null;
  dessinerTicket();
  majPastilles();
  montrerAnnuler(texte);
}

// ── Ticket (gauche) ──────────────────────────────────────────
function dessinerTicket() {
  if (!ticketEl) return;
  clear(ticketEl);
  const n = selection.reduce((s, it) => s + it.qty, 0);
  ticketEl.append(h('div', { class: 'ticket-head' },
    h('div', { style: 'flex:1' }, h('div', { class: 't-num' }, 'Comptoir'),
      h('div', { class: 't-sub' }, n ? `${n} article${n > 1 ? 's' : ''}` : 'Touche un produit à droite')),
    selection.length ? h('button', { class: 'btn btn-ghost btn-sm', onclick: () => modifierTicket(() => { selection = []; }, 'Ticket vidé') }, 'Vider') : null));

  const lines = h('div', { class: 'ticket-lines' });
  if (!selection.length) lines.append(h('div', { class: 'empty' }, h('div', { class: 'big' }, 'Ticket vide'), h('div', { class: 'muted' }, 'Chaque appui arrive ici tout de suite.')));
  for (const it of selection) lines.append(ligne(it));
  ticketEl.append(lines);

  const total = selection.reduce((s, it) => s + lineTotal(it), 0);
  const aEnvoyer = unsentCount(selection);
  ticketEl.append(h('div', { class: 'ticket-foot c22-foot-t' },
    h('div', { class: 'c22-total' }, h('span', {}, 'Total'), h('b', {}, money(total))),
    h('button', { class: 'btn c22-print', disabled: !aEnvoyer, onclick: imprimer },
      h('span', {}, '🖨 Imprimer le bon'), h('small', {}, aEnvoyer ? `${aEnvoyer} à envoyer` : selection.length ? 'déjà imprimé' : '')),
    h('div', { class: 'row', style: 'gap:8px' },
      h('button', { class: 'btn', style: 'flex:1', disabled: !selection.length, onclick: versTable }, '➜ Vers une table'),
      h('button', { class: 'btn', style: 'flex:1', disabled: !selection.length, onclick: ouvrirDivision }, '÷ Diviser la note'))));
}

function ligne(it) {
  const opts = (it.options || []).map(optionLabel).join(' · ');
  const bouger = (d) => {
    it.qty = Math.max(0, it.qty + d);
    if (!it.qty) selection = selection.filter((x) => x !== it);
    dessinerTicket();
    majPastilles();
  };
  return h('div', { class: `tk-line ${it === eclair ? 'c22-flash' : ''}` },
    h('div', { style: 'min-width:0' },
      h('span', { class: 'nm' }, it.name),
      it.variantLabel ? h('span', { class: 'vr' }, '  ' + it.variantLabel) : null,
      opts ? h('div', { class: 'opt' }, opts) : null),
    h('div', { class: 'price' }, money(lineTotal(it))),
    h('div', { class: 'c22-lctl' },
      h('div', { class: 'qty' },
        h('button', { 'aria-label': 'Un de moins', onclick: () => bouger(-1) }, '−'),
        h('span', { class: 'n' }, it.qty),
        h('button', { 'aria-label': 'Un de plus', onclick: () => bouger(+1) }, '＋')),
      h('span', { class: 'faint' }, `${money(lineUnit(it))}/u`),
      h('button', { class: 'btn btn-ghost btn-sm c22-retirer', onclick: () => modifierTicket(() => { selection = selection.filter((x) => x !== it); }, `Retiré : ${it.name}`) }, 'Retirer')));
}

// ── Imprimer / envoyer ───────────────────────────────────────
async function imprimer() {
  const ticket = await printTicket(selection, { place: 'Comptoir' });
  if (!ticket) { toast('Rien à imprimer'); return; }
  selection = [];
  dernier = null;
  dessinerTicket();
  majPastilles();
  montrerAnnuler(`Bon #${ticket.num} imprimé${hasCuisineLines(ticket) ? ' · cuisine prévenue' : ''}`);
}

// Le choix de la table s'ouvre dans le panneau : les tables occupées montrent
// leur addition, on y ajoute sans passer par la salle.
function versTable() {
  if (!selection.length) return;
  const tables = state.layout.filter((e) => isTableType(e.type))
    .sort((a, b) => (parseInt(a.number) || 0) - (parseInt(b.number) || 0));
  if (!tables.length) { toast('Aucune table dans le plan'); return; }
  ouvrirPanneau('Envoyer vers…', 'Quelle table ?', '', tables.map((t) => {
    const tot = tableTotal(t.id);
    return { label: `Table ${tableLabel(t)}`, sous: tot ? `${money(tot)} en cours` : areaName(t.area), onclick: () => envoyer(t) };
  }));
}

async function envoyer(t) {
  const order = { tableId: t.id, area: t.area, items: selection.map((it) => ({ ...it })), status: 'open', toPay: false, createdAt: Date.now(), paidAt: null };
  const id = await store.put('orders', order); order.id = id;
  state.orders.push(order);
  selection = [];
  dernier = null;
  fermerChoix();
  emit('orders');
  toast(`Envoyé vers la table ${tableLabel(t)}`);
}

// ── Diviser la note ──────────────────────────────────────────
// Par article : on touche ce que ce client paie (une unité par appui), le
// total de la sélection s'affiche ; « Payée · suivant » retire ces articles
// du ticket et ouvre la part suivante avec le reste à payer.
// En parts égales : le total en N parts (la dernière prend les centimes),
// « Payée · suivant » passe d'une part à l'autre.
// Rien n'est enregistré comme encaissé : le comptoir ne garde pas d'argent,
// comme avant. L'addition de chaque part s'imprime au besoin.
function ouvrirDivision() {
  if (!selection.length) return;
  fermerChoix();
  div = { mode: 'article', part: new Map(), partNo: 1, nb: 2, payees: 0, base: null };
  dessinerDivision();
}

function fermerDivision() { div = null; ovEl.hidden = true; clear(ovEl); dessinerTicket(); majPastilles(); }

const cents = (x) => Math.round(x * 100);
const totalTicket = () => selection.reduce((s, it) => s + lineTotal(it), 0);
const prixUnitaire = (it) => (it.qty ? lineTotal(it) / it.qty : 0);

function dessinerDivision() {
  if (!div || !ovEl) return;
  clear(ovEl);
  ovEl.hidden = false;
  const aEnvoyer = unsentCount(selection);
  const tete = h('div', { class: 'c22-ov-head' },
    h('div', { class: 'c22-sheet-t' }, 'Diviser la note'),
    h('span', { class: 'muted' }, money(totalTicket())),
    h('div', { class: 'c22-seg' },
      h('button', { class: div.mode === 'article' ? 'on' : '', disabled: div.payees > 0, onclick: () => { div.mode = 'article'; dessinerDivision(); } }, 'Par article'),
      h('button', { class: div.mode === 'egal' ? 'on' : '', disabled: div.partNo > 1, onclick: () => { div.mode = 'egal'; dessinerDivision(); } }, 'En parts égales')),
    h('div', { class: 'spacer' }),
    h('button', { class: 'btn btn-ghost', onclick: fermerDivision }, 'Fermer'));
  const alerte = aEnvoyer ? h('div', { class: 'c22-ov-alerte' },
    h('span', {}, `Le bon n’est pas encore parti (${aEnvoyer} article${aEnvoyer > 1 ? 's' : ''}).`),
    h('button', { class: 'btn btn-sm btn-send-inline', onclick: async () => {
      const t = await printTicket(selection, { place: 'Comptoir' });
      if (t) toast(`Bon #${t.num} imprimé`);
      dessinerDivision(); dessinerTicket();
    } }, '🖨 Imprimer le bon d’abord')) : null;
  ovEl.append(h('div', { class: 'c22-ov-card' }, tete, alerte, div.mode === 'article' ? divArticle() : divEgal()));
}

function divArticle() {
  const dansPart = (it) => div.part.get(it) || 0;
  const reste = selection.reduce((s, it) => s + prixUnitaire(it) * (it.qty - dansPart(it)), 0);
  const partTotal = selection.reduce((s, it) => s + prixUnitaire(it) * dansPart(it), 0);
  const nbPart = selection.reduce((s, it) => s + dansPart(it), 0);
  const nomL = (it) => `${it.name}${it.variantLabel ? ' ' + it.variantLabel : ''}`;
  const sous = (it) => (it.options || []).map(optionLabel).join(' · ');

  const gauche = h('div', { class: 'c22-div-col' },
    h('div', { class: 'c22-div-t' }, h('span', {}, 'Reste à payer'), h('b', {}, money(reste))),
    h('div', { class: 'c22-div-list' }, selection.filter((it) => it.qty - dansPart(it) > 0).map((it) => h('button', {
      class: 'c22-div-l', onclick: () => { div.part.set(it, dansPart(it) + 1); dessinerDivision(); },
    }, h('span', { class: 'q' }, `${it.qty - dansPart(it)}×`), h('span', { class: 'n' }, nomL(it), sous(it) ? h('small', {}, sous(it)) : null),
    h('span', { class: 'p' }, money(prixUnitaire(it))), h('span', { class: 'go' }, '›')))),
    h('div', { class: 'muted c22-div-aide' }, 'Touche un article : une unité passe dans la part de ce client.'));

  const droite = h('div', { class: 'c22-div-col part' },
    h('div', { class: 'c22-div-t' }, h('span', {}, `Part ${div.partNo}`), h('small', {}, 'touche pour remettre')),
    h('div', { class: 'c22-div-list' }, nbPart ? selection.filter((it) => dansPart(it) > 0).map((it) => h('button', {
      class: 'c22-div-l in', onclick: () => { const q = dansPart(it) - 1; if (q > 0) div.part.set(it, q); else div.part.delete(it); dessinerDivision(); },
    }, h('span', { class: 'go' }, '‹'), h('span', { class: 'q' }, `${dansPart(it)}×`), h('span', { class: 'n' }, nomL(it)),
    h('span', { class: 'p' }, money(prixUnitaire(it) * dansPart(it))))) : h('div', { class: 'empty' }, h('div', {}, 'Rien de sélectionné'))),
    h('div', { class: 'c22-div-tot' },
      h('span', {}, nbPart ? `Total de ${nbPart} article${nbPart > 1 ? 's' : ''} sélectionné${nbPart > 1 ? 's' : ''}` : 'Rien de sélectionné'),
      h('b', {}, money(partTotal))),
    h('div', { class: 'row', style: 'gap:8px' },
      h('button', { class: 'btn', style: 'flex:1', disabled: !nbPart, onclick: imprimerPart }, '🧾 Addition de cette part'),
      h('button', { class: 'btn btn-primary c22-payee', style: 'flex:1.3', disabled: !nbPart, onclick: partPayee }, 'Payée · suivant ›')));
  return h('div', { class: 'c22-div' }, gauche, droite);
}

async function imprimerPart() {
  const items = selection.filter((it) => div.part.get(it)).map((it) => ({ ...it, qty: div.part.get(it) }));
  const t = await printBill(items, { place: 'Comptoir', title: `ADDITION · PART ${div.partNo}` });
  if (t) toast(`Addition de la part ${div.partNo} imprimée`);
}

function partPayee() {
  const total = selection.reduce((s, it) => s + prixUnitaire(it) * (div.part.get(it) || 0), 0);
  for (const [it, q] of div.part) it.qty -= q;
  selection = selection.filter((it) => it.qty > 0);
  const no = div.partNo;
  div.part = new Map();
  div.partNo += 1;
  dernier = null;
  if (!selection.length) {
    fermerDivision();
    toast(`Note soldée en ${no} part${no > 1 ? 's' : ''}`);
    return;
  }
  dessinerTicket();
  dessinerDivision();
  toast(`Part ${no} payée · ${money(total)}`);
}

function divEgal() {
  const base = div.base ?? cents(totalTicket());
  const n = div.nb;
  const unite = Math.floor(base / n);
  const montant = (k) => (k < n ? unite : base - unite * (n - 1));
  const k = div.payees + 1;
  const paye = Array.from({ length: div.payees }, (_, i) => montant(i + 1)).reduce((s, x) => s + x, 0);
  const verrou = div.payees > 0;
  return h('div', { class: 'c22-egal' },
    h('div', { class: 'c22-egal-n' },
      h('span', {}, 'Nombre de personnes'),
      h('button', { class: 'btn', disabled: verrou || n <= 2, 'aria-label': 'Une personne de moins', onclick: () => { div.nb -= 1; dessinerDivision(); } }, '−'),
      h('b', {}, String(n)),
      h('button', { class: 'btn', disabled: verrou || n >= 30, 'aria-label': 'Une personne de plus', onclick: () => { div.nb += 1; dessinerDivision(); } }, '＋')),
    h('div', { class: 'c22-egal-part' }, h('small', {}, `Part ${k} sur ${n}`), h('b', {}, money(montant(k) / 100))),
    h('div', { class: 'muted' }, verrou ? `${div.payees} payée${div.payees > 1 ? 's' : ''} · reste à payer ${money((base - paye) / 100)}` : `Reste à payer ${money(base / 100)}`),
    h('div', { class: 'row', style: 'gap:8px; justify-content:center' },
      h('button', { class: 'btn', onclick: async () => {
        const t = await printBill(selection, { place: 'Comptoir', title: `PART ${k}/${n} · ${money(montant(k) / 100)}` });
        if (t) toast('Addition imprimée');
      } }, '🧾 Imprimer l’addition'),
      h('button', { class: 'btn btn-primary c22-payee', onclick: () => {
        div.base = base;
        div.payees += 1;
        if (div.payees >= n) { selection = []; dernier = null; fermerDivision(); toast(`Note soldée en ${n} parts`); return; }
        toast(`Part ${k} payée · ${money(montant(k) / 100)}`);
        dessinerDivision();
      } }, 'Payée · suivant ›')));
}

// ── Mode Disposition ─────────────────────────────────────────
function choisir(c) { choisi = c; fermerChoix(); dessinerDroite(); }

function inspecteur() {
  const bar = h('div', { class: 'c22-insp' });
  const bouton = (txt, fn, cls = '', label = '') => h('button', { class: `btn btn-sm ${cls}`, onclick: fn, ...(label ? { 'aria-label': label } : {}) }, txt);

  if (choisi?.accueil) {
    const ids = pagesAccueil();
    const i = ids.indexOf(choisi.accueil);
    const deplacer = (d) => {
      const j = i + d;
      if (i < 0 || j < 0 || j >= ids.length) return;
      changerDispo((dd) => { const l = [...ids]; l.splice(j, 0, l.splice(i, 1)[0]); dd.accueil = l; });
    };
    bar.append(h('b', {}, nomPage(choisi.accueil)), bouton('◀ Avancer', () => deplacer(-1)), bouton('Reculer ▶', () => deplacer(1)),
      h('span', { class: 'muted' }, 'Le nom et la couleur d’une famille se changent dans Produits.'));
    return bar;
  }
  const k = choisi?.carte ? carteParId(choisi.carte) : null;
  if (k && choisi.i == null) {
    const nom = h('input', { class: 'input c22-insp-nom', value: k.nom || '', 'aria-label': 'Nom de la card',
      onchange: () => changerDispo((d) => { trouver(d, k.id).nom = nom.value.trim() || 'Sans nom'; }) });
    bar.append(nom,
      h('span', { class: 'muted' }, 'Placer'),
      bouton('←', () => bouger(k, -1, 0, 0, 0), '', 'Vers la gauche'), bouton('↑', () => bouger(k, 0, -1, 0, 0), '', 'Vers le haut'),
      bouton('↓', () => bouger(k, 0, 1, 0, 0), '', 'Vers le bas'), bouton('→', () => bouger(k, 1, 0, 0, 0), '', 'Vers la droite'),
      h('span', { class: 'muted' }, 'Taille'),
      bouton('↔ −', () => bouger(k, 0, 0, -1, 0), '', 'Moins large'), bouton('↔ +', () => bouger(k, 0, 0, 1, 0), '', 'Plus large'),
      bouton('↕ −', () => bouger(k, 0, 0, 0, -1), '', 'Moins haute'), bouton('↕ +', () => bouger(k, 0, 0, 0, 1), '', 'Plus haute'),
      h('div', { class: 'spacer' }),
      bouton('Retirer la card', () => {
        choisi = null;
        changerDispo((d) => { const cs = d.pages[page].cartes; cs.splice(cs.findIndex((x) => x.id === k.id), 1); });
        if ((k.tuiles || []).length) toast('Ses produits attendent dans « À ranger »');
      }, 'c22-danger'));
    return bar;
  }
  const t = k && choisi.i != null ? k.tuiles[choisi.i] : null;
  const p = t ? produit(tuileProduit(t)) : choisi?.ranger ? produit(choisi.ranger) : null;
  if (p) {
    const dansCarte = !!t;
    bar.append(h('b', { class: 'c22-insp-p' }, t && typeof t === 'object' && t.choix ? `${p.name} · ${t.choix}` : p.name),
      h('span', { class: 'muted' }, (p.variants || []).map((v) => `${v.label ? v.label + ' ' : ''}${prix(v.price)}`).join(' · ')));
    if (dansCarte) bar.append(bouton('◀', () => ordonner(k, choisi.i, -1), '', 'Avancer'), bouton('▶', () => ordonner(k, choisi.i, 1), '', 'Reculer'));
    bar.append(
      bouton(dansCarte ? 'Déplacer vers…' : 'Ranger dans…', () => rangerDans(p, t, k)),
      bouton('Nom, prix, formats…', () => editProduct(p, () => dessinerDroite())),
      bouton(p.available === false ? 'Remettre en vente' : 'Rupture', () => basculerRupture(p), p.available === false ? 'btn-send-inline' : ''),
      h('div', { class: 'spacer' }),
      dansCarte ? bouton('Sortir de la card', () => {
        const i = choisi.i;
        choisi = { ranger: p.id };
        changerDispo((d) => { trouver(d, k.id).tuiles.splice(i, 1); });
      }) : null,
      bouton('Cacher du comptoir', () => cacher(p, k, choisi.i), 'c22-danger'));
    return bar;
  }
  bar.append(h('span', { class: 'muted' }, page
    ? 'Touche le titre d’une card pour la déplacer ou l’agrandir, un produit pour le ranger, un + vide pour créer une card.'
    : 'Touche une famille pour changer sa place sur l’accueil.'));
  return bar;
}

const trouver = (d, id) => d.pages[page].cartes.find((x) => x.id === id);

function bouger(k, dc, dr, dw, dh) {
  const n = { c: k.c + dc, r: k.r + dr, w: Math.max(1, k.w + dw), h: Math.max(1, k.h + dh) };
  if (!libre(cartesDe(page), n.c, n.r, n.w, n.h, k.id)) { toast('Pas la place : une autre card ou le bord gêne'); return; }
  changerDispo((d) => Object.assign(trouver(d, k.id), n));
}

function ordonner(k, i, d) {
  const j = i + d;
  if (j < 0 || j >= k.tuiles.length) return;
  choisi = { carte: k.id, i: j };
  changerDispo((dd) => { const ts = trouver(dd, k.id).tuiles; ts.splice(j, 0, ts.splice(i, 1)[0]); });
}

function creerCarte(c, r) {
  const id = `k-${Date.now().toString(36)}`;
  choisi = { carte: id };
  changerDispo((d) => {
    d.pages[page] ||= { cartes: [] };
    d.pages[page].cartes.push({ id, nom: 'Nouvelle card', c, r, w: 1, h: 1, tuiles: [] });
  });
}

// Ranger un produit (à ranger, ou déplacé d'une card) dans une card de la page.
function rangerDans(p, t, depuis) {
  const cibles = cartesDe(page).filter((x) => !x.dossier && x.id !== depuis?.id);
  if (!cibles.length) { toast('Crée d’abord une card (un + vide)'); return; }
  const i = choisi?.i;
  ouvrirPanneau(p.name, 'Dans quelle card ?', '', cibles.map((x) => ({
    label: x.nom, sous: `${(x.tuiles || []).length} produits`,
    onclick: () => {
      fermerChoix();
      choisi = { carte: x.id, i: (x.tuiles || []).length };
      changerDispo((d) => {
        if (depuis) trouver(d, depuis.id).tuiles.splice(i, 1);
        d.caches = d.caches.filter((id) => id !== p.id);
        trouver(d, x.id).tuiles.push(t || p.id);
      });
    },
  })));
}

function cacher(p, k, i) {
  choisi = null;
  changerDispo((d) => {
    if (k) trouver(d, k.id).tuiles.splice(i, 1);
    if (!d.caches.includes(p.id)) d.caches.push(p.id);
  });
  toast(`${p.name} n’apparaît plus au comptoir · « + produit » dans une card pour le remettre`);
}

// « + produit » : un produit à ranger ou caché de cette page, ou un nouveau.
function ajouterDansCarte(k) {
  const mettre = (id) => {
    fermerChoix();
    choisi = { carte: k.id, i: (k.tuiles || []).length };
    changerDispo((d) => {
      d.caches = d.caches.filter((x) => x !== id);
      trouver(d, k.id).tuiles.push(id);
    });
  };
  const enAttente = [...aRanger(page), ...caches(page)];
  const estCache = new Set(dispo().caches || []);
  ouvrirPanneau(`Ajouter dans « ${k.nom} »`, enAttente.length ? 'Un produit pas encore rangé, ou un nouveau' : '', '', [
    { label: '＋ Créer un produit', sous: 'nom, prix, formats', onclick: () => editProduct(null, (obj) => { if (obj?.id) mettre(obj.id); }, { famille: page }) },
    ...enAttente.map((p) => ({ label: p.name, sous: estCache.has(p.id) ? 'caché' : 'à ranger', onclick: () => mettre(p.id) })),
  ]);
}

async function basculerRupture(p) {
  await store.put('products', { ...p, available: p.available === false });
  await reloadCatalog();   // l'app redessine l'écran ; le mode et la sélection restent
}

// Une card trop petite pour ses produits le dit, en rouge, en mode Disposition.
function signalerTropPetites() {
  rightEl?.querySelectorAll('.c22-card').forEach((el) => {
    const b = el.querySelector('.c22-card-b');
    // Le « + produit » peut déborder : seuls les vrais produits comptent.
    const trop = !!b && [...b.querySelectorAll('.c22-tile')].some((t) => t.offsetTop + t.offsetHeight > b.clientHeight + 1);
    el.classList.toggle('trop', trop);
    const inf = el.querySelector('.c22-card-h .inf');
    if (trop && inf) inf.textContent = 'Trop petite : agrandis';
  });
}
