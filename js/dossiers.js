// dossiers.js — les touches qui ouvrent des touches.
//
// Un dossier est une famille qui a un parent (`parent`: id d'une famille ou
// d'un autre dossier). Il vit dans la même table `categories` : rien de neuf à
// synchroniser, et tout ce qui sait lire une famille sait déjà lire un dossier.
// Une famille « racine » (sans parent) reste une tuile de l'accueil ; ses
// dossiers ne s'y montrent pas, on y entre en touchant leur famille.
//
// Un dossier porte aussi ses enchaînements (`optionGroups`, des renvois vers
// les sous-familles partagées) : réglés une fois sur « Gin », ils valent pour
// chaque gin rangé dedans ou plus bas, présent ou futur. Une touche peut s'y
// soustraire avec `heritage: false`.
//
// Ce module ne lit que `state` : tous les écrans peuvent l'importer sans cycle.
import { state } from './state.js';

const PROFONDEUR_MAX = 12;   // garde-fou : un parent qui boucle ne fige pas la caisse

const parOrdre = (a, b) => (a.order ?? 0) - (b.order ?? 0);

export const catById = (id) => state.categories.find((c) => c.id === id) || null;
export const isFolder = (cat) => !!cat?.parent;

/** Les familles de l'accueil (sans parent). */
export const rootCategories = () => state.categories.filter((c) => !c.parent);

/** Les dossiers posés directement dans `catId`, dans leur ordre. */
export function childFolders(catId) {
  return state.categories.filter((c) => c.parent === catId).sort(parOrdre);
}

/** Du plus haut au plus bas : [Spiritueux, Gin, Hendrick's]. */
export function ancestors(catId) {
  const chaine = [];
  let c = catById(catId);
  while (c && chaine.length < PROFONDEUR_MAX) {
    if (chaine.includes(c)) break;
    chaine.unshift(c);
    c = c.parent ? catById(c.parent) : null;
  }
  return chaine;
}

/** La famille de l'accueil où vit ce dossier (lui-même s'il en est une). */
export const rootOf = (catId) => ancestors(catId)[0] || null;
export const rootIdOf = (catId) => rootOf(catId)?.id ?? catId;

/** « Spiritueux › Gin › Hendrick's ». */
export const catPath = (catId, sep = ' › ') => ancestors(catId).map((c) => c.name).join(sep);

/** Le dossier et tout ce qu'il contient, sous-dossiers compris (ids). */
export function descendantIds(catId) {
  const out = [catId];
  for (let i = 0; i < out.length && out.length < 500; i++) {
    for (const c of state.categories) if (c.parent === out[i] && !out.includes(c.id)) out.push(c.id);
  }
  return out;
}

/** Toutes les familles et tous les dossiers, en profondeur d'abord. */
export function treeOrder() {
  const out = [];
  const visite = (c, d) => {
    if (out.some((x) => x.cat === c) || d > PROFONDEUR_MAX) return;
    out.push({ cat: c, depth: d });
    childFolders(c.id).forEach((f) => visite(f, d + 1));
  };
  [...rootCategories()].sort(parOrdre).forEach((c) => visite(c, 0));
  // Un dossier dont le parent a disparu ne doit pas disparaître avec lui.
  for (const c of state.categories) if (!out.some((x) => x.cat === c)) out.push({ cat: c, depth: 0 });
  return out;
}

const dedans = (p, catId) => p.categoryId === catId || (p.aussi || []).includes(catId);

/**
 * Tout ce qu'un dossier contient, sous-dossiers compris, dans l'ordre de
 * l'arbre : ses touches d'abord, puis celles de chaque sous-dossier.
 */
export function deepProducts(catId) {
  const out = [];
  const vus = new Set();
  for (const id of descendantIds(catId)) {
    for (const p of state.products) {
      if (!vus.has(p.id) && dedans(p, id)) { vus.add(p.id); out.push(p); }
    }
  }
  return out;
}

/** Un dossier « bouffe » l'est s'il est lui-même, ou un de ses parents, en cuisine. */
export const catCuisine = (catId) => ancestors(catId).some((c) => c.cuisine);

/**
 * Les enchaînements hérités par une touche : ceux de son dossier et de chacun
 * de ses parents, du plus haut au plus bas. Renvois seulement ({ ref }).
 */
export function inheritedRefs(product) {
  if (!product || product.heritage === false) return [];
  const refs = [];
  for (const c of ancestors(product.categoryId)) {
    for (const g of c.optionGroups || []) {
      if (g?.ref && !refs.some((r) => r.ref === g.ref)) refs.push({ ref: g.ref, from: c.id });
    }
  }
  return refs;
}

/** Peut-on ranger `catId` dans `parentId` sans créer de boucle ? */
export function canMoveInto(catId, parentId) {
  return !!parentId && !descendantIds(catId).includes(parentId);
}
