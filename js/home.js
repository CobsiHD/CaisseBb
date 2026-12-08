// home.js — écran d'accueil "comptoir" : dashboard de familles + tuiles perso,
// on compose une sélection de produits puis on l'envoie vers une table.
import { state, emit, money, lineUnit, lineTotal, reloadTiles, reloadCatalog, tableLabel, areaName } from './state.js';
import { h, clear, toast, modal, field, confirmDialog } from './ui.js';
import * as store from './store.js';
import { isTableType } from './elements.js';
import { catColor, colorPicker, paginate, tileStyle } from './pos.js';
import {
  familyProducts, enterFamily, matches, prodColor, productTileParts, groupPage, crumbs, classFields,
  childFolders, deepProducts, folderTile,
} from './rangement.js';
import { canMoveInto, descendantIds, treeOrder, inheritedRefs, rootIdOf, catById } from './dossiers.js';
import { unsentCount, hasCuisineLines, printTicket } from './kitchen.js';
import { addProductToItems } from './note.js';
import { groupsEditor, optionLabel, library } from './options.js';
import { visibleCategories, tileAllowed, slotSetting } from './profile.js';

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'x';

let selection = [];
let nav = { level: 'cats', catId: null, group: null, page: 0 };
let editMode = false;
let leftEl = null, rightEl = null;

export function renderHome(container) {
  clear(container);
  leftEl = h('div', { class: 'ticket' });
  rightEl = h('div', { class: 'pos-right' });
  container.append(h('div', { class: 'home-screen' }, leftEl, rightEl));
  renderSelection();
  renderRight();
}

// ── Sélection (gauche) ───────────────────────────────────────
function renderSelection() {
  clear(leftEl);
  leftEl.append(h('div', { class: 'ticket-head' },
    h('div', {}, h('div', { class: 't-num' }, 'Comptoir'), h('div', { class: 't-sub' }, 'Compose puis envoie vers une table'))));

  const lines = h('div', { class: 'ticket-lines' });
  if (selection.length === 0) lines.append(h('div', { class: 'empty' }, h('div', { class: 'big' }, 'Sélection vide'), h('div', { class: 'muted' }, 'Touche des produits à droite.')));
  else selection.forEach((item) => lines.append(renderLine(item)));
  leftEl.append(lines);

  const total = selection.reduce((s, it) => s + lineTotal(it), 0);
  const toPrint = unsentCount(selection);
  leftEl.append(h('div', { class: 'ticket-foot' },
    h('div', { class: 'row' },
      h('button', {
        class: 'btn btn-send-inline', style: 'flex:2', disabled: selection.length === 0, onclick: printBon,
      }, `🖨 Imprimer · ${toPrint}`),
      h('button', { class: 'btn btn-ghost', disabled: selection.length === 0, onclick: () => { selection = []; renderSelection(); } }, 'Vider')),
    // Le geste principal porte le total : un seul endroit à regarder.
    h('button', { class: 'btn btn-pay', disabled: selection.length === 0, onclick: sendToTable },
      h('span', { class: 'lbl' }, 'Envoyer vers une table'), h('span', { class: 'val' }, money(total))),
  ));
}

function renderLine(item) {
  const opts = (item.options || []).map(optionLabel).join(' · ');
  return h('div', { class: 'tk-line' },
    h('div', { style: 'min-width:0' },
      h('span', { class: 'nm' }, item.name),
      item.variantLabel ? h('span', { class: 'vr' }, '  ' + item.variantLabel) : null,
      opts ? h('div', { class: 'opt' }, opts) : null,
      item.hh ? h('div', { class: 'hh' }, '1+1 offert') : null),
    h('div', { class: 'price' }, money(lineTotal(item))),
    h('div', { style: 'grid-column:1/-1; display:flex; justify-content:space-between; align-items:center; margin-top:6px' },
      h('div', { class: 'qty' },
        h('button', { onclick: () => bump(item, -1) }, '−'),
        h('span', { class: 'n' }, item.qty),
        h('button', { onclick: () => bump(item, +1) }, '＋')),
      h('div', { class: 'faint', style: 'font-size:12px' }, `${money(lineUnit(item))}/u`)),
  );
}
function bump(item, d) {
  item.qty = Math.max(0, item.qty + d);
  if (item.qty === 0) selection = selection.filter((x) => x !== item);
  renderSelection();
}

// ── Disposition libre des tuiles d'accueil ───────────────────
// Chaque tuile — famille comme tuile perso — occupe une case précise de la
// grille, et les cases vides restent vides : c'est le patron qui décide où se
// trouve quoi, pas l'ordre d'ajout. La place est enregistrée dans les réglages,
// donc partagée par tous les iPads, comme les tuiles elles-mêmes.
//
// Une place est un simple rang dans l'ordre de lecture : la grille n'a pas le
// même nombre de colonnes sur tous les écrans, mais l'agencement se relit
// pareil, trous compris.
export const slotKey = (kind, id) => `${kind}:${id}`;
const savedSlots = () => state.settings[slotSetting()] || {};

// Range les clés dans une grille à trous : chacune à sa place enregistrée, les
// nouvelles venues (famille créée depuis un autre iPad) aux premières places
// libres — jamais par-dessus une tuile déjà posée.
// La grille renvoyée est pleine : une case vide vaut `null`, jamais un trou de
// tableau — `map` et `forEach` sautent les trous, et les cases vides ne se
// dessineraient pas.
export function placeTiles(keys, slots = {}) {
  const pris = new Map();
  const reste = [];
  let max = -1;
  for (const k of keys) {
    const i = slots[k];
    if (Number.isInteger(i) && i >= 0 && !pris.has(i)) { pris.set(i, k); if (i > max) max = i; }
    else reste.push(k);
  }
  let i = 0;
  for (const k of reste) { while (pris.has(i)) i++; pris.set(i, k); if (i > max) max = i; }
  const grid = [];
  for (let j = 0; j <= max; j++) grid.push(pris.get(j) ?? null);
  return grid;
}

// Échanger deux cases : la règle la plus lisible au doigt. Déposer sur une case
// vide déplace, déposer sur une tuile intervertit — jamais de cascade.
export function swapSlots(grid, a, b) {
  const g = grid.slice();
  const n = Math.max(a, b);
  while (g.length <= n) g.push(null);          // on peut viser plus loin que la grille
  const t = g[a] ?? null; g[a] = g[b] ?? null; g[b] = t;
  while (g.length && g[g.length - 1] == null) g.pop();
  return g;
}

export function slotsOf(grid) {
  const m = {};
  grid.forEach((k, i) => { if (k) m[k] = i; });
  return m;
}

// Une même carte de places sert à l'accueil et à chaque famille : elles ne se
// croisent pas (les clés sont préfixées), mais il faut FUSIONNER — enregistrer
// la seule grille qu'on vient de ranger effacerait toutes les autres.
async function saveGrid(grid) {
  const slots = { ...savedSlots(), ...slotsOf(grid) };
  state.settings[slotSetting()] = slots;
  await store.setSetting(slotSetting(), slots);
}

// ── Dashboard / produits (droite) ────────────────────────────
function renderRight() {
  clear(rightEl);
  if (nav.level === 'cats') renderCats();
  else if (nav.level === 'groups') renderGroups();
  else renderProducts();
}

const go = (n) => { nav = n; renderRight(); };
const boutonEdition = () => h('button', { class: `chip ${editMode ? 'active' : ''}`,
  onclick: () => { editMode = !editMode; renderRight(); } }, editMode ? '✓ Terminer' : '✎ Édition');

// La page des rangements d'une famille (Signature, Créations… Gin, Rhum…).
function renderGroups() {
  const cat = state.categories.find((c) => c.id === nav.catId);
  rightEl.append(h('div', { class: 'pos-bar' },
    crumbs(nav, go), h('div', { class: 'spacer' }),
    editMode && cat ? h('button', { class: 'chip', onclick: () => editCategory(cat) }, cat.parent ? '✎ Dossier' : '✎ Famille') : null,
    boutonEdition()));
  rightEl.append(groupPage(nav.catId, (g) => go({ level: 'products', catId: nav.catId, group: g, page: 0 })));
}

function renderCats() {
  rightEl.append(h('div', { class: 'pos-bar' },
    h('h3', {}, 'Familles'),
    h('div', { class: 'spacer' }),
    editMode ? h('div', { class: 'faint', style: 'font-size:12px' }, 'Glisse une tuile pour la déplacer') : null,
    h('button', { class: `chip ${editMode ? 'active' : ''}`, onclick: () => { editMode = !editMode; renderRight(); } }, editMode ? '✓ Terminer' : '✎ Édition')));

  const grid = h('div', { class: 'tile-grid' });
  rightEl.append(grid);

  // Ce qui a droit à une case, et comment le dessiner.
  const rendus = new Map();
  for (const c of visibleCategories()) {
    const dedans = deepProducts(c.id);           // ses dossiers compris
    if (!dedans.length && !editMode) continue;   // en service : on masque les familles vides
    const count = dedans.filter((p) => p.available !== false).length;
    rendus.set(slotKey('cat', c.id), () => h('button', { class: 'tile cat-tile', style: tileStyle(catColor(c.id)),
      onclick: editMode ? null : () => go(enterFamily(c.id)) },
      editMode ? h('span', { class: 'tedit' }, '⠿') : null,
      h('span', { class: 'tcount' }, `${count}`), h('div', { class: 'tt' }, c.name)));
  }
  for (const t of state.tiles.filter(tileAllowed)) {
    rendus.set(slotKey('tile', t.id), () => h('button', { class: 'tile custom-tile', style: tileStyle(t.color),
      onclick: editMode ? null : () => tapCustom(t) },
      editMode ? h('span', { class: 'tedit' }, '⠿') : null,
      h('div', { class: 'tt' }, t.label || 'Tuile'),
      t.productId ? h('div', { class: 'ts' }, 'Produit') : t.categoryId ? h('div', { class: 'ts' }, 'Famille') : null));
  }

  // Les cases vides restent vides en service : l'agencement du patron est le
  // même qu'à l'écran d'édition, sinon poser une tuile à un endroit précis ne
  // voudrait rien dire. Elles y sont juste invisibles.
  const cases = placeTiles([...rendus.keys()], savedSlots());

  const cells = cases.map((key, i) => {
    if (!key) return trou(i, editMode);
    const el = rendus.get(key)();
    el.dataset.slot = String(i);
    if (editMode) enableSlotDrag(el, key, i, cases);
    return el;
  });

  // Les touches de création restent en fin de grille : elles ne se déplacent pas.
  if (editMode) {
    cells.push(h('button', { class: 'tile add-tile', onclick: () => editCategory(null) },
      h('div', { class: 'plus' }, '＋'), h('div', { class: 'ts' }, 'Nouvelle famille')));
    cells.push(h('button', { class: 'tile add-tile', onclick: () => editTile(null) },
      h('div', { class: 'plus' }, '＋'), h('div', { class: 'ts' }, 'Nouvelle tuile')));
    // Une case libre en plus : sans elle, impossible de pousser une tuile hors
    // du bloc déjà rempli.
    cells.splice(cases.length, 0, trou(cases.length, true));
  }

  paginate(grid, cells, null, nav);
}

// Case vide : une cible de dépôt en édition, un simple espace en service.
function trou(i, visible) {
  return h('div', { class: `tile tile-vide ${visible ? '' : 'muet'}`, dataset: { slot: String(i) } });
}

function renderProducts() {
  const cat = state.categories.find((c) => c.id === nav.catId);
  const all = familyProducts(nav.catId);
  const pager = h('div', { class: 'pos-pager' });

  rightEl.append(h('div', { class: 'pos-bar' },
    crumbs(nav, go), h('div', { class: 'spacer' }),
    editMode && cat ? h('button', { class: 'chip', onclick: () => editCategory(cat) }, cat.parent ? '✎ Dossier' : '✎ Famille') : null,
    boutonEdition(),
    pager));

  const grid = h('div', { class: 'tile-grid' });
  rightEl.append(grid);

  // Les places valent pour la famille entière, jamais pour la vue filtrée : une
  // rangement ne montre qu'une partie des touches, et si on enregistrait
  // d'après elle, les places des touches masquées seraient écrasées.
  // Les dossiers d'abord : sans place enregistrée, ils prennent les premières
  // cases. Un dossier vide ne se montre qu'en édition, comme une famille vide.
  const dossiers = nav.group ? [] : childFolders(nav.catId)
    .filter((f) => editMode || deepProducts(f.id).length);
  const parDossier = new Map(dossiers.map((f) => [slotKey('cat', f.id), f]));
  const parCle = new Map(all.map((p) => [slotKey('prod', p.id), p]));
  const cases = placeTiles([...parDossier.keys(), ...parCle.keys()], savedSlots());
  // Vue filtrée : on resserre, il n'y a pas de case vide où viser.
  const visibles = nav.group ? new Set(all.filter((p) => matches(p, nav.group)).map((p) => slotKey('prod', p.id))) : null;

  const tiles = [];
  cases.forEach((key, i) => {
    if (!key) { if (!visibles) tiles.push(trou(i, editMode)); return; }
    if (parDossier.has(key)) {
      const f = parDossier.get(key);
      const el = folderTile(f, editMode ? null : () => go(enterFamily(f.id)),
        { dataset: { slot: String(i), folder: f.id } }, editMode);
      if (editMode) enableSlotDrag(el, key, i, cases);
      tiles.push(el);
      return;
    }
    if (visibles && !visibles.has(key)) return;
    const p = parCle.get(key);
    const el = h('button', { class: `tile prod-tile ${p.available === false ? 'unavail' : ''}`,
      style: tileStyle(prodColor(p)), dataset: { slot: String(i) },
      onclick: editMode ? null : () => p.available !== false && addProduct(p) },
      editMode ? h('span', { class: 'tedit' }, '⠿') : null,
      productTileParts(p, nav.group, nav.catId, money));
    if (editMode) enableSlotDrag(el, key, i, cases);
    tiles.push(el);
  });

  if (editMode) {
    // Une case libre en plus, seulement quand la grille est entière : sur une
    // vue filtrée elle désignerait une place qui n'est pas celle qu'on voit.
    if (!visibles) tiles.splice(cases.length, 0, trou(cases.length, true));
    tiles.push(h('button', { class: 'tile add-tile', onclick: () => editTouch(null) },
      h('div', { class: 'plus' }, '＋'), h('div', { class: 'ts' }, 'Nouvelle touche')));
    if (!nav.group) {
      tiles.push(h('button', { class: 'tile add-tile', onclick: () => editCategory(null, nav.catId) },
        h('div', { class: 'plus' }, '＋'), h('div', { class: 'ts' }, 'Nouveau dossier')));
    }
  }
  paginate(grid, tiles, pager, nav);
}

// ── Ajout produit à la sélection ─────────────────────────────
// Format et sous-choix sont demandés exactement comme sur une note : c'est la
// même fonction (note.js), pour que le comptoir ne dérive jamais de la salle.
async function addProduct(product) {
  const item = await addProductToItems(selection, product);
  if (!item) return;
  toast(`${product.name} ajouté`);
  renderSelection();
}

function tapCustom(t) {
  if (t.productId) { const p = state.products.find((x) => x.id === t.productId); if (p) addProduct(p); else toast('Produit introuvable'); }
  else if (t.categoryId) go(enterFamily(t.categoryId));
}

// ── Déplacement des tuiles au doigt (Pointer Events) ─────────
// Tap = ouvrir la tuile (ou l'éditer) ; glisser = la poser sur une autre case.
// Déposer sur une case vide déplace, déposer sur une tuile intervertit les
// deux : une règle qui se comprend sans explication et n'entraîne jamais de
// cascade de décalages.
function enableSlotDrag(btn, key, index, cases) {
  btn.style.touchAction = 'none';
  btn.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    const startX = e.clientX, startY = e.clientY;
    let started = false, moved = false, clone = null, grabX = 0, grabY = 0, cible = null;
    try { btn.setPointerCapture(e.pointerId); } catch {}

    const viser = (el) => {
      rightEl.querySelectorAll('.drop-cible').forEach((x) => x.classList.remove('drop-cible'));
      cible = el && el !== btn ? el : null;
      if (cible) cible.classList.add('drop-cible');
    };

    const onMove = (ev) => {
      if (!started) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 8) return;
        started = moved = true;
        const r = btn.getBoundingClientRect();
        grabX = startX - r.left; grabY = startY - r.top;
        clone = btn.cloneNode(true);
        Object.assign(clone.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px',
          width: r.width + 'px', height: r.height + 'px', margin: '0', zIndex: '9999',
          pointerEvents: 'none', opacity: '.92', transform: 'scale(1.04)', boxShadow: '0 12px 32px rgba(0,0,0,.5)' });
        document.body.append(clone);
        btn.classList.add('drag-src');
      }
      clone.style.left = (ev.clientX - grabX) + 'px';
      clone.style.top = (ev.clientY - grabY) + 'px';
      const sous = document.elementFromPoint(ev.clientX, ev.clientY);
      viser(sous && sous.closest('[data-slot]'));
    };

    const onUp = async () => {
      btn.removeEventListener('pointermove', onMove);
      btn.removeEventListener('pointerup', onUp);
      btn.removeEventListener('pointercancel', onUp);
      if (clone) clone.remove();
      btn.classList.remove('drag-src');
      rightEl.querySelectorAll('.drop-cible').forEach((x) => x.classList.remove('drop-cible'));

      if (!moved) { tapEnEdition(key); return; }
      if (!cible) return;
      // Lâchée sur un dossier, la touche y entre ; ailleurs, elle change de case.
      if (cible.dataset.folder) { await rangerDans(key, cible.dataset.folder); renderRight(); return; }
      const vers = Number(cible.dataset.slot);
      if (!Number.isInteger(vers) || vers === index) return;
      await saveGrid(swapSlots(cases, index, vers));
      renderRight();
    };

    btn.addEventListener('pointermove', onMove);
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointercancel', onUp);
  });
}

// Range une touche (ou un dossier) dans un dossier. Sa place dans la grille
// qu'elle quitte ne veut plus rien dire : elle prendra la première case libre
// du dossier.
async function rangerDans(key, folderId) {
  const i = key.indexOf(':');
  const kind = key.slice(0, i), id = key.slice(i + 1);
  const dossier = catById(folderId);
  if (!dossier) return;
  if (kind === 'prod') {
    const p = state.products.find((x) => x.id === id);
    if (!p) return;
    // Montrée ici par « aussi dans », elle déménage ce lien-là, pas sa fiche.
    const obj = p.categoryId === nav.catId || !(p.aussi || []).includes(nav.catId)
      ? { ...p, categoryId: folderId }
      : { ...p, aussi: p.aussi.map((x) => (x === nav.catId ? folderId : x)) };
    await store.put('products', obj);
  } else if (kind === 'cat') {
    const c = catById(id);
    if (!c || !canMoveInto(id, folderId)) { toast('Un dossier ne peut pas entrer dans lui-même'); return; }
    await store.put('categories', { ...c, parent: folderId });
  } else return;
  const { [key]: _, ...reste } = savedSlots();
  state.settings[slotSetting()] = reste;
  await store.setSetting(slotSetting(), reste);
  await reloadCatalog();
  toast(`Rangé dans ${dossier.name}`);
}

// En édition, toucher une tuile l'ouvre pour la modifier : la famille par son
// formulaire, la tuile perso par le sien.
function tapEnEdition(key) {
  const i = key.indexOf(':');
  const kind = key.slice(0, i), id = key.slice(i + 1);
  if (kind === 'tile') {
    const t = state.tiles.find((x) => String(x.id) === id);
    if (t) editTile(t);
  } else if (kind === 'prod') {
    const p = state.products.find((x) => x.id === id);
    if (p) editTouch(p);
  } else {
    // Toucher une famille y entre, en édition comme en service : c'est le seul
    // chemin pour aller ranger ses touches. Son formulaire reste sur la
    // pastille « ✎ Famille » de la barre du dessus.
    go(enterFamily(id));
  }
}

// ── Impression / envoi de la sélection ───────────────────────
// Imprimer clôt la commande : au comptoir on enchaîne les clients, l'écran doit
// être vide pour le suivant. Une réimpression se fait depuis l'écran Cuisine,
// onglet « Tous les bons », où chaque bon garde son bouton 🖨.
async function printBon() {
  const ticket = await printTicket(selection, { place: 'Comptoir' });
  if (!ticket) { toast('Rien à imprimer'); return; }
  toast(`Bon #${ticket.num} imprimé${hasCuisineLines(ticket) ? ' · cuisine prévenue' : ''}`);
  selection = [];
  renderSelection();
}

async function sendToTable() {
  if (selection.length === 0) return;
  const tables = state.layout.filter((e) => isTableType(e.type)).sort((a, b) => (parseInt(a.number) || 0) - (parseInt(b.number) || 0));
  if (!tables.length) { toast('Aucune table dans le plan'); return; }
  const grid = h('div', { class: 'tile-grid', style: '--cols:3; --rows:3; height:auto; min-height:220px' },
    tables.map((t) => h('button', { class: 'tile', onclick: () => choose(t) },
      h('div', { class: 'tt' }, `Table ${tableLabel(t)}`), h('div', { class: 'ts' }, areaName(t.area)))));
  await modal({ title: 'Envoyer vers…', body: grid, actions: [{ label: 'Annuler', value: null }] });
  async function choose(t) {
    const layer = document.getElementById('modal-layer'); layer.hidden = true; clear(layer);
    const order = { tableId: t.id, area: t.area, items: selection.map((it) => ({ ...it })), status: 'open', toPay: false, createdAt: Date.now(), paidAt: null };
    const id = await store.put('orders', order); order.id = id;
    state.orders.push(order); emit('orders');
    selection = []; renderSelection();
    toast(`Envoyé vers la table ${tableLabel(t)}`);
  }
}

// ── Édition d'une famille ou d'un dossier ────────────────────
// Une famille est une tuile de l'accueil ; un dossier vit dans une famille (ou
// dans un autre dossier). Les deux portent un nom, une couleur et leurs
// enchaînements : les sous-familles partagées demandées après chaque touche
// rangée dedans, à tous les étages en dessous.
async function editCategory(cat, parentId = null) {
  const isNew = !cat;
  cat = cat || { name: '', color: '', parent: parentId || undefined };
  const dossier = !!cat.parent;
  const name = h('input', { class: 'input', value: cat.name || '', placeholder: dossier ? 'ex. Gin, Hendrick\'s, Pressions…' : 'ex. Cocktails, Softs…' });
  const picker = colorPicker(cat.color || catColor(cat.parent || cat.id));

  const cuisine = h('input', { type: 'checkbox', checked: !!cat.cuisine });
  const au22 = h('input', { type: 'checkbox', checked: !!cat.au22 });

  // Où ranger le dossier : n'importe où dans sa famille, jamais en lui-même.
  let parentSel = null;
  if (dossier) {
    const racine = rootIdOf(cat.parent);
    const interdits = cat.id ? descendantIds(cat.id) : [];
    parentSel = h('select', { class: 'input' },
      treeOrder().filter(({ cat: c }) => rootIdOf(c.id) === racine && !interdits.includes(c.id))
        .map(({ cat: c, depth }) => h('option', { value: c.id, selected: c.id === cat.parent },
          `${'\u00a0\u00a0\u00a0'.repeat(depth)}${depth ? '› ' : ''}${c.name}`)));
  }

  // Enchaînements : une pastille par sous-famille partagée.
  const choisis = new Set((cat.optionGroups || []).map((g) => g?.ref).filter(Boolean));
  const chaine = h('div', { class: 'opt-toggle' }, library().map((g) => {
    const b = h('button', { class: `chip ${choisis.has(g.id) ? 'active' : ''}`, type: 'button', onclick: () => {
      if (choisis.has(g.id)) choisis.delete(g.id); else choisis.add(g.id);
      b.classList.toggle('active', choisis.has(g.id));
    } }, g.name);
    return b;
  }));

  const body = h('div', { class: 'modal-body', style: 'padding:0' },
    field(dossier ? 'Nom du dossier' : 'Nom de la famille', name),
    parentSel ? field('Rangé dans', parentSel) : null,
    field('Couleur', picker.el),
    field(dossier ? 'Après chaque touche de ce dossier, demander' : 'Après chaque touche de cette famille, demander',
      h('div', {}, chaine, h('div', { class: 'faint', style: 'font-size:12px; margin-top:6px' },
        'Vaut pour toutes les touches rangées dedans, sous-dossiers compris, et pour celles ajoutées plus tard.'))),
    dossier ? null : h('label', { class: 'switch' }, cuisine, h('span', { class: 'track' }),
      h('span', { class: 'muted' }, 'Bouffe — envoyer les commandes en cuisine')),
    dossier ? null : h('label', { class: 'switch' }, au22, h('span', { class: 'track' }),
      h('span', { class: 'muted' }, 'Disponible au 22 — visible sur les iPads en profil « Le 22 »')));

  const quoi = dossier ? 'le dossier' : 'la famille';
  const actions = [{ label: 'Annuler', value: null }, { label: isNew ? 'Créer' : 'Enregistrer', kind: 'primary', value: 'save' }];
  if (!isNew) actions.unshift({ label: 'Supprimer', kind: 'danger', value: 'del' });
  const v = await modal({ title: isNew ? (dossier ? 'Nouveau dossier' : 'Nouvelle famille') : `Modifier ${quoi}`, body, actions });

  if (v === 'del') {
    const touches = state.products.filter((p) => p.categoryId === cat.id);
    const sous = childFolders(cat.id);
    if (!dossier) {
      if (touches.length || sous.length) { toast(`Videz d'abord ses ${touches.length + sous.length} touche(s) et dossier(s)`); return; }
      if (!(await confirmDialog(`Supprimer la famille « ${cat.name} » ?`, { okLabel: 'Supprimer', danger: true }))) return;
    } else {
      // Supprimer un dossier ne perd rien : ce qu'il contenait remonte d'un étage.
      const parent = catById(cat.parent);
      const n = touches.length + sous.length;
      const msg = n ? `Supprimer le dossier « ${cat.name} » ? Ses ${n} touche(s) et dossier(s) remontent dans « ${parent?.name || 'sa famille'} ».`
        : `Supprimer le dossier « ${cat.name} » ?`;
      if (!(await confirmDialog(msg, { okLabel: 'Supprimer', danger: true }))) return;
      if (touches.length) await store.bulkPut('products', touches.map((p) => ({ ...p, categoryId: cat.parent })));
      const liens = state.products.filter((p) => (p.aussi || []).includes(cat.id));
      if (liens.length) await store.bulkPut('products', liens.map((p) => ({ ...p, aussi: p.aussi.map((x) => (x === cat.id ? cat.parent : x)) })));
      if (sous.length) await store.bulkPut('categories', sous.map((c) => ({ ...c, parent: cat.parent })));
    }
    await store.del('categories', cat.id);
    await reloadCatalog();
    nav = dossier ? { level: 'products', catId: cat.parent, group: null, page: 0 } : { level: 'cats', catId: null, group: null, page: 0 };
    renderRight();
    toast(dossier ? 'Dossier supprimé' : 'Famille supprimée');
    return;
  }
  if (v !== 'save') return;
  if (!name.value.trim()) { toast('Le nom est requis'); return; }

  const optionGroups = [...choisis].map((ref) => ({ ref }));
  const champs = { name: name.value.trim(), color: picker.get(), optionGroups };
  if (dossier) champs.parent = parentSel?.value || cat.parent;
  else Object.assign(champs, { cuisine: cuisine.checked, au22: au22.checked });

  if (isNew) {
    let newId = dossier ? `${cat.parent}-${slug(name.value)}` : slug(name.value);
    while (state.categories.some((c) => c.id === newId)) newId += '-2';
    await store.put('categories', { id: newId, ...champs, order: state.categories.length });
    await reloadCatalog();
    // Une famille neuve s'ouvre pour y ajouter des touches ; un dossier neuf
    // reste sous les yeux, prêt à recevoir les touches qu'on y glisse.
    if (!dossier) nav = { level: 'products', catId: newId, group: null, page: 0 };
  } else {
    await store.put('categories', { ...cat, ...champs });
    await reloadCatalog();
  }
  renderRight();
  toast(isNew ? (dossier ? 'Dossier créé' : 'Famille créée') : (dossier ? 'Dossier enregistré' : 'Famille enregistrée'));
}

// ── Édition d'une touche (produit) ───────────────────────────
async function editTouch(product) {
  const isNew = !product;
  const catId = product?.categoryId || nav.catId;
  // Une touche créée depuis un rangement y naît : dans « Créations » elle est
  // une création, dans « Vodka » elle est à la vodka.
  const g = nav.group;
  product = product || { name: '', categoryId: catId, sub: '', variants: [{ label: '', price: 0 }], options: [], happyHour: false, available: true, desc: '', color: '',
    type: g?.key === 'type' ? g.value : '', alcools: g?.key === 'alcool' ? [g.value] : [] };
  const multi = (product.variants || []).length > 1;

  const name = h('input', { class: 'input', value: product.name || '', placeholder: 'ex. Mojito' });
  const price = h('input', { class: 'input', type: 'number', step: '0.1', min: 0, value: product.variants?.[0]?.price ?? 0, placeholder: 'Prix €' });
  const couleurAuto = prodColor({ ...product, color: '' });
  const picker = colorPicker(product.color || couleurAuto);
  const rangement = classFields(product, catId);
  // Sous-familles de choix (Sauce, Cuisson…) : éditables ici, au comptoir,
  // sans passer par l'onglet Produits.
  const groups = groupsEditor(product);

  // Ranger dans : la famille ou n'importe lequel de ses dossiers.
  const racine = rootIdOf(catId);
  const rangeSel = h('select', { class: 'input' },
    treeOrder().filter(({ cat: c }) => rootIdOf(c.id) === racine)
      .map(({ cat: c, depth }) => h('option', { value: c.id, selected: c.id === catId },
        `${'\u00a0\u00a0\u00a0'.repeat(depth)}${depth ? '› ' : ''}${c.name}`)));

  // Ce que les dossiers au-dessus enchaînent, et la case pour s'en passer.
  const herites = inheritedRefs({ ...product, heritage: true })
    .map((r) => library().find((g) => g.id === r.ref)?.name).filter(Boolean);
  const heritage = h('input', { type: 'checkbox', checked: product.heritage !== false });

  const body = h('div', { class: 'modal-body', style: 'padding:0' },
    field('Nom de la touche', name),
    field('Ranger dans', rangeSel),
    herites.length ? h('label', { class: 'switch' }, heritage, h('span', { class: 'track' }),
      h('span', { class: 'muted' }, `Demander aussi ce qu'enchaîne son dossier : ${herites.join(', ')}`)) : null,
    field(multi ? 'Prix (1er format)' : 'Prix', price),
    multi ? h('div', { class: 'faint', style: 'font-size:12px; margin:-4px 0 6px' }, 'Plusieurs formats : gérez-les dans l\'onglet Produits.') : null,
    rangement.el,
    field('Couleur', picker.el),
    field('Sous-choix (sauces, cuisson…)', groups.el));

  const actions = [{ label: 'Annuler', value: null }, { label: isNew ? 'Créer' : 'Enregistrer', kind: 'primary', value: 'save' }];
  if (!isNew) actions.unshift({ label: 'Supprimer', kind: 'danger', value: 'del' });
  const v = await modal({ title: isNew ? 'Nouvelle touche' : 'Modifier la touche', body, actions });

  if (v === 'del') {
    if (await confirmDialog(`Supprimer la touche « ${product.name} » ?`, { okLabel: 'Supprimer', danger: true })) {
      await store.del('products', product.id); await reloadCatalog(); renderRight(); toast('Touche supprimée');
    }
    return;
  }
  if (v !== 'save') return;
  if (!name.value.trim()) { toast('Le nom est requis'); return; }

  const variants = (product.variants || []).map((x) => ({ ...x }));
  if (!variants.length) variants.push({ label: '', price: 0 });
  variants[0].price = Number(price.value) || 0;

  // `options: []` : l'éditeur a repris l'ancienne liste plate dans ses
  // sous-familles, la garder ferait apparaître les choix en double.
  // La couleur n'est retenue que si on l'a vraiment choisie : laissée telle
  // quelle, la touche continue de suivre son alcool ou sa famille.
  const choisie = picker.get();
  const obj = { ...product, name: name.value.trim(), categoryId: rangeSel.value || catId, variants,
    color: !product.color && choisie === couleurAuto ? '' : choisie,
    ...rangement.get(),
    options: [], optionGroups: groups.get() };
  if (herites.length && !heritage.checked) obj.heritage = false; else delete obj.heritage;
  if (isNew) { obj.id = `${rootIdOf(catId)}-${slug(name.value)}-${state.products.length}`; obj.order = state.products.length; }
  await store.put('products', obj);
  // Changée de dossier, elle oublie sa case : elle valait dans l'autre grille.
  if (!isNew && obj.categoryId !== product.categoryId && slotKey('prod', obj.id) in savedSlots()) {
    const { [slotKey('prod', obj.id)]: _, ...reste } = savedSlots();
    state.settings[slotSetting()] = reste;
    await store.setSetting(slotSetting(), reste);
  }
  await reloadCatalog(); renderRight();
  toast(isNew ? 'Touche créée' : 'Touche enregistrée');
}

// ── Édition d'une tuile personnalisée ────────────────────────
async function editTile(tile) {
  const isNew = !tile;
  tile = tile || { label: '', color: '#8DB8F2', productId: null, categoryId: null };
  const label = h('input', { class: 'input', value: tile.label || '', placeholder: 'ex. Mojito, Pression 50cl…' });
  const picker = colorPicker(tile.color || '#8DB8F2');

  // Le libellé se remplit tout seul depuis le produit/famille, tant que l'utilisateur n'a pas tapé le sien.
  let labelAuto = isNew && !tile.label;
  label.addEventListener('input', () => { labelAuto = false; });

  // Raccourci courant : { type:'prod'|'cat', id } ou null.
  let link = tile.productId ? { type: 'prod', id: tile.productId } : tile.categoryId ? { type: 'cat', id: tile.categoryId } : null;

  function linkedItem() {
    if (link?.type === 'prod') return state.products.find((p) => p.id === link.id);
    if (link?.type === 'cat') return state.categories.find((c) => c.id === link.id);
    return null;
  }
  function chooserText() {
    const it = linkedItem();
    if (!it) return '＋ Choisir un produit…';
    return (link.type === 'prod' ? '🍹 ' : '📂 ') + it.name;
  }
  function applyLink() {
    const it = linkedItem();
    if (!it) return;
    const color = link.type === 'prod' ? prodColor(it) : catColor(it.id);
    if (labelAuto || !label.value.trim()) { label.value = it.name; labelAuto = true; }
    if (color) picker.set(color);
  }

  const chooserBtn = h('button', { class: 'btn btn-ghost', style: 'width:100%; justify-content:flex-start', onclick: openPicker }, chooserText());
  function refreshChooser() { clear(chooserBtn).append(document.createTextNode(chooserText())); }

  // ── Vues : formulaire ⇄ sélecteur (familles → produits) ─────
  const formView = h('div', {},
    field('Raccourci (produit ou famille)', chooserBtn),
    field('Libellé', label),
    field('Couleur', picker.el));
  const pickerView = h('div', { hidden: true });
  const body = h('div', { class: 'modal-body', style: 'padding:0' }, formView, pickerView);

  const pickerGrid = () => h('div', { style: 'display:grid; gap:10px; grid-template-columns:repeat(3,1fr); grid-auto-rows:86px; max-height:52vh; overflow:auto; padding:2px' });
  function openPicker() { formView.hidden = true; pickerView.hidden = false; pickerCats(); }
  function closePicker() { pickerView.hidden = true; clear(pickerView); formView.hidden = false; }
  function choose(res) { link = res; if (res) applyLink(); refreshChooser(); closePicker(); }

  function pickerCats() {
    clear(pickerView);
    pickerView.append(h('div', { class: 'pos-bar' },
      h('h3', {}, 'Choisir un produit'), h('div', { class: 'spacer' }),
      h('button', { class: 'chip', onclick: () => choose(null) }, 'Sans raccourci'),
      h('button', { class: 'chip', onclick: closePicker }, '‹ Retour')));
    const grid = pickerGrid();
    for (const c of visibleCategories()) {
      const count = deepProducts(c.id).length;
      if (!count) continue;
      grid.append(h('button', { class: 'tile cat-tile', style: tileStyle(catColor(c.id)), onclick: () => pickerProds(c.id) },
        h('span', { class: 'tcount' }, `${count}`), h('div', { class: 'tt' }, c.name)));
    }
    pickerView.append(grid);
  }
  function pickerProds(cid) {
    clear(pickerView);
    const cat = state.categories.find((c) => c.id === cid);
    pickerView.append(h('div', { class: 'pos-bar' },
      h('button', { class: 'chip', onclick: pickerCats }, '‹ Familles'),
      h('h3', {}, cat?.name || ''), h('div', { class: 'spacer' })));
    const grid = pickerGrid();
    grid.append(h('button', { class: 'tile custom-tile', style: tileStyle(catColor(cid)), onclick: () => choose({ type: 'cat', id: cid }) },
      h('div', { class: 'tt' }, 'Toute la famille'), h('div', { class: 'ts' }, cat?.name || '')));
    for (const p of deepProducts(cid)) {
      grid.append(h('button', { class: 'tile prod-tile', style: tileStyle(prodColor(p)), onclick: () => choose({ type: 'prod', id: p.id }) },
        productTileParts(p, null, cid, money)));
    }
    pickerView.append(grid);
  }

  const actions = [{ label: 'Annuler', value: null }, { label: isNew ? 'Créer' : 'Enregistrer', kind: 'primary', value: 'save' }];
  if (!isNew) actions.unshift({ label: 'Supprimer', kind: 'danger', value: 'del' });
  const v = await modal({ title: isNew ? 'Nouvelle tuile' : 'Modifier la tuile', body, actions });

  if (v === 'del') { await store.del('tiles', tile.id); await reloadTiles(); renderRight(); toast('Tuile supprimée'); return; }
  if (v !== 'save') return;
  const obj = { ...tile, label: label.value.trim() || 'Tuile', color: picker.get(),
    productId: link?.type === 'prod' ? link.id : null, categoryId: link?.type === 'cat' ? link.id : null };
  if (isNew) { obj.order = state.tiles.length; await store.put('tiles', obj); }
  else await store.put('tiles', obj);
  await reloadTiles(); renderRight();
  toast(isNew ? 'Tuile créée' : 'Tuile enregistrée');
}
