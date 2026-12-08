// Catalogue & plan par défaut — généré depuis la sauvegarde du Bluebird.
// Carte dans lordre dorigine, tables numérotées par zone (Int 1XX / Arcade 2XX / Terrasse 3XX).

// Numéro de la carte. Une base neuve part directement à ce niveau ; les iPads
// déjà en service y montent par les retouches de migrations.js. Ce numéro vit
// ici et pas dans migrations.js pour que store.js puisse le lire sans importer
// migrations.js, qui importe déjà store.js.
import { classeCocktail } from './classement.js';
import { CATEGORIES_22, OPTION_GROUPS_22, PRODUCTS_22 } from './carte22.js';

export const CATALOG_REV = 20;

export const CATEGORIES = [
  {
    "id": "cocktails",
    "name": "Cocktails",
    "order": 0
  },
  {
    "id": "bieres",
    "name": "Bières",
    "order": 1
  },
  {
    "id": "softs",
    "name": "Softs",
    "order": 2
  },
  {
    "id": "shooters",
    "name": "Shooters",
    "order": 3
  },
  {
    "id": "spiritueux",
    "name": "Spiritueux",
    "order": 4
  },
  {
    "id": "vins",
    "name": "Vins",
    "order": 5
  },
  {
    "id": "snack",
    "name": "Cuisine",
    "cuisine": true,
    "au22": true,
    "order": 6
  },
  {
    "id": "evenement",
    "name": "\u00c9v\u00e9nement",
    "color": "#E58FB8",
    "order": 7
  },
  {
    "id": "halloween",
    "name": "Halloween",
    "color": "#F2913D",
    "order": 8
  },
  {
    "id": "hiver",
    "name": "Hiver",
    "color": "#A9D4E8",
    "order": 9
  },
  ...CATEGORIES_22,
];

// Sous-familles partagées : un produit les référence par id ({ ref: 'sauces' }),
// on ne recopie plus six sauces sur chaque snack.
export const OPTION_GROUPS = [
  {
    "id": "sauces",
    "name": "Sauces",
    "multi": true,
    "required": false,
    "choices": [
      {
        "label": "Ketchup",
        "delta": 0
      },
      {
        "label": "Mayonnaise",
        "delta": 0
      },
      {
        "label": "Barbecue",
        "delta": 0
      },
      {
        "label": "Algérienne",
        "delta": 0
      },
      {
        "label": "Samouraï",
        "delta": 0
      },
      {
        "label": "Burger",
        "delta": 0
      }
    ],
    "order": 0
  },
  {
    "id": "metre-mixte",
    "name": "Les dix shots du m\u00e8tre",
    "multi": true,
    "required": true,
    "count": 10,
    "repeat": true,
    "choices": [
      {
        "label": "01 · Bison Futé",
        "delta": 0
      },
      {
        "label": "11 · Baby Pornstar",
        "delta": 0
      },
      {
        "label": "14 · Sortie de Route",
        "delta": 0
      },
      {
        "label": "20 · Tagada Cubain",
        "delta": 0
      },
      {
        "label": "26 · Bleu Piscine",
        "delta": 0
      },
      {
        "label": "28 · Pample-Rhum",
        "delta": 0
      },
      {
        "label": "50 · Coup de Soleil",
        "delta": 0
      },
      {
        "label": "55 · Poncho Rouge",
        "delta": 0
      },
      {
        "label": "64 · Parfum de Mamie",
        "delta": 0
      },
      {
        "label": "67 · Chapeau Melon",
        "delta": 0
      }
    ],
    "order": 1
  },
  {
    "id": "metre-unique",
    "name": "Le shot du m\u00e8tre",
    "multi": false,
    "required": true,
    "choices": [
      {
        "label": "01 · Bison Futé × 10",
        "delta": 0
      },
      {
        "label": "11 · Baby Pornstar × 10",
        "delta": 0
      },
      {
        "label": "14 · Sortie de Route × 10",
        "delta": 0
      },
      {
        "label": "20 · Tagada Cubain × 10",
        "delta": 0
      },
      {
        "label": "26 · Bleu Piscine × 10",
        "delta": 0
      },
      {
        "label": "28 · Pample-Rhum × 10",
        "delta": 0
      },
      {
        "label": "50 · Coup de Soleil × 10",
        "delta": 0
      },
      {
        "label": "55 · Poncho Rouge × 10",
        "delta": 0
      },
      {
        "label": "64 · Parfum de Mamie × 10",
        "delta": 0
      },
      {
        "label": "67 · Chapeau Melon × 10",
        "delta": 0
      }
    ],
    "order": 2
  },
  ...OPTION_GROUPS_22,
];

export const PRODUCTS = [
  {
    "id": "cocktails-alone-with-everybody",
    "categoryId": "cocktails",
    "sub": "Gin",
    "name": "Alone With Everybody",
    "variants": [
      {
        "label": "",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Gin Hendrick’s, Liqueur Fruit de la Passion, Sirop de Fleur de Sureau, Jus de Poire, Citron",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Tumbler",
      "ingredients": [
        {
          "label": "Gin Hendrick’s",
          "qty": "4 cl"
        },
        {
          "label": "Liqueur de fruit de la passion",
          "qty": "2 cl"
        },
        {
          "label": "Sirop de fleur de sureau",
          "qty": "1 cl"
        },
        {
          "label": "Jus de poire",
          "qty": "4 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        }
      ]
    },
    "order": 0
  },
  {
    "id": "cocktails-a-smile-to-remember",
    "categoryId": "cocktails",
    "sub": "Gin",
    "name": "A Smile To Remember",
    "variants": [
      {
        "label": "",
        "price": 12
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Hendrick’s Orbium, Sirop de Rose, Liqueur de Marasquin, Jus de Litchi, Citron, Pomelo & Baies Roses",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "Hendrick’s Orbium",
          "qty": "4 cl"
        },
        {
          "label": "Sirop de rose",
          "qty": "1 cl"
        },
        {
          "label": "Liqueur de marasquin",
          "qty": "2 cl"
        },
        {
          "label": "Jus de litchi",
          "qty": "4 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        },
        {
          "label": "Pomelo",
          "qty": "TOP"
        }
      ]
    },
    "order": 1
  },
  {
    "id": "cocktails-negroni",
    "categoryId": "cocktails",
    "sub": "Gin",
    "name": "Negroni",
    "variants": [
      {
        "label": "",
        "price": 12
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": true,
    "desc": "Gin Tanqueray Ten, Campari, Vermouth Del Professore Rouge",
    "available": true,
    "order": 2,
    "recipe": {
      "technique": "Verre à mélange",
      "verre": "Old Fashioned",
      "ingredients": [
        {
          "label": "Gin Tanqueray Ten",
          "qty": "3 cl"
        },
        {
          "label": "Campari",
          "qty": "3 cl"
        },
        {
          "label": "Vermouth Del Professor Rouge",
          "qty": "3 cl"
        },
        {
          "label": "Zeste d’orange",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-mojito",
    "categoryId": "cocktails",
    "sub": "Rhum",
    "name": "Mojito",
    "variants": [
      {
        "label": "",
        "price": 9
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": true,
    "desc": "Rhum Havana, Cassonade, Menthe & Citron Vert, Eau Pétillante",
    "available": true,
    "order": 3,
    "recipe": {
      "technique": "Build",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "Rhum Havana",
          "qty": "5 cl"
        },
        {
          "label": "Cassonade",
          "qty": "2 c. à café"
        },
        {
          "label": "Citron vert",
          "qty": "½ en quartiers"
        },
        {
          "label": "Menthe fraîche",
          "qty": "10 feuilles"
        },
        {
          "label": "Glace pilée",
          "qty": "à hauteur"
        },
        {
          "label": "Eau pétillante",
          "qty": "TOP"
        }
      ]
    }
  },
  {
    "id": "cocktails-pina-colada",
    "categoryId": "cocktails",
    "sub": "Rhum",
    "name": "Pina Colada",
    "variants": [
      {
        "label": "",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": true,
    "desc": "Rhum Havana 7 ans, Purée de coco, Jus d’Ananas, Citron",
    "available": true,
    "order": 4,
    "recipe": {
      "technique": "Shake",
      "verre": "Tumbler",
      "ingredients": [
        {
          "label": "Rhum Havana 7 ans",
          "qty": "4 cl"
        },
        {
          "label": "Purée de coco",
          "qty": "2 cl"
        },
        {
          "label": "Jus d’ananas",
          "qty": "4 cl"
        },
        {
          "label": "Citron",
          "qty": "1 cl"
        }
      ]
    }
  },
  {
    "id": "cocktails-more-much-more",
    "categoryId": "cocktails",
    "sub": "Rhum",
    "name": "More, Much More",
    "variants": [
      {
        "label": "",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Rhum infusé au Peanut Butter, Jus d’Ananas infusé à la cannelle, Purée de Coco",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Coupette",
      "finition": "Foam",
      "ingredients": [
        {
          "label": "Rhum infusé au peanut butter",
          "qty": "5 cl"
        },
        {
          "label": "Jus d’ananas",
          "qty": "4 cl"
        },
        {
          "label": "Purée de coco",
          "qty": "1,5 cl"
        }
      ]
    },
    "order": 5
  },
  {
    "id": "cocktails-raw-with-love",
    "categoryId": "cocktails",
    "sub": "Vodka",
    "name": "Raw With Love",
    "variants": [
      {
        "label": "",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Vodka Absolut Tabasco, Tomate Acide, Sirop de Pêche, Eau pétillante",
    "available": true,
    "recipe": {
      "technique": "Verre à mélange",
      "verre": "Old Fashioned",
      "ingredients": [
        {
          "label": "Vodka Absolut Tabasco",
          "qty": "4 cl"
        },
        {
          "label": "Tomate acide",
          "qty": "2 cl"
        },
        {
          "label": "Sirop de pêche",
          "qty": "2 cl"
        },
        {
          "label": "Eau pétillante",
          "qty": "6 cl"
        }
      ]
    },
    "order": 6
  },
  {
    "id": "cocktails-cosmopolitan",
    "categoryId": "cocktails",
    "sub": "Vodka",
    "name": "Cosmopolitan",
    "variants": [
      {
        "label": "",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": true,
    "desc": "Vodka Ciroc, Cointreau, Jus de Cranberry, Citron",
    "available": true,
    "order": 7,
    "recipe": {
      "technique": "Shake",
      "verre": "Coupette",
      "ingredients": [
        {
          "label": "Vodka Ciroc",
          "qty": "4 cl"
        },
        {
          "label": "Cointreau",
          "qty": "1,5 cl"
        },
        {
          "label": "Jus de cranberry",
          "qty": "3 cl"
        },
        {
          "label": "Citron",
          "qty": "1,5 cl"
        },
        {
          "label": "Zeste d’orange",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-how-is-your-heart",
    "categoryId": "cocktails",
    "sub": "Tequila",
    "name": "How Is Your Heart",
    "variants": [
      {
        "label": "",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Tequila Milagro, Liqueur Chambord, Citron, Miel, Purée de passion",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Coupette",
      "finition": "Foam",
      "ingredients": [
        {
          "label": "Tequila Milagro",
          "qty": "4 cl"
        },
        {
          "label": "Liqueur de Chambord",
          "qty": "2 cl"
        },
        {
          "label": "Citron",
          "qty": "2,5 cl"
        },
        {
          "label": "Miel",
          "qty": "1 cl"
        },
        {
          "label": "Purée de passion",
          "qty": "2 cl"
        }
      ]
    },
    "order": 8
  },
  {
    "id": "cocktails-margarita",
    "categoryId": "cocktails",
    "sub": "Tequila",
    "name": "Margarita",
    "variants": [
      {
        "label": "",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": true,
    "desc": "Tequila Milagro, Cointreau, Citron",
    "available": true,
    "order": 9,
    "recipe": {
      "technique": "Shake",
      "verre": "Coupette",
      "finition": "Croûte de sel",
      "ingredients": [
        {
          "label": "Tequila Milagro",
          "qty": "5 cl"
        },
        {
          "label": "Cointreau",
          "qty": "2 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        }
      ]
    }
  },
  {
    "id": "cocktails-le-bluebird",
    "categoryId": "cocktails",
    "sub": "Whisky & Cognac",
    "name": "Le Bluebird",
    "variants": [
      {
        "label": "",
        "price": 10.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Bourbon infusé Hibiscus, Liqueur de Fleur de sureau, Prosecco, Citron, Sirop de miel maison",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Coupette",
      "ingredients": [
        {
          "label": "Bourbon infusé hibiscus",
          "qty": "4 cl"
        },
        {
          "label": "Liqueur de fleur de sureau",
          "qty": "2 cl"
        },
        {
          "label": "Prosecco",
          "qty": "TOP"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        },
        {
          "label": "Sirop de miel",
          "qty": "1 cl"
        }
      ]
    },
    "order": 10
  },
  {
    "id": "cocktails-old-fashioned",
    "categoryId": "cocktails",
    "sub": "Whisky & Cognac",
    "name": "Old Fashioned",
    "variants": [
      {
        "label": "",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": true,
    "desc": "Bourbon Bulleit, Sucre, Angostura Bitter",
    "available": true,
    "order": 11,
    "recipe": {
      "technique": "Verre à mélange",
      "verre": "Old Fashioned",
      "ingredients": [
        {
          "label": "Bourbon Bulleit",
          "qty": "6 cl"
        },
        {
          "label": "Sirop de sucre",
          "qty": "1 cl"
        },
        {
          "label": "Angostura bitter",
          "qty": "2 dash"
        },
        {
          "label": "Zeste d’orange",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-i-will-remember",
    "categoryId": "hiver",
    "sub": "Whisky & Cognac",
    "name": "Jane",
    "variants": [
      {
        "label": "",
        "price": 12
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Liqueur de Mandarine, Cognac, Sirop de Noisette, Jus de Pomme, Sirop de Vanille",
    "available": true,
    "printRecipe": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Old Fashioned",
      "ingredients": [
        {
          "label": "Liqueur de mandarine",
          "qty": "2 cl"
        },
        {
          "label": "Cognac",
          "qty": "4 cl"
        },
        {
          "label": "Sirop de noisette",
          "qty": "1 cl"
        },
        {
          "label": "Jus de pomme",
          "qty": "4 cl"
        },
        {
          "label": "Sirop de vanille",
          "qty": "1 cl"
        }
      ]
    },
    "order": 137
  },
  {
    "id": "cocktails-melancholia",
    "categoryId": "cocktails",
    "sub": "Whisky & Cognac",
    "name": "Melancholia",
    "variants": [
      {
        "label": "",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Bulleit Rye, Sirop de banane, Citron, Vin rouge, Bitter cacao",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Old Fashioned",
      "finition": "Foam",
      "ingredients": [
        {
          "label": "Bulleit Rye",
          "qty": "5 cl"
        },
        {
          "label": "Sirop de banane",
          "qty": "2 cl"
        },
        {
          "label": "Citron",
          "qty": "TOP"
        },
        {
          "label": "Vin rouge",
          "qty": "à l’œil"
        },
        {
          "label": "Bitter cacao",
          "qty": "2 dash"
        }
      ]
    },
    "order": 13
  },
  {
    "id": "cocktails-aperol-spritz",
    "categoryId": "cocktails",
    "sub": "Spritz",
    "name": "Apérol Spritz",
    "variants": [
      {
        "label": "",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Apérol, Prosecco, Eau Pétillante",
    "available": true,
    "order": 14,
    "recipe": {
      "technique": "Build",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "Apérol",
          "qty": "5 cl"
        },
        {
          "label": "Prosecco",
          "qty": "7 cl"
        },
        {
          "label": "Eau pétillante",
          "qty": "2 cl"
        },
        {
          "label": "Tranche d’orange",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-campari-spritz",
    "categoryId": "cocktails",
    "sub": "Spritz",
    "name": "Campari Spritz",
    "variants": [
      {
        "label": "",
        "price": 9
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Campari, Prosecco, Eau Pétillante",
    "available": true,
    "order": 15,
    "recipe": {
      "technique": "Build",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "Campari",
          "qty": "5 cl"
        },
        {
          "label": "Prosecco",
          "qty": "7 cl"
        },
        {
          "label": "Eau pétillante",
          "qty": "2 cl"
        },
        {
          "label": "Tranche d’orange",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-italicus-spritz",
    "categoryId": "cocktails",
    "sub": "Spritz",
    "name": "Italicus Spritz",
    "variants": [
      {
        "label": "",
        "price": 9
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Italicus, Prosecco, Eau Pétillante",
    "available": true,
    "order": 16,
    "recipe": {
      "technique": "Build",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "Italicus",
          "qty": "5 cl"
        },
        {
          "label": "Prosecco",
          "qty": "7 cl"
        },
        {
          "label": "Eau pétillante",
          "qty": "2 cl"
        },
        {
          "label": "Olive verte",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-st-germain-spritz",
    "categoryId": "cocktails",
    "sub": "Spritz",
    "name": "St Germain Spritz",
    "variants": [
      {
        "label": "",
        "price": 9
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "St Germain, Prosecco, Eau Pétillante",
    "available": true,
    "order": 17,
    "recipe": {
      "technique": "Build",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "St Germain",
          "qty": "5 cl"
        },
        {
          "label": "Prosecco",
          "qty": "7 cl"
        },
        {
          "label": "Eau pétillante",
          "qty": "2 cl"
        },
        {
          "label": "Zeste de citron",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-limoncello-spritz",
    "categoryId": "cocktails",
    "sub": "Spritz",
    "name": "Limoncello Spritz",
    "variants": [
      {
        "label": "",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Limoncello, Prosecco, Eau Pétillante",
    "available": true,
    "order": 18,
    "recipe": {
      "technique": "Build",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "Limoncello",
          "qty": "5 cl"
        },
        {
          "label": "Prosecco",
          "qty": "7 cl"
        },
        {
          "label": "Eau pétillante",
          "qty": "2 cl"
        },
        {
          "label": "Zeste de citron",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-melonade-spritz",
    "categoryId": "cocktails",
    "sub": "Spritz",
    "name": "Melonade Spritz",
    "variants": [
      {
        "label": "",
        "price": 9
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Melonade, Prosecco, Eau Pétillante",
    "available": true,
    "order": 19,
    "recipe": {
      "technique": "Build",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "Melonade",
          "qty": "5 cl"
        },
        {
          "label": "Prosecco",
          "qty": "7 cl"
        },
        {
          "label": "Eau pétillante",
          "qty": "2 cl"
        },
        {
          "label": "Quartier de melon",
          "qty": "1"
        }
      ]
    }
  },
  {
    "id": "cocktails-roll-the-dice",
    "categoryId": "cocktails",
    "sub": "Sans Alcool",
    "name": "Roll The Dice",
    "variants": [
      {
        "label": "",
        "price": 8.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Tanqueray 0%, Sirop de Rose, Jus de Litchi, Citron, Tonic Pomelo & Baies Roses",
    "available": true,
    "order": 20,
    "recipe": {
      "technique": "Shake",
      "verre": "Long drink",
      "ingredients": [
        {
          "label": "Tanqueray 0%",
          "qty": "4 cl"
        },
        {
          "label": "Sirop de rose",
          "qty": "1 cl"
        },
        {
          "label": "Jus de litchi",
          "qty": "4 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        },
        {
          "label": "Tonic Pomelo & Baies Roses",
          "qty": "TOP"
        }
      ]
    }
  },
  {
    "id": "cocktails-cause-and-effect",
    "categoryId": "cocktails",
    "sub": "Sans Alcool",
    "name": "Cause And Effect",
    "variants": [
      {
        "label": "",
        "price": 8.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Sirop Fleur de Sureau, Purée de Passion, Jus de Poire, Citron",
    "available": true,
    "order": 21,
    "recipe": {
      "technique": "Shake",
      "verre": "Tumbler",
      "ingredients": [
        {
          "label": "Sirop de fleur de sureau",
          "qty": "2 cl"
        },
        {
          "label": "Purée de passion",
          "qty": "3 cl"
        },
        {
          "label": "Jus de poire",
          "qty": "5 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        }
      ]
    }
  },
  {
    "id": "cocktails-virgin-more-much-more",
    "categoryId": "cocktails",
    "sub": "Sans Alcool",
    "name": "Virgin More, Much More",
    "variants": [
      {
        "label": "",
        "price": 8.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Captain Morgan Infusé au Peanut Butter, Ananas, Coco",
    "available": true,
    "order": 22,
    "recipe": {
      "technique": "Shake",
      "verre": "Coupette",
      "finition": "Foam",
      "ingredients": [
        {
          "label": "Captain Morgan infusé au peanut butter",
          "qty": "5 cl"
        },
        {
          "label": "Jus d’ananas",
          "qty": "4 cl"
        },
        {
          "label": "Purée de coco",
          "qty": "1,5 cl"
        }
      ]
    }
  },
  {
    "id": "cocktails-look-like-flowers",
    "categoryId": "cocktails",
    "sub": "Sans Alcool",
    "name": "Look Like Flowers",
    "variants": [
      {
        "label": "",
        "price": 8.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Jus de Litchi, Purée de Mûre, Sirop de Fleur de Cerisier, Citron, Limonade",
    "available": true,
    "order": 23,
    "recipe": {
      "technique": "Shake",
      "verre": "Long drink",
      "finition": "Allongé à la limonade · une mûre et une fleur comestible",
      "ingredients": [
        {
          "label": "Jus de litchi",
          "qty": "4 cl"
        },
        {
          "label": "Purée de mûre",
          "qty": "2 cl"
        },
        {
          "label": "Sirop de fleur de cerisier",
          "qty": "1,5 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        },
        {
          "label": "Limonade",
          "qty": "TOP"
        }
      ]
    }
  },
  {
    "id": "bieres-bud",
    "categoryId": "bieres",
    "sub": "Pressions",
    "name": "Bud",
    "variants": [
      {
        "label": "25cl",
        "price": 3.5
      },
      {
        "label": "50cl",
        "price": 5.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 23
  },
  {
    "id": "bieres-hoegarden-blanche",
    "categoryId": "bieres",
    "sub": "Pressions",
    "name": "Hoegarden Blanche",
    "variants": [
      {
        "label": "25cl",
        "price": 5
      },
      {
        "label": "50cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Bière blanche belge légère et rafraîchissante, aux notes d’agrumes et d’épices, avec une douce touche de coriandre.",
    "available": true,
    "order": 24
  },
  {
    "id": "bieres-kasteel-framboise",
    "categoryId": "bieres",
    "sub": "Pressions",
    "name": "Kasteel Framboise",
    "variants": [
      {
        "label": "25cl",
        "price": 5
      },
      {
        "label": "50cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 25
  },
  {
    "id": "bieres-mont-blanc-rousse",
    "categoryId": "bieres",
    "sub": "Pressions",
    "name": "Mont-Blanc Rousse",
    "variants": [
      {
        "label": "25cl",
        "price": 5
      },
      {
        "label": "50cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 26
  },
  {
    "id": "bieres-la-bagarre",
    "categoryId": "bieres",
    "sub": "Pressions",
    "name": "La Bagarre",
    "variants": [
      {
        "label": "25cl",
        "price": 5
      },
      {
        "label": "50cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 27
  },
  {
    "id": "bieres-delirium-tremens",
    "categoryId": "bieres",
    "sub": "Pressions",
    "name": "Delirium Tremens",
    "variants": [
      {
        "label": "25cl",
        "price": 5.5
      },
      {
        "label": "50cl",
        "price": 8.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 28
  },
  {
    "id": "bieres-floris-peche",
    "categoryId": "bieres",
    "sub": "Pressions",
    "name": "Floris Pêche",
    "variants": [
      {
        "label": "25cl",
        "price": 5
      },
      {
        "label": "50cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Bière belge fruitée et rafraîchissante, aux arômes généreux de pêche. Douce, légère et sucrée, avec une finale fraîche et gourmande.",
    "available": true,
    "order": 29
  },
  {
    "id": "bieres-kasteel-0",
    "categoryId": "bieres",
    "sub": "Bouteilles",
    "name": "Kasteel 0%",
    "variants": [
      {
        "label": "33cl",
        "price": 6
      }
    ],
    "options": [
      {
        "label": "Rouge",
        "delta": 0
      },
      {
        "label": "Tropicale",
        "delta": 0
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Rouge ou tropicale",
    "available": true,
    "order": 30
  },
  {
    "id": "softs-limonade",
    "categoryId": "softs",
    "sub": "Classiques",
    "name": "Limonade",
    "variants": [
      {
        "label": "",
        "price": 3.2
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 31
  },
  {
    "id": "softs-coca-cola-classique",
    "categoryId": "softs",
    "sub": "Classiques",
    "name": "Coca-Cola Classique",
    "variants": [
      {
        "label": "",
        "price": 3.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 32
  },
  {
    "id": "softs-coca-cola-cherry",
    "categoryId": "softs",
    "sub": "Classiques",
    "name": "Coca-Cola Cherry",
    "variants": [
      {
        "label": "",
        "price": 3.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 33
  },
  {
    "id": "softs-coca-cola-zero",
    "categoryId": "softs",
    "sub": "Classiques",
    "name": "Coca-Cola Zéro",
    "variants": [
      {
        "label": "",
        "price": 3.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 34
  },
  {
    "id": "softs-badoit-fines-bulles",
    "categoryId": "softs",
    "sub": "Classiques",
    "name": "Badoit Fines Bulles",
    "variants": [
      {
        "label": "",
        "price": 3.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 35
  },
  {
    "id": "softs-sirop",
    "categoryId": "softs",
    "sub": "Classiques",
    "name": "Sirop",
    "variants": [
      {
        "label": "",
        "price": 2.5
      }
    ],
    "options": [
      {
        "label": "Fraise",
        "delta": 0
      },
      {
        "label": "Grenadine",
        "delta": 0
      },
      {
        "label": "Framboise",
        "delta": 0
      },
      {
        "label": "Menthe",
        "delta": 0
      },
      {
        "label": "Pêche",
        "delta": 0
      },
      {
        "label": "Citron",
        "delta": 0
      },
      {
        "label": "Rose",
        "delta": 0
      },
      {
        "label": "Hibiscus",
        "delta": 0
      },
      {
        "label": "Fleurs de cerisiers",
        "delta": 0
      },
      {
        "label": "Pastèque",
        "delta": 0
      },
      {
        "label": "Banane",
        "delta": 0
      },
      {
        "label": "Passion",
        "delta": 0
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 36
  },
  {
    "id": "softs-diabolo",
    "categoryId": "softs",
    "sub": "Classiques",
    "name": "Diabolo",
    "variants": [
      {
        "label": "",
        "price": 3.5
      }
    ],
    "options": [
      {
        "label": "Fraise",
        "delta": 0
      },
      {
        "label": "Grenadine",
        "delta": 0
      },
      {
        "label": "Menthe",
        "delta": 0
      },
      {
        "label": "Pêche",
        "delta": 0
      },
      {
        "label": "Citron",
        "delta": 0
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 37
  },
  {
    "id": "softs-jus-de-fruits-granini",
    "categoryId": "softs",
    "sub": "Classiques",
    "name": "Jus de Fruits Granini",
    "variants": [
      {
        "label": "",
        "price": 3.5
      }
    ],
    "options": [
      {
        "label": "Tomate",
        "delta": 0
      },
      {
        "label": "Orange",
        "delta": 0
      },
      {
        "label": "Pomme",
        "delta": 0
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 38
  },
  {
    "id": "softs-schweppes-tonic",
    "categoryId": "softs",
    "sub": "Schweppes",
    "name": "Schweppes Tonic",
    "variants": [
      {
        "label": "",
        "price": 4.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 39
  },
  {
    "id": "softs-schweppes-soda-pomelo",
    "categoryId": "softs",
    "sub": "Schweppes",
    "name": "Schweppes Soda Pomelo",
    "variants": [
      {
        "label": "",
        "price": 4.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 40
  },
  {
    "id": "softs-schweppes-ginger-beer",
    "categoryId": "softs",
    "sub": "Schweppes",
    "name": "Schweppes Ginger Beer",
    "variants": [
      {
        "label": "",
        "price": 4.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 41
  },
  {
    "id": "shooters-milagro-silver",
    "categoryId": "shooters",
    "sub": "Shooters",
    "name": "Tequila Milagro Silver",
    "variants": [
      {
        "label": "2cl",
        "price": 4
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Une tequila cristalline, aux saveurs légères et vives d’agave frais et de citron vert.",
    "available": true,
    "order": 42
  },
  {
    "id": "shooters-get27",
    "categoryId": "shooters",
    "sub": "Shooters",
    "name": "Get27",
    "variants": [
      {
        "label": "2cl",
        "price": 4
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Une liqueur de menthe verte, fraîche et rafraîchissante, avec une douce note sucrée et une finale mentholée.",
    "available": true,
    "order": 43
  },
  {
    "id": "shooters-genepi",
    "categoryId": "shooters",
    "sub": "Shooters",
    "name": "Génépi",
    "variants": [
      {
        "label": "2cl",
        "price": 4
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Une liqueur traditionnelle des Alpes, aux arômes intenses de plantes de montagne, avec une belle fraîcheur herbacée.",
    "available": true,
    "order": 44
  },
  {
    "id": "shooters-chartreuse-verte",
    "categoryId": "shooters",
    "sub": "Shooters",
    "name": "Chartreuse Verte",
    "variants": [
      {
        "label": "2cl",
        "price": 4
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Une liqueur complexe, riche en plantes aromatiques, avec des notes d’herbes, d’épices et une forte intensité.",
    "available": true,
    "order": 45
  },
  {
    "id": "shooters-chartreuse-jaune",
    "categoryId": "shooters",
    "sub": "Shooters",
    "name": "Chartreuse Jaune",
    "variants": [
      {
        "label": "2cl",
        "price": 4
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Une version plus douce, avec des arômes plus fruités et légèrement plus sucrés, tout en conservant l’authenticité des plantes.",
    "available": true,
    "order": 46
  },
  {
    "id": "shooters-patron-xo-cafe",
    "categoryId": "shooters",
    "sub": "Shooters",
    "name": "Patron XO Café",
    "variants": [
      {
        "label": "2cl",
        "price": 4
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Une liqueur de tequila et de café intensément aromatique, mêlant douceur torréfiée et puissance envoûtante.",
    "available": true,
    "order": 47
  },
  {
    "id": "spiritueux-mathusalem-15-ans",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Matusalem 15 Ans",
    "variants": [
      {
        "label": "4cl",
        "price": 11
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 48
  },
  {
    "id": "spiritueux-centenario-20e-anniversaire",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Centenario 20e Anniversaire",
    "variants": [
      {
        "label": "4cl",
        "price": 12
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 49
  },
  {
    "id": "spiritueux-angostura-1919",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Angostura 1919",
    "variants": [
      {
        "label": "4cl",
        "price": 12
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 50
  },
  {
    "id": "spiritueux-appleton-12-ans",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Appleton 12 Ans",
    "variants": [
      {
        "label": "4cl",
        "price": 13
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 51
  },
  {
    "id": "spiritueux-ron-libertad",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Ron Libertad",
    "variants": [
      {
        "label": "4cl",
        "price": 14
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 52
  },
  {
    "id": "spiritueux-santa-teresa",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Santa Teresa",
    "variants": [
      {
        "label": "4cl",
        "price": 14
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 53
  },
  {
    "id": "spiritueux-zacapa-23-ans",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Zacapa 23 Ans",
    "variants": [
      {
        "label": "4cl",
        "price": 15
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54
  },
  {
    "id": "spiritueux-monkey-shoulder-classic",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Monkey Shoulder Classic",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 55
  },
  {
    "id": "spiritueux-the-deacon",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "The Deacon",
    "variants": [
      {
        "label": "4cl",
        "price": 12
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 56
  },
  {
    "id": "spiritueux-bulleit-bourbon",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Bulleit Bourbon",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 57
  },
  {
    "id": "spiritueux-bulleit-rye",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Bulleit Rye",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 58
  },
  {
    "id": "spiritueux-glenfiddich-12-ans",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Glenfiddich 12 Ans",
    "variants": [
      {
        "label": "4cl",
        "price": 13
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 59
  },
  {
    "id": "spiritueux-glenfiddich-15-ans",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Glenfiddich 15 Ans",
    "variants": [
      {
        "label": "4cl",
        "price": 14
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 60
  },
  {
    "id": "spiritueux-glenfiddich-18-ans",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Glenfiddich 18 Ans",
    "variants": [
      {
        "label": "4cl",
        "price": 15
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 61
  },
  {
    "id": "spiritueux-ailsa-bay",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Ailsa Bay",
    "variants": [
      {
        "label": "4cl",
        "price": 13
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 62
  },
  {
    "id": "spiritueux-blanton-s",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Blanton’s",
    "variants": [
      {
        "label": "4cl",
        "price": 15
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 63
  },
  {
    "id": "spiritueux-sequoia-black-cat",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Sequoia Black Cat",
    "variants": [
      {
        "label": "4cl",
        "price": 14
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 64
  },
  {
    "id": "spiritueux-sequoia-craft",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Sequoia Craft",
    "variants": [
      {
        "label": "4cl",
        "price": 14
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 65
  },
  {
    "id": "spiritueux-bellevoye-bleue",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Bellevoye Bleu",
    "variants": [
      {
        "label": "4cl",
        "price": 13
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 66
  },
  {
    "id": "spiritueux-bellevoye-blanche",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Bellevoye Blanc",
    "variants": [
      {
        "label": "4cl",
        "price": 14
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 67
  },
  {
    "id": "spiritueux-bellevoye-rouge",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Bellevoye Rouge",
    "variants": [
      {
        "label": "4cl",
        "price": 15
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 68
  },
  {
    "id": "spiritueux-milagro-silver",
    "categoryId": "spiritueux",
    "sub": "Tequilas",
    "name": "Milagro Silver",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 69
  },
  {
    "id": "spiritueux-espolon-reposado",
    "categoryId": "spiritueux",
    "sub": "Tequilas",
    "name": "Espolón Reposado",
    "variants": [
      {
        "label": "4cl",
        "price": 12
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 70
  },
  {
    "id": "spiritueux-patron-platinum",
    "categoryId": "spiritueux",
    "sub": "Tequilas",
    "name": "Gran Patrón Platinum",
    "variants": [
      {
        "label": "4cl",
        "price": 50
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 71
  },
  {
    "id": "spiritueux-patron-silver",
    "categoryId": "spiritueux",
    "sub": "Tequilas",
    "name": "Patron Silver",
    "variants": [
      {
        "label": "4cl",
        "price": 13
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 72
  },
  {
    "id": "spiritueux-patron-reposado",
    "categoryId": "spiritueux",
    "sub": "Tequilas",
    "name": "Patron Reposado",
    "variants": [
      {
        "label": "4cl",
        "price": 14
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 73
  },
  {
    "id": "spiritueux-hendrick-s",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Hendrick’s",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 74
  },
  {
    "id": "spiritueux-hendrick-s-orbium",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Hendrick’s Orbium",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 75
  },
  {
    "id": "spiritueux-hendrick-s-neptunia",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Hendrick’s Neptunia",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 76
  },
  {
    "id": "spiritueux-hendrick-s-flora-adora",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Hendrick’s Flora Adora",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 77
  },
  {
    "id": "spiritueux-hendrick-s-grand-cabaret",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Hendrick’s Grand Cabaret",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 78
  },
  {
    "id": "spiritueux-4-hendrick-s-tonic-service-a-the",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "4 Hendrick’s Tonic (service à thé)",
    "variants": [
      {
        "label": "Service à thé",
        "price": 35
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 79
  },
  {
    "id": "spiritueux-kinobi",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Kinobi",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 80
  },
  {
    "id": "spiritueux-apres-92-black-raspberry",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Après 92 Black Raspberry",
    "variants": [
      {
        "label": "4cl",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 81
  },
  {
    "id": "spiritueux-apres-92-spices-orange",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Après 92 Spices & Orange",
    "variants": [
      {
        "label": "4cl",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 82
  },
  {
    "id": "spiritueux-june-pasteque",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "June Pastèque",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 83
  },
  {
    "id": "spiritueux-june-poire-cardamome",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "June Poire & Cardamome",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 84
  },
  {
    "id": "spiritueux-june-mangue-passion",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "June Mangue & Passion",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 85
  },
  {
    "id": "spiritueux-june-peche-de-vigne",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "June Pêche de Vigne",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 86
  },
  {
    "id": "spiritueux-tanqueray-ten",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Tanqueray Ten",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 87
  },
  {
    "id": "spiritueux-renais",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Renais",
    "variants": [
      {
        "label": "4cl",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 88
  },
  {
    "id": "spiritueux-birdie",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Birdie",
    "variants": [
      {
        "label": "4cl",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89
  },
  {
    "id": "spiritueux-get27",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Get27",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 90
  },
  {
    "id": "spiritueux-genepi",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Génépi",
    "variants": [
      {
        "label": "4cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 91
  },
  {
    "id": "spiritueux-chartreuse-verte",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Chartreuse Verte",
    "variants": [
      {
        "label": "4cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 92
  },
  {
    "id": "spiritueux-chartreuse-jaune",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Chartreuse Jaune",
    "variants": [
      {
        "label": "4cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 93
  },
  {
    "id": "spiritueux-chartreuse-vep",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Chartreuse VEP",
    "variants": [
      {
        "label": "2cl",
        "price": 40
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 94
  },
  {
    "id": "spiritueux-pastis-des-alpes",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Ricard",
    "variants": [
      {
        "label": "2cl",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 95
  },
  {
    "id": "spiritueux-la-guilde-du-cognac-fins-bois-2011",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "La Guilde du Cognac Fins Bois 2011",
    "variants": [
      {
        "label": "Le verre",
        "price": 15
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 96
  },
  {
    "id": "spiritueux-martel-vsop-cognac",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Martell VSOP Cognac",
    "variants": [
      {
        "label": "Le verre",
        "price": 14
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 97
  },
  {
    "id": "spiritueux-patron-xo-cafe",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Patron XO Café",
    "variants": [
      {
        "label": "4cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98
  },
  {
    "id": "vins-cotes-de-b-uf",
    "categoryId": "vins",
    "sub": "Rouges",
    "name": "Côtes de Bœuf",
    "variants": [
      {
        "label": "Verre",
        "price": 4.5
      },
      {
        "label": "Bouteille",
        "price": 23
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 99
  },
  {
    "id": "vins-crozes-hermitage",
    "categoryId": "vins",
    "sub": "Rouges",
    "name": "Crozes Hermitage",
    "variants": [
      {
        "label": "Verre",
        "price": 6
      },
      {
        "label": "Bouteille",
        "price": 30
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 100
  },
  {
    "id": "vins-studio-rose",
    "categoryId": "vins",
    "sub": "Rosé",
    "name": "Studio Rosé",
    "variants": [
      {
        "label": "Verre",
        "price": 6
      },
      {
        "label": "Bouteille",
        "price": 30
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 102
  },
  {
    "id": "vins-cap-des-pins",
    "categoryId": "vins",
    "sub": "Rosé",
    "name": "Cap des Pins",
    "variants": [
      {
        "label": "Verre",
        "price": 4
      },
      {
        "label": "Bouteille",
        "price": 21
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 103
  },
  {
    "id": "vins-chardonnay-bphr",
    "categoryId": "vins",
    "sub": "Blancs",
    "name": "Les Jamelles",
    "variants": [
      {
        "label": "Verre",
        "price": 4.5
      },
      {
        "label": "Bouteille",
        "price": 23
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 104
  },
  {
    "id": "vins-orelie",
    "categoryId": "vins",
    "sub": "Blancs",
    "name": "Orélie",
    "variants": [
      {
        "label": "Verre",
        "price": 4
      },
      {
        "label": "Bouteille",
        "price": 21
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 105
  },
  {
    "id": "vins-uby",
    "categoryId": "vins",
    "sub": "Blancs",
    "name": "Uby",
    "variants": [
      {
        "label": "Verre",
        "price": 4.5
      },
      {
        "label": "Bouteille",
        "price": 23
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 106
  },
  {
    "id": "vins-veuve-clicquot",
    "categoryId": "vins",
    "sub": "Champagne",
    "name": "Veuve Clicquot",
    "variants": [
      {
        "label": "Bouteille",
        "price": 130
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 109
  },
  {
    "id": "vins-moet-imperial",
    "categoryId": "vins",
    "sub": "Champagne",
    "name": "Moët Impérial",
    "variants": [
      {
        "label": "Bouteille",
        "price": 110
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 110
  },
  {
    "id": "vins-moet-imperial-rose",
    "categoryId": "vins",
    "sub": "Champagne",
    "name": "Moët Impérial Rosé",
    "variants": [
      {
        "label": "Bouteille",
        "price": 110
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 111
  },
  {
    "id": "snack-tenders-3-pieces",
    "categoryId": "snack",
    "sub": "The Tapas",
    "name": "Tenders de poulet (4 pièces)",
    "variants": [
      {
        "label": "",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 112
  },
  {
    "id": "snack-nuggets-de-poulet-6-pieces",
    "categoryId": "snack",
    "sub": "The Tapas",
    "name": "Nuggets (6 pièces)",
    "variants": [
      {
        "label": "",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 113
  },
  {
    "id": "snack-sticks-mozza-6-pieces",
    "categoryId": "snack",
    "sub": "The Tapas",
    "name": "Sticks Mozza (6 pièces)",
    "variants": [
      {
        "label": "",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 114
  },
  {
    "id": "snack-oignons-rings-8-pieces",
    "categoryId": "snack",
    "sub": "The Tapas",
    "name": "Oignons rings (8 pièces)",
    "variants": [
      {
        "label": "",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 115
  },
  {
    "id": "snack-camemberts-panes-6-pieces",
    "categoryId": "snack",
    "sub": "The Tapas",
    "name": "Camembert pané (6 pièces)",
    "variants": [
      {
        "label": "",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 116
  },
  {
    "id": "snack-chili-cheese-6-pieces",
    "categoryId": "snack",
    "sub": "The Tapas",
    "name": "Chilli cheese (6 pièces)",
    "variants": [
      {
        "label": "",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 117
  },
  {
    "id": "snack-sticks-chevre-6-pieces",
    "categoryId": "snack",
    "sub": "The Tapas",
    "name": "Sticks Chèvre (6 pièces)",
    "variants": [
      {
        "label": "",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 118
  },
  {
    "id": "snack-la-barquette",
    "categoryId": "snack",
    "sub": "The Frites",
    "name": "Frites maison",
    "variants": [
      {
        "label": "",
        "price": 5
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 119
  },
  {
    "id": "snack-frites-xxl",
    "categoryId": "snack",
    "sub": "The Frites",
    "name": "Frites maison XXL",
    "variants": [
      {
        "label": "",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 120
  },
  {
    "id": "snack-planche-tapas",
    "categoryId": "snack",
    "sub": "Pas Mal",
    "name": "Planche Tapas",
    "variants": [
      {
        "label": "",
        "price": 17
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "name": "Tapas au choix",
        "multi": true,
        "required": true,
        "count": 3,
        "choices": [
          {
            "label": "Tenders (2 pièces)",
            "delta": 0
          },
          {
            "label": "Nuggets",
            "delta": 0
          },
          {
            "label": "Sticks Mozza",
            "delta": 0
          },
          {
            "label": "Oignons rings",
            "delta": 0
          },
          {
            "label": "Camembert pané",
            "delta": 0
          },
          {
            "label": "Chilli cheese",
            "delta": 0
          },
          {
            "label": "Sticks Chèvre",
            "delta": 0
          }
        ]
      },
      {
        "ref": "sauces"
      }
    ],
    "happyHour": false,
    "desc": "Frites + 3 tapas de 4 pièces au choix, sauf les tenders (2 pièces)",
    "available": true,
    "order": 121
  },
  {
    "id": "snack-plateau-mix",
    "categoryId": "snack",
    "sub": "Pas Mal",
    "name": "Plateau Mix",
    "variants": [
      {
        "label": "2 pers.",
        "price": 14.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Charcuterie & fromage pour 2 : cornichons, olives et pain",
    "available": true,
    "order": 121.5
  },
  {
    "id": "evenement-metre-mixte",
    "categoryId": "evenement",
    "sub": "M\u00e8tres",
    "name": "Mètre mixte",
    "variants": [
      {
        "label": "",
        "price": 25
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "metre-mixte"
      }
    ],
    "happyHour": false,
    "desc": "Dix shots sur la planche, dix parfums différents — au choix sur la carte du jeudi",
    "available": true,
    "order": 122
  },
  {
    "id": "evenement-metre-unique",
    "categoryId": "evenement",
    "sub": "M\u00e8tres",
    "name": "Mètre unique",
    "variants": [
      {
        "label": "",
        "price": 25
      }
    ],
    "options": [],
    "optionGroups": [
      {
        "ref": "metre-unique"
      }
    ],
    "happyHour": false,
    "desc": "Dix shots du même parfum — au choix sur la carte du jeudi",
    "available": true,
    "order": 123
  },
  {
    "id": "evenement-bison-fute",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "01 · Bison Futé",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Żubrówka, Jus de pomme",
    "available": true,
    "recipe": {
      "technique": "Build",
      "verre": "Shot",
      "ingredients": [
        {
          "label": "Żubrówka",
          "qty": "2 cl"
        },
        {
          "label": "Jus de pomme",
          "qty": "2 cl"
        }
      ]
    },
    "order": 124
  },
  {
    "id": "evenement-bison-en-chaleur",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "11 · Baby Pornstar",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Żubrówka, Passoã, Purée de passion",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "ingredients": [
        {
          "label": "Żubrówka",
          "qty": "2 cl"
        },
        {
          "label": "Passoã",
          "qty": "1 cl"
        },
        {
          "label": "Purée de passion",
          "qty": "1 cl"
        }
      ]
    },
    "order": 125
  },
  {
    "id": "evenement-sortie-de-route",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "14 · Sortie de Route",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Żubrówka, Triple sec, Citron vert",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "finition": "Sucre au bord du verre",
      "ingredients": [
        {
          "label": "Żubrówka",
          "qty": "2 cl"
        },
        {
          "label": "Triple sec",
          "qty": "1 cl"
        },
        {
          "label": "Citron vert",
          "qty": "1 cl"
        }
      ]
    },
    "order": 126
  },
  {
    "id": "evenement-tagada-cubain",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "20 · Tagada Cubain",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Havana, Purée de fraise, Citron",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "ingredients": [
        {
          "label": "Havana",
          "qty": "2 cl"
        },
        {
          "label": "Purée de fraise",
          "qty": "1,5 cl"
        },
        {
          "label": "Citron",
          "qty": "0,5 cl"
        }
      ]
    },
    "order": 127
  },
  {
    "id": "evenement-bleu-piscine",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "26 · Bleu Piscine",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Havana, Curaçao bleu, Citron vert",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "ingredients": [
        {
          "label": "Havana",
          "qty": "2 cl"
        },
        {
          "label": "Curaçao bleu",
          "qty": "1 cl"
        },
        {
          "label": "Citron vert",
          "qty": "1 cl"
        }
      ]
    },
    "order": 128
  },
  {
    "id": "evenement-pample-rhum",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "28 · Pample-Rhum",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Havana, Jus de pamplemousse, Sirop de cassonade",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "ingredients": [
        {
          "label": "Havana",
          "qty": "2 cl"
        },
        {
          "label": "Jus de pamplemousse",
          "qty": "1,5 cl"
        },
        {
          "label": "Sirop de cassonade",
          "qty": "0,5 cl"
        }
      ]
    },
    "order": 129
  },
  {
    "id": "evenement-coup-de-soleil",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "50 · Coup de Soleil",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Camino, Jus d’ananas, Grenadine",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "finition": "Grenadine versée au fond, sans mélanger",
      "ingredients": [
        {
          "label": "Camino",
          "qty": "2 cl"
        },
        {
          "label": "Jus d’ananas",
          "qty": "1,5 cl"
        },
        {
          "label": "Grenadine",
          "qty": "0,5 cl"
        }
      ]
    },
    "order": 130
  },
  {
    "id": "evenement-poncho-rouge",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "55 · Poncho Rouge",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Camino, Cranberry, Citron vert",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "ingredients": [
        {
          "label": "Camino",
          "qty": "2 cl"
        },
        {
          "label": "Cranberry",
          "qty": "1,5 cl"
        },
        {
          "label": "Citron vert",
          "qty": "0,5 cl"
        }
      ]
    },
    "order": 131
  },
  {
    "id": "evenement-parfum-de-mamie",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "64 · Parfum de Mamie",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Tanqueray, Jus de litchi, Sirop de rose",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "ingredients": [
        {
          "label": "Tanqueray",
          "qty": "2 cl"
        },
        {
          "label": "Jus de litchi",
          "qty": "1,5 cl"
        },
        {
          "label": "Sirop de rose",
          "qty": "0,5 cl"
        }
      ]
    },
    "order": 132
  },
  {
    "id": "evenement-chapeau-melon",
    "categoryId": "evenement",
    "sub": "Shots",
    "name": "67 · Chapeau Melon",
    "variants": [
      {
        "label": "",
        "price": 3
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Tanqueray, Purée de framboise, Citron",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Shot",
      "ingredients": [
        {
          "label": "Tanqueray",
          "qty": "2 cl"
        },
        {
          "label": "Purée de framboise",
          "qty": "1,5 cl"
        },
        {
          "label": "Citron",
          "qty": "0,5 cl"
        }
      ]
    },
    "order": 133
  },
  {
    "id": "halloween-death-wants-more-death",
    "categoryId": "hiver",
    "sub": "Gin",
    "name": "Death Wants More Death",
    "variants": [
      {
        "label": "",
        "price": 12
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Hendrick’s Grand Cabaret, Sirop de Fleur de Cerisier, Jus de Litchi, Citron, Liqueur de Mûre",
    "available": true,
    "printRecipe": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Coupette",
      "finition": "Liqueur de mûre versée au fond après le service, elle coule et fait une couche violet sombre",
      "ingredients": [
        {
          "label": "Hendrick’s Grand Cabaret",
          "qty": "4 cl"
        },
        {
          "label": "Sirop de fleur de cerisier",
          "qty": "1,5 cl"
        },
        {
          "label": "Jus de litchi",
          "qty": "3 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        },
        {
          "label": "Liqueur de mûre",
          "qty": "au fond · 1 cl"
        }
      ]
    },
    "order": 138
  },
  {
    "id": "halloween-nirvana",
    "categoryId": "halloween",
    "sub": "Sans Alcool",
    "name": "Nirvana",
    "variants": [
      {
        "label": "",
        "price": 8.5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Tanqueray 0%, Purée de framboise, Jus de Litchi, Citron, Tonic Pomelo",
    "available": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Long drink",
      "finition": "Œil de litchi flottant (litchi farci d’une griotte)",
      "ingredients": [
        {
          "label": "Tanqueray 0%",
          "qty": "4 cl"
        },
        {
          "label": "Purée de framboise",
          "qty": "2 cl"
        },
        {
          "label": "Jus de litchi",
          "qty": "4 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        },
        {
          "label": "Schweppes Soda Pomelo",
          "qty": "TOP"
        }
      ]
    },
    "order": 135
  },
  {
    "id": "hiver-the-laughing-heart",
    "categoryId": "hiver",
    "sub": "Gin",
    "name": "The Laughing Heart",
    "variants": [
      {
        "label": "",
        "price": 12
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "June Poire & Cardamome, Génépi, Jus de Poire, Sirop de Miel, Citron",
    "available": true,
    "printRecipe": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Coupette",
      "finition": "Branche de romarin roulée dans le sucre, posée sur le verre comme un sapin enneigé",
      "ingredients": [
        {
          "label": "June Poire & Cardamome",
          "qty": "4 cl"
        },
        {
          "label": "Génépi",
          "qty": "1 cl"
        },
        {
          "label": "Jus de poire",
          "qty": "4 cl"
        },
        {
          "label": "Sirop de miel",
          "qty": "1 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        }
      ]
    },
    "order": 136
  },
  {
    "id": "hiver-come-on-in",
    "categoryId": "hiver",
    "sub": "Vodka",
    "name": "Come On In!",
    "variants": [
      {
        "label": "",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Ciroc Red Berry, Liqueur de Mandarine, Sirop de Miel, Citron, Ginger Beer",
    "available": true,
    "printRecipe": true,
    "recipe": {
      "technique": "Build",
      "verre": "Verre à mule",
      "finition": "Feuille de menthe et quartier de citron",
      "ingredients": [
        {
          "label": "Ciroc Red Berry",
          "qty": "4 cl"
        },
        {
          "label": "Liqueur de mandarine",
          "qty": "1,5 cl"
        },
        {
          "label": "Sirop de miel",
          "qty": "1 cl"
        },
        {
          "label": "Citron",
          "qty": "2 cl"
        },
        {
          "label": "Schweppes Ginger Beer",
          "qty": "TOP"
        }
      ]
    },
    "order": 139
  },
  {
    "id": "hiver-hot-water-music",
    "categoryId": "hiver",
    "sub": "Rhum",
    "name": "Hot Water Music",
    "variants": [
      {
        "label": "",
        "price": 12
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "Havana Club Spiced, Liqueur de Mandarine, Sirop de Caramel Salé, Sirop de Vanille, Jus de Pomme",
    "available": true,
    "printRecipe": true,
    "recipe": {
      "technique": "Shake",
      "verre": "Old Fashioned",
      "finition": "Sur un gros glaçon",
      "ingredients": [
        {
          "label": "Havana Club Spiced",
          "qty": "4 cl"
        },
        {
          "label": "Liqueur de mandarine",
          "qty": "2 cl"
        },
        {
          "label": "Sirop de caramel salé",
          "qty": "2 cl"
        },
        {
          "label": "Sirop de vanille",
          "qty": "1 cl"
        },
        {
          "label": "Jus de pomme",
          "qty": "5 cl"
        }
      ]
    },
    "order": 140
  },
  {
    "id": "spiritueux-planteray-xo-20th",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Planteray XO 20th Anniversary",
    "variants": [
      {
        "label": "4cl",
        "price": 12
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.01
  },
  {
    "id": "spiritueux-eminente-7-ans",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Eminente 7 Ans",
    "variants": [
      {
        "label": "4cl",
        "price": 12
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.02
  },
  {
    "id": "spiritueux-bumbu-155",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Bumbu",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.03
  },
  {
    "id": "spiritueux-bumbu-xo",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Bumbu XO",
    "variants": [
      {
        "label": "4cl",
        "price": 11
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.04
  },
  {
    "id": "spiritueux-trois-rivieres",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Trois Rivières",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.05
  },
  {
    "id": "spiritueux-havana-club-especial",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Havana Club Especial",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.06
  },
  {
    "id": "spiritueux-havana-club-original",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Havana Club Original",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.07
  },
  {
    "id": "spiritueux-sailor-jerry-spiced",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Sailor Jerry Spiced",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.08
  },
  {
    "id": "spiritueux-havana-club-7-ans",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Havana Club 7 Ans",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.09
  },
  {
    "id": "spiritueux-havana-club-spiced",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Havana Club Spiced",
    "variants": [
      {
        "label": "4cl",
        "price": 8
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.1
  },
  {
    "id": "spiritueux-kraken-roast-coffee",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Kraken Roast Coffee",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.11
  },
  {
    "id": "spiritueux-kraken",
    "categoryId": "spiritueux",
    "sub": "Rhums",
    "name": "Kraken",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 54.12
  },
  {
    "id": "spiritueux-monkey-shoulder-fresh-monkey",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Monkey Shoulder Fresh Monkey",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 68.01
  },
  {
    "id": "spiritueux-monkey-shoulder-smokey-monkey",
    "categoryId": "spiritueux",
    "sub": "Whiskys",
    "name": "Monkey Shoulder Smokey Monkey",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 68.02
  },
  {
    "id": "spiritueux-don-julio-reposado",
    "categoryId": "spiritueux",
    "sub": "Tequilas",
    "name": "Don Julio Reposado",
    "variants": [
      {
        "label": "4cl",
        "price": 13
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 73.01
  },
  {
    "id": "spiritueux-codigo-1530-reposado",
    "categoryId": "spiritueux",
    "sub": "Tequilas",
    "name": "Código 1530 Reposado",
    "variants": [
      {
        "label": "4cl",
        "price": 13
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 73.02
  },
  {
    "id": "spiritueux-hendrick-s-orange-cacao",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Another Hendrick’s",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.01
  },
  {
    "id": "spiritueux-hendrick-s-sunspell",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Hendrick’s Sunspell",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.02
  },
  {
    "id": "spiritueux-hendrick-s-amazonia",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Hendrick’s Amazonia",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.03
  },
  {
    "id": "spiritueux-hendrick-s-oasium",
    "categoryId": "spiritueux",
    "sub": "Gins & Tonic",
    "name": "Hendrick’s Oasium",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.04
  },
  {
    "id": "spiritueux-chambord",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Chambord",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.01
  },
  {
    "id": "spiritueux-hennessy",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Hennessy",
    "variants": [
      {
        "label": "Le verre",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.02
  },
  {
    "id": "spiritueux-cointreau-noir",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Cointreau Noir",
    "variants": [
      {
        "label": "4cl",
        "price": 8
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.03
  },
  {
    "id": "spiritueux-absolut-tabasco",
    "categoryId": "spiritueux",
    "sub": "Vodkas",
    "name": "Absolut Tabasco",
    "variants": [
      {
        "label": "4cl",
        "price": 8
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.51
  },
  {
    "id": "spiritueux-absolut-vanilia",
    "categoryId": "spiritueux",
    "sub": "Vodkas",
    "name": "Absolut Vanilia",
    "variants": [
      {
        "label": "4cl",
        "price": 8
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.52
  },
  {
    "id": "spiritueux-grey-goose",
    "categoryId": "spiritueux",
    "sub": "Vodkas",
    "name": "Grey Goose",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.53
  },
  {
    "id": "spiritueux-renaissance-the-menthe",
    "categoryId": "spiritueux",
    "sub": "Vodkas",
    "name": "Renaissance Thé à la Menthe",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.54
  },
  {
    "id": "spiritueux-zubrowka-czarna",
    "categoryId": "spiritueux",
    "sub": "Vodkas",
    "name": "Żubrówka Czarna",
    "variants": [
      {
        "label": "4cl",
        "price": 9
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.55
  },
  {
    "id": "spiritueux-ciroc-red-berry",
    "categoryId": "spiritueux",
    "sub": "Vodkas",
    "name": "Cîroc Red Berry",
    "variants": [
      {
        "label": "4cl",
        "price": 10
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 89.56
  },
  {
    "id": "spiritueux-martini-rosso",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Martini Rosso",
    "variants": [
      {
        "label": "4cl",
        "price": 5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.51
  },
  {
    "id": "spiritueux-martini-bianco",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Martini Bianco",
    "variants": [
      {
        "label": "4cl",
        "price": 5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.52
  },
  {
    "id": "spiritueux-suze",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Suze",
    "variants": [
      {
        "label": "4cl",
        "price": 4
      }
    ],
    "options": [
      {
        "label": "Diluant",
        "delta": 1
      },
      {
        "label": "Mule",
        "delta": 3
      },
      {
        "label": "Red Bull",
        "delta": 2
      }
    ],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.53
  },
  {
    "id": "spiritueux-dolin-dry",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Dolin Vermouth Dry",
    "variants": [
      {
        "label": "4cl",
        "price": 5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.54
  },
  {
    "id": "spiritueux-del-professore-dry",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Del Professore Vermouth Dry",
    "variants": [
      {
        "label": "4cl",
        "price": 6
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.55
  },
  {
    "id": "spiritueux-limoncello",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Limoncello",
    "variants": [
      {
        "label": "4cl",
        "price": 5
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.56
  },
  {
    "id": "spiritueux-cachaca",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Cachaça",
    "variants": [
      {
        "label": "4cl",
        "price": 6
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.57
  },
  {
    "id": "spiritueux-italicus",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Italicus",
    "variants": [
      {
        "label": "4cl",
        "price": 6
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.58
  },
  {
    "id": "spiritueux-campari",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Campari",
    "variants": [
      {
        "label": "4cl",
        "price": 6
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.59
  },
  {
    "id": "spiritueux-aperol",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Aperol",
    "variants": [
      {
        "label": "4cl",
        "price": 6
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.6
  },
  {
    "id": "spiritueux-melonade",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Melonade",
    "variants": [
      {
        "label": "4cl",
        "price": 6
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.61
  },
  {
    "id": "spiritueux-fiorente",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Fiorente",
    "variants": [
      {
        "label": "4cl",
        "price": 6
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.62
  },
  {
    "id": "spiritueux-sarti-rosa",
    "categoryId": "spiritueux",
    "sub": "Apéritifs",
    "name": "Sarti Rosa",
    "variants": [
      {
        "label": "4cl",
        "price": 6
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.63
  },
  {
    "id": "spiritueux-disaronno",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Disaronno",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.04
  },
  {
    "id": "spiritueux-frangelico",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Frangelico",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.05
  },
  {
    "id": "spiritueux-fernet-branca",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Fernet-Branca",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.06
  },
  {
    "id": "spiritueux-pimm-s-n1",
    "categoryId": "spiritueux",
    "sub": "Liqueurs & Autres",
    "name": "Pimm’s N°1",
    "variants": [
      {
        "label": "4cl",
        "price": 7
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 98.07
  },
  {
    "id": "spiritueux-balvenie-164",
    "categoryId": "spiritueux",
    "sub": "",
    "name": "Balvenie",
    "variants": [
      {
        "label": "",
        "price": 15
      }
    ],
    "options": [],
    "optionGroups": [],
    "happyHour": false,
    "desc": "",
    "available": true,
    "order": 164
  },
  ...PRODUCTS_22,
];

// Le rangement des cocktails (type, alcools, seconde famille) se déduit de la
// carte ci-dessus plutôt que de s'y écrire fiche par fiche : la retouche 14
// (migrations.js) applique la même règle aux iPads déjà en service.
for (const p of PRODUCTS) Object.assign(p, classeCocktail(p) || {});

export const DEMO_LAYOUT = [
  {
    "area": "interieur",
    "type": "bar",
    "x": 40,
    "y": 40,
    "w": 320,
    "h": 70,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "interieur",
    "type": "table-round",
    "x": 80,
    "y": 180,
    "w": 90,
    "h": 90,
    "rotation": 0,
    "number": "101",
    "capacity": 2,
    "zone": "Salle",
    "prefix": ""
  },
  {
    "area": "interieur",
    "type": "table-round",
    "x": 220,
    "y": 180,
    "w": 90,
    "h": 90,
    "rotation": 0,
    "number": "102",
    "capacity": 2,
    "zone": "Salle",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "mat_bois",
    "x": 1100,
    "y": 10,
    "w": 90,
    "h": 90,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": 90,
    "y": -20,
    "w": 230,
    "h": 40,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 990,
    "y": 60,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "307",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 990,
    "y": 280,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "312",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 990,
    "y": 480,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "316",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 800,
    "y": 60,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "306",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 800,
    "y": 280,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "311",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 810,
    "y": 480,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "315",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 600,
    "y": 60,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "305",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 600,
    "y": 280,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "310",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "platane",
    "x": 360,
    "y": 240,
    "w": 230,
    "h": 230,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 410,
    "y": 60,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "304",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 10,
    "y": 60,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "301",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 120,
    "y": 60,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "302",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 230,
    "y": 60,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "303",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 10,
    "y": 270,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "308",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 120,
    "y": 270,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "309",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 20,
    "y": 480,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "313",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "table_haute_carree",
    "x": 380,
    "y": 480,
    "w": 170,
    "h": 170,
    "rotation": 0,
    "number": "314",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": 390,
    "y": -20,
    "w": 230,
    "h": 40,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": 720,
    "y": -20,
    "w": 230,
    "h": 40,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": 970,
    "y": -20,
    "w": 230,
    "h": 40,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": 1100,
    "y": 100,
    "w": 230,
    "h": 40,
    "rotation": 90,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": 1100,
    "y": 370,
    "w": 230,
    "h": 40,
    "rotation": 90,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": 1100,
    "y": 630,
    "w": 230,
    "h": 40,
    "rotation": 90,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": -110,
    "y": 120,
    "w": 230,
    "h": 40,
    "rotation": 90,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": -110,
    "y": 370,
    "w": 230,
    "h": 40,
    "rotation": 90,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "jardiniere",
    "x": -120,
    "y": 630,
    "w": 230,
    "h": 40,
    "rotation": 90,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "terrasse",
    "type": "mat_bois",
    "x": 20,
    "y": 0,
    "w": 90,
    "h": 90,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "arcade",
    "type": "table_gueridon",
    "x": 220,
    "y": 90,
    "w": 110,
    "h": 110,
    "rotation": 0,
    "number": "202",
    "capacity": 2,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_gueridon",
    "x": -10,
    "y": 90,
    "w": 110,
    "h": 110,
    "rotation": 0,
    "number": "201",
    "capacity": 2,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_gueridon",
    "x": 410,
    "y": 90,
    "w": 110,
    "h": 110,
    "rotation": 0,
    "number": "203",
    "capacity": 2,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_gueridon",
    "x": 800,
    "y": 90,
    "w": 110,
    "h": 110,
    "rotation": 0,
    "number": "204",
    "capacity": 2,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_gueridon",
    "x": 1060,
    "y": 90,
    "w": 110,
    "h": 110,
    "rotation": 0,
    "number": "205",
    "capacity": 2,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "arche_pierre",
    "x": 760,
    "y": -40,
    "w": 460,
    "h": 140,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "arcade",
    "type": "arche_pierre",
    "x": 340,
    "y": -40,
    "w": 460,
    "h": 140,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "arcade",
    "type": "arche_pierre",
    "x": -80,
    "y": -40,
    "w": 460,
    "h": 140,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  },
  {
    "area": "arcade",
    "type": "table_basse_ronde",
    "x": 50,
    "y": 580,
    "w": 150,
    "h": 120,
    "rotation": 0,
    "number": "206",
    "capacity": 2,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_haute_carree",
    "x": 290,
    "y": 600,
    "w": 130,
    "h": 130,
    "rotation": 0,
    "number": "211",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_haute_carree",
    "x": 290,
    "y": 500,
    "w": 130,
    "h": 130,
    "rotation": 0,
    "number": "207",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_haute_carree",
    "x": 660,
    "y": 590,
    "w": 130,
    "h": 130,
    "rotation": 0,
    "number": "212",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_haute_carree",
    "x": 660,
    "y": 500,
    "w": 130,
    "h": 130,
    "rotation": 0,
    "number": "208",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_haute_carree",
    "x": 920,
    "y": 500,
    "w": 130,
    "h": 130,
    "rotation": 0,
    "number": "209",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_haute_carree",
    "x": 920,
    "y": 590,
    "w": 130,
    "h": 130,
    "rotation": 0,
    "number": "213",
    "capacity": 4,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "table_basse_ronde",
    "x": 1050,
    "y": 560,
    "w": 150,
    "h": 120,
    "rotation": 0,
    "number": "210",
    "capacity": 2,
    "zone": "",
    "prefix": ""
  },
  {
    "area": "arcade",
    "type": "enseigne_bluebird",
    "x": 460,
    "y": 700,
    "w": 190,
    "h": 49,
    "rotation": 0,
    "number": "",
    "capacity": 0,
    "zone": ""
  }
];

export const TILES = [];

export const SETTINGS_DEFAULTS = {
  "pin": "",
  "activeArea": "terrasse",
  "happyHour": {
    "enabled": false,
    "from": "17:00",
    "to": "21:00"
  }
};
