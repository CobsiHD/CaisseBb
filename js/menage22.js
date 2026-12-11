// menage22.js — la liste ménage du 22, en liste à cocher.
//
// Source : « Liste ménage » du 22 (Liste_menage_actualisee.pdf). Le 22 ouvre
// tous les jours : sept jours, chacun avec ses tâches, plus le tronc commun
// « tous les jours », une colonne « préparation » (soirée, snack, Caddie),
// « si besoin » et « une fois par mois ».
//
// Le code couleur de la feuille devient l'ordre de la journée :
//   vert = à l'ouverture · noir = pendant le service · rouge = après le service.
//
// Même mécanique que le Bluebird (menage.js) : une coche = une ligne de la
// table `menage`, d'id « 22:tâche@échéance », donc jamais confondue avec une
// coche du Bluebird. Une tâche pas faite repasse sur les six jours suivants
// (« Reportée de jeudi ») jusqu'à ce qu'elle soit faite ou que revienne son
// jour. Nouveauté du 22 : chaque coche est signée de qui l'a faite.
import { state, reloadMenage } from './state.js';
import { h, clear, toast } from './ui.js';
import * as store from './store.js';
import { serviceDay, ymd } from './menage.js';
import { equipeDuJour, equipe } from './planning.js';

// Rien d'antérieur à la mise en service n'est compté comme « pas fait ».
const DEBUT = '2026-12-11';
const QUI_KEY = 'bb-menage22-qui';

// Les ids sont définitifs : ils servent de clé aux coches enregistrées.
const t = (id, label, quand = 'service', pour = null) => ({ id, label, quand, pour });
const O = 'ouverture', A = 'apres';

// dow : 0 = dimanche … 6 = samedi.
export const JOURS_22 = [
  { dow: 1, nom: 'Lundi', taches: [
    t('lu-vinaigre', 'Faire tourner le lave-verre au vinaigre', O),
    t('lu-etagere-verres', 'Étagère verres à vin / ginto / softs'),
    t('lu-verres-vin', 'Verres à vin, chiffon spécial'),
    t('lu-toilettes-pmr', 'Toilettes handicapées : nettoyage complet (WC, lavabo, robinetterie, miroir, murs, sol, poignées et points de contact), tout remis en place'),
    t('lu-vitres', 'Vitres + contours'),
    t('lu-cache-cables', 'Cache-câbles derrière les tireuses, l’évier, etc.'),
    t('lu-tapis-caisse', 'Sous le tapis de caisse'),
    t('lu-rideau', 'Fermer le rideau métallique', A),
    t('lu-futs', 'Compter fûts + CO2 + caisses consignes', A),
  ], prepa: [t('lu-caddie', 'Caddie', O)] },
  { dow: 2, nom: 'Mardi', taches: [
    t('ma-plantes', 'Arroser les plantes', O),
    t('ma-happy-hour', 'Changer l’happy hour', 'service', 'Klejdi'),
    t('ma-tonneaux', 'Intérieur + extérieur des tonneaux'),
    t('ma-chewing-gum', 'Sous les comptoirs : chewing-gum'),
    t('ma-servante', 'Étagère noire (servante) + cendriers'),
    t('ma-expo', 'Étagère d’exposition'),
    t('ma-cuisine', 'Intérieur cuisine'),
    t('ma-commande', 'Ranger la commande + réserve du haut'),
    t('ma-laniere', 'Lanière réserve'),
    t('ma-pieds', 'Pieds des tables et chaises intérieur'),
    t('ma-story', 'Story activité'),
    t('ma-lave-verre', 'Lave-verre entier', A),
  ], prepa: [t('ma-shooter', 'Shooter de la semaine'), t('ma-caddie', 'Caddie', O), t('ma-cartons', 'Plier les cartons de la commande')] },
  { dow: 3, nom: 'Mercredi', taches: [
    t('me-poignees', 'Poignées + portes de tout le bar'),
    t('me-poubelle', 'Intérieurs + zone poubelle'),
    t('me-etagere-cocktails', 'Étagère zone cocktails'),
    t('me-etagere-cuisine', 'Étagère cuisine'),
    t('me-trancheuse', 'Table trancheuse'),
    t('me-frigo-vin', 'Frigo vin rouge'),
    t('me-verres-main', 'Verres Havana + softs + cocktail : à la main'),
    t('me-story', 'Story activité'),
  ], prepa: [t('me-snack-4', 'Snack × 4 personnes'), t('me-snack-2', 'Snack × 2 personnes'), t('me-st-marcellin', 'Saint-Marcellin'), t('me-caddie', 'Caddie', O)] },
  { dow: 4, nom: 'Jeudi', taches: [
    t('je-plantes', 'Arroser les plantes', O),
    t('je-portes', 'Portes de séparation du bar'),
    t('je-lave-verre', 'Lave-verre entier', A),
    t('je-rideau', 'Fermer le rideau métallique', A),
    t('je-futs', 'Compter fûts + CO2 + caisses consignes', A),
  ], prepa: [
    t('je-ricard', 'Ricard'), t('je-jager', 'Jäger'), t('je-citron', 'Citron'), t('je-sirop', 'Sirop'),
    t('je-happy-hours', 'Happy hours'), t('je-ecocup', 'Ecocup'), t('je-cocktails', 'Prépa cocktails'),
    t('je-snacks', 'Snacks'), t('je-bouteille-ricard', 'Bouteille de Ricard'), t('je-caddie', 'Caddie', O),
  ] },
  { dow: 5, nom: 'Vendredi', taches: [
    t('ve-vinaigre', 'Faire tourner le lave-verre au vinaigre', O),
    t('ve-eviers', 'Sous les éviers'),
    t('ve-derriere-cuisine', 'Derrière la cuisine'),
    t('ve-frigo-redbull', 'Frigo Red Bull'),
  ], prepa: [t('ve-cocktails', 'Cocktails de la soirée'), t('ve-evenement', 'Changer l’événement sur la caisse'), t('ve-caddie', 'Caddie', O)] },
  { dow: 6, nom: 'Samedi', taches: [
    t('sa-zone-cocktails', 'Zone cocktails'),
    t('sa-reserve', 'Sol réserve + ranger'),
    t('sa-avis', 'Répondre aux avis Google'),
    t('sa-lave-verre', 'Lave-verre entier', A),
  ], prepa: [
    t('sa-deco', 'Déco'), t('sa-cocktails', 'Cocktails'), t('sa-musique', 'Musique'), t('sa-ballons', 'Ballons'),
    t('sa-deguisement', 'Déguisement'), t('sa-evenement', 'Changer l’événement sur la caisse'), t('sa-caddie', 'Caddie', O),
  ] },
  { dow: 0, nom: 'Dimanche', taches: [
    t('di-plantes', 'Arroser les plantes (les vraies, pas celles en plastique)', O),
    t('di-etagere-noire', 'Étagère noire : nettoyer et ranger'),
    t('di-presentoir', 'Verres dessous présentoir + tapis'),
    t('di-tiroir', 'Intérieur tiroir'),
    t('di-etagere-cocktails', 'Étagère cocktails'),
    t('di-frigo-comptoir', 'Intérieur frigo côté comptoir (bouteilles)'),
    t('di-peremption', 'Dates de péremption : tous les produits du bar sauf alcool, liqueur, purée, sirop'),
    t('di-etagere-pinte', 'Étagère à pinte + demi + formidable'),
    t('di-qr', 'Mettre à jour QR code + caisse'),
    t('di-ballons', 'Enlever les ficelles de ballons, ranger la déco de la veille'),
    t('di-scene', 'Scène'),
    t('di-laverie', 'Laverie (Bluebird)'),
    t('di-tapis', 'Nettoyer TOUS les tapis'),
    t('di-sirops', 'Espace sirops + pousse-pousse'),
  ], prepa: [t('di-caddie', 'Caddie', O)] },
];

export const QUOTIDIEN_22 = [
  t('q-tireuse', 'Tireuse'),
  t('q-plateaux', 'Nettoyer les plateaux'),
  t('q-reserve-bas', 'Réserve du bas'),
  t('q-tiktok', 'Poster un TikTok'),
  t('q-video', 'Vérifier s’il y a une vidéo promotionnelle à faire'),
  t('q-vitre', 'Vitre + contour noir'),
  t('q-snack', 'Vérifier snack'),
  t('q-remplissage', 'Remplissage'),
  t('q-jour-snack', 'Jour des snacks : à J+4, à passer / à offrir aux clients'),
  t('q-rangement', 'Chaque objet, produit et matériel à sa place, bar propre et rangé'),
  t('q-papier', 'Papier toilette : vérifier + réapprovisionner'),
  t('q-pain', 'Acheter le pain'),
  t('q-livraison', 'Livraison ou matériel reçu à la cave ? Ranger / traiter'),
  t('q-trancheuse', 'Nettoyer la trancheuse et la salamandre'),
];

export const SI_BESOIN_22 = [
  t('b-shooter', 'Refaire shooter'), t('b-snack', 'Refaire snack'), t('b-verres', 'Verres manquants'),
  t('b-congelateur', 'Sortir snack du congélateur'), t('b-angles', 'Angles de tout le bar'), t('b-futs', 'Nettoyer les têtes de fûts'),
];

export const MENSUEL_22 = [
  t('m-pieds-ext', 'Pieds tables + chaises extérieur'), t('m-lampes', 'Poussière lampes comptoirs'),
  t('m-salamandre', 'Salamandre / trancheuse à la brosse à dents'), t('m-tuyaux', 'Tuyaux métalliques'),
  t('m-chewing-gum', 'Chewing-gum'), t('m-sous-redbull', 'Sous le frigo Red Bull'),
  t('m-poussiere', 'Poussière poteaux + enceintes + lampes + télés'), t('m-vestiaire', 'Vestiaire'),
  t('m-glacons', 'Machine à glaçons : filtre'), t('m-aeration', 'Aération frigo'),
  t('m-aspirateur', 'Aspirateur tout le bar'), t('m-cartes', 'Aspirateur dessous des cartes'),
  t('m-jardiniere', 'Déchets dans la jardinière'), t('m-caisse', 'Sous la caisse'),
  t('m-mezzanine', 'Mezzanine'), t('m-cave', 'Cave'), t('m-tireuses', 'Nettoyer entièrement toutes les surfaces des tireuses'),
];

// ── Dates ────────────────────────────────────────────────────
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const parse = (k) => { const [y, m, j] = k.split('-').map(Number); return new Date(y, m - 1, j, 12); };
const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const jourDe = (d) => JOURS_22.find((j) => j.dow === d.getDay());
const duJour = (def) => [...def.taches, ...def.prepa];
/** Lundi → dimanche de la semaine de `ref`. */
const semaineDe = (ref) => { const lundi = addDays(ref, -((ref.getDay() + 6) % 7)); return [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(lundi, i)); };

// ── Modèle ───────────────────────────────────────────────────
const coches = () => new Map(state.menage.filter((r) => r.id.startsWith('22:')).map((r) => [r.id, r]));
const cle = (task, echeance) => `22:${task.id}@${echeance}`;

function reportsDu(jourKey, done = coches()) {
  const jour = parse(jourKey);
  const out = [];
  for (let k = 6; k >= 1; k--) {
    const d = addDays(jour, -k);
    const def = jourDe(d);
    const echeance = ymd(d);
    if (echeance < DEBUT) continue;
    for (const task of def.taches) {
      const row = done.get(cle(task, echeance));
      if (!row || row.doneOn >= jourKey) out.push({ task, echeance, tag: `Reportée de ${def.nom.toLowerCase()}` });
    }
  }
  return out;
}

/** Pastille de l'onglet : ce qui traîne des jours précédents. */
export function menage22EnRetard(now = Date.now()) {
  const done = coches();
  return reportsDu(ymd(serviceDay(now)), done).filter((r) => !done.has(cle(r.task, r.echeance))).length;
}

// Qui coche, sur cet iPad. Gardé en local : chaque appareil a le sien, et il
// se rouvre sur la dernière personne choisie (souvent la même toute la soirée).
const quiCoche = () => { try { return localStorage.getItem(QUI_KEY) || ''; } catch { return ''; } };
const setQui = (v) => { try { localStorage.setItem(QUI_KEY, v); } catch {} };

async function basculer(task, echeance) {
  const id = cle(task, echeance);
  try {
    if (state.menage.some((r) => r.id === id)) await store.del('menage', id);
    else await store.put('menage', { id, task: `22:${task.id}`, due: echeance, doneAt: Date.now(), doneOn: ymd(serviceDay()), who: quiCoche() || null });
  } catch (e) {
    console.warn('[ménage 22] coche non enregistrée', e);
    toast('Coche non enregistrée');
  }
  await reloadMenage();
}

// ── Vue ──────────────────────────────────────────────────────
let choix = null;
let choixDu = null;
const defilement = {};
const QUAND = { ouverture: ['À l’ouverture', 'ouverture'], service: ['Pendant le service', 'service'], apres: ['Après le service', 'apres'] };
const heure = (ts) => new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

function quandFait(row, echeance) {
  const qui = row.who ? ` par ${row.who}` : '';
  if (echeance.length === 7) return `Fait${qui} le ${parse(row.doneOn).getDate()} ${MOIS[parse(row.doneOn).getMonth()]}`;
  if (row.doneOn === echeance) return `Fait${qui} à ${heure(row.doneAt)}`;
  return `Fait${qui} ${parse(row.doneOn).toLocaleDateString('fr-FR', { weekday: 'long' })}`;
}

function ligne({ task, echeance, tag }, done, { fige = false } = {}) {
  const row = done.get(cle(task, echeance));
  const btn = h('button', {
    class: `mg-row mg22-${task.quand} ${row ? 'fait' : ''} ${tag && !row ? 'retard' : ''}`,
    disabled: fige, 'aria-pressed': row ? 'true' : 'false',
    onclick: async () => { btn.disabled = true; await basculer(task, echeance); },
  },
    h('span', { class: 'mg-box' }, row ? '✓' : ''),
    h('span', { class: 'mg-txt' },
      h('span', { class: 'mg-lbl' }, task.label),
      h('span', { class: 'mg-meta' },
        tag && !row ? h('span', { class: 'mg-tag' }, tag) : null,
        task.pour ? h('span', { class: 'mg22-pour' }, `Pour ${task.pour}`) : null,
        row ? h('span', {}, quandFait(row, echeance)) : null)));
  return btn;
}

function section(titre, items, done, opts = {}) {
  if (!items.length) return null;
  return h('div', { class: `mg-sec ${opts.cls || ''}` },
    h('div', { class: 'mg-sec-title' }, titre),
    items.map((it) => ligne(it, done, opts)));
}

function colonne(i, titre, sections, compte) {
  const corps = h('div', { class: 'mg-panel-body' }, sections);
  corps.addEventListener('scroll', () => { defilement[`${choix}:${i}`] = corps.scrollTop; }, { passive: true });
  return h('div', { class: 'mg-panel' },
    h('div', { class: 'mg-panel-head' }, h('span', {}, titre),
      compte ? h('span', { class: `mg-compte ${compte.fait === compte.total ? 'ok' : ''}` }, `${compte.fait} / ${compte.total}`) : null),
    corps);
}

const compter = (items, done) => ({ fait: items.filter((it) => done.has(cle(it.task, it.echeance))).length, total: items.length });
const sur = (tasks, echeance, tag) => tasks.map((task) => ({ task, echeance, tag }));

function barreQui(container) {
  const auj = equipeDuJour(serviceDay());
  const noms = (auj.length ? auj : equipe()).map((p) => p.name);
  const actuel = quiCoche();
  return h('div', { class: 'mg22-qui' },
    h('span', { class: 'muted' }, 'Qui coche ?'),
    noms.map((n) => h('button', {
      class: `chip ${actuel === n ? 'active' : ''}`,
      onclick: () => { setQui(actuel === n ? '' : n); renderMenage22(container); },
    }, n)));
}

export function renderMenage22(container) {
  clear(container);
  const done = coches();
  const auj = ymd(serviceDay());
  const semaine = semaineDe(serviceDay());
  const cles = semaine.map(ymd);
  if (choixDu !== auj) { choix = null; choixDu = auj; }
  if (choix !== 'mois' && !cles.includes(choix)) choix = auj;

  const jours = h('div', { class: 'segment mg-days' },
    semaine.map((d) => {
      const k = ymd(d);
      const def = jourDe(d);
      const reste = k <= auj && k >= DEBUT ? duJour(def).filter((task) => !done.has(cle(task, k))).length : null;
      return h('button', {
        class: `chip ${choix === k ? 'active' : ''} ${k === auj ? 'auj' : ''}`,
        onclick: () => { choix = k; renderMenage22(container); },
      }, `${def.nom.slice(0, 3)}. ${d.getDate()}`,
      reste === null ? null : h('span', { class: `mg-pastille ${reste ? '' : 'ok'}` }, reste ? String(reste) : '✓'));
    }),
    h('button', { class: `chip ${choix === 'mois' ? 'active' : ''}`, onclick: () => { choix = 'mois'; renderMenage22(container); } }, 'Mensuel'));

  let colonnes, total, sousTitre;
  if (choix === 'mois') {
    const mois = auj.slice(0, 7);
    const items = sur(MENSUEL_22, mois);
    const moitie = Math.ceil(items.length / 2);
    total = compter(items, done);
    sousTitre = `Une fois par mois · ${MOIS[parse(auj).getMonth()]} ${auj.slice(0, 4)}`;
    colonnes = [
      colonne(0, 'Une fois par mois', section('Ménage du mois', items.slice(0, moitie), done), compter(items.slice(0, moitie), done)),
      colonne(1, 'Suite du mois', section('Ménage du mois', items.slice(moitie), done), compter(items.slice(moitie), done)),
      colonne(2, 'Si besoin', section('Quand il faut (hors compte)', sur(SI_BESOIN_22, auj), done, { cls: 'mg-option' })),
    ];
  } else {
    const d = parse(choix);
    const def = jourDe(d);
    const futur = choix > auj;
    const opts = { fige: futur };
    const enRetard = choix < auj && choix >= DEBUT ? 'Reportée' : null;
    const reports = futur ? [] : reportsDu(choix, done);
    const parQuand = (q) => def.taches.filter((x) => x.quand === q).map((task) => ({ task, echeance: choix, tag: enRetard }));
    const prepa = def.prepa.map((task) => ({ task, echeance: choix, tag: enRetard }));
    const quotidien = sur(QUOTIDIEN_22, choix);
    const jour = [...reports, ...parQuand('ouverture'), ...parQuand('service'), ...parQuand('apres')];
    total = compter([...jour, ...prepa, ...quotidien], done);
    sousTitre = `${def.nom} ${d.getDate()} ${MOIS[d.getMonth()]}${choix === auj ? ' · aujourd’hui' : futur ? ' · à venir, on cochera le jour même' : ''}`;
    colonnes = [
      colonne(0, def.nom, [
        section('Reportées des jours précédents', reports, done, { ...opts, cls: 'mg-late' }),
        section(QUAND.ouverture[0], parQuand('ouverture'), done, { ...opts, cls: 'mg22-sec-ouverture' }),
        section(QUAND.service[0], parQuand('service'), done, opts),
        section(QUAND.apres[0], parQuand('apres'), done, { ...opts, cls: 'mg22-sec-apres' }),
      ], compter(jour, done)),
      colonne(1, 'Tous les jours', section('Chaque service', quotidien, done, opts), compter(quotidien, done)),
      colonne(2, ['Jeudi', 'Vendredi', 'Samedi'].includes(def.nom) ? 'Préparation soirée' : 'À préparer', [
        section('Prépa & Caddie', prepa, done, opts),
        section('Si besoin (hors compte)', sur(SI_BESOIN_22, choix), done, { ...opts, cls: 'mg-option' }),
      ], compter(prepa, done)),
    ];
  }

  const pct = total.total ? Math.round((total.fait / total.total) * 100) : 0;
  container.append(h('div', { class: 'mg-screen' },
    h('div', { class: 'viewbar' },
      h('h2', {}, 'Ménage'), jours, h('div', { class: 'spacer' }),
      h('div', { class: 'mg-total' },
        h('div', { class: 'mg-total-txt' }, h('span', { class: 'muted' }, sousTitre), h('b', {}, `${total.fait} / ${total.total}`)),
        h('div', { class: 'mg-bar' }, h('i', { style: `width:${pct}%` })))),
    barreQui(container),
    h('div', { class: 'mg-grid' }, colonnes)));
  container.querySelectorAll('.mg-panel-body').forEach((el, i) => { el.scrollTop = defilement[`${choix}:${i}`] || 0; });
}
