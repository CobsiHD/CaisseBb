// comptoir22.js — le comptoir du 22 sur iPad : tout se fait sans changer d'écran.
//
// Ce qui le distingue de l'accueil du Bluebird (home.js, qui reste tel quel) :
//   • les familles sont toujours visibles en haut, et leurs dossiers juste
//     dessous : on ne revient jamais à un écran d'accueil pour changer ;
//   • un produit à deux ou trois formats montre ses formats DANS la touche
//     (25/50 cl, 2/4 cl, unité/mètre) : un appui, c'est ajouté ;
//   • les sous-choix (tonic, diluant, parfum…) s'enchaînent dans un panneau
//     en bas : un appui sur un choix simple passe au suivant, le panneau se
//     ferme tout seul au dernier ;
//   • chaque ajout se voit tout de suite (pastille sur la touche, ligne qui
//     s'allume) et se rattrape par « Annuler », sans fenêtre de confirmation.
//
// La ligne posée est exactement celle de la salle (makeItem, optionsKey de
// note.js) : le bon, la note et la cuisine lisent la même chose qu'avant.
// Réactivité : un ajout ne redessine que le ticket et la touche touchée.
import { state, emit, money, lineUnit, lineTotal, tableLabel, areaName, tableTotal } from './state.js';
import { h, clear, toast } from './ui.js';
import * as store from './store.js';
import { isTableType } from './elements.js';
import { catColor, tileStyle } from './pos.js';
import { childFolders, deepProducts } from './dossiers.js';
import { unsentCount, hasCuisineLines, printTicket } from './kitchen.js';
import { makeItem } from './note.js';
import { servedGroups, optionsKey, optionLabel } from './options.js';
import { visibleCategories, slotSetting } from './profile.js';
import { placeTiles } from './home.js';

let selection = [];
let famId = null;        // famille ouverte
let dossierId = null;    // dossier choisi dans la famille (null = toute la famille)
let recherche = '';
let dernier = null;      // { item, avant } : de quoi annuler le dernier ajout
let eclair = null;       // ligne qui vient de bouger (surlignée un instant)
let annulerTimer = null;

let root = null, ticketEl = null, gridEl = null, sheetEl = null, undoEl = null;

// ── Données ──────────────────────────────────────────────────
// L'ordre des familles suit l'agencement d'accueil du 22 (homeSlots-22),
// celui que le patron a posé : on ne le redéfinit pas ici.
function familles() {
  const cats = visibleCategories().filter((c) => deepProducts(c.id).length);
  const cles = cats.map((c) => `cat:${c.id}`);
  const ordre = placeTiles(cles, state.settings[slotSetting()] || {}).filter(Boolean);
  return ordre.map((k) => cats.find((c) => `cat:${c.id}` === k)).filter(Boolean);
}

function produitsVisibles() {
  const fams = familles();
  if (recherche.trim()) {
    const mots = norm(recherche).split(/\s+/).filter(Boolean);
    return fams.flatMap((c) => deepProducts(c.id))
      .filter((p) => mots.every((m) => norm(`${p.name} ${p.sub || ''} ${p.desc || ''}`).includes(m)));
  }
  return deepProducts(dossierId || famId);
}

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const qteDans = (p) => selection.filter((it) => it.productId === p.id).reduce((s, it) => s + it.qty, 0);

// ── Écran ────────────────────────────────────────────────────
export function renderComptoir22(container) {
  clear(container);
  const fams = familles();
  if (!fams.some((c) => c.id === famId)) { famId = fams[0]?.id || null; dossierId = null; }

  ticketEl = h('div', { class: 'ticket' });
  gridEl = h('div', { class: 'c22-grid' });
  sheetEl = h('div', { class: 'c22-sheet', hidden: true });
  undoEl = h('div', { class: 'c22-undo', hidden: true });
  const droite = h('div', { class: 'c22-right' }, barreFamilles(), barreDossiers(), gridEl, sheetEl);
  root = h('div', { class: 'home-screen c22' }, ticketEl, droite, undoEl);
  container.append(root);
  dessinerTicket();
  dessinerGrille();
}

function barreFamilles() {
  const input = h('input', {
    class: 'input c22-search', type: 'search', value: recherche, placeholder: '🔍 Chercher…',
    oninput: () => { recherche = input.value; rafraichirBarres(); dessinerGrille(); },
  });
  return h('div', { class: 'c22-fams' }, input,
    familles().map((c) => h('button', {
      class: `c22-fam ${!recherche && c.id === famId ? 'on' : ''}`, style: tileStyle(catColor(c.id)),
      dataset: { fam: c.id },
      onclick: () => { famId = c.id; dossierId = null; recherche = ''; rafraichirBarres(); dessinerGrille(); },
    }, c.name)));
}

function barreDossiers() {
  const wrap = h('div', { class: 'c22-dossiers' });
  if (recherche.trim()) {
    wrap.append(h('span', { class: 'muted' }, `${produitsVisibles().length} résultat(s) dans toute la carte`));
    return wrap;
  }
  const dossiers = famId ? childFolders(famId).filter((f) => deepProducts(f.id).length) : [];
  if (!dossiers.length) return wrap;
  const chip = (id, label) => h('button', {
    class: `chip ${dossierId === id ? 'active' : ''}`,
    onclick: () => { dossierId = id; rafraichirBarres(); dessinerGrille(); },
  }, label);
  wrap.append(chip(null, 'Tout'), ...dossiers.map((f) => chip(f.id, f.name)));
  return wrap;
}

function rafraichirBarres() {
  const droite = root.querySelector('.c22-right');
  droite.replaceChild(barreFamilles(), droite.querySelector('.c22-fams'));
  droite.replaceChild(barreDossiers(), droite.querySelector('.c22-dossiers'));
  // Le champ de recherche garde le clavier ouvert pendant la frappe.
  if (recherche) { const i = droite.querySelector('.c22-search'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
}

// ── Touches ──────────────────────────────────────────────────
function dessinerGrille() {
  clear(gridEl);
  const prods = produitsVisibles();
  if (!prods.length) {
    gridEl.append(h('div', { class: 'empty' }, h('div', { class: 'big' }, 'Rien ici'),
      h('div', {}, recherche ? 'Aucun produit ne correspond.' : 'Cette famille est vide.')));
    return;
  }
  for (const p of prods) gridEl.append(touche(p));
}

function touche(p) {
  const off = p.available === false;
  const n = qteDans(p);
  const formats = p.variants || [];
  const fractionne = formats.length >= 2 && formats.length <= 3 && !off;
  const el = h('div', {
    class: `c22-tile ${off ? 'off' : ''}`, style: tileStyle(catColor(p.categoryId)), dataset: { pid: p.id },
  },
    n ? h('span', { class: 'c22-badge' }, String(n)) : null,
    fractionne
      ? [h('div', { class: 'c22-nm' }, p.name),
        h('div', { class: 'c22-vars' }, formats.map((v) => h('button', {
          class: 'c22-var', onclick: () => toucher(p, v),
        }, h('small', {}, v.label || '—'), h('b', {}, prix(v.price)))))]
      : h('button', {
        class: 'c22-one', disabled: off,
        onclick: () => (formats.length > 3 ? choisirFormat(p) : toucher(p, formats[0])),
      },
      h('span', { class: 'c22-nm' }, p.name),
      h('span', { class: 'c22-foot' },
        h('small', {}, off ? 'Rupture' : formats.length > 3 ? `${formats.length} formats` : servedGroups(p).length ? 'au choix' : (formats[0]?.label || '')),
        h('b', {}, formats.length > 3 ? `dès ${prix(Math.min(...formats.map((v) => v.price)))}` : prix(formats[0]?.price)))));
  return el;
}

const prix = (x) => money(x).replace(/,00\s/, ' ');

function rafraichirTouche(p) {
  const ancien = gridEl.querySelector(`[data-pid="${CSS.escape(p.id)}"]`);
  if (ancien) ancien.replaceWith(touche(p));
}

// ── Ajout ────────────────────────────────────────────────────
function toucher(p, variant) {
  const groupes = servedGroups(p);
  if (groupes.length) ouvrirChoix(p, variant, groupes);
  else ajouter(p, variant, []);
}

function ajouter(p, variant, options) {
  const avant = selection.map((it) => ({ ...it }));
  const key = optionsKey(options);
  let item = selection.find((it) => it.productId === p.id && it.variantLabel === variant.label
    && optionsKey(it.options) === key && !it.note);
  if (item) item.qty += 1;
  else { item = makeItem(p, variant, options); selection.push(item); }
  dernier = { avant, label: `${p.name}${variant.label ? ' ' + variant.label : ''}${options.length ? ' · ' + options.map(optionLabel).join(', ') : ''}` };
  eclair = item;
  fermerChoix();
  dessinerTicket();
  rafraichirTouche(p);
  montrerAnnuler(`Ajouté : ${dernier.label}`);
}

// Plus de trois formats (rare : une bouteille, un vin) : le panneau d'abord.
function choisirFormat(p) {
  ouvrirPanneau(p.name, 'Quel format ?', '', p.variants.map((v) => ({
    label: v.label || '—', sous: prix(v.price), onclick: () => toucher(p, v),
  })));
}

// ── Panneau des sous-choix ───────────────────────────────────
// Un groupe à choix unique : un appui choisit et passe au suivant. Un groupe à
// plusieurs choix ou compté (2 softs offerts) : on coche puis « Valider ».
// Un groupe facultatif a toujours « Passer ».
function ouvrirChoix(p, variant, groupes) {
  const pris = [];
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
        // Un compte atteint passe tout seul à la suite.
        if (g.count && poids() === g.count) suivant();
        else valider.disabled = !ok();
      },
    }));
    const ok = () => (g.count ? poids() === g.count : !g.required || poids() > 0);
    const valider = h('button', { class: 'btn btn-primary', disabled: true, onclick: suivant }, 'Valider');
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
    h('div', { class: 'c22-sheet-q' }, question),
    h('div', { class: 'c22-choices' }, choix.map((c) => {
      const b = h('button', { class: 'c22-choice', onclick: () => c.onclick(b) },
        h('span', {}, c.label), c.sous ? h('small', {}, c.sous) : null, h('span', { class: 'q' }));
      return b;
    })));
  sheetEl.hidden = false;
}

function fermerChoix() { sheetEl.hidden = true; clear(sheetEl); }

// ── Annuler ──────────────────────────────────────────────────
function montrerAnnuler(texte) {
  clear(undoEl);
  undoEl.append(h('span', {}, texte),
    dernier ? h('button', { class: 'btn btn-sm', onclick: annuler }, 'Annuler') : null);
  undoEl.hidden = false;
  clearTimeout(annulerTimer);
  annulerTimer = setTimeout(() => { undoEl.hidden = true; eclair = null; dernier = null; dessinerTicket(); }, 2800);
}

function annuler() {
  if (!dernier) return;
  selection = dernier.avant;
  dernier = null; eclair = null;
  clearTimeout(annulerTimer);
  undoEl.hidden = true;
  dessinerTicket();
  dessinerGrille();
}

// ── Ticket (gauche) ──────────────────────────────────────────
function dessinerTicket() {
  clear(ticketEl);
  const n = selection.reduce((s, it) => s + it.qty, 0);
  ticketEl.append(h('div', { class: 'ticket-head' },
    h('div', {}, h('div', { class: 't-num' }, 'Comptoir'),
      h('div', { class: 't-sub' }, n ? `${n} article${n > 1 ? 's' : ''}` : 'Touche un produit à droite'))));

  const lines = h('div', { class: 'ticket-lines' });
  if (!selection.length) lines.append(h('div', { class: 'empty' }, h('div', { class: 'big' }, 'Ticket vide'), h('div', { class: 'muted' }, 'Chaque appui arrive ici tout de suite.')));
  for (const it of selection) lines.append(ligne(it));
  ticketEl.append(lines);

  const total = selection.reduce((s, it) => s + lineTotal(it), 0);
  ticketEl.append(h('div', { class: 'ticket-foot' },
    h('div', { class: 'row' },
      h('button', { class: 'btn btn-send-inline', style: 'flex:2', disabled: !selection.length, onclick: imprimer }, `🖨 Imprimer · ${unsentCount(selection)}`),
      h('button', { class: 'btn btn-ghost', disabled: !selection.length, onclick: () => { selection = []; dessinerTicket(); dessinerGrille(); } }, 'Vider')),
    h('button', { class: 'btn btn-pay', disabled: !selection.length, onclick: versTable },
      h('span', { class: 'lbl' }, 'Envoyer vers une table'), h('span', { class: 'val' }, money(total)))));
}

function ligne(it) {
  const opts = (it.options || []).map(optionLabel).join(' · ');
  const bouger = (d) => {
    it.qty = Math.max(0, it.qty + d);
    if (!it.qty) selection = selection.filter((x) => x !== it);
    dessinerTicket();
    const p = state.products.find((x) => x.id === it.productId);
    if (p) rafraichirTouche(p);
  };
  return h('div', { class: `tk-line ${it === eclair ? 'c22-flash' : ''}` },
    h('div', { style: 'min-width:0' },
      h('span', { class: 'nm' }, it.name),
      it.variantLabel ? h('span', { class: 'vr' }, '  ' + it.variantLabel) : null,
      opts ? h('div', { class: 'opt' }, opts) : null),
    h('div', { class: 'price' }, money(lineTotal(it))),
    h('div', { style: 'grid-column:1/-1; display:flex; justify-content:space-between; align-items:center; margin-top:6px' },
      h('div', { class: 'qty' },
        h('button', { onclick: () => bouger(-1) }, '−'),
        h('span', { class: 'n' }, it.qty),
        h('button', { onclick: () => bouger(+1) }, '＋')),
      h('div', { class: 'faint', style: 'font-size:12px' }, `${money(lineUnit(it))}/u`)));
}

// ── Imprimer / envoyer ───────────────────────────────────────
async function imprimer() {
  const ticket = await printTicket(selection, { place: 'Comptoir' });
  if (!ticket) { toast('Rien à imprimer'); return; }
  selection = [];
  dernier = null;
  dessinerTicket();
  dessinerGrille();
  montrerAnnuler(`Bon #${ticket.num} imprimé${hasCuisineLines(ticket) ? ' · cuisine prévenue' : ''}`);
}

// Le choix de la table s'ouvre à la place des touches : les tables occupées
// montrent leur addition, on y ajoute sans passer par la salle.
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
  emit('orders');   // redessine l'écran (app.js) : ticket vide, pastilles remises à zéro
  toast(`Envoyé vers la table ${tableLabel(t)}`);
}
