// mobile/shell.js — coque de l'interface téléphone (portrait 9/16).
//
// L'iPad garde son écran paysage à deux colonnes ; le téléphone reçoit une
// interface à part : barre d'onglets en bas (à portée du pouce), une seule
// colonne, et les listes/tuiles qui défilent au lieu d'être paginées.
import { h, clear } from '../ui.js';
import { tabAllowed } from '../profile.js';
import { uiPref, setUiPref } from '../uimode.js';

// ── Feuille du bas générique ─────────────────────────────────
// Utilisée pour les menus secondaires. Renvoie { close }.
export function sheet({ title, body, dismissible = true } = {}) {
  const panel = h('div', { class: 'm-sheet' },
    h('div', { class: 'm-sheet-grab' }),
    title ? h('div', { class: 'm-sheet-title' }, title) : null,
    h('div', { class: 'm-sheet-body' }, body));
  const layer = h('div', { class: 'm-sheet-layer' }, panel);
  document.body.append(layer);
  requestAnimationFrame(() => layer.classList.add('on'));

  const close = () => {
    layer.classList.remove('on');
    setTimeout(() => layer.remove(), 200);
  };
  if (dismissible) {
    layer.addEventListener('click', (e) => { if (e.target === layer) close(); });
    panel.querySelector('.m-sheet-grab').addEventListener('click', close);
  }
  return { close, panel };
}

// ── Sélecteur d'interface ────────────────────────────────────
// Présent dans la feuille « Plus » du téléphone ET dans les Réglages (⚙), qui
// sont la seule porte d'entrée côté iPad : sans ça, passer en mode iPad
// depuis un téléphone serait irréversible.
const UI_MODES = [
  ['auto',  'Auto',      'selon la taille de l\'écran'],
  ['phone', 'Téléphone', 'une colonne, onglets en bas'],
  ['pad',   'iPad',      'deux colonnes, plan de salle'],
];

export function uiModeSelector() {
  const row = h('div', { class: 'm-seg' });
  UI_MODES.forEach(([v, label]) => row.append(h('button', {
    class: `chip ${uiPref() === v ? 'active' : ''}`,
    title: UI_MODES.find((m) => m[0] === v)[2],
    onclick: () => { setUiPref(v); location.reload(); },
  }, label)));
  return row;
}

// ── Barre d'onglets du bas ───────────────────────────────────
// 5 entrées maximum : au-delà les cibles deviennent trop étroites au pouce.
// Ménage, Produits, Tableau de bord et Réglages passent par « Plus ».
const NAV = [
  { view: 'floor',   label: 'Salle',    icon: '🪑' },
  { view: 'home',    label: 'Comptoir', icon: '🍸' },
  { view: 'cuisine', label: 'Cuisine',  icon: '🍳' },
  { view: 'menu',    label: 'Carte',    icon: '📖' },
  { view: '__more',  label: 'Plus',     icon: '⋯'  },
];

const MORE = [
  { view: 'menage',    label: 'Ménage',         icon: '🧽' },
  { view: 'planning',  label: 'Planning',       icon: '🗓' },
  { view: 'catalog',   label: 'Produits',       icon: '🏷' },
  { view: 'dashboard', label: 'Tableau de bord', icon: '📊' },
];

/** Les entrées de « Plus » que le profil de cet appareil autorise. */
const moreAllowed = () => MORE.filter((m) => tabAllowed(m.view));

// `navigate` et `openSettings` sont injectés par app.js : la coque ne connaît
// pas le routeur, elle ne fait que l'appeler (pas d'import circulaire).
export function mountMobileShell({ navigate, openSettings, tuto }) {
  document.body.classList.add('mobile');

  const nav = document.getElementById('m-nav');
  clear(nav);
  nav.hidden = false;

  // Le profil de l'appareil peut masquer des onglets ; « Plus » reste toujours
  // là, c'est le seul chemin vers les Réglages (donc vers le changement de profil).
  NAV.filter((n) => n.view === '__more' || tabAllowed(n.view)).forEach((n) => {
    // Classe `tab` + data-view : navigate() et la pastille Cuisine de app.js
    // marquent l'onglet actif sans rien savoir de cette barre.
    const btn = h('button', {
      class: n.view === '__more' ? 'm-tab' : 'm-tab tab',
      dataset: n.view === '__more' ? {} : { view: n.view },
      onclick: () => (n.view === '__more' ? openMore({ navigate, openSettings, tuto }) : navigate(n.view)),
    },
      h('span', { class: 'm-tab-ico' }, n.icon),
      h('span', { class: 'm-tab-lbl' }, n.label));
    nav.append(btn);
  });
}

function openMore({ navigate, openSettings, tuto }) {
  const body = h('div', { class: 'm-more' });
  const s = sheet({ title: 'Plus', body });

  moreAllowed().forEach((m) => body.append(
    h('button', { class: 'm-more-row', onclick: () => { s.close(); navigate(m.view); } },
      h('span', { class: 'm-more-ico' }, m.icon), h('span', {}, m.label), h('span', { class: 'm-more-chev' }, '›'))));

  body.append(h('button', { class: 'm-more-row', onclick: () => { s.close(); navigate('tutos'); } },
    h('span', { class: 'm-more-ico' }, '🎬'), h('span', {}, 'Tutos vidéo'), h('span', { class: 'm-more-chev' }, '›')));

  body.append(h('button', { class: 'm-more-row', onclick: () => { s.close(); openSettings(); } },
    h('span', { class: 'm-more-ico' }, '⚙'), h('span', {}, 'Réglages'), h('span', { class: 'm-more-chev' }, '›')));

  // Le mode débutant se bascule d'une touche : c'est souvent le premier geste
  // d'un nouveau, et il n'a pas à chercher l'interrupteur dans les Réglages.
  if (tuto) body.append(h('button', { class: 'm-more-row', onclick: () => { s.close(); tuto.setTutoOn(!tuto.tutoOn()); } },
    h('span', { class: 'm-more-ico' }, '🎓'),
    h('span', {}, tuto.tutoOn() ? 'Mode débutant · activé' : 'Mode débutant'),
    h('span', { class: 'm-more-chev' }, tuto.tutoOn() ? 'Éteindre' : 'Allumer')));
  if (tuto?.tutoOn()) body.append(h('button', { class: 'm-more-row', onclick: () => { s.close(); tuto.startParcours(); } },
    h('span', { class: 'm-more-ico' }, '▶'), h('span', {}, 'Visite guidée complète'), h('span', { class: 'm-more-chev' }, '›')));

  body.append(h('div', { class: 'm-more-sep' }, 'Interface'));
  body.append(uiModeSelector());
}
