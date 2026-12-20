/**
 * DinnerCraft — Main UI Controller
 * Wires form inputs, built-in heuristic engine, Gemini AI Chef mode,
 * interactive dinner cards (with step-by-step instructions, Lock & Swap),
 * consolidated grocery list with live pantry deduction, and phone sharing links.
 */
(function (global) {
  'use strict';

  const STORAGE_SETTINGS_KEY = 'dinnercraft_settings_v2';
  const STORAGE_GEMINI_KEY = 'dinnercraft_gemini_api_key_v1';

  const state = {
    mode: 'heuristic', // 'heuristic' | 'gemini'
    mealCount: 5,
    currentPlan: null,
    lockedRecipeIds: new Set(),
    checkedGroceryIds: new Set(),
    collapsedMealIndices: new Set(),
    allInstructionsCollapsed: false,
    swapHistoryBySlot: {},
    currentView: 'meals', // 'meals' | 'groceries' | 'both'
    seedCounter: 1
  };

  // ==================== DOM HELPERS ====================
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(val) {
    return `$${Number(val || 0).toFixed(2)}`;
  }

  function showToast(msg) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 2800);
  }

  function showAlert(msg, type = 'error') {
    const banner = $('alertBanner');
    if (!msg) {
      banner.classList.add('is-hidden');
      banner.textContent = '';
      return;
    }
    banner.textContent = msg;
    banner.className = `alert-banner ${type === 'warn' ? 'alert-banner--warn' : ''}`;
  }

  // ==================== SETTINGS & MACRO MATH ====================
  function readParams() {
    const dailyProtein = Math.max(20, Number($('dailyProtein').value) || 180);
    const dailyCarbs = Math.max(15, Number($('dailyCarbs').value) || 140);
    const dailyFat = Math.max(10, Number($('dailyFat').value) || 50);
    const dinnerSharePct = Math.max(25, Math.min(100, Number($('dinnerShareSlider').value) || 40));
    const share = dinnerSharePct / 100;

    const dinnerProtein = Math.round(dailyProtein * share);
    const dinnerCarbs = Math.round(dailyCarbs * share);
    const dinnerFat = Math.round(dailyFat * share);
    const dinnerCalories = dinnerProtein * 4 + dinnerCarbs * 4 + dinnerFat * 9;

    const weeklyBudget = Math.max(15, Number($('weeklyBudget').value) || 65);
    const servings = Math.max(1, Number($('servingsSelect').value) || 1);
    const diet = $('dietSelect').value || 'none';
    const excludedText = ($('excludeInput').value || '').trim();
    const includePantryInBudget = $('includePantryToggle').checked;
    const geminiModel = $('geminiModelSelect').value || 'gemini-3.5-flash-lite';
    const customPreferences = ($('geminiNotesInput').value || '').trim();

    // Map comma-separated excluded text to built-in ingredient IDs
    const excludedIngredientIds = matchExcludedIngredients(excludedText);

    return {
      dailyMacros: {
        protein: dailyProtein,
        carbs: dailyCarbs,
        fat: dailyFat,
        calories: dailyProtein * 4 + dailyCarbs * 4 + dailyFat * 9
      },
      dinnerSharePct,
      dinnerMacros: {
        protein: dinnerProtein,
        carbs: dinnerCarbs,
        fat: dinnerFat,
        calories: dinnerCalories
      },
      weeklyBudget,
      mealCount: state.mealCount,
      servings,
      diet,
      excludedText,
      excludedIngredientIds,
      includePantryInBudget,
      geminiModel,
      customPreferences
    };
  }

  function matchExcludedIngredients(excludedText) {
    if (!excludedText) return [];
    const tokens = excludedText
      .toLowerCase()
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return [];
    const ingDB = (global.DinnerPlannerData && global.DinnerPlannerData.INGREDIENTS) || {};
    const matched = [];
    for (const [id, ing] of Object.entries(ingDB)) {
      const hay = `${id.replace(/_/g, ' ')} ${ing.name}`.toLowerCase();
      if (tokens.some((tok) => hay.includes(tok))) {
        matched.push(id);
      }
    }
    return matched;
  }

  function updateMacroPreviewUI() {
    const p = readParams();
    $('dailyCaloriesBadge').textContent = `${p.dailyMacros.calories.toLocaleString()} kcal/day`;
    $('dinnerShareValue').textContent = `${p.dinnerSharePct}%`;
    $('dinnerTargetPreview').innerHTML =
      `Dinner target (${p.dinnerSharePct}%): <strong>${p.dinnerMacros.protein}g P</strong> &bull; ` +
      `<strong>${p.dinnerMacros.carbs}g C</strong> &bull; ` +
      `<strong>${p.dinnerMacros.fat}g F</strong> &bull; ` +
      `<strong>${p.dinnerMacros.calories.toLocaleString()} kcal</strong>`;

    // Highlight matching preset chip
    document.querySelectorAll('[data-share]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.share) === p.dinnerSharePct);
    });
    document.querySelectorAll('[data-budget]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.budget) === p.weeklyBudget);
    });
  }

  function saveSettings() {
    try {
      const payload = {
        dailyProtein: $('dailyProtein').value,
        dailyCarbs: $('dailyCarbs').value,
        dailyFat: $('dailyFat').value,
        dinnerSharePct: $('dinnerShareSlider').value,
        weeklyBudget: $('weeklyBudget').value,
        mealCount: state.mealCount,
        servings: $('servingsSelect').value,
        diet: $('dietSelect').value,
        excludeInput: $('excludeInput').value,
        includePantryInBudget: $('includePantryToggle').checked,
        mode: state.mode,
        geminiModel: $('geminiModelSelect').value,
        geminiNotes: $('geminiNotesInput').value
      };
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(payload));
    } catch (_) {
      // ignore storage quota / private mode
    }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s.dailyProtein) $('dailyProtein').value = s.dailyProtein;
        if (s.dailyCarbs) $('dailyCarbs').value = s.dailyCarbs;
        if (s.dailyFat) $('dailyFat').value = s.dailyFat;
        if (s.dinnerSharePct) $('dinnerShareSlider').value = s.dinnerSharePct;
        if (s.weeklyBudget) $('weeklyBudget').value = s.weeklyBudget;
        if (s.mealCount) setMealCount(Number(s.mealCount));
        if (s.servings) $('servingsSelect').value = s.servings;
        if (s.diet) $('dietSelect').value = s.diet;
        if (s.excludeInput != null) $('excludeInput').value = s.excludeInput;
        if (typeof s.includePantryInBudget === 'boolean') $('includePantryToggle').checked = s.includePantryInBudget;
        if (s.geminiModel) {
          const selectEl = $('geminiModelSelect');
          const hasOpt = Array.from(selectEl.options).some((o) => o.value === s.geminiModel);
          // Migrate any deprecated saved model (like gemini-2.5-flash) to the current default
          if (hasOpt) {
            selectEl.value = s.geminiModel;
          } else {
            selectEl.value = 'gemini-3.5-flash-lite';
          }
        }
        if (s.geminiNotes != null) $('geminiNotesInput').value = s.geminiNotes;
        if (s.mode === 'gemini' || s.mode === 'heuristic') setMode(s.mode);
      }
      const savedKey = localStorage.getItem(STORAGE_GEMINI_KEY);
      if (savedKey) {
        $('geminiApiKey').value = savedKey;
        $('rememberKeyToggle').checked = true;
      }
    } catch (_) {
      // ignore
    }
  }

  function persistGeminiKey() {
    try {
      const key = ($('geminiApiKey').value || '').trim();
      if ($('rememberKeyToggle').checked && key) {
        localStorage.setItem(STORAGE_GEMINI_KEY, key);
      } else {
        localStorage.removeItem(STORAGE_GEMINI_KEY);
      }
    } catch (_) {
      // ignore
    }
  }

  function setMealCount(count) {
    state.mealCount = Math.max(1, Math.min(7, count));
    document.querySelectorAll('#mealCountPicker .count-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.count) === state.mealCount);
    });
  }

  function setMode(mode) {
    state.mode = mode === 'gemini' ? 'gemini' : 'heuristic';
    const isGemini = state.mode === 'gemini';

    $('modeHeuristicBtn').classList.toggle('is-active', !isGemini);
    $('modeHeuristicBtn').setAttribute('aria-selected', String(!isGemini));
    $('modeGeminiBtn').classList.toggle('is-active', isGemini);
    $('modeGeminiBtn').setAttribute('aria-selected', String(isGemini));

    $('heuristicModeHint').classList.toggle('is-hidden', isGemini);
    $('geminiConfigBox').classList.toggle('is-hidden', !isGemini);

    const badge = $('activeEngineBadge');
    badge.textContent = isGemini ? 'Gemini AI' : 'Built-in';
    badge.className = `engine-badge ${isGemini ? 'engine-badge--gemini' : 'engine-badge--heuristic'}`;

    const drawerHint = $('advancedSummaryHint');
    if (drawerHint) {
      drawerHint.textContent = isGemini ? 'Gemini AI On' : 'Optional';
      drawerHint.className = `advanced-summary-hint ${isGemini ? 'advanced-summary-hint--gemini' : ''}`;
    }

    const genBtn = $('generateBtn');
    genBtn.classList.toggle('btn-primary--gemini', isGemini);
    genBtn.querySelector('.btn-label').textContent = isGemini
      ? 'Build with Gemini AI'
      : 'Build Dinner Plan';
  }

  // ==================== PLAN GENERATION ====================
  async function buildPlan(opts = {}) {
    const { isShuffle = false } = opts;
    const params = readParams();
    saveSettings();
    persistGeminiKey();
    showAlert('');

    if (state.mode === 'gemini') {
      const apiKey = ($('geminiApiKey').value || '').trim();
      if (!apiKey) {
        const drawer = $('advancedDrawer');
        if (drawer) drawer.open = true;
        showAlert('Enter your Gemini API key under "More Options & Gemini AI", or switch back to Built-in (Free).');
        return;
      }

      const lockedMeals = state.currentPlan
        ? state.currentPlan.meals.filter((m) => state.lockedRecipeIds.has(m.recipeId))
        : [];

      setLoading(true);
      try {
        const plan = await global.DinnerPlannerGemini.generateGeminiPlan(
          apiKey,
          params.geminiModel,
          { ...params, lockedMeals }
        );
        applyNewPlan(plan, params, false);
        showToast('Gemini dinner plan ready!');
      } catch (err) {
        showAlert(`Gemini AI error: ${err.message || err}`);
      } finally {
        setLoading(false);
      }
      return;
    }

    // Built-in Heuristic Optimizer
    try {
      state.seedCounter++;
      const seed = isShuffle ? Date.now() + state.seedCounter * 9973 : 20261220 + state.seedCounter * 31;
      const plan = global.DinnerPlannerEngine.generateHeuristicPlan({
        ...params,
        lockedRecipeIds: Array.from(state.lockedRecipeIds),
        seed
      });
      applyNewPlan(plan, params, false);
      if (isShuffle) showToast('Shuffled unlocked dinners!');
    } catch (err) {
      showAlert(err.message || 'Could not generate a dinner plan with these filters.');
    }
  }

  function applyNewPlan(plan, params, preserveChecks) {
    state.currentPlan = plan;
    state.swapHistoryBySlot = {};
    state.collapsedMealIndices = new Set();
    state.allInstructionsCollapsed = false;
    $('toggleAllInstructionsBtn').textContent = 'Collapse All Steps';

    // Initialize checked grocery items (auto-check pantry staples if excluded from budget)
    if (!preserveChecks) {
      state.checkedGroceryIds = new Set();
      for (const item of plan.groceryList) {
        if (item.defaultChecked) {
          state.checkedGroceryIds.add(item.id);
        }
      }
    }

    // Keep only locks that exist in the new plan
    const validIds = new Set(plan.meals.map((m) => m.recipeId));
    for (const id of Array.from(state.lockedRecipeIds)) {
      if (!validIds.has(id)) state.lockedRecipeIds.delete(id);
    }

    renderPlan(plan, params || readParams());
  }

  function setLoading(isLoading) {
    $('loadingCard').classList.toggle('is-hidden', !isLoading);
    $('resultsContent').classList.toggle('is-hidden', isLoading);
    $('generateBtn').disabled = isLoading;
    $('shuffleBtn').disabled = isLoading;
  }

  // ==================== RENDERING ====================
  function computeLiveTotals(plan) {
    let remainingCost = 0;
    let ownedCount = 0;
    let totalItems = plan.groceryList.length;

    for (const item of plan.groceryList) {
      if (state.checkedGroceryIds.has(item.id)) {
        ownedCount++;
      } else {
        remainingCost += item.lineCost;
      }
    }
    remainingCost = Math.round(remainingCost * 100) / 100;
    return { remainingCost, ownedCount, totalItems };
  }

  function renderSummary(plan, params) {
    const s = plan.summary;
    const live = computeLiveTotals(plan);
    const budget = s.weeklyBudget || params.weeklyBudget;
    const withinBudget = live.remainingCost <= budget;
    const pct = Math.min(100, Math.round((live.remainingCost / Math.max(1, budget)) * 100));
    const mealCount = Math.max(1, plan.meals.length);

    $('totalCostValue').textContent = formatMoney(live.remainingCost);
    $('budgetLimitValue').textContent = `of ${formatMoney(budget)} budget`;

    const pill = $('budgetStatusPill');
    if (withinBudget) {
      const left = Math.max(0, budget - live.remainingCost);
      pill.textContent = `${formatMoney(left)} under`;
      pill.className = 'status-pill status-pill--ok';
    } else {
      const over = live.remainingCost - budget;
      pill.textContent = `${formatMoney(over)} over`;
      pill.className = 'status-pill status-pill--over';
    }

    const bar = $('budgetProgressBar');
    bar.style.width = `${pct}%`;
    bar.className = `progress-fill ${withinBudget ? '' : 'progress-fill--over'}`;

    const perDinner = live.remainingCost / mealCount;
    const perServing = perDinner / Math.max(1, params.servings);
    $('costBreakdownNote').textContent =
      params.servings > 1
        ? `${formatMoney(perDinner)} / dinner (${formatMoney(perServing)} / serving)`
        : `${formatMoney(perDinner)} / dinner • ${plan.meals.length} dinners`;

    // Reuse & Waste KPI
    $('sharedCountValue').textContent = String(s.sharedIngredientCount);
    $('reuseSavingsPill').textContent = s.reuseSavings > 0 ? `Saved ~${formatMoney(s.reuseSavings)}` : 'Zero duplicate buys';
    $('utilizationProgressBar').style.width = `${Math.min(100, s.avgUtilization)}%`;
    $('utilizationNote').textContent =
      `${s.avgUtilization}% avg package use • ${s.perishableUtilization}% on perishables`;

    // Macro Accuracy KPI
    const avg = s.avgMacros;
    const target = params.dinnerMacros;
    $('avgCaloriesPill').textContent = `${avg.calories} / ${target.calories} kcal`;

    const setMacroBar = (barId, valId, actual, tgt) => {
      const w = Math.min(115, Math.round((actual / Math.max(1, tgt)) * 100));
      $(barId).style.width = `${Math.min(100, w)}%`;
      $(valId).textContent = `${actual} / ${tgt}g`;
    };
    setMacroBar('barProtein', 'valProtein', avg.protein, target.protein);
    setMacroBar('barCarbs', 'valCarbs', avg.carbs, target.carbs);
    setMacroBar('barFat', 'valFat', avg.fat, target.fat);

    // Strategy / Gemini Info Banner
    const strategyEl = $('strategyBanner');
    if (plan.source === 'gemini' || plan.sharedBannerNote) {
      let meta = '';
      if (plan.source === 'gemini') {
        const tok = plan.usageMetadata && plan.usageMetadata.totalTokenCount
          ? ` • ${plan.usageMetadata.totalTokenCount.toLocaleString()} tokens`
          : '';
        meta = `<span class="strategy-meta">Generated by ${escapeHtml(plan.modelName || 'Gemini')}${tok}</span>`;
      }
      const noteText = plan.sharedBannerNote || plan.strategyNote || 'Custom AI dinner plan optimized for ingredient reuse.';
      strategyEl.innerHTML = `<span>${escapeHtml(noteText)}</span>${meta}`;
      strategyEl.classList.remove('is-hidden');
    } else {
      strategyEl.classList.add('is-hidden');
    }

    // Over-budget gentle advisory
    if (!withinBudget && !plan.sharedBannerNote) {
      showAlert(
        `This plan is ${formatMoney(live.remainingCost - budget)} above your ${formatMoney(budget)} target based on whole store packages. Check off ingredients you already own in the Shopping List, reduce servings/dinners, or try shuffling.`,
        'warn'
      );
    } else {
      showAlert('');
    }

    // Update tab badges
    $('mealsTabCount').textContent = String(plan.meals.length);
    $('groceriesTabCount').textContent = String(plan.groceryList.length);

    // Live bar in grocery panel
    $('remainingBuyTotal').textContent = formatMoney(live.remainingCost);
    $('checkedCountNote').textContent =
      live.ownedCount > 0
        ? `${live.ownedCount} of ${live.totalItems} items checked off / pantry`
        : `${live.totalItems} items to buy`;
  }

  function renderMeals(plan) {
    const container = $('mealsList');
    const sharedSet = new Set(plan.groceryList.filter((g) => g.isShared).map((g) => g.id));
    const isHeuristic = plan.source === 'heuristic';

    container.innerHTML = plan.meals
      .map((meal, idx) => {
        const isLocked = state.lockedRecipeIds.has(meal.recipeId);
        const isCollapsed = state.collapsedMealIndices.has(idx);
        const totalMins = (meal.prepMinutes || 10) + (meal.cookMinutes || 20);
        const sharedCount = meal.ingredients.filter((i) => sharedSet.has(i.id)).length;

        const ingHtml = meal.ingredients
          .map((ing) => {
            const isShared = sharedSet.has(ing.id);
            return `
              <li class="meal-ing-item">
                <div class="meal-ing-main">
                  <span class="meal-ing-name">${escapeHtml(ing.name)}</span>
                  <span class="meal-ing-qty">${escapeHtml(ing.quantityLabel)}</span>
                </div>
                ${
                  ing.prep || isShared
                    ? `<div class="meal-ing-sub">
                        ${isShared ? '<span class="shared-mini-tag">Shared</span>' : ''}
                        ${ing.prep ? `<span>${escapeHtml(ing.prep)}</span>` : ''}
                      </div>`
                    : ''
                }
              </li>`;
          })
          .join('');

        const stepsHtml = (meal.instructions || [])
          .map((step) => `<li>${escapeHtml(step)}</li>`)
          .join('');

        const seasoningsHtml =
          meal.pantrySeasonings && meal.pantrySeasonings.length > 0
            ? `<div class="seasonings-note"><strong>Pantry seasonings:</strong> ${escapeHtml(meal.pantrySeasonings.join(', '))}</div>`
            : '';

        return `
          <article class="meal-card ${isLocked ? 'is-locked' : ''}" data-slot="${idx}">
            <div class="meal-card-top">
              <div class="meal-meta-row">
                <div class="meal-badges">
                  <span class="dinner-num-badge">Dinner ${idx + 1}</span>
                  <span class="cuisine-badge">${escapeHtml(meal.cuisine || 'Dinner')}</span>
                  <span class="time-badge">${totalMins} min (${meal.prepMinutes}m prep / ${meal.cookMinutes}m cook)</span>
                  ${
                    sharedCount > 0
                      ? `<span class="reuse-badge">Reuses ${sharedCount} shared ingredient${sharedCount > 1 ? 's' : ''}</span>`
                      : ''
                  }
                </div>
                <div class="meal-card-actions no-print">
                  <button type="button" class="icon-action-btn ${isLocked ? 'is-active' : ''}" data-action="lock" data-slot="${idx}" title="Lock this dinner when shuffling">
                    ${isLocked ? 'Locked' : 'Lock'}
                  </button>
                  ${
                    isHeuristic
                      ? `<button type="button" class="icon-action-btn" data-action="swap" data-slot="${idx}" title="Swap for another high-reuse dinner">Swap</button>`
                      : ''
                  }
                </div>
              </div>

              <h3 class="meal-title">${escapeHtml(meal.name)}</h3>
              <p class="meal-desc">${escapeHtml(meal.description)}</p>

              <div class="meal-macros-strip">
                <span class="macro-pill macro-pill--p">${meal.macrosPerServing.protein}g Protein</span>
                <span class="macro-pill macro-pill--c">${meal.macrosPerServing.carbs}g Carbs</span>
                <span class="macro-pill macro-pill--f">${meal.macrosPerServing.fat}g Fat</span>
                <span class="macro-pill macro-pill--cal">${meal.macrosPerServing.calories} kcal / serving${meal.servings > 1 ? ` &bull; ${meal.servings} servings` : ''}</span>
              </div>
            </div>

            <div class="meal-details ${isCollapsed ? 'is-collapsed' : ''}" id="mealDetails_${idx}">
              <div>
                <div class="meal-subhead">
                  <span>Ingredients (${meal.servings} serving${meal.servings > 1 ? 's' : ''})</span>
                </div>
                <ul class="meal-ingredients-list">${ingHtml}</ul>
                ${seasoningsHtml}
              </div>
              <div>
                <div class="meal-subhead">
                  <span>How to Make It</span>
                  <span>${(meal.instructions || []).length} steps</span>
                </div>
                <ol class="instructions-list">${stepsHtml}</ol>
              </div>
            </div>

            <div class="meal-footer-toggle no-print">
              <button type="button" class="toggle-steps-btn" data-action="toggle-steps" data-slot="${idx}">
                ${isCollapsed ? 'Show Ingredients &amp; Cooking Instructions' : 'Hide Cooking Instructions'}
              </button>
              <span class="time-badge">Est. portion cost: ${formatMoney(meal.proratedCost)}</span>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderGroceryList(plan) {
    const container = $('groceryListContainer');
    const grouped = new Map();

    for (const item of plan.groceryList) {
      const aisle = item.aisle || 'Pantry & Grains';
      if (!grouped.has(aisle)) grouped.set(aisle, []);
      grouped.get(aisle).push(item);
    }

    let html = '';
    for (const [aisle, items] of grouped.entries()) {
      const aisleCost = items
        .filter((i) => !state.checkedGroceryIds.has(i.id))
        .reduce((s, i) => s + i.lineCost, 0);

      const rowsHtml = items
        .map((item) => {
          const isChecked = state.checkedGroceryIds.has(item.id);
          const dinnerChips = (item.mealIndices || [])
            .map((mi) => `<span class="meal-ref-chip">Dinner ${mi + 1}</span>`)
            .join('');

          return `
            <label class="grocery-row ${item.isShared ? 'is-shared' : ''} ${isChecked ? 'is-checked' : ''}">
              <input type="checkbox" class="grocery-check" data-grocery-id="${escapeHtml(item.id)}" ${isChecked ? 'checked' : ''} />
              <div>
                <div class="grocery-item-name">
                  <span>${escapeHtml(item.name)}</span>
                  ${item.isShared ? `<span class="shared-mini-tag">Used in ${item.mealCount} dinners</span>` : ''}
                  ${item.isPantryStaple ? '<span class="pantry-chip">Pantry Staple</span>' : ''}
                </div>
                <div class="grocery-buy-line">
                  Buy: <strong>${item.packagesNeeded} &times; ${escapeHtml(item.packageLabel)}</strong>
                  &bull; Recipe total: ${escapeHtml(item.usedDisplay)}
                </div>
                <div class="util-row">
                  <div class="util-bar" title="${item.utilizationPct}% of package used">
                    <div class="util-bar-fill" style="width: ${Math.min(100, item.utilizationPct)}%"></div>
                  </div>
                  <span class="util-text">${item.utilizationPct}% of package used</span>
                </div>
                <div class="meal-chips-row">${dinnerChips}</div>
              </div>
              <div class="grocery-price-col">
                <div class="grocery-line-price">${formatMoney(item.lineCost)}</div>
                ${item.packagesNeeded > 1 ? `<div class="grocery-unit-price">${formatMoney(item.packagePrice)} ea</div>` : ''}
              </div>
            </label>
          `;
        })
        .join('');

      html += `
        <div class="aisle-group">
          <div class="aisle-group-title">
            <span>${escapeHtml(aisle)} (${items.length})</span>
            <span>${formatMoney(aisleCost)}</span>
          </div>
          <div class="aisle-items">${rowsHtml}</div>
        </div>
      `;
    }

    container.innerHTML = html;
  }

  function renderPlan(plan, params) {
    renderSummary(plan, params);
    renderMeals(plan);
    renderGroceryList(plan);
  }

  // ==================== SHARE LINK & EXPORT ====================
  function utf8ToBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToUtf8(b64) {
    let str = b64.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    const bin = atob(str);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  async function shareCurrentPlan() {
    if (!state.currentPlan) return;
    const params = readParams();
    const payload = {
      v: 1,
      params: {
        dailyMacros: params.dailyMacros,
        dinnerSharePct: params.dinnerSharePct,
        dinnerMacros: params.dinnerMacros,
        weeklyBudget: params.weeklyBudget,
        mealCount: state.currentPlan.meals.length,
        servings: params.servings
      },
      plan: state.currentPlan
    };

    try {
      const encoded = utf8ToBase64Url(JSON.stringify(payload));
      const baseUrl = window.location.href.split('#')[0];
      const shareUrl = `${baseUrl}#plan=${encoded}`;

      // Try native mobile share sheet first if available
      if (navigator.share) {
        try {
          await navigator.share({
            title: `This Week's Dinner Plan (${state.currentPlan.meals.length} Dinners)`,
            text: `Here is our weekly dinner plan & grocery list (${formatMoney(computeLiveTotals(state.currentPlan).remainingCost)} est.):`,
            url: shareUrl
          });
          showToast('Shared dinner plan!');
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      // Fallback: copy link to clipboard
      await copyText(shareUrl);
      showToast('Shareable plan link copied! Text it to open on any phone.');
    } catch (err) {
      showToast('Could not create share link. Try Copy List & Recipes instead.');
    }
  }

  function tryLoadSharedPlanFromHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#plan=')) return false;
    try {
      const encoded = hash.slice('#plan='.length);
      const decoded = JSON.parse(base64UrlToUtf8(encoded));
      if (!decoded || !decoded.plan || !Array.isArray(decoded.plan.meals)) return false;

      const p = decoded.params || {};
      if (p.dailyMacros) {
        $('dailyProtein').value = p.dailyMacros.protein;
        $('dailyCarbs').value = p.dailyMacros.carbs;
        $('dailyFat').value = p.dailyMacros.fat;
      }
      if (p.dinnerSharePct) $('dinnerShareSlider').value = p.dinnerSharePct;
      if (p.weeklyBudget) $('weeklyBudget').value = p.weeklyBudget;
      if (p.mealCount) setMealCount(p.mealCount);
      if (p.servings) $('servingsSelect').value = p.servings;
      updateMacroPreviewUI();

      decoded.plan.sharedBannerNote =
        'Viewing a shared dinner plan — check off items at the grocery store or adjust settings to build a new week.';
      applyNewPlan(decoded.plan, readParams(), false);
      return true;
    } catch (_) {
      return false;
    }
  }

  function buildGroceryText(plan) {
    const live = computeLiveTotals(plan);
    const lines = [
      `WEEKLY DINNER SHOPPING LIST (${plan.meals.length} Dinners — Est. ${formatMoney(live.remainingCost)})`,
      ''
    ];
    const grouped = new Map();
    for (const item of plan.groceryList) {
      if (state.checkedGroceryIds.has(item.id)) continue;
      if (!grouped.has(item.aisle)) grouped.set(item.aisle, []);
      grouped.get(item.aisle).push(item);
    }
    for (const [aisle, items] of grouped.entries()) {
      lines.push(`## ${aisle}`);
      for (const i of items) {
        const dinners = (i.mealIndices || []).map((x) => `D${x + 1}`).join(', ');
        lines.push(`- [ ] ${i.name} — ${i.packagesNeeded} x ${i.packageLabel} (${formatMoney(i.lineCost)}) [${dinners}]`);
      }
      lines.push('');
    }
    return lines.join('\n');
  }

  function buildFullMarkdown(plan) {
    const params = readParams();
    const live = computeLiveTotals(plan);
    const lines = [
      `# Weekly Dinner Plan (${plan.meals.length} Dinners)`,
      '',
      `- **Dinner Macro Target:** ${params.dinnerMacros.protein}g P / ${params.dinnerMacros.carbs}g C / ${params.dinnerMacros.fat}g F (${params.dinnerMacros.calories} kcal)`,
      `- **Estimated Grocery Total:** ${formatMoney(live.remainingCost)} (Budget: ${formatMoney(params.weeklyBudget)})`,
      `- **Ingredient Reuse:** ${plan.summary.sharedIngredientCount} shared ingredients (${plan.summary.avgUtilization}% avg package use)`,
      '',
      '---',
      '',
      buildGroceryText(plan),
      '---',
      '',
      '# Dinner Recipes & Cooking Instructions',
      ''
    ];

    plan.meals.forEach((meal, idx) => {
      lines.push(`## Dinner ${idx + 1}: ${meal.name}`);
      lines.push(`*${meal.cuisine} • ${meal.prepMinutes + meal.cookMinutes} min • ${meal.macrosPerServing.protein}g P / ${meal.macrosPerServing.carbs}g C / ${meal.macrosPerServing.fat}g F (${meal.macrosPerServing.calories} kcal/serving)*`);
      lines.push('');
      lines.push('**Ingredients:**');
      meal.ingredients.forEach((ing) => {
        lines.push(`- ${ing.name}: ${ing.quantityLabel}${ing.prep ? ` (${ing.prep})` : ''}`);
      });
      if (meal.pantrySeasonings && meal.pantrySeasonings.length) {
        lines.push(`- *Pantry seasonings:* ${meal.pantrySeasonings.join(', ')}`);
      }
      lines.push('');
      lines.push('**Instructions:**');
      (meal.instructions || []).forEach((step, sIdx) => {
        lines.push(`${sIdx + 1}. ${step}`);
      });
      lines.push('');
    });

    return lines.join('\n');
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
  }

  function downloadMarkdown(filename, content) {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ==================== EVENT WIRING ====================
  function bindEvents() {
    // Live macro preview updates
    ['dailyProtein', 'dailyCarbs', 'dailyFat', 'dinnerShareSlider', 'weeklyBudget'].forEach((id) => {
      $(id).addEventListener('input', updateMacroPreviewUI);
    });

    // Share presets
    document.querySelectorAll('[data-share]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('dinnerShareSlider').value = btn.dataset.share;
        updateMacroPreviewUI();
      });
    });

    // Budget presets
    document.querySelectorAll('[data-budget]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('weeklyBudget').value = btn.dataset.budget;
        updateMacroPreviewUI();
      });
    });

    // Meal count picker
    document.querySelectorAll('#mealCountPicker .count-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setMealCount(Number(btn.dataset.count));
      });
    });

    // Engine mode switcher
    $('modeHeuristicBtn').addEventListener('click', () => setMode('heuristic'));
    $('modeGeminiBtn').addEventListener('click', () => setMode('gemini'));

    // Gemini key visibility, persistence, test, clear
    $('toggleKeyVisBtn').addEventListener('click', () => {
      const input = $('geminiApiKey');
      const isPwd = input.type === 'password';
      input.type = isPwd ? 'text' : 'password';
      $('toggleKeyVisBtn').textContent = isPwd ? 'Hide' : 'Show';
    });

    $('geminiApiKey').addEventListener('change', persistGeminiKey);
    $('rememberKeyToggle').addEventListener('change', persistGeminiKey);

    $('clearKeyBtn').addEventListener('click', () => {
      $('geminiApiKey').value = '';
      try { localStorage.removeItem(STORAGE_GEMINI_KEY); } catch (_) {}
      $('keyStatusMsg').textContent = 'API key cleared from this browser.';
      $('keyStatusMsg').className = 'key-status';
    });

    $('testKeyBtn').addEventListener('click', async () => {
      const status = $('keyStatusMsg');
      status.textContent = 'Testing Gemini key...';
      status.className = 'key-status';
      const apiKey = $('geminiApiKey').value;
      const selectEl = $('geminiModelSelect');
      try {
        // Refresh available models for this key so future deprecations never break the dropdown
        const liveModels = await global.DinnerPlannerGemini.listAvailableModels(apiKey);
        if (liveModels && liveModels.length > 0) {
          const prevVal = selectEl.value;
          const preferred =
            liveModels.find((m) => m.id === prevVal) ||
            liveModels.find((m) => m.id === 'gemini-3.5-flash-lite') ||
            liveModels.find((m) => /flash-lite/i.test(m.id)) ||
            liveModels.find((m) => /flash/i.test(m.id)) ||
            liveModels[0];
          selectEl.innerHTML = liveModels
            .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)}${m.displayName && m.displayName !== m.id ? ` (${escapeHtml(m.displayName)})` : ''}</option>`)
            .join('');
          selectEl.value = preferred.id;
        }

        const result = await global.DinnerPlannerGemini.testGeminiKey(apiKey, selectEl.value);
        if (result && result.resolvedModel && result.resolvedModel !== selectEl.value) {
          const exists = Array.from(selectEl.options).some((o) => o.value === result.resolvedModel);
          if (!exists) {
            const opt = document.createElement('option');
            opt.value = result.resolvedModel;
            opt.textContent = result.resolvedModel;
            selectEl.prepend(opt);
          }
          selectEl.value = result.resolvedModel;
        }
        persistGeminiKey();
        saveSettings();
        const provider = (result && result.provider) || 'Gemini';
        status.textContent = `Verified (${provider} • ${selectEl.value})! Ready to generate.`;
        status.className = 'key-status key-status--ok';
      } catch (err) {
        status.textContent = `Key error: ${err.message || err}`;
        status.className = 'key-status key-status--err';
      }
    });

    // Form submit & shuffle
    $('plannerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      buildPlan({ isShuffle: false });
    });

    $('shuffleBtn').addEventListener('click', () => {
      buildPlan({ isShuffle: true });
    });

    // View tabs (Dinners / Shopping List / Side-by-Side)
    document.querySelectorAll('.view-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        state.currentView = view;
        document.querySelectorAll('.view-tab').forEach((b) => {
          const active = b.dataset.view === view;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        const split = $('resultsSplit');
        split.className = `results-split view-${view}`;
      });
    });

    // Collapse / Expand all cooking instructions
    $('toggleAllInstructionsBtn').addEventListener('click', () => {
      if (!state.currentPlan) return;
      state.allInstructionsCollapsed = !state.allInstructionsCollapsed;
      state.collapsedMealIndices = new Set();
      if (state.allInstructionsCollapsed) {
        state.currentPlan.meals.forEach((_, i) => state.collapsedMealIndices.add(i));
      }
      $('toggleAllInstructionsBtn').textContent = state.allInstructionsCollapsed
        ? 'Expand All Steps'
        : 'Collapse All Steps';
      renderMeals(state.currentPlan);
    });

    // Meal card delegated actions: Lock, Swap, Toggle Steps
    $('mealsList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn || !state.currentPlan) return;
      const action = btn.dataset.action;
      const slot = Number(btn.dataset.slot);
      const meal = state.currentPlan.meals[slot];
      if (!meal) return;

      if (action === 'lock') {
        if (state.lockedRecipeIds.has(meal.recipeId)) {
          state.lockedRecipeIds.delete(meal.recipeId);
        } else {
          state.lockedRecipeIds.add(meal.recipeId);
        }
        renderMeals(state.currentPlan);
      } else if (action === 'swap' && state.currentPlan.source === 'heuristic') {
        state.swapHistoryBySlot[slot] = state.swapHistoryBySlot[slot] || [];
        state.swapHistoryBySlot[slot].push(meal.recipeId);
        const params = readParams();
        let nextPlan = global.DinnerPlannerEngine.swapSingleMeal(
          state.currentPlan,
          slot,
          { ...params, excludeRecipeIds: state.swapHistoryBySlot[slot] }
        );
        // If exhausted alternatives, reset slot history and try again
        if (nextPlan === state.currentPlan && state.swapHistoryBySlot[slot].length > 1) {
          state.swapHistoryBySlot[slot] = [meal.recipeId];
          nextPlan = global.DinnerPlannerEngine.swapSingleMeal(
            state.currentPlan,
            slot,
            { ...params, excludeRecipeIds: state.swapHistoryBySlot[slot] }
          );
        }
        state.lockedRecipeIds.delete(meal.recipeId);
        applyNewPlan(nextPlan, params, false);
        showToast(`Swapped Dinner ${slot + 1} for ${nextPlan.meals[slot].name}`);
      } else if (action === 'toggle-steps') {
        if (state.collapsedMealIndices.has(slot)) {
          state.collapsedMealIndices.delete(slot);
        } else {
          state.collapsedMealIndices.add(slot);
        }
        renderMeals(state.currentPlan);
      }
    });

    // Grocery checkboxes (live cost recalculation)
    $('groceryListContainer').addEventListener('change', (e) => {
      const cb = e.target.closest('.grocery-check');
      if (!cb || !state.currentPlan) return;
      const id = cb.dataset.groceryId;
      if (cb.checked) {
        state.checkedGroceryIds.add(id);
      } else {
        state.checkedGroceryIds.delete(id);
      }
      renderSummary(state.currentPlan, readParams());
      renderGroceryList(state.currentPlan);
    });

    $('resetChecksBtn').addEventListener('click', () => {
      if (!state.currentPlan) return;
      state.checkedGroceryIds = new Set();
      renderSummary(state.currentPlan, readParams());
      renderGroceryList(state.currentPlan);
      showToast('Grocery checkmarks reset.');
    });

    // Copy / Export / Share / Print
    $('copyGroceriesBtn').addEventListener('click', async () => {
      if (!state.currentPlan) return;
      await copyText(buildGroceryText(state.currentPlan));
      showToast('Shopping list copied to clipboard!');
    });

    $('copyPlanBtn').addEventListener('click', async () => {
      if (!state.currentPlan) return;
      await copyText(buildFullMarkdown(state.currentPlan));
      showToast('Full dinner plan, recipes & list copied!');
    });

    $('exportMdBtn').addEventListener('click', () => {
      if (!state.currentPlan) return;
      downloadMarkdown('weekly-dinner-plan.md', buildFullMarkdown(state.currentPlan));
      showToast('Downloaded weekly-dinner-plan.md');
    });

    $('sharePlanBtn').addEventListener('click', shareCurrentPlan);
    $('printBtn').addEventListener('click', () => window.print());
  }

  // ==================== INIT ====================
  function init() {
    loadSettings();
    updateMacroPreviewUI();
    bindEvents();

    // Default to Side-by-Side on wide desktop screens for immediate visibility of meals + list
    if (window.innerWidth >= 1180) {
      const bothTab = document.querySelector('.view-tab[data-view="both"]');
      if (bothTab) bothTab.click();
    }

    // If opened from a shared phone link (#plan=...), load that exact plan!
    if (!tryLoadSharedPlanFromHash()) {
      // Otherwise build an instant initial plan using the Built-in Heuristic Engine
      const savedMode = state.mode;
      if (savedMode === 'gemini' && !($('geminiApiKey').value || '').trim()) {
        setMode('heuristic');
      }
      const prevMode = state.mode;
      // Always boot instantly with heuristic on first open so the screen is immediately populated (without spending Gemini quota unprompted)
      state.mode = 'heuristic';
      buildPlan({ isShuffle: false });
      setMode(prevMode);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
