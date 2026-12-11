// Fiches du 22 — un shot par touche (12/2026). Quand le même alcool existe déjà
// en spiritueux, le shot reprend sa fiche et ne change que le service : le
// goût d'une Chartreuse ne dépend pas du verre.
import s2 from './22-spiritueux-2.js';
import bouteilles from './22-bouteilles-apero-boutique.js';

const MESURE = 'Servi en shot. Se met dans un mètre de 10, panachable avec les autres shots (sauf Jägerbomb).';
const shot = (fiche, extra = {}) => ({ ...fiche, service: MESURE, ...extra });

const F = {
  '22-shooters-spiritueux-chartreuse-verte': shot(s2['22-spiritueux-liqueurs-chartreuse-verte'], { service: `${MESURE} Prévenir : 55 %.` }),
  '22-shooters-spiritueux-chartreuse-jaune': shot(s2['22-spiritueux-liqueurs-chartreuse-jaune']),
  '22-shooters-spiritueux-genepi': shot(s2['22-spiritueux-liqueurs-genepi']),
  '22-shooters-spiritueux-anderos': shot(s2['22-spiritueux-liqueurs-anderos']),
  '22-shooters-spiritueux-cointreau': shot(s2['22-spiritueux-liqueurs-cointreau']),
  '22-shooters-spiritueux-limoncello': shot(s2['22-spiritueux-liqueurs-limoncello']),
  '22-shooters-spiritueux-absolut': {
    pitch: 'La vodka suédoise la plus connue, servie pure et bien froide. Neutre et propre : le shot pour ceux qui ne veulent pas de sucre.',
    faits: [['Origine', 'Suède'], ['Degré', '40 %'], ['Type', 'Vodka'], ['Profil', 'Neutre, net']],
    deg: [['Nez', 'Discret, céréale'], ['Bouche', 'Nette, un peu poivrée'], ['Finale', 'Courte et chaude']],
    service: MESURE,
    tags: ['Neutre', 'Sec', 'Fort'],
    jauges: [['Puissance', 70], ['Douceur', 10], ['Fraîcheur', 40]],
    alt: [['Plus de goût, des Alpes', 'Génépi'], ['Doux et crémeux', 'Baileys'], ['Le classique des tablées', 'Teqpaf']],
    infos: [['Alcool fort', true]],
    verifier: false,
  },

  '22-shooters-jack-jack-classic': shot(s2['22-spiritueux-whiskies-jack-daniel-s']),
  '22-shooters-jack-jack-honey': shot(s2['22-spiritueux-whiskies-jack-honey']),
  '22-shooters-jack-jack-fire': shot(s2['22-spiritueux-whiskies-jack-fire']),
  '22-shooters-jack-jack-rye': shot(s2['22-spiritueux-whiskies-jack-rye']),
  '22-shooters-jack-jack-apple': shot(s2['22-spiritueux-whiskies-jack-apple']),
  '22-shooters-jack-jack-blackberry': shot(bouteilles['22-bouteilles-whiskies-jack-daniel-s-blackberry']),

  '22-shooters-cremeux-baileys': shot(s2['22-spiritueux-liqueurs-baileys']),
  '22-shooters-cremeux-baby-guinness': {
    pitch: 'Un shot qui ressemble à une mini-pinte de Guinness : liqueur de café en bas, crème de Baileys posée dessus. Sucré, café, crémeux.',
    faits: [['Type', 'Shot à étages'], ['Base', 'Liqueur de café + Baileys'], ['Profil', 'Café, crème, sucré'], ['Force', 'Douce']],
    deg: [['Dans le verre', 'Liqueur de café, puis Baileys versé doucement sur le dos d’une cuillère pour faire la « mousse ».'], ['Le goût', 'Café sucré puis crème : un dessert en une gorgée.']],
    service: MESURE,
    tags: ['Café', 'Crémeux', 'Sucré', 'Festif'],
    jauges: [['Puissance', 30], ['Douceur', 85], ['Fraîcheur', 10]],
    alt: [['Crémeux aussi', 'Baileys'], ['Crème et amande', 'Orgasme'], ['Menthe fraîche', 'Get 27']],
    infos: [['Contient du lait', true]],
    verifier: true,
  },
  '22-shooters-cremeux-orgasme': {
    pitch: 'Le shot doux et crémeux par excellence : Baileys, amaretto et liqueur de café. Goût de praliné, très sucré, aucune brûlure.',
    faits: [['Type', 'Shot mélangé'], ['Base', 'Baileys, amaretto, liqueur de café'], ['Profil', 'Amande, café, crème'], ['Force', 'Douce']],
    deg: [['Dans le verre', 'Baileys, amaretto et liqueur de café, à parts égales.'], ['Le goût', 'Amande et café enrobés de crème.']],
    service: MESURE,
    tags: ['Crémeux', 'Amande', 'Café', 'Sucré'],
    jauges: [['Puissance', 30], ['Douceur', 90], ['Fraîcheur', 10]],
    alt: [['Crémeux aussi', 'Baileys'], ['Café et crème', 'Baby Guinness'], ['Plus de caractère', 'Chartreuse jaune']],
    infos: [['Contient du lait et des fruits à coque (amaretto)', true]],
    verifier: true,
  },

  '22-shooters-classiques-teqpaf': {
    pitch: 'Le shot qui claque : tequila et limonade dans un verre fermé à la main, frappé sur le comptoir, bu d’un coup pendant qu’il mousse.',
    faits: [['Type', 'Shot frappé'], ['Base', 'Tequila + limonade'], ['Profil', 'Pétillant, agave'], ['Force', 'Moyenne']],
    deg: [['Le geste', 'On couvre le verre de la main, on frappe sur le comptoir : ça mousse, on boit tout de suite.'], ['Le goût', 'Agave et bulles sucrées.']],
    service: `${MESURE} Le client frappe lui-même le verre : poser un dessous de verre.`,
    tags: ['Festif', 'Pétillant', 'Tequila'],
    jauges: [['Puissance', 55], ['Douceur', 50], ['Fraîcheur', 55]],
    alt: [['Tequila sans bulles', 'Camino Real'], ['Doux et crémeux', 'Orgasme'], ['Menthe fraîche', 'Get 27']],
    infos: [['Alcool fort', true]],
    verifier: true,
  },
  '22-shooters-classiques-havana': {
    pitch: 'Le shot de rhum cubain Havana Club : vanille, canne et un peu de bois. Facile, rond, pour ceux qui aiment le rhum.',
    faits: [['Origine', 'Cuba'], ['Type', 'Rhum'], ['Profil', 'Vanille, canne'], ['Force', 'Forte']],
    deg: [['Nez', 'Canne à sucre, vanille'], ['Bouche', 'Ronde, légèrement boisée'], ['Finale', 'Courte et douce']],
    service: MESURE,
    tags: ['Rhum', 'Vanillé', 'Rond'],
    jauges: [['Puissance', 65], ['Douceur', 45], ['Fraîcheur', 20]],
    alt: [['Le même en long drink', 'Cuba Libre'], ['Rhum épicé', 'Kraken'], ['Plus doux', 'Bumbu Cream']],
    infos: [['Alcool fort', true]],
    verifier: true,
  },
  '22-shooters-classiques-get-27': shot(s2['22-spiritueux-liqueurs-get-27']),

  '22-shooters-maison-arrange-du-moment': {
    pitch: 'Le rhum arrangé de la semaine, fait au bar : des fruits ou des épices qui ont macéré dans le rhum. Le shot le moins cher, et il change souvent.',
    faits: [['Origine', 'Fait maison'], ['Type', 'Rhum arrangé'], ['Profil', 'Selon le bocal'], ['Force', 'Forte']],
    deg: [['Ce que c’est', 'Du rhum où ont macéré fruits ou épices pendant des semaines.'], ['Le goût', 'Dépend du bocal : demander au bar le parfum du moment.']],
    service: `${MESURE} Annoncer le parfum du moment.`,
    tags: ['Maison', 'Fruité', 'Rhum'],
    jauges: [['Puissance', 60], ['Douceur', 60], ['Fraîcheur', 30]],
    alt: [['Rhum pur', 'Havana'], ['Doux et crémeux', 'Orgasme'], ['Des Alpes', 'Génépi']],
    infos: [['Parfum et allergènes selon le bocal : demander au bar', false]],
    verifier: true,
  },
  '22-shooters-absinthe-absinthe': shot(s2['22-spiritueux-aperitifs-absinthe'], { service: `${MESURE} Prévenir que c’est très fort.` }),

  '22-shooters-metre-metre-de-shots': {
    pitch: 'Dix shots alignés sur une planche, au choix et panachés. Le prix est la somme des dix : chaque shot compte pour un dixième du mètre de son type.',
    faits: [['Format', '10 shots'], ['Panachage', 'Libre, sauf Jägerbomb'], ['Prix', 'Somme des dix parts'], ['Pour', 'Une tablée']],
    deg: [['Exemple', '5 Baileys (3,10 € la part) + 5 Jack (3 € la part) = 30,50 €.'], ['Au comptoir', 'Shooters › « Mètre de 10 » : on touche les dix shots, le mètre part tout seul au ticket.']],
    service: 'Sur la planche du mètre, servie à table.',
    tags: ['Festif', 'À partager'],
    jauges: [['Puissance', 60], ['Douceur', 60], ['Fraîcheur', 30]],
    alt: [['Un seul shot', 'Teqpaf'], ['Le classique', 'Jägerbomb']],
    infos: [],
    verifier: false,
  },
};

// Une fiche d'origine absente (renommée dans son fichier) ne doit pas casser
// les autres : on ne garde que celles qui ont un texte.
export default Object.fromEntries(Object.entries(F).filter(([, f]) => f && f.pitch));
