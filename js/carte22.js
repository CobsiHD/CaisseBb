// carte22.js — la carte du 22, d'après menu-1164.pdf (décembre 2026).
//
// Le 22 partage la base du Bluebird (même serveur, mêmes iPads possibles) : ses
// familles y vivent à côté de celles du bar, avec deux drapeaux :
//   • `au22`   — proposée sur les appareils au profil « Le 22 » ;
//   • `seul22` — masquée au Bluebird, qui n'a rien à faire de la Kasteel à 8,30 €.
// La Cuisine (`snack`) reste partagée : même friture, mêmes prix, même cuisine.
//
// Tous les identifiants commencent par `22-` : ils ne peuvent écraser aucune
// fiche du Bluebird, ni une touche ajoutée au comptoir.
//
// Ce module ne dépend de rien : seed.js (base neuve) et migrations.js (iPads en
// service) le lisent tous les deux.

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// ── Familles ─────────────────────────────────────────────────
const RACINES_22 = [
  { id: '22-happy-hour', name: 'Happy Hour', color: '#EC93A6' },
  { id: '22-cocktails', name: 'Cocktails', color: '#F0B94A' },
  { id: '22-bieres', name: 'Bières', color: '#E8D27A' },
  { id: '22-shooters', name: 'Shooters', color: '#C9A8F2' },
  { id: '22-spiritueux', name: 'Spiritueux', color: '#F2986A' },
  // Chaque bouteille demande ses deux softs : réglé une fois sur la famille.
  { id: '22-bouteilles', name: 'Bouteilles', color: '#3A404B', optionGroups: [{ ref: '22-softs-bouteille' }] },
  { id: '22-vins', name: 'Vins & Champagne', color: '#B9D86E' },
  { id: '22-softs', name: 'Softs', color: '#8DB8F2' },
  { id: '22-apero', name: 'Planches & formules', color: '#5CC8A8', cuisine: true },
  { id: '22-boutique', name: 'Boutique', color: '#A9D4E8' },
].map((c, i) => ({ ...c, au22: true, seul22: true, order: 100 + i }));

// ── Sous-familles partagées ──────────────────────────────────
const zero = (labels) => labels.map((label) => ({ label, delta: 0 }));

const PARFUMS_SIROP = ['Pêche', 'Grenadine', 'Fraise', 'Framboise', 'Cerise', 'Cassis', 'Violette', 'Citron',
  'Orgeat', 'Menthe', 'Kiwi', 'Banane', 'Caramel', 'Vanille', 'Pastèque', 'Passion'];
const REDBULLS = ['Classic', 'Sans sucres', 'Pastèque', 'Myrtille', 'Abricot Fraise', 'Pêche blanche', 'Coco',
  'Pistache', 'Mûre Vanille'];
const JAGERBOMBS = ['Classic', 'Myrtille', 'Pastèque', 'Abricot Fraise', 'Coco', 'Sans sucre'];
// Ce qu'on verse avec un alcool ou une bouteille : les softs de la carte, sans
// les Red Bull (ils se paient à part) ni les sirops.
const SOFTS_DILUANTS = ['Coca', 'Coca Zéro', 'Coca Cherry', 'Sprite', 'Fanta Orange', 'Orangina', 'Limonade',
  'Fuzetea Pêche', 'Schweppes Tonic', 'Schweppes Agrum', 'Badoit Rouge',
  'Jus de pomme', 'Jus d\'ananas', 'Jus d\'abricot', 'Jus de mangue', 'Jus de tomate'];

export const OPTION_GROUPS_22 = [
  // Le diluant d'un alcool servi allongé. Gratuit tant que le patron n'a pas
  // dit le contraire : un prix se pose une fois ici, pour tous les alcools.
  { id: '22-diluant', name: 'Diluant', multi: false, required: false, choices: zero(SOFTS_DILUANTS) },
  // Le gin tonic : Schweppes Tonic compris, premium à +2 €.
  { id: '22-tonic', name: 'Tonic', multi: false, required: true, choices: [
    { label: 'Schweppes Tonic', delta: 0 },
    { label: 'Schweppes Hibiscus', delta: 2 },
    { label: 'Schweppes Pomelo', delta: 2 },
    { label: 'Schweppes Ginger Beer', delta: 2 },
  ] },
  { id: '22-softs-bouteille', name: 'Les 2 softs offerts', multi: true, required: true, count: 2, repeat: true,
    choices: zero(SOFTS_DILUANTS) },
  { id: '22-sirop', name: 'Parfum', multi: false, required: true, choices: zero(PARFUMS_SIROP) },
  { id: '22-redbull', name: 'Red Bull', multi: false, required: true, choices: zero(REDBULLS) },
  { id: '22-jagerbomb', name: 'Jägerbomb', multi: false, required: true, choices: zero(JAGERBOMBS) },
  { id: '22-pinte', name: 'La pinte au choix', multi: false, required: true, choices: zero([
    'Bud', 'Blanche des Neiges', 'Hoegaarden Blanche', 'Kasteel Framboise', 'Kasteel Rouge', 'Kasteel Tropical',
    'Mont-Blanc Verte', 'Mont-Blanc Bleue', 'Mont-Blanc Rousse', 'Guinness', 'Delirium Tremens',
    'Tripel Karmeliet', 'Leffe Blonde', 'Goose Island', 'La Bagarre', 'Floris Cactus', 'Paix Dieu',
    'Paix Dieu Nova', 'Stuut IPA', 'Yankee Trouble', 'Delirium Hivernum', 'Kasteel Rouge 0°',
  ]) },
].map((g, i) => ({ ...g, order: 100 + i }));

// ── Produits ─────────────────────────────────────────────────
// Écriture courte : [nom, prix ou [[format, prix]…], description, extras].
const v = (x) => (Array.isArray(x) ? x.map(([label, price]) => ({ label, price })) : [{ label: '', price: x }]);
const ref = (...ids) => ids.map((id) => ({ ref: id }));
const choix = (name, labels, { required = true, multi = false, delta = 0 } = {}) =>
  ({ name, multi, required, choices: labels.map((label) => ({ label, delta })) });

const p2 = (a, b) => [['25cl', a], ['50cl', b]];
const dose = (a, b, petit = '2cl', grand = '4cl') => [[petit, a], [grand, b]];
const verre = (a, b) => [['Verre 12,5cl', a], ['Bouteille 75cl', b]];
const shot = (x) => [['Shot', x]];

const PRODUITS = {
  '22-happy-hour': {
    'Happy Hour': [
      ['Bud', [['50cl', 3.5]], 'Blonde légère'],
      ['Blanche des Neiges', [['50cl', 5]], 'Blanche : agrumes, coriandre, froment et citron'],
      ['La Bagarre', [['50cl', 6.5]], 'Double IPA : agrumes, fruits tropicaux, pin'],
      ['Yankee Neipa', [['50cl', 6.5]], 'NEIPA fruitée : mangue et ananas'],
      ['Kasteel Rouge 0°', [['50cl', 7]], 'Sans alcool, cerise et fleur de sureau'],
      ['Kasteel 0% bouteille', [['33cl', 4]], 'Rouge ou Tropicale', { optionGroups: [choix('Kasteel', ['Rouge', 'Tropicale'])] }],
      ['Jägerbomb', [['14cl', 4.9]], '', { optionGroups: ref('22-jagerbomb') }],
      ['Ricard', [['2cl', 1.5]], ''],
      ['51', [['2cl', 1.5]], ''],
      ['Bouteille de Ricard', [['1L', 18]], '1/3 Ricard, 2/3 d\'eau'],
    ],
  },

  '22-cocktails': {
    // [nom, prix, desc, { type, alcools, … }]
    '': [
      ['Le 22', 10.3, 'Tequila San José, sirop de cassis, jus de citron, bière Rubus', { type: 'Signature', alcools: ['Tequila'] }],
      ['Le Savoyard', 10.3, 'Gin Another Hendrick\'s, vermouth blanc Routin, sirop de fleur de sureau, jus de pomme, citron jaune', { type: 'Signature', alcools: ['Gin'] }],
      ['Sex on the Beach', 9.3, 'Vodka Zubrówka, liqueur de pêche, orange, ananas, cranberry, grenadine', { type: 'Classique', alcools: ['Vodka'] }],
      ['Cosmopolitan', 10.3, 'Vodka Zubrówka, Cointreau, citron, cranberry', { type: 'Classique', alcools: ['Vodka'] }],
      ['Purple Mojito', 10.3, 'Cîroc Red Berry, liqueur de framboise, Badoit, citron, menthe', { type: 'Classique', alcools: ['Vodka'] }],
      ['Pornstar Martini', 12.3, 'Vodka Zubrówka, purée passion, Passoa, sirop vanille, citron, shooter de champagne', { type: 'Classique', alcools: ['Vodka'] }],
      ['Daiquiri', 9.3, 'Havana Especial, citron vert, sirop de sucre', { type: 'Classique', alcools: ['Rhum'] }],
      ['Seven Years Storm', 10.3, 'Kraken, purée passion, ananas, orange, grenadine, citron vert', { type: 'Classique', alcools: ['Rhum'] }],
      ['Cuba Libre', 9.3, 'Rhum ambré Havana, jus de citron, coca', { type: 'Classique', alcools: ['Rhum'] }],
      ['Caipirinha', 9.3, 'Cachaça, sucre roux, citron vert', { type: 'Classique', alcools: ['Rhum'] }],
      ['Old Fashioned', 10.3, 'Monkey Shoulder, sirop de sucre, Angostura bitters', { type: 'Classique', alcools: ['Whisky & Cognac'] }],
      ['Bee\'s Knees', 10.3, 'Whiskey Bulleit, miel, citron', { type: 'Classique', alcools: ['Whisky & Cognac'] }],
      ['Smash', 11.3, 'Hendrick\'s, basilic ou pastèque frais, sirop de sucre, citron vert', { type: 'Classique', alcools: ['Gin'],
        optionGroups: [choix('Smash', ['Basilic', 'Pastèque'])] }],
      ['Negroni', 12.3, 'Hendrick\'s, Martini rouge, Campari', { type: 'Classique', alcools: ['Gin'] }],
      ['Last Word', 12.3, 'Gin Hendrick\'s, Chartreuse verte, marasquin, citron vert', { type: 'Classique', alcools: ['Gin'] }],
      ['Tropical Flirt', 11.3, 'Gin June Mango, sirop de miel, jus de citron, Schweppes Pomelo', { type: 'Classique', alcools: ['Gin'] }],
      ['Corona Sunrise', 10.3, 'Corona, tequila San José, jus d\'orange, grenadine, citron vert', { type: 'Classique', alcools: ['Tequila'] }],
      ['Margarita', 12.3, 'Tequila Don Julio, Cointreau, citron vert (pastèque fraîche en option)', { type: 'Classique', alcools: ['Tequila'],
        optionGroups: [choix('Pastèque fraîche', ['Avec pastèque fraîche'], { required: false })] }],
      ['Paloma', 12.3, 'Tequila Milagro, sirop d\'agave, jus de citron, Schweppes Pomelo', { type: 'Classique', alcools: ['Tequila'] }],
      ['Fizz Limoncello', 9.3, 'Limoncello, Apérol, sirop vanille, citron vert, limonade', { type: 'Classique' }],
      ['Long Island Special', 10.3, 'Vodka, gin, rhum blanc, tequila, liqueur de melon, limonade ou Red Bull', {
        type: 'Classique', alcools: ['Vodka', 'Gin', 'Rhum', 'Tequila'],
        optionGroups: [choix('Allongé', ['Limonade', 'Red Bull']),
          choix('Sirop en plus', PARFUMS_SIROP, { required: false, delta: 0.3 })] }],
      ['Ricardo', 7.3, 'Ricard, cranberry, liqueur de mûre, sirop de framboise, jus de citron', { type: 'Classique' }],

      ['Gin\'to sur mesure', 10.6, 'Un gin Hendrick\'s, un Schweppes premium et un fruit frais de saison', { type: 'Du moment', alcools: ['Gin'],
        optionGroups: [
          choix('Gin Hendrick\'s', ['Hendrick\'s', 'Flora Adora', 'Neptunia', 'Orbium', 'Grand Cabaret', 'Oasium']),
          choix('Schweppes premium', ['Hibiscus', 'Pomelo', 'Ginger Beer', 'Lemon', 'White Peach']),
        ] }],

      ['Rosso Tonic', 5.3, 'Martini rouge, Schweppes Tonic, orange', { type: 'Martini Tonic' }],
      ['Bianco Tonic', 5.3, 'Martini blanc, Schweppes Tonic, citron jaune', { type: 'Martini Tonic' }],
      ['Italian Tonic', 5.3, 'Martini Fiero, Schweppes Tonic, orange', { type: 'Martini Tonic' }],

      ['Moscow Mule', 11.3, 'Vodka, ginger beer, citron vert', { type: 'Mules', alcools: ['Vodka'] }],
      ['Jamaican Mule', 11.3, 'Rhum ambré, ginger ale, orange', { type: 'Mules', alcools: ['Rhum'] }],
      ['London Mule', 11.3, 'Gin Hendrick\'s, ginger beer, citron vert', { type: 'Mules', alcools: ['Gin'] }],
      ['Tennessee Mule', 11.3, 'Whisky Jack Rye, ginger beer, citron vert', { type: 'Mules', alcools: ['Whisky & Cognac'] }],
      ['Génépi Mule', 11.3, 'Génépi, ginger beer, citron vert', { type: 'Mules' }],
      ['Cannabis Mule', 13.3, 'Gin Cannabis (arômes), ginger beer, citron vert', { type: 'Mules', alcools: ['Gin'] }],
      ['Kraken Stormy', 11.3, 'Rhum Kraken, ginger beer, citron vert', { type: 'Mules', alcools: ['Rhum'] }],

      ['Aperol Spritz', 8.3, 'Apérol, prosecco, Perrier, orange', { type: 'Spritz' }],
      ['Hugo Spritz', 9.3, 'Fiorente (liqueur de sureau), prosecco, Perrier, citron jaune, menthe', { type: 'Spritz' }],
      ['Italicus Spritz', 10.3, 'Liqueur Italicus (bergamote), prosecco, Perrier, citron', { type: 'Spritz' }],
      ['Melon Spritz', 8.3, 'Liqueur de melon, prosecco, Perrier, orange', { type: 'Spritz' }],
      ['Limoncello Spritz', 8.3, 'Limoncello, prosecco, Perrier, citron jaune', { type: 'Spritz' }],

      ['Virgin Martini Tonic', 5, 'Martini rouge 0 %, Schweppes Tonic', { type: 'Sans alcool' }],
      ['Virgin Sex on the Beach', 7.3, 'Ananas, orange, cranberry, sirop de pêche', { type: 'Sans alcool' }],
      ['Virgin Watermelon', 7.3, 'Sirop pastèque, sirop miel, cranberry, citron vert, limonade, menthe, pastèque fraîche', { type: 'Sans alcool' }],
      ['Virgin Pornstar', 7.3, 'Purée de passion, jus de citron, sirop de vanille, jus d\'orange', { type: 'Sans alcool' }],
      ['Virgin Mojito', [['Avec Captain 0%', 9.3], ['Sans Captain', 7.3]], 'Captain Morgan 0 %, citron vert, menthe, sirop de sucre, Badoit rouge', { type: 'Sans alcool' }],
      ['Virgin Tropical Flirt', 10, 'Tanqueray 0 %, purée de passion, jus de citron, Schweppes Pomelo', { type: 'Sans alcool' }],
    ],
  },

  '22-bieres': {
    'Pressions': [
      ['Bud', p2(3.8, 5.8), 'Blonde légère de soif · 5°'],
      ['Blanche des Neiges', p2(4.3, 7.3), 'Blanche : agrumes, coriandre, froment et citron · 4,9°'],
      ['Hoegaarden Blanche', p2(5.3, 8.3), 'Blanche fruitée et épicée, agrumes et coriandre · 4,9°'],
      ['Kasteel Framboise', p2(5.3, 8.3), 'Rubus : fruits mûrs et sucrés, légère amertume · 7°'],
      ['Kasteel Rouge', p2(5.3, 8.3), 'Brune à la liqueur de cerise, très sucrée · 8°'],
      ['Kasteel Tropical', p2(5.3, 8.3), 'Ananas, mangue, pêche, fruit de la passion · 7°'],
      ['Mont-Blanc Verte', p2(5, 8), 'Blanche au génépi, herbacée · 5,9°'],
      ['Mont-Blanc Bleue', p2(5, 8), 'À la myrtille, fine et légère, sans gluten · 5,8°'],
      ['Mont-Blanc Rousse', p2(5, 8), 'Ambrée aux 3 malts, sans gluten · 6,5°'],
      ['Guinness', p2(5.3, 8.3), 'Brune, caramel et café · 4,2°'],
      ['Delirium Tremens', p2(5.3, 8.3), 'Blonde fruitée et épicée, douce · 8°'],
      ['Tripel Karmeliet', p2(5.3, 8.3), 'Blonde, agrumes, céréales et houblon · 8,2°'],
      ['Leffe Blonde', p2(5, 8), 'Blonde d\'abbaye à la douce amertume · 6,6°'],
      ['Goose Island', p2(5.3, 8.3), 'IPA : houblon, pêche et pamplemousse · 5,9°'],
      ['La Bagarre', p2(5.3, 8.3), 'Double IPA : agrumes, fruits tropicaux, pin · 7,7°'],
      ['Floris Cactus', p2(5, 8), 'Malt, blé et arôme de citron · 4,2°'],
      ['Paix Dieu', p2(5.9, 8.9), 'Blonde d\'abbaye : houblon, levure, vanille · 10°'],
      ['Paix Dieu Nova', p2(5.3, 8.3), 'Fruitée, maltée et épicée, finale d\'agrumes · 6°'],
      ['Stuut IPA', p2(5.3, 8.3), 'Aloha IPA belge aux saveurs tropicales · 6,2°'],
      ['Yankee Trouble', p2(5.3, 8.3), 'NEIPA : mangue et ananas, soyeuse · 6,5°'],
      ['Delirium Hivernum', p2(5.3, 8.3), 'Bière d\'hiver ambrée : orange, gingembre, coriandre · 7°'],
    ],
    'Bouteilles': [
      ['Desperados', 6.1, ''],
      ['Corona', 6.1, ''],
      ['Cidre doux', [['33cl', 6.1]], ''],
    ],
    'Sans alcool 0°': [
      ['Kasteel Rouge 0°', p2(4.9, 7.9), 'Pression sans alcool : cerise et fleur de sureau'],
      ['Kasteel Tropical 0°', p2(4.9, 7.9), 'Pression sans alcool : mangue, passion, pêche, ananas'],
      ['Kasteel 0% bouteille', [['33cl', 5.1]], 'Rouge ou Tropicale', { optionGroups: [choix('Kasteel', ['Rouge', 'Tropicale'])] }],
      ['Corona sans alcool', [['33cl', 5.1]], ''],
      ['Guinness sans alcool', [['44cl', 6.1]], ''],
    ],
  },

  '22-shooters': {
    '': [
      ['Shooters arrangés', [['L\'unité', 2.5], ['Mètre (10)', 20]], ''],
      ['Shooters', [['L\'unité', 3.5], ['Mètre (10)', 31]], 'Teqpaf, Orgasme, Baby Guinness, Havana, Get 27, Baileys…'],
      ['Shooters spiritueux', [['L\'unité', 4], ['Mètre (10)', 36]], 'Chartreuse verte ou jaune, Génépi, Absolut, Anderos, Cointreau, Limoncello'],
      ['Le Mètre Jack', [['L\'unité', 4], ['Mètre (10)', 30]], 'Jack Classic, Blackberry, Fire, Honey, Rye, Apple'],
      ['Shooter absinthe', [['L\'unité', 5], ['Mètre (10)', 45]], ''],
      ['Jägerbomb', 6, '', { optionGroups: ref('22-jagerbomb') }],
    ],
    // Un shot par touche (12/2026) : le comptoir compose le mètre librement.
    // `metre` est la part du shot dans un mètre de 10, au prix du mètre de son
    // type (Spiritueux 36 €, Jack 30 €, Crémeux et Classiques 31 €…) : un mètre
    // panaché coûte la somme de ses dix parts.
    'Spiritueux': ['Chartreuse verte', 'Chartreuse jaune', 'Génépi', 'Absolut', 'Anderos', 'Cointreau', 'Limoncello']
      .map((n) => [n, shot(4), '', { metre: 3.6 }]),
    'Jack': ['Classic', 'Blackberry', 'Fire', 'Honey', 'Rye', 'Apple'].map((n) => [`Jack ${n}`, shot(4), '', { metre: 3 }]),
    'Crémeux': ['Baileys', 'Baby Guinness', 'Orgasme'].map((n) => [n, shot(3.5), '', { metre: 3.1 }]),
    'Classiques': ['Teqpaf', 'Havana', 'Get 27'].map((n) => [n, shot(3.5), '', { metre: 3.1 }]),
    'Maison': [['Arrangé du moment', shot(2.5), 'Le shooter arrangé de la semaine', { metre: 2 }]],
    'Absinthe': [['Absinthe', shot(5), '', { metre: 4.5 }]],
    // Ne se touche pas : le comptoir le pose, au prix des dix shots choisis.
    'Mètre': [['Mètre de shots', [['10 shots', 0]], 'Dix shots au choix, panachés']],
  },

  '22-spiritueux': {
    'Gin tonic': [
      ['Tanqueray', [['4cl', 8.8]], 'Agrumes et baies de genièvre, finale réglisse · 43,1°'],
      ['Tanqueray Cassis', [['4cl', 9]], 'Cassis français, vanille, orchidée noire'],
      ['Tanqueray Orange', [['4cl', 9]], 'Genièvre, coriandre, réglisse, angélique'],
      ['Bombay', [['4cl', 9.8]], 'Genièvre, citron, coriandre, angélique, amande, réglisse'],
      ['Bombay Bramble', [['4cl', 9.8]], 'Infusion de mûres et de framboises'],
      ['Malfy Originale', [['4cl', 9.8]], ''],
      ['Malfy Citron', [['4cl', 9.8]], 'Citron de Sicile et genièvre'],
      ['Malfy Pamplemousse', [['4cl', 9.8]], 'Pamplemousse rose, rhubarbe, anis'],
      ['Malfy Orange', [['4cl', 9.8]], 'Orange sanguine et fleur d\'oranger'],
      ['Cannabis', [['4cl', 9.8]], 'Arômes seulement, ni THC ni CBD — conseillé en Cannabis Mule'],
      ['June Pêche', [['4cl', 9.8]], 'Gin de raisin à la pêche, gourmand'],
      ['June Poire', [['4cl', 9.8]], 'Poire et cardamome, très sucré'],
      ['June Pastèque', [['4cl', 9.8]], 'Pastèque, intense et estival'],
      ['Hendrick\'s', [['4cl', 9.8]], 'Concombre et rose, floral et rafraîchissant'],
      ['Hendrick\'s Flora Adora', [['4cl', 9.8]], 'Fleurs et herbes, notes vertes et florales'],
      ['Hendrick\'s Neptunia', [['4cl', 9.8]], 'Flore littorale, finale d\'agrumes'],
      ['Hendrick\'s Orbium', [['4cl', 9.8]], 'Quinine, armoise et lotus bleu'],
      ['Hendrick\'s Grand Cabaret', [['4cl', 9.8]], 'Pêche et concombre'],
      ['Hendrick\'s Oasium', [['4cl', 9.8]], 'Édition limitée : herbes aromatiques et fruits'],
      ['Gin Mare', [['4cl', 9.8]], 'Thym, romarin, basilic, oranges de Séville'],
      ['Bulldog', [['4cl', 9.8]], 'Genièvre, amande, cassis, litchi et citron'],
      ['Après 92 Black Raspberry', [['4cl', 9.8]], 'Aromatisé à la mûre'],
      ['Après 92 Spices & Orange', [['4cl', 9.8]], 'Orange sanguine et épices, façon vin chaud'],
    ].map((x) => [...x.slice(0, 3), { optionGroups: ref('22-tonic') }]),
    'Rhums': [
      ['Sailor Jerry', dose(3.6, 7.3), 'Doux : vanille et caramel'],
      ['Havana Club 3 ans', dose(3.6, 7.3), 'Doux, légèrement épicé, vanille'],
      ['Diplomático', dose(5.1, 10.3), 'Reserva Exclusiva, 12 ans en fût de chêne blanc'],
      ['Diplomático Planas', dose(5.1, 10.3), ''],
      ['Pacto Navío', dose(5.1, 10.3), 'Doux, soyeux, boisé : crème, cannelle, agrumes'],
      ['Kraken', dose(5.1, 10.3), 'Ambré épicé : vanille, girofle, cannelle'],
      ['Centenario 20 ans', dose(6.1, 12.3), 'Vanille, orange confite, chocolat noir, tabac'],
      ['Matusalem 23 ans', dose(6.6, 13.3), 'Soyeux : noisettes et amandes grillées'],
      ['Zacapa 23 ans', dose(6.6, 13.3), 'Vanille et épices, finale cannelle et boisée'],
      ['Don Papa Baroko', dose(5.1, 10.3), 'Vanille, agrumes, chêne et miel'],
      ['Bumbu', dose(5.1, 10.3), 'Doux : banane mûre et fruits exotiques'],
      ['Bumbu XO', dose(6.1, 12.3), '18 ans en fûts de cognac'],
      ['La Hechicera', dose(6.5, 13.3), ''],
      ['Secha Silva', dose(5, 10.3), ''],
    ].map((x) => [...x, { optionGroups: ref('22-diluant') }]),
    'Tequilas': [
      ['Milagro', [['4cl', 9.3], ['8cl', 18.3]], '100 % agave bleu, douce et fraîche'],
      ['Espolòn Blanco', [['4cl', 9.3], ['8cl', 18.3]], 'Fruits tropicaux, zeste de citron, pointe de poivre'],
      ['Espolòn Reposado', dose(4.5, 9.3), ''],
      ['Camino Real', dose(3.8, 7.3), ''],
      ['Don Julio Blanco', [['4cl', 9.3]], 'Agrumes et vanille'],
      ['Don Julio Reposado', [['4cl', 10.3]], 'Huit mois en fût de chêne blanc · 38°'],
    ].map((x) => [...x, { optionGroups: ref('22-diluant') }]),
    'Whiskies': [
      ['Jack Daniel\'s', dose(4.3, 8.3, 'Shot'), 'Tennessee, filtré au charbon'],
      ['Jack Honey', dose(4.3, 8.3, 'Shot'), 'Liqueur de miel et whiskey'],
      ['Jack Rye', dose(4.3, 8.3, 'Shot'), 'Tennessee de seigle'],
      ['Jack Fire', dose(4.3, 8.3, 'Shot'), 'Liqueur de cannelle et whiskey'],
      ['Jack Apple', dose(4.3, 8.3, 'Shot'), 'Liqueur de pomme et whiskey'],
      ['Gentleman Jack', dose(5.3, 10.3), 'Filtré deux fois, sucré et délicat'],
      ['Talisker Skye', dose(4.8, 9.3, 'Shot'), 'Single malt, fini en fût de porto'],
      ['Monkey Shoulder', dose(5.8, 11.3, 'Shot'), 'Blended malt : vanille et cannelle'],
      ['Nikka', dose(5.8, 11.3, 'Shot'), 'Blended japonais : miel, vanille, boisé'],
      ['Sexton', dose(5.3, 10.3), 'Irlandais, fût de xérès : café, chocolat, amande'],
      ['Cardhu', dose(6.3, 12.3), 'Single malt : pomme, légèrement boisé'],
      ['Chivas 18 ans', dose(6.3, 12.3, 'Shot'), 'Vanille, caramel, datte'],
      ['Glenlivet 18 ans', dose(6.3, 12.3, 'Shot'), 'Caramel, noisette, vanille'],
      ['Blanton\'s', dose(6.3, 12.3, 'Shot'), 'Bourbon du Kentucky, boisé et vanillé'],
      ['The Balvenie', dose(10, 20), ''],
    ].map((x) => [...x, { optionGroups: ref('22-diluant') }]),
    'Vodkas': [
      ['Zubrówka Biała', dose(4.1, 7.3, 'Shot'), 'Vodka polonaise', { optionGroups: ref('22-diluant') }],
      ['Eristoff Black', dose(3.8, 7.3), 'Fruits des bois, framboise', { optionGroups: ref('22-diluant') }],
      ['Vodka Zubrówka Red Bull', 9.5, '', { optionGroups: ref('22-redbull') }],
    ],
    'Cognacs': [
      ['Hennessy', dose(5, 10.3), '', { optionGroups: ref('22-diluant') }],
      ['Rémy Martin 1738', dose(7.5, 15), '', { optionGroups: ref('22-diluant') }],
    ],
    'Liqueurs': [
      ['Chartreuse verte', dose(4.1, 8.3, 'Shot'), '130 plantes, recette secrète'],
      ['Chartreuse jaune', dose(4.1, 8.3, 'Shot'), 'Fleurs, épices et miel'],
      ['Chartreuse MOF', dose(4.6, 9.3, 'Shot'), 'Cuvée des Meilleurs Ouvriers de France'],
      ['Génépi', dose(4.1, 8.3, 'Shot'), 'Plantes alpines'],
      ['Get 27', dose(3.6, 7.3, 'Shot', '5cl'), 'Menthe'],
      ['Get 31', dose(3.6, 7.3, 'Shot', '5cl'), 'Menthe glaciale'],
      ['Baileys', dose(3.6, 7.3, 'Shot', '5cl'), 'Whiskey irlandais et crème'],
      ['Bumbu Cream', dose(3.6, 7.3, 'Shot'), ''],
      ['Cointreau', dose(4.1, 8.3, 'Shot'), 'Écorces d\'orange'],
      ['Anderos', dose(4.3, 8.3), 'Liqueur à 30°'],
      ['Limoncello', dose(3.8, 7.3), 'Liqueur de citron italienne'],
      ['Cachaça', dose(3.6, 7.3, 'Shot'), 'Eau-de-vie de canne brésilienne', { optionGroups: ref('22-diluant') }],
    ],
    'Apéritifs': [
      ['Ricard', 2.9, ''],
      ['51', 2.9, ''],
      ['Pastis des Alpes', 3.1, ''],
      ['Martini blanc', 4.1, ''],
      ['Martini rouge', 4.1, ''],
      ['Martini Fiero', 4.1, ''],
      ['Kir', 4.2, ''],
      ['Suze', 4.6, ''],
      ['Suze Tonic', 5.2, ''],
      ['Absinthe', [['Shot', 5], ['4cl', 10]], 'Élue meilleure absinthe au monde en 2013'],
      ['Supplément sirop', 0.3, '', { optionGroups: ref('22-sirop') }],
    ],
  },

  '22-bouteilles': {
    'Rhums': [
      ['Havana Especial', 80], ['Sailor Jerry', 80], ['Kraken', 120], ['Bumbu', 120], ['Zacapa', 300],
    ],
    'Vodkas': [
      ['Zubrówka Biała', 80], ['Belvedere', 90], ['Grey Goose', 120], ['Cîroc Red Berry', 130],
    ],
    'Whiskies': [
      ['Monkey Shoulder', 90],
      ['Jack Daniel\'s', 120, '', { optionGroups: [choix('Jack', ['Classic', 'Honey', 'Apple', 'Rye', 'Fire'])] }],
      ['Jack Daniel\'s Blackberry', 130],
    ],
    'Gins': [
      ['Bombay', 90],
      ['Hendrick\'s', 120, '', { optionGroups: [choix('Hendrick\'s', ['Classic', 'Oasium', 'Flora Adora', 'Orbium', 'Grand Cabaret'])] }],
      ['Tanqueray', 120, '', { optionGroups: [choix('Tanqueray', ['Classic', 'Cassis', 'Orange'])] }],
    ],
    'Chartreuses': [
      ['Chartreuse verte', 120], ['Chartreuse jaune', 120], ['Chartreuse MOF', 150],
    ],
    'Apéritifs': [
      ['Get 27', 70], ['Baileys', 70], ['Get 31', 70], ['Ricard', 70], ['51', 70], ['Génépi', 80],
      ['San José (tequila)', 80], ['Jägermeister', 90, 'Red Bull compris'],
    ],
  },

  '22-vins': {
    'Blancs': [
      ['Orélie', verre(4.1, 21)], ['Chardonnay', verre(4.6, 23)], ['Uby', verre(4.8, 24)],
    ],
    'Rouges': [
      ['Malbec Les Jamelles', verre(4.5, 21)], ['Côte de Bœuf', verre(4.5, 21)],
      ['Crozes-Hermitage Cave de Tain', [['Bouteille 75cl', 30]]],
    ],
    'Rosés': [
      ['Cap des Pins', verre(4.3, 21)], ['Miraval', [['Verre 12,5cl', 5.2], ['Bouteille 70cl', 25]]],
    ],
    'Champagnes': [
      ['Veuve Clicquot', [['Bouteille 75cl', 130]]],
      ['Moët & Chandon Ice Impérial', [['Bouteille', 110]]],
      ['Moët & Chandon Ice Impérial Rosé', [['Bouteille', 110]]],
    ],
  },

  '22-softs': {
    'Sirops': [
      ['Sirop à l\'eau', [['Normal', 2.8], ['XXL', 4.3]], '', { optionGroups: ref('22-sirop') }],
      ['Diabolo', [['Normal', 3.8], ['XXL', 5.8]], '', { optionGroups: ref('22-sirop') }],
    ],
    'Sodas': [
      ['Coca', 3.8], ['Coca Zéro', 3.8], ['Coca Cherry', 3.8], ['Sprite', 3.8], ['Fanta Orange', 3.8],
      ['Orangina', 3.8], ['Fuzetea Pêche', 3.8], ['Schweppes Agrum', 3.8], ['Badoit Rouge', 3.8], ['Limonade', 3.6],
    ],
    'Schweppes premium': [
      ['Schweppes Ginger Beer', 4.8], ['Schweppes Hibiscus', 4.8], ['Schweppes Pomelo', 4.8],
      ['Schweppes Lemon', 4.8], ['Schweppes White Peach', 4.8],
    ],
    'Jus': [
      ['Jus Granini', 3.8, '', { optionGroups: [choix('Jus', ['Pomme', 'Ananas', 'Abricot', 'Mangue', 'Tomate'])] }],
    ],
    'Red Bull': [
      ['Red Bull', 4.8, '', { optionGroups: ref('22-redbull') }],
    ],
  },

  '22-apero': {
    '': [
      ['Saucisson artisanal', 9.2, '', { optionGroups: [choix('Saucisson', ['Nature', 'Noisettes', 'Beaufort', 'Fumé'])] }],
      ['Formule saucisson + pinte', 15.5, 'Saucisson artisanal au choix et une pinte au choix', {
        optionGroups: [choix('Saucisson', ['Nature', 'Noisettes', 'Beaufort', 'Fumé']), { ref: '22-pinte' }] }],
      ['Saint-Marcellin fondu', 8.2, 'Avec pain et ciboulette'],
      ['Formule Saint-Marcellin + pinte', 14.5, 'Saint-Marcellin fondu et une pinte au choix', { optionGroups: ref('22-pinte') }],
      ['Plateau mixte', [['2 pers.', 14.5], ['4 pers.', 20.5]], 'Fromages et charcuteries'],
    ],
  },

  '22-boutique': {
    '': [
      ['Pull du 22 rouge', 30], ['T-shirt du 22 rouge', 15], ['Polo du 22 rouge', 20],
      ['T-shirt du 22', 15], ['Polo du 22', 20], ['Bonnet du 22', 12], ['Tote bag du 22', 4],
      ['Écocup couvercle du 22', 10], ['Zippo du 22', 10], ['Magnet du 22', 2],
      ['Briquet décapsuleur du 22', 3], ['Briquet tempête du 22', 3],
      ['Super pack du 22', 70, 'Pull rouge, t-shirt rouge, polo rouge, zippo, décapsuleur'],
    ],
  },
};

// ── Dossiers ─────────────────────────────────────────────────
// Dans ces familles, chaque sous-famille d'au moins deux touches devient un
// dossier ; une touche seule reste à la racine (un dossier d'une touche coûte
// un geste pour rien). Les enchaînements se règlent sur le dossier : le tonic
// sur Gin, le diluant sur les alcools bruns et la tequila.
const EN_DOSSIERS = ['22-spiritueux', '22-bieres', '22-bouteilles', '22-vins', '22-softs'];
const REGLAGE_DOSSIER = {
  '22-spiritueux': {
    'Gin tonic': { name: 'Gin', color: '#5CC8A8', chaine: '22-tonic' },
    'Rhums': { color: '#F0B94A', chaine: '22-diluant' },
    'Tequilas': { color: '#B9D86E', chaine: '22-diluant' },
    'Whiskies': { color: '#F2986A', chaine: '22-diluant' },
    'Vodkas': { color: '#8DB8F2' },
    'Cognacs': { color: '#EC93A6', chaine: '22-diluant' },
    'Liqueurs': { color: '#C9A8F2' },
    'Apéritifs': { color: '#E8D27A' },
  },
  '22-bieres': { 'Pressions': { color: '#E8D27A' }, 'Bouteilles': { color: '#F2986A' }, 'Sans alcool 0°': { color: '#8DB8F2' } },
  '22-vins': { 'Blancs': { color: '#E8D27A' }, 'Rouges': { color: '#EC93A6' }, 'Rosés': { color: '#F2986A' }, 'Champagnes': { color: '#A9D4E8' } },
  '22-softs': { 'Sirops': { color: '#EC93A6' }, 'Sodas': { color: '#8DB8F2' }, 'Schweppes premium': { color: '#E8D27A' } },
};
// Dans le dossier Gin, une marque d'au moins deux gins a son propre dossier.
const MARQUES_GIN = ['Hendrick\'s', 'Malfy', 'June', 'Tanqueray', 'Bombay', 'Après 92'];
const COULEUR_MARQUE = '#A9D4E8';

function construire() {
  const out = [];
  const dossiers = [];
  const vus = new Set();
  let rang = 10000;
  let rangDossier = 200;
  const dossier = (id, name, parent, extra = {}) => {
    if (!dossiers.some((d) => d.id === id)) dossiers.push({ id, name, parent, order: rangDossier++, ...extra });
    return id;
  };

  for (const [famille, subs] of Object.entries(PRODUITS)) {
    for (const [sub, lignes] of Object.entries(subs)) {
      // Où vont les touches de cette sous-famille.
      let ici = famille;
      let chaine = null;
      if (EN_DOSSIERS.includes(famille) && sub && lignes.length >= 2) {
        const r = REGLAGE_DOSSIER[famille]?.[sub] || {};
        chaine = r.chaine || null;
        ici = dossier(`${famille}-${slug(sub)}`, r.name || sub, famille,
          { ...(r.color ? { color: r.color } : {}), ...(chaine ? { optionGroups: [{ ref: chaine }] } : {}) });
      }
      const marques = sub === 'Gin tonic'
        ? MARQUES_GIN.filter((m) => lignes.filter(([n]) => n.startsWith(m)).length >= 2) : [];

      for (const [name, prix, desc = '', extra = {}] of lignes) {
        // L'id garde l'ancienne écriture (famille + sous-famille + nom) : ces
        // fiches sont déjà en service, ranger n'est pas renommer.
        let id = `${famille}-${slug(sub ? `${sub} ${name}` : name)}`;
        while (vus.has(id)) id += '-2';
        vus.add(id);
        const marque = marques.find((m) => name.startsWith(m));
        const categoryId = marque ? dossier(`${ici}-${slug(marque)}`, marque, ici, { color: COULEUR_MARQUE }) : ici;
        // Ce que le dossier enchaîne ne se répète pas sur la touche.
        const groupes = (extra.optionGroups || []).filter((g) => !(chaine && g.ref === chaine));
        const fiche = {
          id, categoryId, sub, name,
          variants: v(prix),
          options: [],
          optionGroups: groupes,
          happyHour: false,   // le 1+1 est celui du Bluebird ; le Happy Hour du 22 a ses propres prix
          desc: famille === '22-bouteilles' && !desc ? '2 softs offerts' : desc,
          available: true,
          order: rang++,
        };
        if (extra.type) fiche.type = extra.type;
        if (extra.alcools) fiche.alcools = extra.alcools;
        if (extra.metre) fiche.metre = extra.metre;
        out.push(fiche);
      }
    }
  }
  return { produits: out, dossiers };
}

const CONSTRUIT = construire();
export const PRODUCTS_22 = CONSTRUIT.produits;
/** Les familles du 22 (racines) puis leurs dossiers. */
export const CATEGORIES_22 = [...RACINES_22, ...CONSTRUIT.dossiers];
