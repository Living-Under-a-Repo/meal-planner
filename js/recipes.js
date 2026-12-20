/**
 * Curated DINNER-ONLY recipe catalog (30 meals).
 * Designed with intentional ingredient overlap across cuisines so the
 * optimizer can build varied weekly dinners while finishing whole grocery packages.
 *
 * Each ingredient has a `role` ('protein' | 'carb' | 'fat' | 'veg' | 'flavor')
 * so the macro-fitting solver can adjust portion sizes within culinary limits
 * to match the user's daily protein, carb, and fat targets.
 */
(function (global) {
  'use strict';

  const RECIPES = [
    // ==================== CHICKEN BREAST DINNERS ====================
    {
      id: 'teriyaki_chicken_broccoli_bowl',
      name: 'Garlic Teriyaki Chicken & Broccoli Rice Bowl',
      cuisine: 'Asian-Inspired',
      prepMinutes: 10,
      cookMinutes: 20,
      description: 'Seared chicken breast glazed in sweet-savory soy honey sauce over steamed jasmine rice with crisp-tender broccoli and scallions.',
      tags: ['high-protein', 'dairy-free', 'gluten-free'],
      pantrySeasonings: ['Salt', 'Black pepper', 'Red pepper flakes (optional)'],
      ingredients: [
        { id: 'chicken_breast', grams: 170, role: 'protein', prep: 'cut into 1-inch cubes' },
        { id: 'jasmine_rice', grams: 75, role: 'carb', prep: 'rinsed' },
        { id: 'broccoli', grams: 140, role: 'veg', prep: 'cut into bite-size florets' },
        { id: 'olive_oil', grams: 12, role: 'fat' },
        { id: 'soy_sauce', grams: 24, role: 'flavor' },
        { id: 'honey', grams: 14, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' },
        { id: 'green_onions', grams: 20, role: 'veg', prep: 'thinly sliced' }
      ],
      instructions: [
        'Combine rinsed jasmine rice with 1.5x water and a pinch of salt in a saucepan. Bring to a boil, cover, reduce to low, and simmer 14 minutes; rest 5 minutes off heat.',
        'Whisk soy sauce, honey, minced garlic, and 2 tbsp water in a small bowl to make the glaze.',
        'Heat half the olive oil in a large skillet over medium-high heat. Sear cubed chicken 5–6 minutes until golden and cooked to 165°F; transfer to a plate.',
        'Add remaining oil and broccoli florets to the same skillet with 2 tbsp water. Cover and steam-sauté 3–4 minutes until bright green and tender-crisp.',
        'Return chicken to the skillet, pour in the teriyaki glaze, and simmer 2 minutes until glossy and thickened.',
        'Serve over jasmine rice and top with sliced green onions.'
      ]
    },
    {
      id: 'sheet_pan_chicken_fajitas',
      name: 'Sheet-Pan Chicken Fajita Rice Bowl',
      cuisine: 'Tex-Mex',
      prepMinutes: 12,
      cookMinutes: 22,
      description: 'Spiced roasted chicken strips with caramelized bell peppers, onions, black beans, and zesty lime over jasmine rice.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'sheet-pan'],
      pantrySeasonings: ['Chili powder', 'Ground cumin', 'Smoked paprika', 'Salt & pepper'],
      ingredients: [
        { id: 'chicken_breast', grams: 165, role: 'protein', prep: 'sliced into strips' },
        { id: 'jasmine_rice', grams: 65, role: 'carb', prep: 'rinsed' },
        { id: 'black_beans', grams: 75, role: 'carb', prep: 'rinsed & drained' },
        { id: 'bell_pepper', grams: 130, role: 'veg', prep: 'thinly sliced' },
        { id: 'yellow_onion', grams: 75, role: 'veg', prep: 'thinly sliced' },
        { id: 'olive_oil', grams: 14, role: 'fat' },
        { id: 'salsa', grams: 45, role: 'flavor' },
        { id: 'lime', grams: 20, role: 'flavor', prep: 'juiced' }
      ],
      instructions: [
        'Preheat oven to 425°F (220°C) and line a sheet pan with parchment or foil.',
        'Cook jasmine rice according to package directions (about 15 minutes).',
        'Toss sliced chicken, bell peppers, and yellow onion on the sheet pan with olive oil, 1 tsp chili powder, 1/2 tsp cumin, 1/2 tsp paprika, salt, and pepper.',
        'Roast 18–20 minutes, tossing halfway through, until chicken reaches 165°F and pepper edges char slightly.',
        'Warm black beans in a small pot or microwave with a squeeze of lime juice.',
        'Assemble bowls with rice, black beans, roasted chicken and peppers, salsa, and remaining fresh lime juice.'
      ]
    },
    {
      id: 'tuscan_chicken_spinach_pasta',
      name: 'Garlic Tuscan Chicken & Spinach Pasta',
      cuisine: 'Italian',
      prepMinutes: 10,
      cookMinutes: 22,
      description: 'Seared Italian-herb chicken tossed with pasta, blistered cherry tomatoes, wilted baby spinach, and a light savory parmesan broth glaze.',
      tags: ['high-protein', 'comfort'],
      pantrySeasonings: ['Italian seasoning', 'Garlic powder', 'Salt & black pepper'],
      ingredients: [
        { id: 'chicken_breast', grams: 165, role: 'protein', prep: 'sliced into bite-size strips' },
        { id: 'pasta', grams: 80, role: 'carb' },
        { id: 'spinach', grams: 50, role: 'veg' },
        { id: 'cherry_tomatoes', grams: 100, role: 'veg', prep: 'halved' },
        { id: 'olive_oil', grams: 12, role: 'fat' },
        { id: 'parmesan', grams: 18, role: 'fat' },
        { id: 'chicken_broth', grams: 100, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Boil pasta in salted water until al dente (8–10 minutes). Reserve 1/4 cup pasta water before draining.',
        'Season chicken with Italian seasoning, salt, and pepper. Sear in olive oil over medium-high heat 5–6 minutes until browned and cooked through; remove to a plate.',
        'In the same skillet, sauté minced garlic 30 seconds, then add halved cherry tomatoes and cook 3 minutes until softened and juicy.',
        'Pour in broth and simmer 2 minutes, scraping up the browned bits from the pan.',
        'Stir in baby spinach until just wilted, then toss in drained pasta, chicken, and parmesan cheese (adding splashes of pasta water as needed for a silky coating).',
        'Taste, adjust salt and black pepper, and serve immediately.'
      ]
    },
    {
      id: 'honey_mustard_chicken_sweet_potato',
      name: 'Honey Dijon Chicken & Roasted Sweet Potato',
      cuisine: 'American',
      prepMinutes: 10,
      cookMinutes: 28,
      description: 'Juicy Dijon-honey glazed chicken breast roasted alongside caramelized sweet potato cubes and garlic green beans.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'sheet-pan'],
      pantrySeasonings: ['Dried thyme', 'Garlic powder', 'Salt & black pepper'],
      ingredients: [
        { id: 'chicken_breast', grams: 170, role: 'protein' },
        { id: 'sweet_potato', grams: 240, role: 'carb', prep: 'peeled & cubed 3/4-inch' },
        { id: 'green_beans', grams: 120, role: 'veg', prep: 'trimmed' },
        { id: 'olive_oil', grams: 14, role: 'fat' },
        { id: 'dijon_mustard', grams: 18, role: 'flavor' },
        { id: 'honey', grams: 15, role: 'flavor' },
        { id: 'garlic', grams: 8, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Preheat oven to 425°F (220°C). Toss sweet potato cubes with half the olive oil, thyme, salt, and pepper on a sheet pan. Roast 12 minutes first so they get a head start.',
        'Whisk Dijon mustard, honey, and minced garlic in a small bowl.',
        'Push sweet potatoes to one side of the pan. Add chicken breast (patted dry and seasoned with salt and pepper) and brush generously with the honey Dijon glaze.',
        'Toss green beans with remaining olive oil and place on the pan.',
        'Roast 16–18 minutes more until chicken reaches 165°F, sweet potatoes are tender with crisp edges, and green beans are blistered.',
        'Rest chicken 4 minutes, slice, and spoon any pan glaze over the top.'
      ]
    },
    {
      id: 'mediterranean_chicken_quinoa',
      name: 'Lemon Herb Mediterranean Chicken & Quinoa Plate',
      cuisine: 'Mediterranean',
      prepMinutes: 12,
      cookMinutes: 20,
      description: 'Zesty lemon-garlic chicken over fluffy quinoa with sautéed zucchini, juicy cherry tomatoes, creamy feta, and cool Greek yogurt drizzle.',
      tags: ['high-protein', 'gluten-free'],
      pantrySeasonings: ['Dried oregano', 'Salt & black pepper'],
      ingredients: [
        { id: 'chicken_breast', grams: 160, role: 'protein', prep: 'cut into chunks' },
        { id: 'quinoa', grams: 75, role: 'carb', prep: 'rinsed well' },
        { id: 'zucchini', grams: 130, role: 'veg', prep: 'half-moons' },
        { id: 'cherry_tomatoes', grams: 90, role: 'veg', prep: 'halved' },
        { id: 'olive_oil', grams: 12, role: 'fat' },
        { id: 'feta_cheese', grams: 25, role: 'fat' },
        { id: 'greek_yogurt', grams: 30, role: 'flavor' },
        { id: 'lemon', grams: 25, role: 'flavor', prep: 'juiced' },
        { id: 'garlic', grams: 8, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Simmer rinsed quinoa in 2x salted water, covered, for 15 minutes until liquid is absorbed; fluff with a fork.',
        'Toss chicken with half the olive oil, oregano, half the garlic, half the lemon juice, salt, and pepper.',
        'Sear chicken in a skillet over medium-high heat 6–7 minutes until golden and cooked through; remove to a plate.',
        'Sauté zucchini in remaining olive oil 4 minutes until browned at the edges; toss in cherry tomatoes for 1 minute to warm.',
        'Stir Greek yogurt with remaining lemon juice, remaining garlic, and a pinch of salt for a quick tzatziki-style drizzle.',
        'Plate quinoa topped with chicken, warm veggies, crumbled feta, and lemon-garlic yogurt.'
      ]
    },
    {
      id: 'bbq_chicken_black_bean_skillet',
      name: 'Smoky BBQ Chicken, Corn & Black Bean Rice Skillet',
      cuisine: 'American',
      prepMinutes: 10,
      cookMinutes: 22,
      description: 'One-pan smoky BBQ chicken simmered with rice, sweet corn, black beans, bell pepper, and melted cheddar.',
      tags: ['high-protein', 'gluten-free', 'one-pan'],
      pantrySeasonings: ['Smoked paprika', 'Garlic powder', 'Salt & pepper'],
      ingredients: [
        { id: 'chicken_breast', grams: 165, role: 'protein', prep: 'diced' },
        { id: 'jasmine_rice', grams: 65, role: 'carb' },
        { id: 'black_beans', grams: 75, role: 'carb', prep: 'drained & rinsed' },
        { id: 'frozen_corn', grams: 70, role: 'veg' },
        { id: 'bell_pepper', grams: 90, role: 'veg', prep: 'diced' },
        { id: 'cheddar_cheese', grams: 28, role: 'fat' },
        { id: 'olive_oil', grams: 10, role: 'fat' },
        { id: 'bbq_sauce', grams: 36, role: 'flavor' },
        { id: 'chicken_broth', grams: 160, role: 'flavor' }
      ],
      instructions: [
        'Heat olive oil in a deep skillet over medium-high heat. Season diced chicken with smoked paprika, garlic powder, salt, and pepper, and brown 4 minutes.',
        'Add diced bell pepper and cook 2 minutes.',
        'Stir in dry jasmine rice, broth, BBQ sauce, black beans, and sweet corn. Bring to a boil.',
        'Cover tightly, drop heat to low, and simmer 15 minutes until rice is tender and liquid is absorbed.',
        'Sprinkle shredded cheddar over the top, cover 2 minutes off heat until melted, and serve hot.'
      ]
    },
    {
      id: 'peanut_chicken_rice_noodles',
      name: 'Savory Peanut Chicken & Broccoli Rice Noodles',
      cuisine: 'Asian-Inspired',
      prepMinutes: 12,
      cookMinutes: 16,
      description: 'Tender rice noodles coated in a rich soy-lime peanut sauce with seared chicken, crisp broccoli, carrots, and green onions.',
      tags: ['high-protein', 'dairy-free', 'gluten-free'],
      pantrySeasonings: ['Ground ginger', 'Red pepper flakes', 'Salt'],
      ingredients: [
        { id: 'chicken_breast', grams: 160, role: 'protein', prep: 'thinly sliced' },
        { id: 'rice_noodles', grams: 75, role: 'carb' },
        { id: 'broccoli', grams: 110, role: 'veg', prep: 'small florets' },
        { id: 'carrots', grams: 65, role: 'veg', prep: 'matchsticks or shredded' },
        { id: 'peanut_butter', grams: 24, role: 'fat' },
        { id: 'olive_oil', grams: 8, role: 'fat' },
        { id: 'soy_sauce', grams: 24, role: 'flavor' },
        { id: 'lime', grams: 20, role: 'flavor', prep: 'juiced' },
        { id: 'garlic', grams: 8, role: 'flavor', prep: 'minced' },
        { id: 'green_onions', grams: 15, role: 'veg', prep: 'sliced' }
      ],
      instructions: [
        'Soak or boil rice noodles per package directions until just tender; drain and rinse briefly in cool water so they do not clump.',
        'Whisk peanut butter, soy sauce, lime juice, minced garlic, 1/4 tsp ground ginger, and 3–4 tbsp warm water until smooth and pourable.',
        'Stir-fry sliced chicken in olive oil over high heat 5 minutes until cooked through; remove to a plate.',
        'Add broccoli florets, carrots, and 2 tbsp water to the pan; cook 3–4 minutes until crisp-tender.',
        'Return chicken and noodles to the skillet, pour in peanut sauce, and toss over low heat 1–2 minutes until evenly coated.',
        'Finish with sliced green onions and optional red pepper flakes.'
      ]
    },

    // ==================== CHICKEN THIGH DINNERS ====================
    {
      id: 'garlic_butter_chicken_potatoes',
      name: 'Crispy Garlic Herb Chicken Thighs & Baby Potatoes',
      cuisine: 'American',
      prepMinutes: 10,
      cookMinutes: 30,
      description: 'Golden skillet-seared chicken thighs basted in garlic butter alongside roasted baby gold potatoes and tender green beans.',
      tags: ['gluten-free', 'comfort'],
      pantrySeasonings: ['Dried rosemary or thyme', 'Paprika', 'Salt & black pepper'],
      ingredients: [
        { id: 'chicken_thigh', grams: 175, role: 'protein' },
        { id: 'baby_potatoes', grams: 240, role: 'carb', prep: 'halved' },
        { id: 'green_beans', grams: 120, role: 'veg', prep: 'trimmed' },
        { id: 'butter', grams: 14, role: 'fat' },
        { id: 'olive_oil', grams: 10, role: 'fat' },
        { id: 'garlic', grams: 12, role: 'flavor', prep: 'minced' },
        { id: 'lemon', grams: 15, role: 'flavor', prep: 'juiced' }
      ],
      instructions: [
        'Preheat oven to 425°F (220°C). Toss halved baby potatoes with olive oil, salt, pepper, and rosemary on a sheet pan; roast 15 minutes.',
        'Season chicken thighs with paprika, salt, and pepper. Sear in an oven-safe skillet (or transfer to the sheet pan) 4 minutes per side until deeply browned.',
        'Add green beans to the sheet pan with potatoes and roast another 12–14 minutes until potatoes are crisp and chicken hits 175°F.',
        'Melt butter in a small pan over medium-low heat with minced garlic for 45 seconds until fragrant, then stir in lemon juice.',
        'Spoon garlic-lemon butter over chicken thighs, potatoes, and green beans right before serving.'
      ]
    },
    {
      id: 'coconut_chicken_spinach_curry',
      name: 'Golden Coconut Chicken & Spinach Curry Bowl',
      cuisine: 'Indian-Inspired',
      prepMinutes: 10,
      cookMinutes: 25,
      description: 'Tender chicken thighs simmered in a fragrant tomato-coconut curry sauce with baby spinach over fluffy jasmine rice.',
      tags: ['dairy-free', 'gluten-free', 'one-pan'],
      pantrySeasonings: ['Curry powder', 'Ground cumin', 'Ground ginger', 'Salt'],
      ingredients: [
        { id: 'chicken_thigh', grams: 170, role: 'protein', prep: 'cut into chunks' },
        { id: 'jasmine_rice', grams: 75, role: 'carb' },
        { id: 'spinach', grams: 60, role: 'veg' },
        { id: 'yellow_onion', grams: 70, role: 'veg', prep: 'diced' },
        { id: 'diced_tomatoes', grams: 140, role: 'veg' },
        { id: 'coconut_milk', grams: 120, role: 'fat' },
        { id: 'olive_oil', grams: 8, role: 'fat' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Start jasmine rice simmering in a covered pot with 1.5x salted water (14 minutes).',
        'Sauté diced onion in olive oil over medium heat 4 minutes until translucent. Add minced garlic, 2 tsp curry powder, 1/2 tsp cumin, and 1/4 tsp ginger; toast 30 seconds.',
        'Add chicken thigh pieces and sear 3 minutes until lightly colored.',
        'Pour in diced tomatoes and light coconut milk. Bring to a simmer, reduce to medium-low, and cook uncovered 12–14 minutes until chicken is tender and sauce thickens.',
        'Stir in baby spinach until wilted, season with salt to taste, and ladle over jasmine rice.'
      ]
    },
    {
      id: 'chicken_mushroom_parmesan_skillet',
      name: 'Savory Chicken Thigh, Mushroom & Zucchini Pasta',
      cuisine: 'Italian',
      prepMinutes: 10,
      cookMinutes: 24,
      description: 'Golden chicken thighs with browned cremini mushrooms and zucchini tossed in a garlicky parmesan pan sauce with pasta.',
      tags: ['comfort'],
      pantrySeasonings: ['Italian seasoning', 'Salt & black pepper'],
      ingredients: [
        { id: 'chicken_thigh', grams: 165, role: 'protein', prep: 'cut into strips' },
        { id: 'pasta', grams: 80, role: 'carb' },
        { id: 'mushrooms', grams: 95, role: 'veg', prep: 'sliced' },
        { id: 'zucchini', grams: 110, role: 'veg', prep: 'sliced half-moons' },
        { id: 'olive_oil', grams: 10, role: 'fat' },
        { id: 'parmesan', grams: 20, role: 'fat' },
        { id: 'chicken_broth', grams: 100, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Cook pasta in salted boiling water until al dente; reserve 1/4 cup pasta water and drain.',
        'Season chicken with Italian seasoning, salt, and pepper. Brown in half the olive oil over medium-high heat 6 minutes until cooked through; remove to a plate.',
        'Add remaining oil and sliced mushrooms; cook undisturbed 3 minutes to brown, then add zucchini and garlic for 3 more minutes.',
        'Deglaze with broth and simmer 2 minutes.',
        'Return chicken and add pasta plus parmesan cheese, tossing with splashes of pasta water until glossy and well-coated.'
      ]
    },

    // ==================== GROUND TURKEY DINNERS ====================
    {
      id: 'turkey_taco_rice_skillet',
      name: 'Loaded Turkey Taco & Black Bean Skillet',
      cuisine: 'Tex-Mex',
      prepMinutes: 8,
      cookMinutes: 20,
      description: 'Zesty taco-seasoned lean ground turkey with black beans, sweet corn, bell pepper, jasmine rice, melted cheddar, and fresh salsa.',
      tags: ['high-protein', 'gluten-free', 'one-pan'],
      pantrySeasonings: ['Chili powder', 'Ground cumin', 'Garlic powder', 'Salt'],
      ingredients: [
        { id: 'ground_turkey', grams: 170, role: 'protein' },
        { id: 'jasmine_rice', grams: 60, role: 'carb' },
        { id: 'black_beans', grams: 80, role: 'carb', prep: 'drained & rinsed' },
        { id: 'bell_pepper', grams: 90, role: 'veg', prep: 'diced' },
        { id: 'frozen_corn', grams: 65, role: 'veg' },
        { id: 'cheddar_cheese', grams: 25, role: 'fat' },
        { id: 'olive_oil', grams: 8, role: 'fat' },
        { id: 'salsa', grams: 60, role: 'flavor' },
        { id: 'chicken_broth', grams: 140, role: 'flavor' }
      ],
      instructions: [
        'Heat olive oil in a large skillet over medium-high heat. Brown ground turkey 5 minutes, breaking it into crumbles.',
        'Stir in diced bell pepper, 1.5 tsp chili powder, 1 tsp cumin, 1/2 tsp garlic powder, and salt; cook 2 minutes.',
        'Add dry jasmine rice, broth, salsa, black beans, and sweet corn. Stir well and bring to a boil.',
        'Cover, reduce heat to low, and simmer 15 minutes until rice is tender.',
        'Top with shredded cheddar, cover 2 minutes to melt, and serve with extra salsa if desired.'
      ]
    },
    {
      id: 'southwest_turkey_sweet_potato_hash',
      name: 'Southwest Turkey & Roasted Sweet Potato Skillet',
      cuisine: 'Tex-Mex',
      prepMinutes: 10,
      cookMinutes: 22,
      description: 'Hearty dinner hash of spiced ground turkey, golden sweet potato cubes, bell pepper, black beans, and creamy avocado.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'one-pan'],
      pantrySeasonings: ['Chili powder', 'Smoked paprika', 'Cumin', 'Salt & pepper'],
      ingredients: [
        { id: 'ground_turkey', grams: 175, role: 'protein' },
        { id: 'sweet_potato', grams: 220, role: 'carb', prep: 'diced 1/2-inch cubes' },
        { id: 'black_beans', grams: 70, role: 'carb', prep: 'rinsed & drained' },
        { id: 'bell_pepper', grams: 90, role: 'veg', prep: 'diced' },
        { id: 'yellow_onion', grams: 60, role: 'veg', prep: 'diced' },
        { id: 'avocado', grams: 55, role: 'fat', prep: 'diced' },
        { id: 'olive_oil', grams: 10, role: 'fat' },
        { id: 'lime', grams: 20, role: 'flavor', prep: 'juiced' }
      ],
      instructions: [
        'Heat olive oil in a large skillet over medium heat. Add diced sweet potatoes, onion, and 3 tbsp water; cover and cook 8–10 minutes, stirring occasionally, until fork-tender and lightly browned.',
        'Push sweet potatoes aside, raise heat to medium-high, and brown ground turkey 5 minutes with chili powder, smoked paprika, cumin, salt, and pepper.',
        'Stir in diced bell pepper and black beans; cook 3–4 minutes until peppers soften and everything melds together.',
        'Remove from heat, drizzle with fresh lime juice, and top with diced avocado.'
      ]
    },
    {
      id: 'turkey_bolognese_pasta',
      name: 'Weeknight Turkey & Spinach Marinara Pasta',
      cuisine: 'Italian',
      prepMinutes: 8,
      cookMinutes: 20,
      description: 'Rich tomato-garlic ground turkey ragù with wilted baby spinach over pasta, finished with nutty grated parmesan.',
      tags: ['high-protein', 'comfort'],
      pantrySeasonings: ['Italian seasoning', 'Red pepper flakes', 'Salt & black pepper'],
      ingredients: [
        { id: 'ground_turkey', grams: 170, role: 'protein' },
        { id: 'pasta', grams: 80, role: 'carb' },
        { id: 'diced_tomatoes', grams: 180, role: 'veg' },
        { id: 'spinach', grams: 55, role: 'veg' },
        { id: 'yellow_onion', grams: 60, role: 'veg', prep: 'finely diced' },
        { id: 'olive_oil', grams: 10, role: 'fat' },
        { id: 'parmesan', grams: 18, role: 'fat' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Boil pasta in generously salted water until al dente; drain, reserving 1/4 cup pasta water.',
        'Sauté diced onion in olive oil 3 minutes, add minced garlic and Italian seasoning for 30 seconds.',
        'Add ground turkey, season with salt and pepper, and cook 5–6 minutes until browned.',
        'Pour in crushed/diced tomatoes and simmer 8 minutes until thick and savory.',
        'Fold in baby spinach until wilted, toss with hot pasta and a splash of pasta water, and finish with grated parmesan.'
      ]
    },
    {
      id: 'turkey_teriyaki_rice_bowl',
      name: 'Ginger Garlic Turkey & Carrots Rice Bowl',
      cuisine: 'Asian-Inspired',
      prepMinutes: 8,
      cookMinutes: 18,
      description: 'Quick 20-minute ground turkey glazed in sweet soy garlic sauce with shredded carrots, broccoli, jasmine rice, and scallions.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'quick'],
      pantrySeasonings: ['Ground ginger', 'Red pepper flakes', 'Black pepper'],
      ingredients: [
        { id: 'ground_turkey', grams: 175, role: 'protein' },
        { id: 'jasmine_rice', grams: 75, role: 'carb' },
        { id: 'broccoli', grams: 110, role: 'veg', prep: 'small florets' },
        { id: 'carrots', grams: 70, role: 'veg', prep: 'shredded or thinly sliced' },
        { id: 'olive_oil', grams: 10, role: 'fat' },
        { id: 'soy_sauce', grams: 24, role: 'flavor' },
        { id: 'honey', grams: 14, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' },
        { id: 'green_onions', grams: 20, role: 'veg', prep: 'sliced' }
      ],
      instructions: [
        'Cook jasmine rice in 1.5x salted water for 14 minutes until fluffy.',
        'Whisk soy sauce, honey, minced garlic, 1/2 tsp ground ginger, and 2 tbsp water in a cup.',
        'Heat olive oil in a large skillet over medium-high heat. Brown ground turkey 5 minutes, breaking up finely.',
        'Add broccoli florets and carrots with 2 tbsp water; stir-fry 4 minutes until crisp-tender.',
        'Pour in the sauce and simmer 2 minutes until it coats the turkey and veggies. Serve over rice topped with green onions.'
      ]
    },
    {
      id: 'turkey_fajita_tortilla_wraps',
      name: 'Sizzling Turkey Fajita Skillet Tacos',
      cuisine: 'Tex-Mex',
      prepMinutes: 10,
      cookMinutes: 16,
      description: 'Warm flour tortillas stuffed with smoky spiced ground turkey, seared bell peppers and onions, salsa, Greek yogurt crema, and cheddar.',
      tags: ['high-protein', 'quick'],
      pantrySeasonings: ['Chili powder', 'Ground cumin', 'Oregano', 'Salt'],
      ingredients: [
        { id: 'ground_turkey', grams: 165, role: 'protein' },
        { id: 'tortillas', grams: 135, role: 'carb', prep: '3 medium tortillas' },
        { id: 'bell_pepper', grams: 120, role: 'veg', prep: 'sliced' },
        { id: 'yellow_onion', grams: 70, role: 'veg', prep: 'sliced' },
        { id: 'cheddar_cheese', grams: 24, role: 'fat' },
        { id: 'olive_oil', grams: 8, role: 'fat' },
        { id: 'greek_yogurt', grams: 30, role: 'flavor' },
        { id: 'salsa', grams: 45, role: 'flavor' },
        { id: 'lime', grams: 15, role: 'flavor', prep: 'juiced' }
      ],
      instructions: [
        'Sauté sliced bell peppers and yellow onion in olive oil over medium-high heat 5 minutes until softened and lightly charred; push to side.',
        'Add ground turkey with 1 tsp chili powder, 1 tsp cumin, oregano, and salt; cook 5–6 minutes until browned.',
        'Squeeze half the lime juice into the skillet and toss everything together.',
        'Warm tortillas in a dry skillet or microwave for 20 seconds.',
        'Mix Greek yogurt with remaining lime juice for a tangy crema. Fill warm tortillas with turkey fajita mix, cheddar, salsa, and crema.'
      ]
    },

    // ==================== GROUND BEEF DINNERS ====================
    {
      id: 'korean_beef_broccoli_bowl',
      name: 'Sweet & Savory Korean Ground Beef Rice Bowl',
      cuisine: 'Asian-Inspired',
      prepMinutes: 8,
      cookMinutes: 18,
      description: 'Caramelized soy-garlic ground beef over jasmine rice with steamed broccoli, crisp carrots, and fresh scallions.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'quick'],
      pantrySeasonings: ['Ground ginger', 'Red pepper flakes', 'Black pepper'],
      ingredients: [
        { id: 'ground_beef', grams: 165, role: 'protein' },
        { id: 'jasmine_rice', grams: 75, role: 'carb' },
        { id: 'broccoli', grams: 125, role: 'veg', prep: 'florets' },
        { id: 'carrots', grams: 60, role: 'veg', prep: 'julienned or grated' },
        { id: 'olive_oil', grams: 6, role: 'fat' },
        { id: 'soy_sauce', grams: 24, role: 'flavor' },
        { id: 'honey', grams: 15, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' },
        { id: 'green_onions', grams: 20, role: 'veg', prep: 'sliced' }
      ],
      instructions: [
        'Simmer jasmine rice in 1.5x salted water for 14 minutes until tender.',
        'Steam or sauté broccoli florets in a splash of oil and 2 tbsp water 3–4 minutes until crisp-tender; set aside.',
        'Brown ground beef in the skillet over medium-high heat 5–6 minutes; drain any excess fat if desired.',
        'Add minced garlic and 1/2 tsp ginger; cook 30 seconds. Pour in soy sauce and honey, simmering 2 minutes until beef is sticky and caramelized.',
        'Serve beef over jasmine rice with broccoli, carrots, green onions, and red pepper flakes.'
      ]
    },
    {
      id: 'beef_mushroom_stroganoff_pasta',
      name: 'Creamy Beef & Mushroom Skillet Stroganoff',
      cuisine: 'Comfort',
      prepMinutes: 10,
      cookMinutes: 22,
      description: 'Savory ground beef and browned cremini mushrooms in a Dijon-broth Greek yogurt sauce tossed with tender pasta.',
      tags: ['high-protein', 'comfort'],
      pantrySeasonings: ['Paprika', 'Dried thyme', 'Salt & black pepper'],
      ingredients: [
        { id: 'ground_beef', grams: 165, role: 'protein' },
        { id: 'pasta', grams: 80, role: 'carb' },
        { id: 'mushrooms', grams: 100, role: 'veg', prep: 'sliced' },
        { id: 'yellow_onion', grams: 65, role: 'veg', prep: 'diced' },
        { id: 'butter', grams: 10, role: 'fat' },
        { id: 'greek_yogurt', grams: 45, role: 'flavor' },
        { id: 'dijon_mustard', grams: 12, role: 'flavor' },
        { id: 'chicken_broth', grams: 120, role: 'flavor' },
        { id: 'garlic', grams: 8, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Cook pasta in salted water until al dente; drain and set aside.',
        'Melt butter in a large skillet over medium-high heat. Sauté onion and sliced mushrooms 5–6 minutes until deeply browned.',
        'Add ground beef, garlic, 1/2 tsp paprika, thyme, salt, and pepper; cook 5 minutes until browned.',
        'Pour in broth and Dijon mustard; simmer 4 minutes to reduce slightly.',
        'Remove skillet from heat (important so yogurt stays silky!) and stir in Greek yogurt until creamy.',
        'Toss in cooked pasta and serve warm with fresh cracked black pepper.'
      ]
    },
    {
      id: 'stuffed_pepper_beef_skillet',
      name: 'Unstuffed Bell Pepper & Beef Rice Skillet',
      cuisine: 'American',
      prepMinutes: 10,
      cookMinutes: 24,
      description: 'All the comfort of stuffed bell peppers in one skillet: seasoned beef, sweet peppers, crushed tomatoes, rice, and melted cheddar.',
      tags: ['high-protein', 'gluten-free', 'one-pan'],
      pantrySeasonings: ['Italian seasoning', 'Garlic powder', 'Salt & black pepper'],
      ingredients: [
        { id: 'ground_beef', grams: 165, role: 'protein' },
        { id: 'jasmine_rice', grams: 70, role: 'carb' },
        { id: 'bell_pepper', grams: 140, role: 'veg', prep: 'chopped' },
        { id: 'yellow_onion', grams: 65, role: 'veg', prep: 'diced' },
        { id: 'diced_tomatoes', grams: 160, role: 'veg' },
        { id: 'cheddar_cheese', grams: 25, role: 'fat' },
        { id: 'chicken_broth', grams: 140, role: 'flavor' },
        { id: 'garlic', grams: 8, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Brown ground beef in a deep skillet over medium-high heat 5 minutes with salt, pepper, and Italian seasoning.',
        'Add chopped bell peppers, diced onion, and minced garlic; sauté 3 minutes.',
        'Stir in dry jasmine rice, diced tomatoes (with juices), and broth. Bring to a boil.',
        'Cover tightly, reduce heat to low, and simmer 15–16 minutes until rice is tender.',
        'Top with shredded cheddar cheese, cover 2 minutes until melted, and serve.'
      ]
    },

    // ==================== SEAFOOD & PORK DINNERS ====================
    {
      id: 'garlic_butter_salmon_broccoli_rice',
      name: 'Pan-Seared Garlic Butter Salmon & Broccoli Rice',
      cuisine: 'American',
      prepMinutes: 8,
      cookMinutes: 18,
      description: 'Crisp-skinned salmon basted with lemon garlic butter over fluffy jasmine rice and charred roasted broccoli.',
      tags: ['high-protein', 'gluten-free', 'omega-3'],
      pantrySeasonings: ['Paprika', 'Salt & black pepper'],
      ingredients: [
        { id: 'salmon_fillet', grams: 170, role: 'protein' },
        { id: 'jasmine_rice', grams: 75, role: 'carb' },
        { id: 'broccoli', grams: 140, role: 'veg', prep: 'florets' },
        { id: 'butter', grams: 10, role: 'fat' },
        { id: 'olive_oil', grams: 6, role: 'fat' },
        { id: 'garlic', grams: 8, role: 'flavor', prep: 'minced' },
        { id: 'lemon', grams: 20, role: 'flavor', prep: 'juiced' }
      ],
      instructions: [
        'Simmer jasmine rice in 1.5x salted water for 14 minutes until fluffy.',
        'Toss broccoli florets with olive oil, salt, and pepper; roast at 425°F for 14 minutes (or sauté in a covered skillet 4 minutes with 2 tbsp water).',
        'Pat salmon dry and season with salt, pepper, and paprika. Sear in a nonstick skillet over medium-high heat 3–4 minutes per side until flaky and golden.',
        'Reduce heat to low, add butter and minced garlic to the pan for 30 seconds, squeeze in lemon juice, and spoon the butter over the salmon.',
        'Serve salmon over jasmine rice alongside broccoli.'
      ]
    },
    {
      id: 'honey_dijon_salmon_sweet_potato',
      name: 'Maple-Honey Dijon Glazed Salmon & Sweet Potato',
      cuisine: 'American',
      prepMinutes: 10,
      cookMinutes: 25,
      description: 'Tender baked salmon glazed with honey and Dijon mustard, paired with caramelized sweet potato and crisp green beans.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'sheet-pan'],
      pantrySeasonings: ['Garlic powder', 'Salt & black pepper'],
      ingredients: [
        { id: 'salmon_fillet', grams: 165, role: 'protein' },
        { id: 'sweet_potato', grams: 240, role: 'carb', prep: 'cubed' },
        { id: 'green_beans', grams: 120, role: 'veg', prep: 'trimmed' },
        { id: 'olive_oil', grams: 8, role: 'fat' },
        { id: 'dijon_mustard', grams: 15, role: 'flavor' },
        { id: 'honey', grams: 14, role: 'flavor' },
        { id: 'lemon', grams: 15, role: 'flavor', prep: 'wedges' }
      ],
      instructions: [
        'Preheat oven to 425°F (220°C). Toss sweet potato cubes with olive oil, salt, and pepper on a sheet pan; roast 14 minutes.',
        'Whisk Dijon mustard, honey, and a pinch of garlic powder.',
        'Add trimmed green beans and salmon fillet to the sheet pan. Brush salmon generously with the honey Dijon glaze.',
        'Bake 11–13 minutes until salmon flakes easily with a fork (145°F internal) and green beans are tender-crisp.',
        'Finish with fresh lemon juice and serve immediately.'
      ]
    },
    {
      id: 'honey_garlic_shrimp_stirfry',
      name: '15-Minute Honey Garlic Shrimp & Broccoli Rice Bowl',
      cuisine: 'Asian-Inspired',
      prepMinutes: 8,
      cookMinutes: 12,
      description: 'Succulent seared shrimp glazed in sticky honey-soy garlic sauce with crisp broccoli, carrots, scallions, and jasmine rice.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'quick'],
      pantrySeasonings: ['Ground ginger', 'Red pepper flakes', 'Black pepper'],
      ingredients: [
        { id: 'shrimp', grams: 185, role: 'protein', prep: 'thawed & patted dry' },
        { id: 'jasmine_rice', grams: 75, role: 'carb' },
        { id: 'broccoli', grams: 130, role: 'veg', prep: 'florets' },
        { id: 'carrots', grams: 60, role: 'veg', prep: 'thinly sliced' },
        { id: 'olive_oil', grams: 14, role: 'fat' },
        { id: 'soy_sauce', grams: 24, role: 'flavor' },
        { id: 'honey', grams: 15, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' },
        { id: 'green_onions', grams: 18, role: 'veg', prep: 'sliced' }
      ],
      instructions: [
        'Cook jasmine rice in 1.5x salted water for 14 minutes.',
        'Whisk soy sauce, honey, minced garlic, 1/4 tsp ground ginger, and 2 tbsp water.',
        'Stir-fry broccoli and carrots in half the olive oil with 2 tbsp water for 4 minutes until crisp-tender; transfer to a plate.',
        'Heat remaining olive oil over high heat. Sear dry shrimp 1.5 minutes per side until pink and curled.',
        'Pour in honey garlic sauce and toss veggies back in for 1 minute until glazed. Serve over rice topped with green onions.'
      ]
    },
    {
      id: 'shrimp_fajita_avocado_bowl',
      name: 'Chili-Lime Shrimp Fajita & Avocado Rice Bowl',
      cuisine: 'Tex-Mex',
      prepMinutes: 10,
      cookMinutes: 15,
      description: 'Zesty chili-lime seared shrimp with charred bell peppers, onions, black beans, creamy avocado, and salsa over rice.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'quick'],
      pantrySeasonings: ['Chili powder', 'Cumin', 'Smoked paprika', 'Salt'],
      ingredients: [
        { id: 'shrimp', grams: 185, role: 'protein', prep: 'thawed & patted dry' },
        { id: 'jasmine_rice', grams: 65, role: 'carb' },
        { id: 'black_beans', grams: 70, role: 'carb', prep: 'rinsed & drained' },
        { id: 'bell_pepper', grams: 120, role: 'veg', prep: 'sliced' },
        { id: 'yellow_onion', grams: 60, role: 'veg', prep: 'sliced' },
        { id: 'avocado', grams: 65, role: 'fat', prep: 'sliced' },
        { id: 'olive_oil', grams: 10, role: 'fat' },
        { id: 'salsa', grams: 45, role: 'flavor' },
        { id: 'lime', grams: 25, role: 'flavor', prep: 'juiced' }
      ],
      instructions: [
        'Cook jasmine rice per directions (14 minutes) and stir in a squeeze of lime juice at the end.',
        'Toss dry shrimp with 1 tsp chili powder, 1/2 tsp cumin, 1/2 tsp smoked paprika, and salt.',
        'Sauté sliced bell peppers and onion in half the oil over high heat 4–5 minutes until blistered; remove.',
        'Sear spiced shrimp in remaining oil 2 minutes per side until opaque and juicy.',
        'Layer bowls with lime rice, warm black beans, peppers & onions, shrimp, salsa, and sliced avocado.'
      ]
    },
    {
      id: 'herb_pork_tenderloin_potatoes',
      name: 'Garlic Dijon Pork Tenderloin & Roasted Baby Potatoes',
      cuisine: 'American',
      prepMinutes: 10,
      cookMinutes: 26,
      description: 'Lean, juicy roasted pork tenderloin brushed with Dijon-herb glaze alongside golden baby potatoes and roasted green beans.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'sheet-pan'],
      pantrySeasonings: ['Dried rosemary', 'Garlic powder', 'Salt & black pepper'],
      ingredients: [
        { id: 'pork_tenderloin', grams: 175, role: 'protein' },
        { id: 'baby_potatoes', grams: 240, role: 'carb', prep: 'halved' },
        { id: 'green_beans', grams: 125, role: 'veg', prep: 'trimmed' },
        { id: 'olive_oil', grams: 14, role: 'fat' },
        { id: 'dijon_mustard', grams: 16, role: 'flavor' },
        { id: 'honey', grams: 10, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Preheat oven to 425°F (220°C). Toss halved baby potatoes with half the olive oil, rosemary, salt, and pepper on a sheet pan; roast 10 minutes first.',
        'Mix Dijon mustard, honey, minced garlic, and remaining olive oil.',
        'Season pork tenderloin with salt and pepper, place on the sheet pan, and brush with the Dijon glaze. Add green beans around the edges.',
        'Roast 16–20 minutes until pork reaches 145°F internal temperature.',
        'Let pork rest 5 minutes before slicing into medallions; serve with crispy potatoes and green beans.'
      ]
    },
    {
      id: 'sesame_pork_rice_noodle_stirfry',
      name: 'Ginger Garlic Pork & Zucchini Rice Noodle Stir-Fry',
      cuisine: 'Asian-Inspired',
      prepMinutes: 10,
      cookMinutes: 16,
      description: 'Thinly sliced pork tenderloin stir-fried with tender rice noodles, zucchini, carrots, and a savory soy-honey garlic glaze.',
      tags: ['high-protein', 'dairy-free', 'gluten-free', 'quick'],
      pantrySeasonings: ['Ground ginger', 'Red pepper flakes', 'Black pepper'],
      ingredients: [
        { id: 'pork_tenderloin', grams: 170, role: 'protein', prep: 'thinly sliced against the grain' },
        { id: 'rice_noodles', grams: 75, role: 'carb' },
        { id: 'zucchini', grams: 120, role: 'veg', prep: 'half-moons' },
        { id: 'carrots', grams: 65, role: 'veg', prep: 'thinly sliced' },
        { id: 'olive_oil', grams: 14, role: 'fat' },
        { id: 'soy_sauce', grams: 24, role: 'flavor' },
        { id: 'honey', grams: 12, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' },
        { id: 'green_onions', grams: 18, role: 'veg', prep: 'sliced' }
      ],
      instructions: [
        'Cook rice noodles according to package directions; drain and rinse briefly.',
        'Whisk soy sauce, honey, minced garlic, 1/2 tsp ground ginger, and 2 tbsp water.',
        'Sear thinly sliced pork in half the olive oil over high heat 3–4 minutes until browned; transfer to a plate.',
        'Stir-fry carrots and zucchini in remaining oil 3–4 minutes until crisp-tender.',
        'Return pork and noodles to the skillet, pour in sauce, and toss 1–2 minutes until evenly coated. Garnish with green onions.'
      ]
    },

    // ==================== VEGETARIAN & PLANT-BASED DINNERS ====================
    {
      id: 'crispy_tofu_teriyaki_broccoli_bowl',
      name: 'Crispy Teriyaki Tofu & Broccoli Rice Bowl',
      cuisine: 'Asian-Inspired',
      prepMinutes: 12,
      cookMinutes: 20,
      description: 'Golden pan-seared extra-firm tofu cubes glazed in garlic teriyaki sauce with steamed broccoli, carrots, and jasmine rice.',
      tags: ['vegetarian', 'dairy-free', 'gluten-free'],
      pantrySeasonings: ['Cornstarch (optional for extra crisp)', 'Ground ginger', 'Red pepper flakes'],
      ingredients: [
        { id: 'firm_tofu', grams: 220, role: 'protein', prep: 'pressed 10 min & cubed' },
        { id: 'jasmine_rice', grams: 75, role: 'carb' },
        { id: 'broccoli', grams: 140, role: 'veg', prep: 'florets' },
        { id: 'carrots', grams: 60, role: 'veg', prep: 'sliced' },
        { id: 'olive_oil', grams: 12, role: 'fat' },
        { id: 'soy_sauce', grams: 26, role: 'flavor' },
        { id: 'honey', grams: 14, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' },
        { id: 'green_onions', grams: 18, role: 'veg', prep: 'sliced' }
      ],
      instructions: [
        'Press tofu wrapped in a clean towel for 10 minutes, then cut into 3/4-inch cubes. Start jasmine rice simmering (14 minutes).',
        'Whisk soy sauce, honey (or maple syrup for vegan), minced garlic, 1/4 tsp ginger, and 2 tbsp water.',
        'Pan-fry tofu cubes in olive oil over medium-high heat 8–10 minutes, turning occasionally, until golden and crisp on multiple sides.',
        'Push tofu aside, add broccoli, carrots, and 2 tbsp water; cover 3 minutes until crisp-tender.',
        'Pour teriyaki glaze over everything and toss 1–2 minutes until sticky. Serve over jasmine rice with green onions.'
      ]
    },
    {
      id: 'peanut_tofu_pepper_noodles',
      name: 'Crispy Peanut Tofu & Bell Pepper Rice Noodles',
      cuisine: 'Asian-Inspired',
      prepMinutes: 12,
      cookMinutes: 18,
      description: 'Savory-spicy peanut lime rice noodles tossed with golden seared tofu, sweet bell peppers, carrots, and green onions.',
      tags: ['vegetarian', 'vegan', 'dairy-free', 'gluten-free'],
      pantrySeasonings: ['Ground ginger', 'Red pepper flakes', 'Salt'],
      ingredients: [
        { id: 'firm_tofu', grams: 210, role: 'protein', prep: 'pressed & cubed' },
        { id: 'rice_noodles', grams: 75, role: 'carb' },
        { id: 'bell_pepper', grams: 120, role: 'veg', prep: 'thinly sliced' },
        { id: 'carrots', grams: 60, role: 'veg', prep: 'shredded' },
        { id: 'peanut_butter', grams: 22, role: 'fat' },
        { id: 'olive_oil', grams: 8, role: 'fat' },
        { id: 'soy_sauce', grams: 24, role: 'flavor' },
        { id: 'lime', grams: 20, role: 'flavor', prep: 'juiced' },
        { id: 'garlic', grams: 8, role: 'flavor', prep: 'minced' },
        { id: 'green_onions', grams: 18, role: 'veg', prep: 'sliced' }
      ],
      instructions: [
        'Cook rice noodles per package directions and drain.',
        'Whisk peanut butter, soy sauce, lime juice, minced garlic, 1/4 tsp ginger, and 3–4 tbsp warm water until creamy.',
        'Crisp cubed tofu in olive oil over medium-high heat 7–8 minutes until golden; remove briefly.',
        'Stir-fry sliced bell pepper and carrots 3 minutes until tender-crisp.',
        'Return tofu and noodles to the pan, pour in peanut sauce, and toss over low heat 1–2 minutes. Top with green onions.'
      ]
    },
    {
      id: 'chickpea_spinach_coconut_curry',
      name: 'Creamy Chickpea, Tomato & Spinach Coconut Curry',
      cuisine: 'Indian-Inspired',
      prepMinutes: 8,
      cookMinutes: 20,
      description: 'Protein-rich chickpeas simmered in a velvety spiced tomato-coconut sauce with wilted baby spinach over jasmine rice.',
      tags: ['vegetarian', 'vegan', 'dairy-free', 'gluten-free', 'budget-friendly'],
      pantrySeasonings: ['Curry powder', 'Cumin', 'Ground ginger', 'Salt'],
      ingredients: [
        { id: 'chickpeas', grams: 185, role: 'protein', prep: 'drained & rinsed' },
        { id: 'jasmine_rice', grams: 70, role: 'carb' },
        { id: 'diced_tomatoes', grams: 160, role: 'veg' },
        { id: 'spinach', grams: 65, role: 'veg' },
        { id: 'yellow_onion', grams: 70, role: 'veg', prep: 'diced' },
        { id: 'coconut_milk', grams: 130, role: 'fat' },
        { id: 'olive_oil', grams: 10, role: 'fat' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Start jasmine rice simmering in 1.5x salted water (14 minutes).',
        'Sauté diced onion in olive oil 4 minutes until soft. Add minced garlic, 2 tsp curry powder, 1/2 tsp cumin, and 1/4 tsp ginger; stir 30 seconds.',
        'Add chickpeas, diced tomatoes, and coconut milk. Simmer uncovered 12 minutes, mashing a few chickpeas to thicken the curry.',
        'Stir in baby spinach until wilted, season with salt to taste, and serve warm over jasmine rice.'
      ]
    },
    {
      id: 'red_lentil_bolognese_pasta',
      name: 'Hearty Red Lentil & Mushroom Bolognese Pasta',
      cuisine: 'Italian',
      prepMinutes: 8,
      cookMinutes: 24,
      description: 'High-protein, budget-friendly red lentil and mushroom tomato ragù simmered with garlic and herbs over pasta with parmesan.',
      tags: ['vegetarian', 'high-protein', 'budget-friendly'],
      pantrySeasonings: ['Italian seasoning', 'Smoked paprika', 'Salt & black pepper'],
      ingredients: [
        { id: 'red_lentils', grams: 85, role: 'protein', prep: 'rinsed' },
        { id: 'pasta', grams: 70, role: 'carb' },
        { id: 'diced_tomatoes', grams: 180, role: 'veg' },
        { id: 'mushrooms', grams: 90, role: 'veg', prep: 'finely chopped' },
        { id: 'yellow_onion', grams: 65, role: 'veg', prep: 'diced' },
        { id: 'olive_oil', grams: 12, role: 'fat' },
        { id: 'parmesan', grams: 18, role: 'fat' },
        { id: 'chicken_broth', grams: 200, role: 'flavor' },
        { id: 'garlic', grams: 10, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Sauté diced onion and finely chopped mushrooms in olive oil over medium-high heat 5 minutes until browned.',
        'Stir in minced garlic, 1 tsp Italian seasoning, and 1/2 tsp paprika for 30 seconds.',
        'Add rinsed red lentils, diced tomatoes, and broth. Bring to a boil, then simmer uncovered 15–17 minutes until lentils are tender and sauce is thick and hearty.',
        'Meanwhile, boil pasta in salted water until al dente and drain.',
        'Toss pasta with lentil bolognese, season with salt and pepper, and top with grated parmesan.'
      ]
    },
    {
      id: 'black_bean_sweet_potato_skillet',
      name: 'Smoky Black Bean, Sweet Potato & Cheddar Enchilada Skillet',
      cuisine: 'Tex-Mex',
      prepMinutes: 10,
      cookMinutes: 22,
      description: 'Hearty vegetarian skillet of tender sweet potatoes, black beans, sweet corn, bell peppers, salsa, melted cheddar, and creamy avocado.',
      tags: ['vegetarian', 'gluten-free', 'one-pan', 'budget-friendly'],
      pantrySeasonings: ['Chili powder', 'Ground cumin', 'Smoked paprika', 'Salt'],
      ingredients: [
        { id: 'black_beans', grams: 175, role: 'protein', prep: 'drained & rinsed' },
        { id: 'sweet_potato', grams: 200, role: 'carb', prep: 'diced 1/2-inch' },
        { id: 'frozen_corn', grams: 70, role: 'veg' },
        { id: 'bell_pepper', grams: 100, role: 'veg', prep: 'diced' },
        { id: 'cheddar_cheese', grams: 35, role: 'fat' },
        { id: 'avocado', grams: 50, role: 'fat', prep: 'diced' },
        { id: 'olive_oil', grams: 8, role: 'fat' },
        { id: 'salsa', grams: 75, role: 'flavor' },
        { id: 'lime', grams: 15, role: 'flavor', prep: 'juiced' }
      ],
      instructions: [
        'Heat olive oil in a large skillet over medium heat. Add diced sweet potato, 1/4 cup water, salt, 1 tsp chili powder, and 1 tsp cumin. Cover and cook 10 minutes until tender.',
        'Add diced bell pepper, black beans, sweet corn, and salsa; simmer uncovered 5 minutes until thickened.',
        'Sprinkle cheddar cheese over the skillet, cover 2 minutes until bubbly and melted.',
        'Finish with fresh lime juice and diced avocado right before serving.'
      ]
    },
    {
      id: 'mediterranean_chickpea_quinoa_bowl',
      name: 'Mediterranean Spiced Chickpea & Quinoa Harvest Bowl',
      cuisine: 'Mediterranean',
      prepMinutes: 10,
      cookMinutes: 20,
      description: 'Warm roasted garlic-oregano chickpeas over fluffy quinoa with sautéed zucchini, burst cherry tomatoes, feta, and lemon yogurt sauce.',
      tags: ['vegetarian', 'gluten-free', 'budget-friendly'],
      pantrySeasonings: ['Dried oregano', 'Smoked paprika', 'Cumin', 'Salt & pepper'],
      ingredients: [
        { id: 'chickpeas', grams: 185, role: 'protein', prep: 'drained & patted dry' },
        { id: 'quinoa', grams: 70, role: 'carb', prep: 'rinsed' },
        { id: 'zucchini', grams: 120, role: 'veg', prep: 'half-moons' },
        { id: 'cherry_tomatoes', grams: 95, role: 'veg', prep: 'halved' },
        { id: 'olive_oil', grams: 12, role: 'fat' },
        { id: 'feta_cheese', grams: 28, role: 'fat' },
        { id: 'greek_yogurt', grams: 35, role: 'flavor' },
        { id: 'lemon', grams: 25, role: 'flavor', prep: 'juiced' },
        { id: 'garlic', grams: 8, role: 'flavor', prep: 'minced' }
      ],
      instructions: [
        'Simmer rinsed quinoa in 2x salted water, covered, 15 minutes until fluffy.',
        'Pan-roast patted-dry chickpeas in half the olive oil over medium-high heat 6 minutes with oregano, paprika, cumin, salt, and pepper until crispy.',
        'Push chickpeas aside; add remaining oil, zucchini, and half the garlic, sautéing 4 minutes. Toss in cherry tomatoes for 1 minute.',
        'Stir Greek yogurt with lemon juice, remaining garlic, and a pinch of salt.',
        'Assemble bowls with quinoa, warm spiced chickpeas and veggies, crumbled feta, and lemon yogurt drizzle.'
      ]
    },
    {
      id: 'cheesy_black_bean_quesadillas',
      name: 'Crispy Black Bean, Corn & Pepper Skillet Quesadillas',
      cuisine: 'Tex-Mex',
      prepMinutes: 8,
      cookMinutes: 12,
      description: 'Golden griddled tortillas filled with smoky black beans, sautéed bell peppers, sweet corn, and melty cheddar, served with salsa and Greek yogurt.',
      tags: ['vegetarian', 'quick', 'budget-friendly'],
      pantrySeasonings: ['Cumin', 'Chili powder', 'Garlic powder', 'Salt'],
      ingredients: [
        { id: 'black_beans', grams: 165, role: 'protein', prep: 'drained & lightly mashed' },
        { id: 'tortillas', grams: 135, role: 'carb', prep: '3 medium tortillas' },
        { id: 'bell_pepper', grams: 100, role: 'veg', prep: 'diced' },
        { id: 'frozen_corn', grams: 65, role: 'veg' },
        { id: 'cheddar_cheese', grams: 42, role: 'fat' },
        { id: 'olive_oil', grams: 8, role: 'fat' },
        { id: 'greek_yogurt', grams: 35, role: 'flavor' },
        { id: 'salsa', grams: 60, role: 'flavor' },
        { id: 'lime', grams: 15, role: 'flavor', prep: 'juiced' }
      ],
      instructions: [
        'Sauté diced bell pepper and corn in half the olive oil 4 minutes until tender; stir in black beans, 1/2 tsp cumin, 1/2 tsp chili powder, and salt.',
        'Spread the smoky bean-veggie filling and shredded cheddar over half of each tortilla, then fold in half.',
        'Brush skillet with remaining oil and griddle folded quesadillas over medium heat 2–3 minutes per side until crisp and cheese is melted.',
        'Slice into wedges and serve with chunky salsa and lime-spiked Greek yogurt.'
      ]
    }
  ];

  global.DinnerPlannerData = global.DinnerPlannerData || {};
  global.DinnerPlannerData.RECIPES = RECIPES;
})(window);
