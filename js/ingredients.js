/**
 * Ingredient catalog with realistic US grocery store package sizes,
 * prices, aisles, and USDA-based nutritional values per 100g.
 *
 * Attached to window.DinnerPlannerData so the app works both on
 * GitHub Pages (HTTPS) and when opened directly via file://.
 */
(function (global) {
  'use strict';

  const INGREDIENTS = {
    // === PROTEINS ===
    chicken_breast: {
      id: 'chicken_breast',
      name: 'Boneless Skinless Chicken Breast',
      aisle: 'Meat & Seafood',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 907, // 2 lb pack
      packageLabel: '2 lb pack',
      packagePrice: 8.99,
      macrosPer100g: { protein: 31.0, carbs: 0, fat: 3.6 },
      perishable: true,
      dietExclude: ['vegetarian', 'vegan']
    },
    chicken_thigh: {
      id: 'chicken_thigh',
      name: 'Boneless Skinless Chicken Thighs',
      aisle: 'Meat & Seafood',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 907, // 2 lb pack
      packageLabel: '2 lb pack',
      packagePrice: 7.49,
      macrosPer100g: { protein: 24.0, carbs: 0, fat: 8.0 },
      perishable: true,
      dietExclude: ['vegetarian', 'vegan']
    },
    ground_turkey: {
      id: 'ground_turkey',
      name: '93% Lean Ground Turkey',
      aisle: 'Meat & Seafood',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 454, // 1 lb pack
      packageLabel: '1 lb pack',
      packagePrice: 4.99,
      macrosPer100g: { protein: 22.0, carbs: 0, fat: 7.0 },
      perishable: true,
      dietExclude: ['vegetarian', 'vegan']
    },
    ground_beef: {
      id: 'ground_beef',
      name: '90% Lean Ground Beef',
      aisle: 'Meat & Seafood',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 454, // 1 lb pack
      packageLabel: '1 lb pack',
      packagePrice: 6.49,
      macrosPer100g: { protein: 20.0, carbs: 0, fat: 10.0 },
      perishable: true,
      dietExclude: ['vegetarian', 'vegan']
    },
    salmon_fillet: {
      id: 'salmon_fillet',
      name: 'Atlantic Salmon Fillets',
      aisle: 'Meat & Seafood',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 454, // 1 lb pack (2-3 fillets)
      packageLabel: '1 lb pack',
      packagePrice: 10.99,
      macrosPer100g: { protein: 20.4, carbs: 0, fat: 12.4 },
      perishable: true,
      dietExclude: ['vegetarian', 'vegan']
    },
    shrimp: {
      id: 'shrimp',
      name: 'Raw Peeled Shrimp (Frozen)',
      aisle: 'Meat & Seafood',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 454, // 1 lb bag
      packageLabel: '1 lb bag',
      packagePrice: 8.99,
      macrosPer100g: { protein: 24.0, carbs: 0.2, fat: 0.3 },
      perishable: true,
      dietExclude: ['vegetarian', 'vegan']
    },
    pork_tenderloin: {
      id: 'pork_tenderloin',
      name: 'Pork Tenderloin',
      aisle: 'Meat & Seafood',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 680, // 1.5 lb pack
      packageLabel: '1.5 lb pack',
      packagePrice: 6.99,
      macrosPer100g: { protein: 26.0, carbs: 0, fat: 3.5 },
      perishable: true,
      dietExclude: ['vegetarian', 'vegan']
    },
    firm_tofu: {
      id: 'firm_tofu',
      name: 'Extra-Firm Tofu',
      aisle: 'Produce & Plant Protein',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 396, // 14 oz block
      packageLabel: '14 oz block',
      packagePrice: 2.49,
      macrosPer100g: { protein: 11.5, carbs: 2.0, fat: 5.5 },
      perishable: true,
      dietExclude: []
    },
    black_beans: {
      id: 'black_beans',
      name: 'Black Beans (Canned, Drained)',
      aisle: 'Pantry & Grains',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 172,
      packageGrams: 260, // drained weight of 15 oz can
      packageLabel: '15 oz can',
      packagePrice: 1.19,
      macrosPer100g: { protein: 8.9, carbs: 23.7, fat: 0.5 },
      perishable: false,
      dietExclude: []
    },
    chickpeas: {
      id: 'chickpeas',
      name: 'Chickpeas / Garbanzo Beans (Canned)',
      aisle: 'Pantry & Grains',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 164,
      packageGrams: 250, // drained weight of 15 oz can
      packageLabel: '15 oz can',
      packagePrice: 1.29,
      macrosPer100g: { protein: 8.9, carbs: 27.4, fat: 2.6 },
      perishable: false,
      dietExclude: []
    },
    red_lentils: {
      id: 'red_lentils',
      name: 'Dry Red Lentils',
      aisle: 'Pantry & Grains',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 192,
      packageGrams: 454, // 1 lb bag
      packageLabel: '1 lb bag',
      packagePrice: 2.49,
      macrosPer100g: { protein: 24.6, carbs: 63.4, fat: 1.1 },
      perishable: false,
      dietExclude: []
    },

    // === CARBS & GRAINS ===
    jasmine_rice: {
      id: 'jasmine_rice',
      name: 'Jasmine White Rice (Dry)',
      aisle: 'Pantry & Grains',
      unit: 'g',
      displayUnit: 'cup dry',
      gramsPerDisplayUnit: 185,
      packageGrams: 907, // 2 lb bag
      packageLabel: '2 lb bag',
      packagePrice: 3.49,
      macrosPer100g: { protein: 7.1, carbs: 80.0, fat: 0.7 },
      perishable: false,
      dietExclude: []
    },
    quinoa: {
      id: 'quinoa',
      name: 'Quinoa (Dry)',
      aisle: 'Pantry & Grains',
      unit: 'g',
      displayUnit: 'cup dry',
      gramsPerDisplayUnit: 170,
      packageGrams: 454, // 1 lb bag
      packageLabel: '1 lb bag',
      packagePrice: 4.49,
      macrosPer100g: { protein: 14.1, carbs: 64.2, fat: 6.1 },
      perishable: false,
      dietExclude: []
    },
    pasta: {
      id: 'pasta',
      name: 'Penne or Spaghetti Pasta (Dry)',
      aisle: 'Pantry & Grains',
      unit: 'g',
      displayUnit: 'oz dry',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 454, // 1 lb box
      packageLabel: '1 lb box',
      packagePrice: 1.79,
      macrosPer100g: { protein: 13.0, carbs: 74.7, fat: 1.5 },
      perishable: false,
      dietExclude: ['gluten-free']
    },
    rice_noodles: {
      id: 'rice_noodles',
      name: 'Stir-Fry Rice Noodles (Dry)',
      aisle: 'Pantry & Grains',
      unit: 'g',
      displayUnit: 'oz dry',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 396, // 14 oz pack
      packageLabel: '14 oz pack',
      packagePrice: 3.49,
      macrosPer100g: { protein: 3.5, carbs: 82.0, fat: 0.6 },
      perishable: false,
      dietExclude: []
    },
    sweet_potato: {
      id: 'sweet_potato',
      name: 'Sweet Potatoes',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'medium',
      gramsPerDisplayUnit: 150,
      packageGrams: 1360, // 3 lb bag
      packageLabel: '3 lb bag',
      packagePrice: 3.49,
      macrosPer100g: { protein: 1.6, carbs: 20.1, fat: 0.1 },
      perishable: true,
      dietExclude: []
    },
    baby_potatoes: {
      id: 'baby_potatoes',
      name: 'Baby Gold Potatoes',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28.35,
      packageGrams: 680, // 1.5 lb bag
      packageLabel: '1.5 lb bag',
      packagePrice: 3.49,
      macrosPer100g: { protein: 2.0, carbs: 17.5, fat: 0.1 },
      perishable: true,
      dietExclude: []
    },
    tortillas: {
      id: 'tortillas',
      name: 'Flour Tortillas (Medium, 8-pack)',
      aisle: 'Pantry & Grains',
      unit: 'g',
      displayUnit: 'tortilla',
      gramsPerDisplayUnit: 45,
      packageGrams: 360, // 8 tortillas
      packageLabel: '8-count pack',
      packagePrice: 2.99,
      macrosPer100g: { protein: 8.2, carbs: 50.0, fat: 7.5 },
      perishable: true,
      dietExclude: ['gluten-free']
    },

    // === VEGETABLES & PRODUCE ===
    broccoli: {
      id: 'broccoli',
      name: 'Fresh Broccoli Crowns',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 90,
      packageGrams: 454, // 1 lb bag/crowns
      packageLabel: '1 lb bag',
      packagePrice: 2.49,
      macrosPer100g: { protein: 2.8, carbs: 6.6, fat: 0.4 },
      perishable: true,
      dietExclude: []
    },
    spinach: {
      id: 'spinach',
      name: 'Baby Spinach',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 30,
      packageGrams: 142, // 5 oz clamshell
      packageLabel: '5 oz clamshell',
      packagePrice: 2.99,
      macrosPer100g: { protein: 2.9, carbs: 3.6, fat: 0.4 },
      perishable: true,
      dietExclude: []
    },
    bell_pepper: {
      id: 'bell_pepper',
      name: 'Bell Peppers (Multi-pack)',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'pepper',
      gramsPerDisplayUnit: 150,
      packageGrams: 450, // 3-pack
      packageLabel: '3-count pack',
      packagePrice: 3.49,
      macrosPer100g: { protein: 1.0, carbs: 6.0, fat: 0.3 },
      perishable: true,
      dietExclude: []
    },
    yellow_onion: {
      id: 'yellow_onion',
      name: 'Yellow Onions',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'medium',
      gramsPerDisplayUnit: 150,
      packageGrams: 907, // 2 lb bag
      packageLabel: '2 lb bag',
      packagePrice: 2.49,
      macrosPer100g: { protein: 1.1, carbs: 9.3, fat: 0.1 },
      perishable: true,
      dietExclude: []
    },
    mushrooms: {
      id: 'mushrooms',
      name: 'Cremini Mushrooms (Sliced)',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 70,
      packageGrams: 227, // 8 oz pack
      packageLabel: '8 oz pack',
      packagePrice: 2.79,
      macrosPer100g: { protein: 3.1, carbs: 3.3, fat: 0.3 },
      perishable: true,
      dietExclude: []
    },
    zucchini: {
      id: 'zucchini',
      name: 'Zucchini',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'medium',
      gramsPerDisplayUnit: 196,
      packageGrams: 392, // 2 medium zucchinis
      packageLabel: '2-count pack',
      packagePrice: 2.19,
      macrosPer100g: { protein: 1.2, carbs: 3.1, fat: 0.3 },
      perishable: true,
      dietExclude: []
    },
    green_beans: {
      id: 'green_beans',
      name: 'Fresh Green Beans',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 100,
      packageGrams: 340, // 12 oz bag
      packageLabel: '12 oz bag',
      packagePrice: 2.49,
      macrosPer100g: { protein: 1.8, carbs: 7.0, fat: 0.2 },
      perishable: true,
      dietExclude: []
    },
    cherry_tomatoes: {
      id: 'cherry_tomatoes',
      name: 'Cherry Tomatoes',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 150,
      packageGrams: 283, // 10 oz pint
      packageLabel: '10 oz pint',
      packagePrice: 2.99,
      macrosPer100g: { protein: 0.9, carbs: 3.9, fat: 0.2 },
      perishable: true,
      dietExclude: []
    },
    carrots: {
      id: 'carrots',
      name: 'Carrots',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'medium',
      gramsPerDisplayUnit: 61,
      packageGrams: 454, // 1 lb bag
      packageLabel: '1 lb bag',
      packagePrice: 1.49,
      macrosPer100g: { protein: 0.9, carbs: 9.6, fat: 0.2 },
      perishable: true,
      dietExclude: []
    },
    frozen_corn: {
      id: 'frozen_corn',
      name: 'Sweet Corn (Frozen)',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 150,
      packageGrams: 340, // 12 oz bag
      packageLabel: '12 oz bag',
      packagePrice: 1.79,
      macrosPer100g: { protein: 3.3, carbs: 19.0, fat: 1.2 },
      perishable: false,
      dietExclude: []
    },
    avocado: {
      id: 'avocado',
      name: 'Hass Avocados',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'half',
      gramsPerDisplayUnit: 75,
      packageGrams: 300, // 2 avocados (edible flesh)
      packageLabel: '2-count',
      packagePrice: 2.50,
      macrosPer100g: { protein: 2.0, carbs: 8.5, fat: 14.7 },
      perishable: true,
      dietExclude: []
    },
    garlic: {
      id: 'garlic',
      name: 'Fresh Garlic Bulb',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'clove',
      gramsPerDisplayUnit: 5,
      packageGrams: 55, // 1 bulb (~11 cloves)
      packageLabel: '1 bulb',
      packagePrice: 0.79,
      macrosPer100g: { protein: 6.4, carbs: 33.1, fat: 0.5 },
      perishable: false,
      dietExclude: []
    },
    lemon: {
      id: 'lemon',
      name: 'Lemons',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'lemon',
      gramsPerDisplayUnit: 45, // juice yield
      packageGrams: 135, // 3 lemons
      packageLabel: '3-count bag',
      packagePrice: 1.99,
      macrosPer100g: { protein: 0.4, carbs: 6.9, fat: 0.2 },
      perishable: true,
      dietExclude: []
    },
    lime: {
      id: 'lime',
      name: 'Limes',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'lime',
      gramsPerDisplayUnit: 30, // juice yield
      packageGrams: 120, // 4 limes
      packageLabel: '4-count bag',
      packagePrice: 1.79,
      macrosPer100g: { protein: 0.4, carbs: 8.4, fat: 0.1 },
      perishable: true,
      dietExclude: []
    },
    green_onions: {
      id: 'green_onions',
      name: 'Green Onions (Scallions)',
      aisle: 'Produce',
      unit: 'g',
      displayUnit: 'stalk',
      gramsPerDisplayUnit: 15,
      packageGrams: 100, // 1 bunch
      packageLabel: '1 bunch',
      packagePrice: 1.19,
      macrosPer100g: { protein: 1.8, carbs: 7.3, fat: 0.2 },
      perishable: true,
      dietExclude: []
    },

    // === DAIRY & FATS ===
    olive_oil: {
      id: 'olive_oil',
      name: 'Extra-Virgin Olive Oil',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 14,
      packageGrams: 460, // 500 ml bottle
      packageLabel: '500 ml bottle',
      packagePrice: 6.99,
      macrosPer100g: { protein: 0, carbs: 0, fat: 100.0 },
      perishable: false,
      isPantryStaple: true,
      dietExclude: []
    },
    butter: {
      id: 'butter',
      name: 'Unsalted Butter',
      aisle: 'Dairy & Refrigerated',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 14,
      packageGrams: 227, // 2 sticks / 8 oz
      packageLabel: '8 oz (2 sticks)',
      packagePrice: 2.99,
      macrosPer100g: { protein: 0.9, carbs: 0.1, fat: 81.1 },
      perishable: true,
      dietExclude: ['dairy-free', 'vegan']
    },
    cheddar_cheese: {
      id: 'cheddar_cheese',
      name: 'Shredded Cheddar Cheese',
      aisle: 'Dairy & Refrigerated',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28,
      packageGrams: 227, // 8 oz bag
      packageLabel: '8 oz bag',
      packagePrice: 2.99,
      macrosPer100g: { protein: 24.9, carbs: 1.3, fat: 33.1 },
      perishable: true,
      dietExclude: ['dairy-free', 'vegan']
    },
    parmesan: {
      id: 'parmesan',
      name: 'Grated Parmesan Cheese',
      aisle: 'Dairy & Refrigerated',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 10,
      packageGrams: 142, // 5 oz tub
      packageLabel: '5 oz tub',
      packagePrice: 3.49,
      macrosPer100g: { protein: 35.8, carbs: 3.2, fat: 25.8 },
      perishable: true,
      dietExclude: ['dairy-free', 'vegan']
    },
    greek_yogurt: {
      id: 'greek_yogurt',
      name: 'Plain Greek Yogurt (2%)',
      aisle: 'Dairy & Refrigerated',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 15,
      packageGrams: 454, // 16 oz tub
      packageLabel: '16 oz tub',
      packagePrice: 3.79,
      macrosPer100g: { protein: 10.0, carbs: 3.6, fat: 2.0 },
      perishable: true,
      dietExclude: ['dairy-free', 'vegan']
    },
    feta_cheese: {
      id: 'feta_cheese',
      name: 'Crumbled Feta Cheese',
      aisle: 'Dairy & Refrigerated',
      unit: 'g',
      displayUnit: 'oz',
      gramsPerDisplayUnit: 28,
      packageGrams: 170, // 6 oz tub
      packageLabel: '6 oz tub',
      packagePrice: 3.79,
      macrosPer100g: { protein: 14.2, carbs: 4.1, fat: 21.3 },
      perishable: true,
      dietExclude: ['dairy-free', 'vegan']
    },
    coconut_milk: {
      id: 'coconut_milk',
      name: 'Light Coconut Milk (Canned)',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 240,
      packageGrams: 400, // 13.5 oz can
      packageLabel: '13.5 oz can',
      packagePrice: 2.19,
      macrosPer100g: { protein: 0.7, carbs: 2.8, fat: 7.5 },
      perishable: false,
      dietExclude: []
    },
    peanut_butter: {
      id: 'peanut_butter',
      name: 'Natural Creamy Peanut Butter',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 16,
      packageGrams: 454, // 16 oz jar
      packageLabel: '16 oz jar',
      packagePrice: 3.49,
      macrosPer100g: { protein: 25.0, carbs: 20.0, fat: 50.0 },
      perishable: false,
      isPantryStaple: true,
      dietExclude: []
    },

    // === SAUCES, CANNED & FLAVOR ===
    diced_tomatoes: {
      id: 'diced_tomatoes',
      name: 'Crushed or Diced Tomatoes (Canned)',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 240,
      packageGrams: 411, // 14.5 oz can
      packageLabel: '14.5 oz can',
      packagePrice: 1.39,
      macrosPer100g: { protein: 1.0, carbs: 4.3, fat: 0.2 },
      perishable: false,
      dietExclude: []
    },
    soy_sauce: {
      id: 'soy_sauce',
      name: 'Low-Sodium Soy Sauce (or Tamari)',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 16,
      packageGrams: 296, // 10 oz bottle
      packageLabel: '10 oz bottle',
      packagePrice: 2.79,
      macrosPer100g: { protein: 8.1, carbs: 4.9, fat: 0.1 },
      perishable: false,
      isPantryStaple: true,
      dietExclude: []
    },
    honey: {
      id: 'honey',
      name: 'Honey',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 21,
      packageGrams: 340, // 12 oz bottle
      packageLabel: '12 oz bottle',
      packagePrice: 4.29,
      macrosPer100g: { protein: 0.3, carbs: 82.4, fat: 0 },
      perishable: false,
      isPantryStaple: true,
      dietExclude: ['vegan']
    },
    salsa: {
      id: 'salsa',
      name: 'Chunky Salsa (Jar)',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 16,
      packageGrams: 454, // 16 oz jar
      packageLabel: '16 oz jar',
      packagePrice: 2.99,
      macrosPer100g: { protein: 1.5, carbs: 6.7, fat: 0.2 },
      perishable: false,
      dietExclude: []
    },
    chicken_broth: {
      id: 'chicken_broth',
      name: 'Low-Sodium Broth (Chicken or Veg)',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'cup',
      gramsPerDisplayUnit: 240,
      packageGrams: 907, // 32 oz carton
      packageLabel: '32 oz carton',
      packagePrice: 2.19,
      macrosPer100g: { protein: 0.8, carbs: 0.5, fat: 0.1 },
      perishable: true, // once opened, should be used during the week!
      dietExclude: []
    },
    bbq_sauce: {
      id: 'bbq_sauce',
      name: 'Smoky BBQ Sauce',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 18,
      packageGrams: 510, // 18 oz bottle
      packageLabel: '18 oz bottle',
      packagePrice: 2.49,
      macrosPer100g: { protein: 0.8, carbs: 41.0, fat: 0.6 },
      perishable: false,
      isPantryStaple: true,
      dietExclude: []
    },
    dijon_mustard: {
      id: 'dijon_mustard',
      name: 'Dijon Mustard',
      aisle: 'Oils, Sauces & Pantry',
      unit: 'g',
      displayUnit: 'tbsp',
      gramsPerDisplayUnit: 15,
      packageGrams: 227, // 8 oz jar
      packageLabel: '8 oz jar',
      packagePrice: 2.29,
      macrosPer100g: { protein: 4.0, carbs: 6.0, fat: 4.0 },
      perishable: false,
      isPantryStaple: true,
      dietExclude: []
    }
  };

  global.DinnerPlannerData = global.DinnerPlannerData || {};
  global.DinnerPlannerData.INGREDIENTS = INGREDIENTS;
})(window);
