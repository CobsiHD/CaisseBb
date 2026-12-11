// profile.js — le profil de CET appareil : « Bluebird » ou « Le 22 ».
//
// Il vit en localStorage, jamais dans la table `settings` : celle-ci est
// synchronisée entre les iPads, et le profil du 22 se propagerait au bar entier.
// Même principe que la bascule téléphone/iPad (voir mobile/shell.js).
//
// Ce que le profil change :
//   • les onglets visibles sur cet appareil (téléphone et iPad peuvent
//     différer : le 22 fait sa salle sur iPad, pas sur téléphone) ;
//   • les familles proposées sur les pavés de touches.
// Tout ce qui reste visible est envoyable et imprimable : les droits découlent
// de ce qu'on voit, il n'y a pas de seconde règle cachée.
import { state } from './state.js';
import { isMobileUI } from './uimode.js';
import { rootOf } from './dossiers.js';

const KEY = 'bb-profile';

export const PROFILES = [
  {
    id: 'bluebird',
    label: 'Bluebird',
    hint: 'Tous les onglets, toutes les familles du Bluebird.',
    // null = aucun filtrage.
    // Le planning est celui de l'équipe du 22 : le Bluebird ne le montre pas.
    tabs: ['home', 'floor', 'menu', 'recettes', 'catalog', 'cuisine', 'menage', 'dashboard'],
    allCategories: true,
  },
  {
    id: '22',
    label: 'Le 22',
    hint: 'Comptoir, Salle (iPad seulement), Cuisine, Ménage, Planning et Produits. La carte du 22 et les familles cochées « Disponible au 22 ».',
    tabs: ['home', 'floor', 'cuisine', 'menage', 'planning', 'catalog'],
    // Au 22 le téléphone sert au comptoir : on compose, on imprime, on envoie
    // en cuisine. La salle — plan et tables — reste sur l'iPad, où elle est
    // lisible ; sur un écran de 5 pouces elle ne faisait qu'encombrer.
    phoneTabs: ['home', 'cuisine', 'menage', 'planning'],
    allCategories: false,
  },
];

export function profileId() {
  try { return localStorage.getItem(KEY) || 'bluebird'; } catch { return 'bluebird'; }
}

export function profile() {
  return PROFILES.find((p) => p.id === profileId()) || PROFILES[0];
}

export function setProfile(id) {
  try { localStorage.setItem(KEY, id); } catch {}
}

/** Le libellé qui signe les bons envoyés depuis cet appareil. */
export function senderLabel() {
  return profile().label;
}

export function tabAllowed(view) {
  const p = profile();
  const tabs = (isMobileUI() && p.phoneTabs) || p.tabs;
  return !tabs || tabs.includes(view);
}

/**
 * Le Bluebird voit tout sauf la carte du 22 (`seul22`) ; le 22 ne voit que les
 * familles cochées « Disponible au 22 » — les siennes, et la Cuisine partagée.
 */
export function categoryAllowed(cat) {
  // Un dossier suit la famille de l'accueil où il est rangé.
  const racine = cat?.parent ? rootOf(cat.id) : cat;
  if (profile().allCategories) return !racine?.seul22;
  return !!racine?.au22;
}

/** Une tuile perso ne sort que là où l'on vend ce qu'elle ouvre. */
export function tileAllowed(t) {
  const catId = t?.productId
    ? state.products.find((p) => p.id === t.productId)?.categoryId
    : t?.categoryId;
  if (!catId) return true;
  return categoryAllowed(state.categories.find((c) => c.id === catId));
}

// L'agencement des tuiles d'accueil, un par bar : le 22 range ses familles
// sans déplacer celles du Bluebird (la Cuisine, partagée, a une place dans
// chacun). Ces réglages se synchronisent : tous les iPads du 22 partagent le sien.
export const SLOT_SETTINGS = ['homeSlots', 'homeSlots-22'];
export function slotSetting() {
  return profile().allCategories ? 'homeSlots' : 'homeSlots-22';
}

/** Les familles à proposer sur les pavés de touches de cet appareil (sans leurs dossiers). */
export function visibleCategories() {
  return state.categories.filter((c) => !c.parent && categoryAllowed(c));
}
