/**
 * Built-in Heuristic Dinner Planner Engine:
 * 1. Fits each candidate dinner recipe's protein, carb, and fat portions
 *    (within culinary bounds) to hit the user's exact dinner macro targets.
 * 2. Aggregates total ingredient usage across all selected dinners into
 *    realistic store-bought packages (ceil(totalGrams / packageGrams)).
 * 3. Runs randomized greedy marginal-cost construction + 2-opt swap local search
 *    to jointly optimize:
 *      - Staying within the weekly grocery budget
 *      - Maximizing ingredient reuse / package utilization (finishing extra!)
 *      - High macro accuracy (Protein, Carbs, Fat)
 *      - Culinary variety across cuisines and proteins
 */
(function (global) {
  'use strict';

  const AISLE_ORDER = [
    'Meat & Seafood',
    'Produce & Plant Protein',
    'Produce',
    'Dairy & Refrigerated',
    'Pantry & Grains',
    'Oils, Sauces & Pantry'
  ];

  function getIngredientsDB() {
    return (global.DinnerPlannerData && global.DinnerPlannerData.INGREDIENTS) || {};
  }

  function getRecipesDB() {
    return (global.DinnerPlannerData && global.DinnerPlannerData.RECIPES) || [];
  }

  /**
   * Compute macros for a single ingredient quantity in grams.
   */
  function calcIngredientMacros(ingId, grams) {
    const ing = getIngredientsDB()[ingId];
    if (!ing) return { protein: 0, carbs: 0, fat: 0, calories: 0 };
    const factor = grams / 100;
    const protein = ing.macrosPer100g.protein * factor;
    const carbs = ing.macrosPer100g.carbs * factor;
    const fat = ing.macrosPer100g.fat * factor;
    const calories = protein * 4 + carbs * 4 + fat * 9;
    return { protein, carbs, fat, calories };
  }

  /**
   * Format grams into a friendly kitchen measurement plus exact grams.
   */
  function formatQuantity(ingId, grams) {
    const ing = getIngredientsDB()[ingId];
    const roundedG = Math.max(1, Math.round(grams));
    if (!ing || !ing.gramsPerDisplayUnit) {
      return `${roundedG}g`;
    }
    const units = grams / ing.gramsPerDisplayUnit;
    let unitStr;
    if (units < 0.25) {
      unitStr = `${Math.max(0.1, Math.round(units * 10) / 10)}`;
    } else if (units < 10) {
      // Nearest quarter
      const q = Math.round(units * 4) / 4;
      const whole = Math.floor(q);
      const frac = q - whole;
      const fracMap = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
      if (whole === 0 && fracMap[frac]) {
        unitStr = fracMap[frac];
      } else if (fracMap[frac]) {
        unitStr = `${whole} ${fracMap[frac]}`;
      } else {
        unitStr = `${whole}`;
      }
    } else {
      unitStr = `${Math.round(units)}`;
    }
    const pluralize = (u, val) => {
      if (val <= 1.01) return u;
      if (u === 'oz' || u === 'tbsp' || u === 'oz dry' || u === 'cup dry') return u;
      if (u.endsWith('s')) return u;
      return `${u}s`;
    };
    const label = pluralize(ing.displayUnit, units);
    return `${unitStr} ${label} (${roundedG}g)`;
  }

  /**
   * Fit a recipe's protein, carb, and fat components to match targetMacros
   * per single serving using bounded coordinate descent.
   */
  function fitRecipeToMacros(recipe, targetMacros, servings) {
    const multipliers = { protein: 1.0, carb: 1.0, fat: 1.0, veg: 1.0, flavor: 1.0 };
    const bounds = {
      protein: [0.55, 2.15],
      carb: [0.35, 2.0],
      fat: [0.25, 2.1]
    };

    const evalMacros = (m) => {
      let p = 0, c = 0, f = 0;
      for (const item of recipe.ingredients) {
        const g = item.grams * (m[item.role] || 1.0);
        const mac = calcIngredientMacros(item.id, g);
        p += mac.protein;
        c += mac.carbs;
        f += mac.fat;
      }
      return { protein: p, carbs: c, fat: f, calories: p * 4 + c * 4 + f * 9 };
    };

    const targetP = Math.max(10, targetMacros.protein);
    const targetC = Math.max(10, targetMacros.carbs);
    const targetF = Math.max(5, targetMacros.fat);

    const macroError = (mac) => {
      const ep = (mac.protein - targetP) / targetP;
      const ec = (mac.carbs - targetC) / targetC;
      const ef = (mac.fat - targetF) / targetF;
      // Weight protein highest since users care most about hitting protein cleanly
      return ep * ep * 1.4 + ec * ec * 1.0 + ef * ef * 1.0;
    };

    // Coordinate descent over 6 passes
    const roles = ['protein', 'carb', 'fat'];
    for (let pass = 0; pass < 6; pass++) {
      for (const role of roles) {
        const [minB, maxB] = bounds[role];
        let bestMult = multipliers[role];
        let bestErr = macroError(evalMacros(multipliers));
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const cand = minB + ((maxB - minB) * i) / steps;
          multipliers[role] = cand;
          const err = macroError(evalMacros(multipliers));
          if (err < bestErr) {
            bestErr = err;
            bestMult = cand;
          }
        }
        multipliers[role] = bestMult;
      }
    }

    const perServingMacros = evalMacros(multipliers);
    const errScore = Math.sqrt(macroError(perServingMacros) / 3.4); // normalized RMSE ~0..1

    // Build scaled ingredient list (per-serving AND total for `servings`)
    const scaledIngredients = recipe.ingredients.map((item) => {
      const mult = multipliers[item.role] || 1.0;
      const gramsPerServing = Math.round(item.grams * mult);
      const totalGrams = gramsPerServing * servings;
      const ingMeta = getIngredientsDB()[item.id];
      return {
        id: item.id,
        name: ingMeta ? ingMeta.name : item.id,
        role: item.role,
        prep: item.prep || '',
        gramsPerServing,
        totalGrams,
        quantityLabel: formatQuantity(item.id, totalGrams),
        perServingLabel: formatQuantity(item.id, gramsPerServing)
      };
    });

    // Estimate prorated portion cost (for display alongside actual package grocery cost)
    let proratedCost = 0;
    const ingDB = getIngredientsDB();
    for (const si of scaledIngredients) {
      const ing = ingDB[si.id];
      if (ing && ing.packageGrams > 0) {
        proratedCost += (si.totalGrams / ing.packageGrams) * ing.packagePrice;
      }
    }

    return {
      recipeId: recipe.id,
      name: recipe.name,
      cuisine: recipe.cuisine,
      prepMinutes: recipe.prepMinutes,
      cookMinutes: recipe.cookMinutes,
      description: recipe.description,
      tags: recipe.tags || [],
      pantrySeasonings: recipe.pantrySeasonings || [],
      instructions: recipe.instructions || [],
      servings,
      macrosPerServing: {
        protein: Math.round(perServingMacros.protein),
        carbs: Math.round(perServingMacros.carbs),
        fat: Math.round(perServingMacros.fat),
        calories: Math.round(perServingMacros.calories)
      },
      macroError: errScore,
      proratedCost: Math.round(proratedCost * 100) / 100,
      ingredients: scaledIngredients
    };
  }

  /**
   * Evaluate a candidate set of fitted meals:
   * computes consolidated grocery list, store-bought package counts,
   * total actual grocery cost, leftover/utilization stats, reuse savings,
   * and an overall optimization score.
   */
  function evaluatePlan(selectedMeals, options) {
    const ingDB = getIngredientsDB();
    const { weeklyBudget, includePantryInBudget = false, ownedIds = new Set() } = options;

    const usageMap = new Map(); // id -> { totalGrams, mealIndices: [], mealNames: [] }
    let isolatedGroceryCost = 0; // Cost if you bought separate packages for each meal individually

    selectedMeals.forEach((meal, idx) => {
      for (const item of meal.ingredients) {
        const ing = ingDB[item.id];
        if (!ing) continue;
        if (!usageMap.has(item.id)) {
          usageMap.set(item.id, {
            id: item.id,
            ing,
            totalGrams: 0,
            mealIndices: [],
            mealNames: []
          });
        }
        const entry = usageMap.get(item.id);
        entry.totalGrams += item.totalGrams;
        if (!entry.mealIndices.includes(idx)) {
          entry.mealIndices.push(idx);
          entry.mealNames.push(meal.name);
        }

        // Isolated purchase cost (without reusing across dinners)
        const countForMeal = (!ing.isPantryStaple || includePantryInBudget) && !ownedIds.has(item.id);
        if (countForMeal) {
          isolatedGroceryCost += Math.ceil(item.totalGrams / ing.packageGrams) * ing.packagePrice;
        }
      }
    });

    const groceryList = [];
    let totalGroceryCost = 0;
    let totalPantryExcludedCost = 0;
    let sharedIngredientCount = 0;
    let perishableUtilSum = 0;
    let perishableCount = 0;
    let totalUtilSum = 0;
    let totalItemsCount = 0;

    for (const entry of usageMap.values()) {
      const { ing, totalGrams, mealIndices, mealNames } = entry;
      const packagesNeeded = Math.max(1, Math.ceil(totalGrams / ing.packageGrams));
      const boughtGrams = packagesNeeded * ing.packageGrams;
      const leftoverGrams = Math.max(0, boughtGrams - totalGrams);
      const utilizationPct = Math.min(100, Math.round((totalGrams / boughtGrams) * 100));
      const lineCost = Math.round(packagesNeeded * ing.packagePrice * 100) / 100;
      const isShared = mealIndices.length > 1;
      const isExcludedByPantry = Boolean(ing.isPantryStaple && !includePantryInBudget);
      const isOwned = ownedIds.has(ing.id) || isExcludedByPantry;

      if (isShared) sharedIngredientCount++;
      if (!ing.isPantryStaple) {
        totalUtilSum += utilizationPct;
        totalItemsCount++;
      }
      if (ing.perishable) {
        perishableUtilSum += utilizationPct;
        perishableCount++;
      }

      if (isExcludedByPantry) {
        totalPantryExcludedCost += lineCost;
      } else if (!ownedIds.has(ing.id)) {
        totalGroceryCost += lineCost;
      }

      groceryList.push({
        id: ing.id,
        name: ing.name,
        aisle: ing.aisle,
        packagesNeeded,
        packageLabel: ing.packageLabel,
        packagePrice: ing.packagePrice,
        lineCost,
        totalGrams: Math.round(totalGrams),
        boughtGrams: Math.round(boughtGrams),
        leftoverGrams: Math.round(leftoverGrams),
        usedDisplay: formatQuantity(ing.id, totalGrams),
        utilizationPct,
        mealIndices,
        mealNames,
        mealCount: mealIndices.length,
        isShared,
        perishable: Boolean(ing.perishable),
        isPantryStaple: Boolean(ing.isPantryStaple),
        defaultChecked: isExcludedByPantry
      });
    }

    // Sort grocery list by aisle order, then shared first, then name
    groceryList.sort((a, b) => {
      const ai = AISLE_ORDER.indexOf(a.aisle);
      const bi = AISLE_ORDER.indexOf(b.aisle);
      if (ai !== bi) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      if (a.isShared !== b.isShared) return a.isShared ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    totalGroceryCost = Math.round(totalGroceryCost * 100) / 100;
    const reuseSavings = Math.max(0, Math.round((isolatedGroceryCost - totalGroceryCost) * 100) / 100);
    const avgUtilization = totalItemsCount > 0 ? Math.round(totalUtilSum / totalItemsCount) : 0;
    const perishableUtilization = perishableCount > 0 ? Math.round(perishableUtilSum / perishableCount) : avgUtilization;

    // Average macros per dinner serving
    const n = Math.max(1, selectedMeals.length);
    const avgMacros = {
      protein: Math.round(selectedMeals.reduce((s, m) => s + m.macrosPerServing.protein, 0) / n),
      carbs: Math.round(selectedMeals.reduce((s, m) => s + m.macrosPerServing.carbs, 0) / n),
      fat: Math.round(selectedMeals.reduce((s, m) => s + m.macrosPerServing.fat, 0) / n),
      calories: Math.round(selectedMeals.reduce((s, m) => s + m.macrosPerServing.calories, 0) / n)
    };

    const avgMacroError = selectedMeals.reduce((s, m) => s + m.macroError, 0) / n;

    // Tag shared ingredients back onto each meal for UI badges
    const sharedIds = new Set(groceryList.filter((g) => g.isShared).map((g) => g.id));
    const mealsWithReuse = selectedMeals.map((meal) => ({
      ...meal,
      sharedIngredientIds: meal.ingredients.filter((i) => sharedIds.has(i.id)).map((i) => i.id),
      sharedIngredientCount: meal.ingredients.filter((i) => sharedIds.has(i.id)).length
    }));

    // Compute variety penalty (penalize repeating same cuisine too often)
    const cuisineCounts = {};
    let varietyPenalty = 0;
    for (const m of selectedMeals) {
      cuisineCounts[m.cuisine] = (cuisineCounts[m.cuisine] || 0) + 1;
      if (cuisineCounts[m.cuisine] > 2) {
        varietyPenalty += (cuisineCounts[m.cuisine] - 2) * 10;
      }
    }

    // Objective score (lower is better)
    const overBudget = Math.max(0, totalGroceryCost - weeklyBudget);
    const budgetPenalty = overBudget > 0 ? 120 + overBudget * 14 : (totalGroceryCost / Math.max(10, weeklyBudget)) * 18;
    const wastePenalty = (100 - perishableUtilization) * 0.55 + (100 - avgUtilization) * 0.35;
    const reuseBonus = sharedIngredientCount * 4.5 + reuseSavings * 1.1;
    const macroPenalty = avgMacroError * 95;
    const score = budgetPenalty + wastePenalty + macroPenalty + varietyPenalty - reuseBonus;

    return {
      source: 'heuristic',
      meals: mealsWithReuse,
      groceryList,
      summary: {
        totalGroceryCost,
        weeklyBudget,
        budgetRemaining: Math.round((weeklyBudget - totalGroceryCost) * 100) / 100,
        withinBudget: totalGroceryCost <= weeklyBudget,
        costPerDinner: Math.round((totalGroceryCost / n) * 100) / 100,
        sharedIngredientCount,
        uniqueIngredientCount: groceryList.length,
        avgUtilization,
        perishableUtilization,
        reuseSavings,
        totalPantryExcludedCost: Math.round(totalPantryExcludedCost * 100) / 100,
        avgMacros
      },
      score
    };
  }

  /**
   * Filter recipes by dietary restrictions and excluded ingredients.
   */
  function getEligibleRecipes(diet, excludedIngredientIds) {
    const ingDB = getIngredientsDB();
    const excludedSet = new Set(excludedIngredientIds || []);
    return getRecipesDB().filter((recipe) => {
      // Check diet tags / ingredient exclusions
      if (diet && diet !== 'none') {
        if (diet === 'vegetarian' && !(recipe.tags || []).includes('vegetarian')) return false;
        if (diet === 'vegan' && !(recipe.tags || []).includes('vegan')) return false;
        if (diet === 'gluten-free' && !(recipe.tags || []).includes('gluten-free')) return false;
        if (diet === 'dairy-free' && !(recipe.tags || []).includes('dairy-free')) return false;
        if (diet === 'high-protein' && !(recipe.tags || []).includes('high-protein')) return false;
      }
      // Check excluded ingredients
      for (const item of recipe.ingredients) {
        if (excludedSet.has(item.id)) return false;
        const ing = ingDB[item.id];
        if (ing && diet && (ing.dietExclude || []).includes(diet)) return false;
      }
      return true;
    });
  }

  /**
   * Deterministic-friendly PRNG so shuffle seeds explore fresh plans cleanly.
   */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Main Heuristic Optimizer:
   * Generates `mealCount` distinct dinners respecting locked meals, macro targets,
   * weekly budget, dietary filter, and maximizing ingredient reuse.
   */
  function generateHeuristicPlan(params) {
    const {
      dinnerMacros,
      weeklyBudget = 75,
      mealCount = 5,
      servings = 1,
      diet = 'none',
      excludedIngredientIds = [],
      includePantryInBudget = false,
      lockedRecipeIds = [],
      seed = Date.now()
    } = params;

    const eligible = getEligibleRecipes(diet, excludedIngredientIds);
    if (eligible.length === 0) {
      throw new Error('No dinner recipes match your current dietary & ingredient filters. Try relaxing one filter.');
    }

    const fittedPool = eligible.map((r) => fitRecipeToMacros(r, dinnerMacros, servings));
    const fittedById = new Map(fittedPool.map((m) => [m.recipeId, m]));

    // Ensure locked recipes (even if slightly outside filter, or from pool) are kept
    const lockedMeals = [];
    for (const id of lockedRecipeIds) {
      if (fittedById.has(id) && lockedMeals.length < mealCount) {
        lockedMeals.push(fittedById.get(id));
      }
    }

    const effectiveCount = Math.min(mealCount, fittedPool.length);
    const evalOpts = { weeklyBudget, includePantryInBudget, ownedIds: new Set() };

    if (lockedMeals.length >= effectiveCount) {
      return evaluatePlan(lockedMeals.slice(0, effectiveCount), evalOpts);
    }

    const rand = mulberry32(seed);
    let bestPlan = null;

    // Run 36 randomized greedy restarts + 2-opt swap refinement
    const restarts = 36;
    for (let r = 0; r < restarts; r++) {
      const chosen = [...lockedMeals];
      const chosenIds = new Set(chosen.map((m) => m.recipeId));

      // Seed the first unlocked meal with randomized top-macro / budget candidates
      if (chosen.length === 0) {
        const sortedByMacro = [...fittedPool].sort((a, b) => a.macroError - b.macroError);
        const topK = Math.min(sortedByMacro.length, Math.max(6, Math.floor(sortedByMacro.length * 0.65)));
        const pick = sortedByMacro[Math.floor(rand() * topK)];
        chosen.push(pick);
        chosenIds.add(pick.recipeId);
      }

      // Greedily add meals that yield the lowest combined marginal score (cost + reuse + macros)
      while (chosen.length < effectiveCount) {
        const candidates = [];
        for (const cand of fittedPool) {
          if (chosenIds.has(cand.recipeId)) continue;
          const trial = evaluatePlan([...chosen, cand], evalOpts);
          candidates.push({ cand, score: trial.score });
        }
        candidates.sort((a, b) => a.score - b.score);
        // Pick among top 3 with small randomness so "Regenerate" discovers varied high-reuse menus
        const pickIdx = r === 0 ? 0 : Math.min(candidates.length - 1, Math.floor(rand() * Math.min(3, candidates.length)));
        const next = candidates[pickIdx].cand;
        chosen.push(next);
        chosenIds.add(next.recipeId);
      }

      // Local search: 1-swap refinement on unlocked slots
      let current = evaluatePlan(chosen, evalOpts);
      let improved = true;
      let iter = 0;
      while (improved && iter < 8) {
        improved = false;
        iter++;
        for (let slot = lockedMeals.length; slot < chosen.length; slot++) {
          for (const alt of fittedPool) {
            if (chosenIds.has(alt.recipeId)) continue;
            const swapped = [...chosen];
            swapped[slot] = alt;
            const trial = evaluatePlan(swapped, evalOpts);
            if (trial.score + 0.25 < current.score) {
              chosenIds.delete(chosen[slot].recipeId);
              chosenIds.add(alt.recipeId);
              chosen[slot] = alt;
              current = trial;
              improved = true;
            }
          }
        }
      }

      if (!bestPlan || current.score < bestPlan.score) {
        bestPlan = current;
      }
    }

    return bestPlan;
  }

  /**
   * Swap a single meal at `slotIndex` for the best alternative recipe
   * that maximizes ingredient reuse with the remaining meals.
   */
  function swapSingleMeal(currentPlan, slotIndex, params) {
    const {
      dinnerMacros,
      weeklyBudget = 75,
      servings = 1,
      diet = 'none',
      excludedIngredientIds = [],
      includePantryInBudget = false,
      excludeRecipeIds = []
    } = params;

    const eligible = getEligibleRecipes(diet, excludedIngredientIds);
    const fittedPool = eligible.map((r) => fitRecipeToMacros(r, dinnerMacros, servings));
    const currentMeals = currentPlan.meals;
    const currentIds = new Set(currentMeals.map((m) => m.recipeId));
    const bannedIds = new Set(excludeRecipeIds);
    const evalOpts = { weeklyBudget, includePantryInBudget, ownedIds: new Set() };

    const alternatives = [];
    for (const cand of fittedPool) {
      if (currentIds.has(cand.recipeId) || bannedIds.has(cand.recipeId)) continue;
      const trialMeals = [...currentMeals];
      trialMeals[slotIndex] = cand;
      const evaluated = evaluatePlan(trialMeals, evalOpts);
      alternatives.push(evaluated);
    }

    if (alternatives.length === 0) return currentPlan;
    alternatives.sort((a, b) => a.score - b.score);
    return alternatives[0];
  }

  global.DinnerPlannerEngine = {
    AISLE_ORDER,
    calcIngredientMacros,
    formatQuantity,
    fitRecipeToMacros,
    evaluatePlan,
    generateHeuristicPlan,
    swapSingleMeal
  };
})(window);
