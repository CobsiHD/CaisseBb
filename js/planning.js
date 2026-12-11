// planning.js — le planning de l'équipe du 22, semaine par semaine.
//
// D'après l'affiche que le 22 imprimait : une ligne par personne, une case par
// jour, l'horaire et les heures comptées. La caisse fait les comptes : pause
// déduite (prise de poste à 16h45 → 45 min, à 18h → 30 min, après → rien),
// total de la semaine comparé au contrat, nombre de personnes au bar chaque soir.
//
// Stockage : deux réglages synchronisés (table `settings`, donc tous les iPads
// et le serveur, sans nouvelle table ni mise à jour du serveur) :
//   • `equipe-22`   — [{ id, name, type: 'staff'|'extra'|'essai', ctr, boss, color }]
//   • `planning-22` — { 'AAAA-MM-JJ' (lundi): { idPersonne: [7 cases] } }
// Une case : null (vide) · { k: 'repos' } · { k: 'voiron' } ·
//            { k: 'shift', s: minutes, e: minutes, bb?: true } (bb = au Bluebird).
// Le planning est réécrit d'un bloc : c'est le gérant qui le tient, depuis un
// seul iPad à la fois ; le dernier enregistré l'emporte.
import { state } from './state.js';
import { h, clear, toast } from './ui.js';
import * as store from './store.js';
import { requirePin } from './app.js';

const EQUIPE = 'equipe-22';
const PLANNING = 'planning-22';
const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const COULEURS = ['#EC93A6', '#F0C95A', '#F2986A', '#8DB8F2', '#5CC8A8', '#B9D86E', '#A9D4E8', '#C9A8F2', '#E8D27A'];
const TYPES = { staff: ['Staff', 'sous contrat'], extra: ['Extra', 'à l’heure'], essai: ['Essai', 'à l’essai'] };

// L'affiche d'origine : l'équipe et sa semaine type, posées au premier usage.
const R = { k: 'repos' }, V = { k: 'voiron' };
const S1645 = { k: 'shift', s: 1005, e: 90 }, S18 = { k: 'shift', s: 1080, e: 90 }, S1930 = { k: 'shift', s: 1170, e: 90 };
const EQUIPE_INITIALE = [
  { id: 'klejdi', name: 'Klejdi', type: 'staff', ctr: 39, boss: true, color: '#EC93A6' },
  { id: 'lucy', name: 'Lucy', type: 'staff', ctr: 39, color: '#F0C95A' },
  { id: 'petit-clem', name: 'Petit Clem', type: 'staff', ctr: 39, color: '#F2986A' },
  { id: 'dams', name: 'Dams', type: 'staff', ctr: 39, color: '#8DB8F2' },
  { id: 'mael', name: 'Mael', type: 'staff', ctr: 39, color: '#5CC8A8' },
];
const SEMAINE_TYPE = {
  klejdi: [R, S1645, S1645, S1645, S1645, S18, R],
  lucy: [S18, R, R, S1645, S1645, S1645, S1645],
  'petit-clem': [R, S1645, S1645, S1645, S18, { ...S1645, bb: true }, R],
  dams: [R, S1930, S1930, S18, V, V, R],
  mael: [S1645, R, R, S1645, S1645, S1645, S18],
};

// ── Dates ────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (k) => { const [y, m, j] = k.split('-').map(Number); return new Date(y, m - 1, j, 12); };
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const lundiDe = (d) => { const x = new Date(d); x.setHours(12, 0, 0, 0); return addDays(x, -((x.getDay() + 6) % 7)); };
/** Le jour de service : avant 6 h, la nuit appartient encore à la veille. */
const jourDeService = (now = Date.now()) => { const d = new Date(now); if (d.getHours() < 6) d.setDate(d.getDate() - 1); d.setHours(12, 0, 0, 0); return d; };

// ── Modèle ───────────────────────────────────────────────────
export function equipe() {
  const e = state.settings[EQUIPE];
  return Array.isArray(e) && e.length ? e : EQUIPE_INITIALE;
}
function planning() {
  const p = state.settings[PLANNING];
  if (p && typeof p === 'object') return p;
  // Premier usage : la semaine en cours reprend l'affiche.
  return { [ymd(lundiDe(jourDeService()))]: SEMAINE_TYPE };
}
const semaine = (cle) => planning()[cle] || {};
const casesDe = (cle, id) => { const c = semaine(cle)[id]; return Array.isArray(c) && c.length === 7 ? c : [null, null, null, null, null, null, null]; };

async function enregistrer(equipeNouv, planNouv) {
  if (equipeNouv) { state.settings[EQUIPE] = equipeNouv; await store.setSetting(EQUIPE, equipeNouv); }
  if (planNouv) { state.settings[PLANNING] = planNouv; await store.setSetting(PLANNING, planNouv); }
}

export const pause = (c) => (c.s <= 1005 ? 45 : c.s <= 1080 ? 30 : 0);
/** Minutes comptées d'une case. */
export function minutes(c) {
  if (!c || c.k === 'repos') return 0;
  if (c.k === 'voiron') return 600;
  let d = c.e - c.s; if (d <= 0) d += 1440;
  return Math.max(0, d - pause(c));
}
const hm = (m) => { m = ((m % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}h${m % 60 ? pad(m % 60) : ''}`; };
const duree = (m) => `${Math.floor(m / 60)} h${m % 60 ? ' ' + pad(m % 60) : ''}`;
const couleur = (c) => (!c ? null : c.k === 'repos' ? '#EC93A6' : c.k === 'voiron' ? '#F0B94A'
  : c.s <= 1005 ? '#5CC8A8' : c.s <= 1080 ? '#8DB8F2' : '#C9A8F2');

/** Qui travaille au 22 ce jour-là (le ménage s'en sert pour « Qui coche ? »). */
export function equipeDuJour(date) {
  const cle = ymd(lundiDe(date));
  const i = (date.getDay() + 6) % 7;
  return equipe().filter((p) => { const c = casesDe(cle, p.id)[i]; return c && c.k === 'shift' && !c.bb; });
}

// ── Vue ──────────────────────────────────────────────────────
let lundi = null;          // semaine affichée (AAAA-MM-JJ)
let deverrouilleJusqua = 0;
let panneau = null;        // { kind: 'case', pid, d } | { kind: 'personne', pid } | { kind: 'nouveau', brouillon }
let racine = null;

const modifiable = () => Date.now() < deverrouilleJusqua;
async function deverrouiller() {
  if (modifiable()) return true;
  if (state.settings.pin && !(await requirePin('Modifier le planning'))) return false;
  deverrouilleJusqua = Date.now() + 15 * 60 * 1000;
  return true;
}

export function renderPlanning(container) {
  racine = container;
  if (!lundi) lundi = ymd(lundiDe(jourDeService()));
  dessiner();
}

function dessiner() {
  const container = racine;
  clear(container);
  const jours = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(parse(lundi), i));
  const auj = ymd(jourDeService());
  const fin = jours[6];
  const titre = `Semaine du ${jours[0].getDate()} ${MOIS[jours[0].getMonth()]} au ${fin.getDate()} ${MOIS[fin.getMonth()]}`;
  const changerSemaine = (n) => { lundi = ymd(addDays(parse(lundi), 7 * n)); panneau = null; dessiner(); };

  const bar = h('div', { class: 'viewbar' },
    h('h2', {}, 'Planning'),
    h('button', { class: 'btn btn-sm', 'aria-label': 'Semaine précédente', onclick: () => changerSemaine(-1) }, '‹'),
    h('div', { class: 'pl-titre' }, titre),
    h('button', { class: 'btn btn-sm', 'aria-label': 'Semaine suivante', onclick: () => changerSemaine(1) }, '›'),
    lundi !== ymd(lundiDe(jourDeService())) ? h('button', { class: 'chip', onclick: () => { lundi = ymd(lundiDe(jourDeService())); dessiner(); } }, 'Cette semaine') : null,
    h('div', { class: 'spacer' }),
    h('button', { class: 'btn btn-sm btn-ghost', onclick: reprendre }, 'Reprendre la semaine d’avant'),
    h('button', { class: 'btn btn-sm btn-ghost', onclick: () => imprimer(jours, titre) }, '🖨 Affiche'),
    h('button', { class: `btn btn-sm ${modifiable() ? 'btn-primary' : ''}`, onclick: async () => {
      if (modifiable()) { deverrouilleJusqua = 0; panneau = null; dessiner(); return; }
      if (await deverrouiller()) dessiner();
    } }, modifiable() ? '✓ Terminer' : '🔒 Modifier'));

  const grille = h('div', { class: 'pl-grid' });
  grille.append(h('div', { class: 'pl-h pl-h-nom' }, 'L’équipe'));
  jours.forEach((d, i) => grille.append(h('div', { class: `pl-h ${ymd(d) === auj ? 'auj' : ''}` }, `${JOURS[i].slice(0, 3)}. ${d.getDate()}`)));
  grille.append(h('div', { class: 'pl-h' }, 'Semaine'));

  for (const p of equipe()) {
    const cases = casesDe(lundi, p.id);
    grille.append(h('button', { class: `pl-nom ${panneau?.pid === p.id && panneau.kind === 'personne' ? 'on' : ''}`, onclick: () => ouvrir({ kind: 'personne', pid: p.id }) },
      h('span', { class: 'pl-av', style: `background:${p.color}` }, (p.name[0] || '?').toUpperCase()),
      h('span', { class: 'pl-nom-txt' }, h('b', {}, p.name),
        h('small', { class: `pl-type-${p.type}` }, p.type === 'staff' ? `${p.boss ? 'Boss · ' : ''}${p.ctr} h` : TYPES[p.type][0]))));
    cases.forEach((c, i) => grille.append(caseEl(p, c, i)));
    const tot = cases.reduce((s, c) => s + minutes(c), 0);
    const ctr = p.type === 'staff' ? p.ctr * 60 : 0;
    const etat = !ctr ? 'libre' : tot === ctr ? 'ok' : tot > ctr ? 'trop' : 'manque';
    grille.append(h('div', { class: `pl-total ${etat}` },
      h('b', {}, duree(tot)),
      ctr ? h('span', { class: 'pl-jauge' }, h('i', { style: `width:${Math.min(100, Math.round((tot / ctr) * 100))}%` })) : null,
      h('small', {}, !ctr ? (tot ? 'à déclarer' : '—') : etat === 'ok' ? 'contrat tenu' : etat === 'trop' ? `+${duree(tot - ctr)}` : `${duree(ctr - tot)} manquantes`)));
  }

  grille.append(h('button', { class: 'pl-ajout', onclick: () => ouvrir({ kind: 'nouveau', brouillon: { name: '', type: 'extra', ctr: 35 } }) }, '＋ Ajouter un staff, un extra ou un essai'));

  grille.append(h('div', { class: 'pl-h pl-h-nom' }, 'Au bar le soir'));
  let total = 0;
  jours.forEach((_, i) => {
    const n = equipe().filter((p) => { const c = casesDe(lundi, p.id)[i]; return c && c.k === 'shift' && !c.bb; }).length;
    grille.append(h('div', { class: `pl-compte ${n < 3 ? 'peu' : ''}` }, n < 3 ? `${n} seulement` : `${n} au bar`));
  });
  for (const p of equipe()) total += casesDe(lundi, p.id).reduce((s, c) => s + minutes(c), 0);
  grille.append(h('div', { class: 'pl-h' }, `${Math.round(total / 60)} h`));

  const legende = h('div', { class: 'pl-legende' },
    [['16h45', '#5CC8A8'], ['18h', '#8DB8F2'], ['19h30', '#C9A8F2'], ['Voiron', '#F0B94A'], ['Repos', '#EC93A6']]
      .map(([t, c]) => h('span', { style: `background:${c}` }, t)),
    h('span', { class: 'pl-regle' }, 'Pauses déduites seules : prise de poste à 16h45 → 45 min · à 18h → 30 min. Chaque samedi, une personne fait son service au Bluebird (rotation : Lucy, Clem, Mael, Klejdi).'));

  container.append(h('div', { class: 'pl-screen' }, bar,
    h('div', { class: 'pl-body' }, h('div', { class: 'pl-scroll' }, grille, legende), panneau ? dessinerPanneau() : null)));
}

function caseEl(p, c, i) {
  const on = panneau?.kind === 'case' && panneau.pid === p.id && panneau.d === i;
  const col = couleur(c);
  const txt = !c ? ['+', ''] : c.k === 'repos' ? ['Repos', ''] : c.k === 'voiron' ? ['Voiron', '10 h'] : [`${hm(c.s)}–${hm(c.e)}`, duree(minutes(c))];
  return h('button', {
    class: `pl-case ${c ? '' : 'vide'} ${on ? 'on' : ''}`, style: col ? `background:${col}` : '',
    'aria-label': `${p.name}, ${JOURS[i]} : ${c ? txt[0] : 'vide'}`,
    onclick: async () => { if (await deverrouiller()) ouvrir({ kind: 'case', pid: p.id, d: i }); },
  }, h('b', {}, txt[0]), txt[1] ? h('small', {}, txt[1]) : null, c?.bb ? h('span', { class: 'pl-bb' }, 'BLUEBIRD') : null);
}

async function ouvrir(p) {
  if (p.kind !== 'case' && !(await deverrouiller())) return;
  panneau = p; dessiner();
}

// ── Panneau de droite ────────────────────────────────────────
function dessinerPanneau() {
  const fermer = h('button', { class: 'btn btn-sm btn-ghost', onclick: () => { panneau = null; dessiner(); } }, 'Fermer');
  if (panneau.kind === 'case') return panneauCase(fermer);
  return panneauPersonne(fermer);
}

async function poserCase(pid, d, cell, avancer) {
  const plan = structuredClone(planning());
  const sem = plan[lundi] || (plan[lundi] = {});
  const cases = (sem[pid] || [null, null, null, null, null, null, null]).slice();
  cases[d] = cell;
  sem[pid] = cases;
  await enregistrer(null, plan);
  if (avancer && d < 6) panneau = { kind: 'case', pid, d: d + 1 };
  dessiner();
}

function panneauCase(fermer) {
  const { pid, d } = panneau;
  const p = equipe().find((x) => x.id === pid);
  if (!p) { panneau = null; return null; }
  const c = casesDe(lundi, pid)[d];
  const shift = c?.k === 'shift' ? c : null;
  const presets = [['16h45', '→ 1h30 · 8 h', S1645], ['18h', '→ 1h30 · 7 h', S18], ['19h30', '→ 1h30 · 6 h', S1930],
    ['Voiron', 'journée · 10 h', V], ['Repos', 'jour off', R], ['Vider', 'case vide', null]];
  const meme = (a, b) => (!a && !b) || (a && b && a.k === b.k && a.s === b.s && a.e === b.e);
  const regler = (champ, delta) => {
    const base = shift || S18;
    poserCase(pid, d, { ...base, [champ]: (base[champ] + delta + 1440) % 1440 }, false);
  };
  const ligneHeure = (label, champ) => h('div', { class: 'pl-pas' },
    h('span', {}, label),
    h('button', { class: 'btn btn-sm', 'aria-label': `${label} plus tôt`, onclick: () => regler(champ, -15) }, '−'),
    h('b', {}, shift ? hm(shift[champ]) : '—'),
    h('button', { class: 'btn btn-sm', 'aria-label': `${label} plus tard`, onclick: () => regler(champ, 15) }, '＋'));
  return h('aside', { class: 'pl-panel' },
    h('div', { class: 'pl-panel-head' }, h('div', {}, h('h3', {}, `${p.name} · ${JOURS[d]}`),
      h('div', { class: 'muted' }, 'Un choix remplit la case et passe au jour suivant.')), fermer),
    h('div', { class: 'pl-presets' }, presets.map(([n, s, cell]) => h('button', {
      class: `pl-preset ${meme(c && { k: c.k, s: c.s, e: c.e }, cell) ? 'on' : ''}`, style: cell ? `background:${couleur(cell)}` : '',
      onclick: () => poserCase(pid, d, cell ? { ...cell } : null, true),
    }, h('b', {}, n), h('small', {}, s)))),
    h('div', { class: 'eyebrow' }, 'Horaire sur mesure'),
    ligneHeure('Arrivée', 's'), ligneHeure('Départ', 'e'),
    h('div', { class: 'pl-calc' }, shift
      ? `Présence ${duree(minutes(shift) + pause(shift))} − pause ${pause(shift)} min = ${duree(minutes(shift))} comptées`
      : c?.k === 'voiron' ? 'Voiron compte pour 10 h.' : 'Choisis un horaire, ou règle-le au quart d’heure.'),
    shift ? h('label', { class: 'switch' },
      h('input', { type: 'checkbox', checked: !!shift.bb, onchange: (e) => poserCase(pid, d, { ...shift, bb: e.target.checked || undefined }, false) }),
      h('span', { class: 'track' }), h('span', { class: 'muted' }, 'Service au Bluebird ce jour-là')) : null);
}

function panneauPersonne(fermer) {
  const nouveau = panneau.kind === 'nouveau';
  const p = nouveau ? panneau.brouillon : equipe().find((x) => x.id === panneau.pid);
  if (!p) { panneau = null; return null; }
  const maj = async (patch) => {
    if (nouveau) { panneau.brouillon = { ...p, ...patch }; dessiner(); return; }
    await enregistrer(equipe().map((x) => (x.id === p.id ? { ...x, ...patch } : x)));
    dessiner();
  };
  const nom = h('input', { class: 'input', value: p.name, placeholder: 'Prénom', 'aria-label': 'Prénom',
    onchange: (e) => maj({ name: e.target.value.trim() }) });
  if (nouveau) nom.oninput = (e) => { panneau.brouillon.name = e.target.value; };
  return h('aside', { class: 'pl-panel' },
    h('div', { class: 'pl-panel-head' }, h('h3', {}, nouveau ? 'Ajouter au planning' : p.name), fermer),
    h('div', { class: 'field' }, h('label', {}, 'Prénom'), nom),
    h('div', { class: 'field' }, h('label', {}, 'Statut'),
      h('div', { class: 'pl-types' }, Object.entries(TYPES).map(([k, [n, s]]) => h('button', {
        class: `pl-type ${p.type === k ? 'on' : ''}`, onclick: () => { if (nouveau) panneau.brouillon.name = nom.value; maj({ type: k }); },
      }, h('b', {}, n), h('small', {}, s))))),
    p.type === 'staff' ? h('div', { class: 'pl-pas' },
      h('span', {}, 'Contrat'),
      h('button', { class: 'btn btn-sm', onclick: () => maj({ ctr: Math.max(1, p.ctr - 1) }) }, '−'),
      h('b', {}, `${p.ctr} h`),
      h('button', { class: 'btn btn-sm', onclick: () => maj({ ctr: Math.min(48, p.ctr + 1) }) }, '＋')) : null,
    h('div', { class: 'muted', style: 'font-size:13px' }, p.type === 'staff' ? 'Ses heures de la semaine sont comparées à son contrat.'
      : p.type === 'extra' ? 'Pas de contrat : ses heures sont comptées pour être déclarées.' : 'Soirée d’essai : comptée à part, à valider ou à retirer ensuite.'),
    h('div', { class: 'spacer' }),
    nouveau
      ? h('button', { class: 'btn btn-primary', onclick: async () => {
        const name = nom.value.trim();
        if (!name) { toast('Le prénom est requis'); return; }
        const liste = equipe();
        const id = `${name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}`;
        await enregistrer([...liste, { id, name, type: p.type, ctr: p.ctr, color: COULEURS[liste.length % COULEURS.length] }]);
        panneau = null; dessiner();
        toast(`${name} ajouté : touche ses cases pour le placer`);
      } }, 'Ajouter au planning')
      : h('button', { class: 'btn btn-danger', onclick: async () => {
        const avant = equipe();
        await enregistrer(avant.filter((x) => x.id !== p.id));
        panneau = null; dessiner();
        toast(`${p.name} retiré du planning`);
      } }, p.type === 'staff' ? 'Retirer de l’équipe' : 'Retirer du planning'));
}

// ── Actions ──────────────────────────────────────────────────
async function reprendre() {
  if (!(await deverrouiller())) return;
  const avant = ymd(addDays(parse(lundi), -7));
  const plan = structuredClone(planning());
  if (!plan[avant]) { toast('Rien la semaine d’avant'); return; }
  // Les horaires reviennent ; le samedi au Bluebird, lui, tourne : on le retire.
  plan[lundi] = Object.fromEntries(Object.entries(plan[avant]).map(([id, cases]) =>
    [id, cases.map((c) => (c && c.bb ? (({ bb, ...r }) => r)(c) : c))]));
  await enregistrer(null, plan);
  dessiner();
  toast('Semaine d’avant reprise : à ajuster');
}

// L'affiche : une page A4 paysage, comme celle d'avant, imprimée par AirPrint.
function imprimer(jours, titre) {
  const lignes = equipe().map((p) => {
    const cases = casesDe(lundi, p.id);
    const tot = cases.reduce((s, c) => s + minutes(c), 0);
    return h('tr', {},
      h('th', {}, p.name, h('small', {}, p.type === 'staff' ? `${p.ctr} h` : TYPES[p.type][0])),
      cases.map((c) => h('td', { class: c?.k || 'vide' },
        !c ? '' : c.k === 'repos' ? 'REPOS' : c.k === 'voiron' ? ['VOIRON', h('small', {}, '10')]
          : [`${hm(c.s)}-${hm(c.e)}`.toUpperCase(), h('small', {}, c.bb ? 'BLUEBIRD' : String(Math.round(minutes(c) / 60)))])),
      h('td', { class: 'tot' }, duree(tot)));
  });
  const page = h('div', { id: 'pl-print' },
    h('h1', {}, `Le 22 · ${titre}`),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'L’équipe'), jours.map((d, i) => h('th', {}, JOURS[i])), h('th', {}, 'Total'))),
      h('tbody', {}, lignes)),
    h('p', {}, 'Chaque samedi, une personne effectue l’intégralité de son service au Bluebird. Rotation : Lucy, Clem, Mael, Klejdi.'),
    h('p', {}, 'Pause : prise de poste à 16h45 = 45 min ; prise de poste à 18h = 30 min.'));
  document.body.append(page);
  document.body.classList.add('pl-printing');
  const fini = () => { document.body.classList.remove('pl-printing'); page.remove(); window.removeEventListener('afterprint', fini); };
  window.addEventListener('afterprint', fini);
  setTimeout(() => { window.print(); setTimeout(fini, 1000); }, 50);
}
