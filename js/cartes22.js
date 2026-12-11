// cartes22.js — comment la carte du 22 se range à l'écran du comptoir.
//
// L'accueil montre une touche par page (une famille, ou un dossier promu comme
// Apéritifs). Une page est une grille de 6 × 6 cases où l'on pose des cards ;
// une card regroupe des produits (« Blondes », « IPA »…) ou ouvre une autre
// page (la card « Gin tonic » de Spiritueux). Les cards se déplacent,
// s'agrandissent, se créent et s'effacent depuis le comptoir, en mode
// Disposition : rien ici n'est figé, c'est seulement le rangement de départ.
//
// La disposition vit dans un réglage synchronisé (`cartes-22`) : tous les iPads
// du 22 ont le même comptoir. Tant que personne n'y a touché, c'est celle-ci.
//
// Une card ne contient que des ids de produits : renommer, changer un prix ou
// mettre en rupture se fait sur le produit, et se voit partout. Un produit de
// la famille qui n'est posé dans aucune card (créé depuis Produits, retiré
// d'une card) apparaît dans la bande « À ranger » de sa page : rien ne se perd.
// Ceux qu'on ne veut plus voir au comptoir vont dans `caches`.

export const CLE_CARTES = 'cartes-22';

const ids = (prefixe, noms) => noms.map((n) => prefixe + n);
const K = (nom, c, r, w, h, tuiles, extra = {}) => ({ id: `k-${nom}-${c}-${r}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'), nom, c, r, w, h, tuiles, ...extra });
const dossier = (nom, c, r, w, h, page) => K(nom, c, r, w, h, [], { dossier: page });

const PR = '22-bieres-pressions-';
const SA = '22-bieres-sans-alcool-0-';
const CO = '22-cocktails-';
const SH = '22-shooters-';
const LI = '22-spiritueux-liqueurs-';
const GT = '22-spiritueux-gin-tonic';
const AP = '22-spiritueux-aperitifs-';
const BO = '22-bouteilles-';
const JAGER = (choix) => ({ p: '22-shooters-jagerbomb', choix, nom: choix });

export const DISPOSITION_22 = {
  accueil: ['22-happy-hour', '22-cocktails', '22-bieres', '22-shooters', '22-spiritueux', '22-spiritueux-aperitifs',
    '22-bouteilles', '22-vins', '22-softs', 'snack', '22-apero', '22-boutique'],
  // Les anciens shooters « à l'unité ou au mètre » : remplacés par un shot par
  // touche et le mètre libre. Le mètre lui-même ne se touche pas : il se compose.
  caches: [`${SH}shooters-arranges`, `${SH}shooters`, `${SH}shooters-spiritueux`, `${SH}le-metre-jack`,
    `${SH}shooter-absinthe`, `${SH}metre-metre-de-shots`],
  pages: {
    '22-happy-hour': { cartes: [
      K('Bières', 1, 1, 6, 2, ids('22-happy-hour-happy-hour-', ['bud', 'blanche-des-neiges', 'la-bagarre', 'yankee-neipa', 'kasteel-rouge-0', 'kasteel-0-bouteille'])),
      K('Shots et apéro', 1, 3, 6, 1, ids('22-happy-hour-happy-hour-', ['jagerbomb', 'ricard', '51', 'bouteille-de-ricard'])),
    ] },
    '22-cocktails': { cartes: [
      K('Classiques', 1, 1, 4, 3, ids(CO, ['sex-on-the-beach', 'cosmopolitan', 'purple-mojito', 'pornstar-martini', 'daiquiri',
        'seven-years-storm', 'cuba-libre', 'caipirinha', 'old-fashioned', 'bee-s-knees', 'smash', 'negroni', 'last-word',
        'tropical-flirt', 'corona-sunrise', 'margarita', 'paloma', 'fizz-limoncello', 'long-island-special', 'ricardo'])),
      K('Signatures', 5, 1, 2, 1, ids(CO, ['le-22', 'le-savoyard'])),
      K('Tonics', 5, 2, 2, 2, ids(CO, ['gin-to-sur-mesure', 'rosso-tonic', 'bianco-tonic', 'italian-tonic'])),
      K('Mules', 1, 4, 3, 2, ids(CO, ['moscow-mule', 'jamaican-mule', 'london-mule', 'tennessee-mule', 'genepi-mule', 'cannabis-mule', 'kraken-stormy'])),
      K('Spritz', 4, 4, 3, 2, ids(CO, ['aperol-spritz', 'hugo-spritz', 'italicus-spritz', 'melon-spritz', 'limoncello-spritz'])),
      K('Sans alcool', 1, 6, 6, 1, ids(CO, ['virgin-martini-tonic', 'virgin-sex-on-the-beach', 'virgin-watermelon', 'virgin-pornstar', 'virgin-mojito', 'virgin-tropical-flirt'])),
    ] },
    '22-bieres': { cartes: [
      K('Blondes', 1, 1, 3, 2, ids(PR, ['bud', 'leffe-blonde', 'floris-cactus', 'delirium-tremens', 'tripel-karmeliet', 'paix-dieu', 'paix-dieu-nova'])),
      K('IPA', 4, 1, 3, 1, ids(PR, ['goose-island', 'la-bagarre', 'stuut-ipa', 'yankee-trouble'])),
      K('Fruitées', 4, 2, 3, 1, ids(PR, ['kasteel-framboise', 'kasteel-rouge', 'kasteel-tropical', 'mont-blanc-bleue'])),
      K('Blanches', 1, 3, 3, 1, ids(PR, ['blanche-des-neiges', 'hoegaarden-blanche', 'mont-blanc-verte'])),
      K('Ambrées et brunes', 4, 3, 3, 1, ids(PR, ['mont-blanc-rousse', 'guinness', 'delirium-hivernum'])),
      K('Bouteilles', 1, 4, 3, 1, ids('22-bieres-bouteilles-', ['desperados', 'corona', 'cidre-doux'])),
      K('Sans alcool', 4, 4, 3, 2, ids(SA, ['kasteel-rouge-0', 'kasteel-tropical-0', 'kasteel-0-bouteille', 'corona-sans-alcool', 'guinness-sans-alcool'])),
    ] },
    '22-shooters': { cartes: [
      K('Spiritueux', 1, 1, 3, 2, ids(`${SH}spiritueux-`, ['chartreuse-verte', 'chartreuse-jaune', 'genepi', 'absolut', 'anderos', 'cointreau', 'limoncello'])),
      K('Jack', 4, 1, 3, 2, ids(`${SH}jack-`, ['jack-classic', 'jack-blackberry', 'jack-fire', 'jack-honey', 'jack-rye', 'jack-apple'])),
      K('Jägerbomb', 1, 3, 3, 2, ['Classic', 'Myrtille', 'Pastèque', 'Abricot Fraise', 'Coco', 'Sans sucre'].map(JAGER)),
      K('Crémeux', 4, 3, 3, 1, ids(`${SH}cremeux-`, ['baileys', 'baby-guinness', 'orgasme'])),
      K('Classiques', 4, 4, 3, 1, ids(`${SH}classiques-`, ['teqpaf', 'havana', 'get-27'])),
      K('Maison', 1, 5, 3, 1, [`${SH}maison-arrange-du-moment`]),
      K('Absinthe', 4, 5, 3, 1, [`${SH}absinthe-absinthe`]),
    ] },
    '22-spiritueux': { cartes: [
      K('Rhums', 1, 1, 4, 2, ids('22-spiritueux-rhums-', ['sailor-jerry', 'havana-club-3-ans', 'diplomatico', 'diplomatico-planas', 'pacto-navio',
        'kraken', 'centenario-20-ans', 'matusalem-23-ans', 'zacapa-23-ans', 'don-papa-baroko', 'bumbu', 'bumbu-xo', 'la-hechicera', 'secha-silva'])),
      dossier('Gin tonic', 5, 1, 2, 2, GT),
      K('Whiskies', 1, 3, 4, 2, ids('22-spiritueux-whiskies-', ['jack-daniel-s', 'jack-honey', 'jack-rye', 'jack-fire', 'jack-apple', 'gentleman-jack',
        'talisker-skye', 'monkey-shoulder', 'nikka', 'sexton', 'cardhu', 'chivas-18-ans', 'glenlivet-18-ans', 'blanton-s', 'the-balvenie'])),
      K('Tequilas', 5, 3, 2, 2, ids('22-spiritueux-tequilas-', ['milagro', 'espolon-blanco', 'espolon-reposado', 'camino-real', 'don-julio-blanco', 'don-julio-reposado'])),
      K('Liqueurs', 1, 5, 4, 2, ids(LI, ['chartreuse-verte', 'chartreuse-jaune', 'chartreuse-mof', 'genepi', 'get-27', 'get-31', 'baileys',
        'bumbu-cream', 'cointreau', 'anderos', 'limoncello', 'cachaca'])),
      K('Vodkas et cognacs', 5, 5, 2, 2, [...ids('22-spiritueux-vodkas-', ['zubrowka-bia-a', 'eristoff-black', 'vodka-zubrowka-red-bull']),
        ...ids('22-spiritueux-cognacs-', ['hennessy', 'remy-martin-1738'])]),
    ] },
    [GT]: { cartes: [
      K('Hendrick\'s', 1, 1, 4, 2, ids(`${GT}-hendrick-s`, ['', '-flora-adora', '-neptunia', '-orbium', '-grand-cabaret', '-oasium'])),
      K('Malfy', 5, 1, 2, 2, ids(`${GT}-malfy-`, ['originale', 'citron', 'pamplemousse', 'orange'])),
      K('Tanqueray', 1, 3, 3, 1, ids(`${GT}-tanqueray`, ['', '-cassis', '-orange'])),
      K('Bombay', 4, 3, 3, 1, ids(`${GT}-bombay`, ['', '-bramble'])),
      K('June', 1, 4, 3, 1, ids(`${GT}-june-`, ['peche', 'poire', 'pasteque'])),
      K('Après 92', 4, 4, 3, 1, ids(`${GT}-apres-92-`, ['black-raspberry', 'spices-orange'])),
      K('Autres gins', 1, 5, 4, 1, ids(`${GT}-`, ['gin-mare', 'bulldog', 'cannabis'])),
    ] },
    '22-spiritueux-aperitifs': { couleur: '#A9D4E8', cartes: [
      K('Anisés', 1, 1, 3, 1, ids(AP, ['ricard', '51', 'pastis-des-alpes'])),
      K('Vermouths', 4, 1, 3, 1, ids(AP, ['martini-blanc', 'martini-rouge', 'martini-fiero']), { pre: 'Martini' }),
      K('Amers et autres', 1, 2, 3, 1, ids(AP, ['kir', 'suze', 'suze-tonic', 'absinthe'])),
      K('Extras', 4, 2, 3, 1, [`${AP}supplement-sirop`]),
    ] },
    '22-bouteilles': { cartes: [
      K('Rhums', 1, 1, 3, 2, ids(`${BO}rhums-`, ['havana-especial', 'sailor-jerry', 'kraken', 'bumbu', 'zacapa'])),
      K('Vodkas', 4, 1, 3, 1, ids(`${BO}vodkas-`, ['zubrowka-bia-a', 'belvedere', 'grey-goose', 'ciroc-red-berry'])),
      K('Whiskies', 4, 2, 3, 1, ids(`${BO}whiskies-`, ['monkey-shoulder', 'jack-daniel-s', 'jack-daniel-s-blackberry'])),
      K('Gins', 1, 3, 3, 1, ids(`${BO}gins-`, ['bombay', 'hendrick-s', 'tanqueray'])),
      K('Chartreuses', 4, 3, 3, 1, ids(`${BO}chartreuses-`, ['chartreuse-verte', 'chartreuse-jaune', 'chartreuse-mof']), { pre: 'Chartreuse' }),
      K('Apéritifs et liqueurs', 1, 4, 6, 1, ids(`${BO}aperitifs-`, ['get-27', 'baileys', 'get-31', 'ricard', '51', 'genepi', 'san-jose-tequila', 'jagermeister'])),
    ] },
    '22-vins': { cartes: [
      K('Blancs', 1, 1, 3, 1, ids('22-vins-blancs-', ['orelie', 'chardonnay', 'uby'])),
      K('Rouges', 4, 1, 3, 1, ids('22-vins-rouges-', ['malbec-les-jamelles', 'cote-de-b-uf', 'crozes-hermitage-cave-de-tain'])),
      K('Rosés', 1, 2, 3, 1, ids('22-vins-roses-', ['cap-des-pins', 'miraval'])),
      K('Champagnes', 4, 2, 3, 1, ids('22-vins-champagnes-', ['veuve-clicquot', 'moet-chandon-ice-imperial', 'moet-chandon-ice-imperial-rose']), { pre: 'Moët & Chandon' }),
    ] },
    '22-softs': { cartes: [
      K('Sodas', 1, 1, 4, 2, ids('22-softs-sodas-', ['coca', 'coca-zero', 'coca-cherry', 'sprite', 'fanta-orange', 'orangina',
        'fuzetea-peche', 'schweppes-agrum', 'badoit-rouge', 'limonade'])),
      K('Sirops', 5, 1, 2, 1, ids('22-softs-sirops-', ['sirop-a-l-eau', 'diabolo'])),
      K('Red Bull et jus', 5, 2, 2, 1, ['22-softs-red-bull-red-bull', '22-softs-jus-jus-granini']),
      K('Schweppes premium', 1, 3, 4, 1, ids('22-softs-schweppes-premium-schweppes-', ['ginger-beer', 'hibiscus', 'pomelo', 'lemon', 'white-peach']), { pre: 'Schweppes' }),
    ] },
    snack: { cartes: [
      K('Fritures', 1, 1, 4, 2, ['snack-tenders-3-pieces', 'snack-nuggets-de-poulet-6-pieces', 'snack-sticks-mozza-6-pieces',
        'snack-oignons-rings-8-pieces', 'snack-camemberts-panes-6-pieces', 'snack-chili-cheese-6-pieces', 'snack-sticks-chevre-6-pieces']),
      K('Frites', 5, 1, 2, 1, ['snack-la-barquette', 'snack-frites-xxl']),
      K('À partager', 5, 2, 2, 1, ['snack-planche-tapas', 'snack-plateau-mix']),
    ] },
    '22-apero': { cartes: [
      K('Charcuterie et fromage', 1, 1, 3, 1, ids('22-apero-', ['saucisson-artisanal', 'saint-marcellin-fondu', 'plateau-mixte'])),
      K('Formules avec une pinte', 4, 1, 3, 1, ids('22-apero-', ['formule-saucisson-pinte', 'formule-saint-marcellin-pinte']), { pre: 'Formule' }),
    ] },
    '22-boutique': { cartes: [
      K('Vêtements', 1, 1, 3, 2, ids('22-boutique-', ['pull-du-22-rouge', 't-shirt-du-22-rouge', 'polo-du-22-rouge', 't-shirt-du-22', 'polo-du-22', 'bonnet-du-22'])),
      K('Objets', 4, 1, 3, 2, ids('22-boutique-', ['tote-bag-du-22', 'ecocup-couvercle-du-22', 'zippo-du-22', 'magnet-du-22', 'briquet-decapsuleur-du-22', 'briquet-tempete-du-22'])),
      K('Pack', 1, 3, 3, 1, ['22-boutique-super-pack-du-22']),
    ] },
  },
};

// Le produit qui porte un mètre de shots composé au comptoir.
export const METRE_22 = `${SH}metre-metre-de-shots`;

// Une tuile est un id de produit, ou { p, choix, nom } : un produit avec un
// choix déjà fait (le Jägerbomb Myrtille).
export const tuileProduit = (t) => (typeof t === 'string' ? t : t?.p);
export const COLS = 6;
export const ROWS = 6;
