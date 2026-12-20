/**
 * Gemini API AI Chef Engine (BYOK - Bring Your Own Key).
 * Calls Google's Gemini REST API directly from the browser using the user's
 * own Gemini API key (stored only in localStorage or sessionStorage, NEVER
 * committed to the repository).
 *
 * Uses structured JSON output (`responseMimeType: "application/json"`) so
 * generated dinner plans seamlessly integrate with the app's macro bars,
 * ingredient-reuse badges, cooking instructions, and interactive grocery list.
 */
(function (global) {
  'use strict';

  const AI_STUDIO_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
  const VERTEX_EXPRESS_ENDPOINT = 'https://aiplatform.googleapis.com/v1/publishers/google/models';
  const VERTEX_EXPRESS_BETA_ENDPOINT = 'https://aiplatform.googleapis.com/v1beta1/publishers/google/models';

  function cleanKey(apiKey) {
    return String(apiKey || '').replace(/\s+/g, '');
  }

  function isVertexExpressKey(apiKey) {
    return /^AQ\./.test(cleanKey(apiKey));
  }

  function buildAiStudioUrl(apiKey, modelName) {
    const model = modelName || 'gemini-3.5-flash-lite';
    return `${AI_STUDIO_ENDPOINT}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey(apiKey))}`;
  }

  function buildVertexUrl(apiKey, modelName, useBeta) {
    const model = modelName || 'gemini-3.5-flash-lite';
    const base = useBeta ? VERTEX_EXPRESS_BETA_ENDPOINT : VERTEX_EXPRESS_ENDPOINT;
    return `${base}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey(apiKey))}`;
  }

  async function postToEndpoint(url, body, modelName, extraHeaders) {
    const response = await fetch(url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, extraHeaders || {}),
      body: JSON.stringify(body)
    });
    if (response.ok) {
      const okData = await response.json();
      okData._resolvedModel = modelName;
      return { ok: true, status: response.status, data: okData };
    }
    let errMsg = `Gemini API error (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson && errJson.error && errJson.error.message) {
        errMsg = errJson.error.message;
      }
    } catch (_) {}
    return { ok: false, status: response.status, errMsg };
  }

  async function postGenerateContent(apiKey, modelName, body) {
    const key = cleanKey(apiKey);
    const model = modelName || 'gemini-3.5-flash-lite';

    // 1. Always try Google AI Studio (generativelanguage.googleapis.com) first —
    //    both legacy AIza... keys AND newer AI Studio AQ. authorization keys work here
    //    without requiring Vertex AI / Google Cloud billing.
    let res = await postToEndpoint(buildAiStudioUrl(key, model), body, model);
    if (!res.ok && isVertexExpressKey(key) && /API key not valid|API_KEY_INVALID|UNAUTHENTICATED/i.test(res.errMsg)) {
      // Some AQ. AI Studio auth keys expect x-goog-api-key header instead of ?key= query param
      const headerUrl = `${AI_STUDIO_ENDPOINT}/${encodeURIComponent(model)}:generateContent`;
      const hRes = await postToEndpoint(headerUrl, body, model, { 'x-goog-api-key': key });
      if (hRes.ok) {
        hRes.data._provider = 'Google AI Studio';
        return hRes.data;
      }
      if (!/API key not valid|API_KEY_INVALID/i.test(hRes.errMsg)) {
        res = hRes;
      }
    }
    if (res.ok) {
      res.data._provider = 'Google AI Studio';
      return res.data;
    }

    // If AI Studio recommends a newer replacement model, auto-retry once with it
    const suggestedMatch = res.errMsg.match(/use\s+models\/([a-zA-Z0-9._-]+)/i);
    if (suggestedMatch && suggestedMatch[1] && suggestedMatch[1] !== model) {
      const suggestedModel = suggestedMatch[1];
      const retry = await postToEndpoint(buildAiStudioUrl(key, suggestedModel), body, suggestedModel);
      if (retry.ok) {
        retry.data._provider = 'Google AI Studio';
        return retry.data;
      }
      res = retry;
    }

    // 2. If it's an AQ. key AND AI Studio explicitly rejected the key itself,
    //    fall back to Vertex AI Express Mode (aiplatform.googleapis.com).
    const keyRejected = /API key not valid|API_KEY_INVALID|UNAUTHENTICATED|ACCESS_TOKEN_TYPE_UNSUPPORTED/i.test(res.errMsg);
    if (isVertexExpressKey(key) && keyRejected) {
      let vRes;
      try {
        vRes = await postToEndpoint(buildVertexUrl(key, model, false), body, model);
        if (!vRes.ok && vRes.status === 404) {
          vRes = await postToEndpoint(buildVertexUrl(key, model, true), body, model);
        }
      } catch (_) {
        throw new Error(res.errMsg);
      }
      if (vRes.ok) {
        vRes.data._provider = 'Vertex AI Express';
        return vRes.data;
      }
      throw new Error(vRes.errMsg);
    }

    throw new Error(res.errMsg);
  }

  const PLAN_RESPONSE_SCHEMA = {
    type: 'OBJECT',
    properties: {
      strategyNote: {
        type: 'STRING',
        description: 'Brief 1-2 sentence explanation of how ingredients were reused across dinners to stay within budget.'
      },
      meals: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            id: { type: 'STRING' },
            name: { type: 'STRING' },
            cuisine: { type: 'STRING' },
            prepMinutes: { type: 'INTEGER' },
            cookMinutes: { type: 'INTEGER' },
            description: { type: 'STRING' },
            tags: { type: 'ARRAY', items: { type: 'STRING' } },
            pantrySeasonings: { type: 'ARRAY', items: { type: 'STRING' } },
            macrosPerServing: {
              type: 'OBJECT',
              properties: {
                protein: { type: 'NUMBER' },
                carbs: { type: 'NUMBER' },
                fat: { type: 'NUMBER' },
                calories: { type: 'NUMBER' }
              },
              required: ['protein', 'carbs', 'fat', 'calories']
            },
            ingredients: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  groceryItemId: { type: 'STRING', description: 'Exact id matching an item in groceryList' },
                  name: { type: 'STRING' },
                  quantityLabel: { type: 'STRING', description: 'Total amount used in this dinner (for all servings), e.g. 12 oz (340g)' },
                  prep: { type: 'STRING' }
                },
                required: ['groceryItemId', 'name', 'quantityLabel']
              }
            },
            instructions: {
              type: 'ARRAY',
              items: { type: 'STRING' },
              description: 'Clear 4 to 6 step cooking instructions with temperatures and cook times.'
            }
          },
          required: ['id', 'name', 'cuisine', 'prepMinutes', 'cookMinutes', 'description', 'macrosPerServing', 'ingredients', 'instructions']
        }
      },
      groceryList: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            id: { type: 'STRING', description: 'Unique snake_case id referenced by meals[].ingredients[].groceryItemId' },
            name: { type: 'STRING' },
            aisle: {
              type: 'STRING',
              enum: [
                'Meat & Seafood',
                'Produce & Plant Protein',
                'Produce',
                'Dairy & Refrigerated',
                'Pantry & Grains',
                'Oils, Sauces & Pantry'
              ]
            },
            packagesNeeded: { type: 'INTEGER' },
            packageLabel: { type: 'STRING', description: 'Realistic store package, e.g. 2 lb pack, 1 lb bag, 15 oz can' },
            packagePrice: { type: 'NUMBER', description: 'Realistic US grocery store price in USD for 1 package' },
            usedDisplay: { type: 'STRING', description: 'Total amount used across all dinners, e.g. 1.75 lb (790g)' },
            utilizationPct: { type: 'INTEGER', description: 'Estimated percent of bought package(s) used across the dinners (10-100)' },
            isPantryStaple: { type: 'BOOLEAN' },
            perishable: { type: 'BOOLEAN' },
            isolatedPackagesIfUnshared: {
              type: 'INTEGER',
              description: 'How many packages you would have had to buy if each meal were shopped separately'
            }
          },
          required: ['id', 'name', 'aisle', 'packagesNeeded', 'packageLabel', 'packagePrice', 'usedDisplay', 'utilizationPct', 'isPantryStaple', 'perishable']
        }
      }
    },
    required: ['strategyNote', 'meals', 'groceryList']
  };

  function buildPrompt(params) {
    const {
      dailyMacros,
      dinnerMacros,
      dinnerSharePct,
      weeklyBudget,
      mealCount,
      servings,
      diet,
      excludedText,
      includePantryInBudget,
      lockedMeals = [],
      customPreferences = ''
    } = params;

    const lockedSection = lockedMeals.length > 0
      ? `\nLOCKED DINNERS TO KEEP (include these exact meals as the first ${lockedMeals.length} meals and REUSE their leftover package ingredients in the remaining ${Math.max(0, mealCount - lockedMeals.length)} new dinners!):\n` +
        lockedMeals.map((m, i) => `${i + 1}. ${m.name} (ingredients: ${m.ingredients.map((x) => `${x.name} ${x.quantityLabel}`).join(', ')})`).join('\n')
      : '';

    const dietLine = diet && diet !== 'none' ? `Dietary requirement: STRICTLY ${diet}.` : 'Dietary requirement: No restrictions.';
    const excludedLine = excludedText ? `Excluded / disliked ingredients (DO NOT USE): ${excludedText}.` : '';
    const customLine = customPreferences ? `Additional user notes/cravings: ${customPreferences}.` : '';
    const pantryLine = includePantryInBudget
      ? 'Include pantry staples (olive oil, soy sauce, honey, spices) in the total budget calculation.'
      : 'Mark common pantry staples (olive oil, soy sauce, honey, mustard, peanut butter, basic spices) with isPantryStaple: true so they are listed separately and excluded from the weekly shopping budget total.';

    return `You are an expert culinary nutritionist and budget grocery optimizer.
Create a ${mealCount}-dinner weekly meal plan (${servings} serving${servings > 1 ? 's' : ''} per dinner).

STRICT REQUIREMENTS:
1. DINNERS ONLY — absolutely NO breakfast foods (no eggs/oats/pancakes/smoothies) and NO basic lunch sandwiches/salads. Every meal must be a real, satisfying cooked dinner.
2. MACRO TARGETS PER DINNER SERVING (derived from ${dinnerSharePct}% of daily ${dailyMacros.protein}g P / ${dailyMacros.carbs}g C / ${dailyMacros.fat}g F):
   - Protein: ~${dinnerMacros.protein}g (aim within ±6g)
   - Carbs: ~${dinnerMacros.carbs}g (aim within ±8g)
   - Fat: ~${dinnerMacros.fat}g (aim within ±5g)
   - Calories: ~${dinnerMacros.calories} kcal (ensure calories ≈ 4*protein + 4*carbs + 9*fat)
3. WEEKLY GROCERY BUDGET: Target total grocery bill <= $${weeklyBudget.toFixed(2)} USD using realistic US supermarket package sizes and prices. ${pantryLine}
4. AGGRESSIVE INGREDIENT REUSE (CRITICAL):
   - Plan meals around shared core proteins, vegetables, cheeses/sauces, and carbs so extra ingredients from Dinner 1 get finished in Dinners 2..${mealCount} (e.g., buy one 2 lb pack of chicken breast and use it across 2–3 distinct cuisines, buy one 1 lb bag of broccoli or 5 oz clamshell of spinach and finish it across multiple dinners, share bell peppers, onions, broth, tortillas, rice, etc.).
   - Every meal's ingredient MUST reference a valid \`groceryItemId\` from \`groceryList\`.
   - Keep meals distinct in flavor and cuisine so the week feels exciting, not repetitive!
5. COOKING INSTRUCTIONS: Every dinner MUST include clear, practical, 4–6 step cooking instructions with exact temperatures, times, and technique.
6. ${dietLine}
${excludedLine}
${customLine}
${lockedSection}

Double-check your math: verify that \`groceryList\` package counts cover the sum of all meals' ingredient quantities for ${servings} serving(s) per meal, and that \`macrosPerServing\` accurately reflects the ingredients per single serving.`;
  }

  /**
   * Normalize Gemini's JSON output into the exact same plan object shape
   * produced by DinnerPlannerEngine.evaluatePlan so the UI renders seamlessly.
   */
  function normalizeGeminiPlan(raw, params, usageMetadata, modelName) {
    const { weeklyBudget, servings, includePantryInBudget } = params;
    const aisleOrder = (global.DinnerPlannerEngine && global.DinnerPlannerEngine.AISLE_ORDER) || [];

    const rawMeals = Array.isArray(raw.meals) ? raw.meals : [];
    const rawGroceries = Array.isArray(raw.groceryList) ? raw.groceryList : [];

    // Build lookup for grocery items and cross-reference which meals use each item
    const usageMap = new Map();
    for (const g of rawGroceries) {
      const id = String(g.id || g.name || Math.random()).trim();
      usageMap.set(id, {
        raw: g,
        id,
        mealIndices: [],
        mealNames: []
      });
    }

    rawMeals.forEach((meal, idx) => {
      const ings = Array.isArray(meal.ingredients) ? meal.ingredients : [];
      for (const item of ings) {
        const gid = item.groceryItemId || item.id || '';
        let entry = usageMap.get(gid);
        if (!entry) {
          // Fallback match by lowercase name
          const lower = (item.name || '').toLowerCase();
          for (const candidate of usageMap.values()) {
            if ((candidate.raw.name || '').toLowerCase() === lower) {
              entry = candidate;
              item.groceryItemId = candidate.id;
              break;
            }
          }
        }
        if (entry && !entry.mealIndices.includes(idx)) {
          entry.mealIndices.push(idx);
          entry.mealNames.push(meal.name);
        }
      }
    });

    let totalGroceryCost = 0;
    let isolatedCost = 0;
    let totalPantryExcludedCost = 0;
    let sharedIngredientCount = 0;
    let utilSum = 0;
    let utilCount = 0;
    let perishableUtilSum = 0;
    let perishableCount = 0;

    const groceryList = [];
    for (const entry of usageMap.values()) {
      const g = entry.raw;
      const packagesNeeded = Math.max(1, Math.round(Number(g.packagesNeeded) || 1));
      const packagePrice = Math.max(0.25, Math.round((Number(g.packagePrice) || 2.5) * 100) / 100);
      const lineCost = Math.round(packagesNeeded * packagePrice * 100) / 100;
      const utilizationPct = Math.max(10, Math.min(100, Math.round(Number(g.utilizationPct) || 75)));
      const mealCount = entry.mealIndices.length;
      const isShared = mealCount > 1;
      const isPantryStaple = Boolean(g.isPantryStaple);
      const perishable = Boolean(g.perishable);
      const isExcludedByPantry = isPantryStaple && !includePantryInBudget;

      if (isShared) sharedIngredientCount++;
      if (!isPantryStaple) {
        utilSum += utilizationPct;
        utilCount++;
      }
      if (perishable) {
        perishableUtilSum += utilizationPct;
        perishableCount++;
      }

      if (isExcludedByPantry) {
        totalPantryExcludedCost += lineCost;
      } else {
        totalGroceryCost += lineCost;
        const isoPkgs = Math.max(packagesNeeded, Number(g.isolatedPackagesIfUnshared) || (isShared ? mealCount : packagesNeeded));
        isolatedCost += isoPkgs * packagePrice;
      }

      groceryList.push({
        id: entry.id,
        name: g.name || entry.id,
        aisle: g.aisle || 'Pantry & Grains',
        packagesNeeded,
        packageLabel: g.packageLabel || '1 pack',
        packagePrice,
        lineCost,
        usedDisplay: g.usedDisplay || `${packagesNeeded} × ${g.packageLabel || 'pack'}`,
        utilizationPct,
        mealIndices: entry.mealIndices,
        mealNames: entry.mealNames,
        mealCount,
        isShared,
        perishable,
        isPantryStaple,
        defaultChecked: isExcludedByPantry
      });
    }

    groceryList.sort((a, b) => {
      const ai = aisleOrder.indexOf(a.aisle);
      const bi = aisleOrder.indexOf(b.aisle);
      if (ai !== bi) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      if (a.isShared !== b.isShared) return a.isShared ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    const sharedIds = new Set(groceryList.filter((g) => g.isShared).map((g) => g.id));
    totalGroceryCost = Math.round(totalGroceryCost * 100) / 100;
    const reuseSavings = Math.max(0, Math.round((isolatedCost - totalGroceryCost) * 100) / 100);
    const n = Math.max(1, rawMeals.length);

    const meals = rawMeals.map((m, idx) => {
      const ings = (m.ingredients || []).map((item) => ({
        id: item.groceryItemId || item.id || `ing_${idx}`,
        name: item.name,
        prep: item.prep || '',
        quantityLabel: item.quantityLabel || ''
      }));
      const sharedInMeal = ings.filter((i) => sharedIds.has(i.id)).map((i) => i.id);
      const p = Math.round(Number(m.macrosPerServing && m.macrosPerServing.protein) || 0);
      const c = Math.round(Number(m.macrosPerServing && m.macrosPerServing.carbs) || 0);
      const f = Math.round(Number(m.macrosPerServing && m.macrosPerServing.fat) || 0);
      const cal = Math.round(Number(m.macrosPerServing && m.macrosPerServing.calories) || (p * 4 + c * 4 + f * 9));

      return {
        recipeId: m.id || `gemini_meal_${idx + 1}`,
        name: m.name || `Dinner ${idx + 1}`,
        cuisine: m.cuisine || 'Chef Special',
        prepMinutes: Math.max(5, Math.round(Number(m.prepMinutes) || 10)),
        cookMinutes: Math.max(5, Math.round(Number(m.cookMinutes) || 20)),
        description: m.description || '',
        tags: Array.isArray(m.tags) ? m.tags : [],
        pantrySeasonings: Array.isArray(m.pantrySeasonings) ? m.pantrySeasonings : [],
        instructions: Array.isArray(m.instructions) ? m.instructions : [],
        servings,
        macrosPerServing: { protein: p, carbs: c, fat: f, calories: cal },
        proratedCost: Math.round((totalGroceryCost / n) * 100) / 100,
        ingredients: ings,
        sharedIngredientIds: sharedInMeal,
        sharedIngredientCount: sharedInMeal.length
      };
    });

    const avgMacros = {
      protein: Math.round(meals.reduce((s, m) => s + m.macrosPerServing.protein, 0) / n),
      carbs: Math.round(meals.reduce((s, m) => s + m.macrosPerServing.carbs, 0) / n),
      fat: Math.round(meals.reduce((s, m) => s + m.macrosPerServing.fat, 0) / n),
      calories: Math.round(meals.reduce((s, m) => s + m.macrosPerServing.calories, 0) / n)
    };

    const avgUtilization = utilCount > 0 ? Math.round(utilSum / utilCount) : 80;
    const perishableUtilization = perishableCount > 0 ? Math.round(perishableUtilSum / perishableCount) : avgUtilization;

    return {
      source: 'gemini',
      modelName,
      strategyNote: raw.strategyNote || '',
      usageMetadata: usageMetadata || null,
      meals,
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
      }
    };
  }

  /**
   * Call Gemini API to generate a heuristic, ingredient-reusing dinner plan.
   */
  async function generateGeminiPlan(apiKey, modelName, params) {
    const trimmedKey = (apiKey || '').trim();
    if (!trimmedKey) {
      throw new Error('Please enter your Gemini API key to use Gemini AI Mode, or switch to the Built-in Heuristic Engine.');
    }

    const model = modelName || 'gemini-3.5-flash-lite';
    const prompt = buildPrompt(params);

    const body = {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.75,
        responseMimeType: 'application/json',
        responseSchema: PLAN_RESPONSE_SCHEMA
      }
    };

    const data = await postGenerateContent(trimmedKey, model, body);
    const candidate = data && data.candidates && data.candidates[0];
    const text = candidate && candidate.content && candidate.content.parts && candidate.content.parts[0] && candidate.content.parts[0].text;
    if (!text) {
      throw new Error('Gemini returned an empty response. Please try again.');
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      // Strip accidental code fences if any
      const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      parsed = JSON.parse(cleaned);
    }

    return normalizeGeminiPlan(parsed, params, data.usageMetadata, data._resolvedModel || model);
  }

  /**
   * Fetch active generateContent Gemini models available to this API key.
   * (Supported for AI Studio AIza... keys; Vertex Express AQ. keys use preset models.)
   */
  async function listAvailableModels(apiKey) {
    const trimmedKey = cleanKey(apiKey);
    if (!trimmedKey) return [];
    const url = `${AI_STUDIO_ENDPOINT}?key=${encodeURIComponent(trimmedKey)}&pageSize=100`;
    let response;
    try {
      response = await fetch(url);
    } catch (_) {
      return [];
    }
    if (!response.ok) return [];
    const data = await response.json();
    const models = Array.isArray(data && data.models) ? data.models : [];
    return models
      .filter((m) => {
        const name = (m.name || '').replace(/^models\//, '');
        const methods = m.supportedGenerationMethods || [];
        if (!methods.includes('generateContent')) return false;
        if (!/^gemini-/i.test(name)) return false;
        if (/(image|tts|audio|live|transcribe|translate|embedding|robotics|computer-use)/i.test(name)) return false;
        // Skip legacy models no longer open to new API users
        if (/^gemini-(1\.|2\.0|2\.5-flash$)/i.test(name)) return false;
        return true;
      })
      .map((m) => ({
        id: (m.name || '').replace(/^models\//, ''),
        displayName: m.displayName || (m.name || '').replace(/^models\//, '')
      }))
      .sort((a, b) => {
        if (a.id === 'gemini-3.5-flash-lite') return -1;
        if (b.id === 'gemini-3.5-flash-lite') return 1;
        return b.id.localeCompare(a.id);
      });
  }

  /**
   * Lightweight connectivity check for a user's Gemini or Vertex AI Express key.
   */
  async function testGeminiKey(apiKey, modelName) {
    const trimmedKey = cleanKey(apiKey);
    if (!trimmedKey) throw new Error('Enter an API key first.');
    const model = modelName || 'gemini-3.5-flash-lite';
    const data = await postGenerateContent(trimmedKey, model, {
      contents: [{ role: 'user', parts: [{ text: 'Reply with the single word OK.' }] }],
      generationConfig: { maxOutputTokens: 8 }
    });
    return {
      provider: (data && data._provider) || 'Google AI Studio',
      resolvedModel: (data && data._resolvedModel) || model
    };
  }

  global.DinnerPlannerGemini = {
    generateGeminiPlan,
    testGeminiKey,
    listAvailableModels,
    isVertexExpressKey
  };
})(window);
