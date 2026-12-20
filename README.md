# DinnerCraft — Weekly Dinner Macro & Budget Planner

A zero-build static web app (ready for GitHub Pages) that takes your **daily Protein, Carbs, and Fat targets**, your **weekly grocery budget**, and **how many dinners** you want to cook, and outputs:

- **Dinners-only meal plans** (never breakfast or lunch) scaled to hit your macro targets
- **Step-by-step cooking instructions** for every dinner
- **Smart ingredient reuse** so extra ingredients from one dinner (like a 2 lb pack of chicken, a bag of broccoli, spinach, bell peppers, broth, or rice) are finished in other dinners instead of wasted
- **Consolidated shopping list** grouped by grocery aisle with store package sizes, utilization %, reuse tags, and interactive "Already Have" checkboxes that deduct from your bill live
- **Two planning engines**:
  - **Built-in Heuristic Engine** (instant, free, offline across 30 curated dinner recipes)
  - **Gemini AI Chef Mode** (uses your own Gemini API budget via Bring-Your-Own-Key to invent fresh, heuristic, ingredient-reusing dinners with structured JSON output)

---

## Deploying to GitHub Pages (Private Repo + Phone Access)

No build tools (`npm`, webpack, etc.) are required—everything is pure static HTML, CSS, and JavaScript.

1. Create a **Private** repository on GitHub (e.g. `dinner-planner`).
2. Push all files from this folder to the `main` branch.
3. In your GitHub repository, go to **Settings → Pages**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
   - Click **Save**.
4. Wait ~1 minute for GitHub to publish your URL (`https://<your-username>.github.io/dinner-planner/`).

> **Important Note on Private Repos & GitHub Pages:**
> - Publishing GitHub Pages from a **private repository** requires GitHub Pro, Team, or Enterprise. (On GitHub Free, a repo must be public to use GitHub Pages.)
> - On GitHub Pro/Team, the repo code is private, while the published Pages URL is reachable from any phone browser without signing into GitHub.
> - **Your Gemini API key is NEVER stored in the repository or published files.** It stays strictly in `localStorage` on devices where you explicitly enter it, so no one visiting the URL can spend your Gemini API budget.
> - *(Optional)* If you ever want a login gate in front of the website itself for free, you can host this same private repo on **Cloudflare Pages** with **Cloudflare Access** (free for up to 50 users) restricted to just your and your wife's email addresses.

---

## How Your Wife Can Use It From Her Phone

### Option 1: One-Tap Share Plan Link (Fastest — No Setup Required)
1. Build the week's dinner plan (with Built-in Heuristic or Gemini AI Chef).
2. Tap **Share Plan** in the top bar and text/message her the link.
3. When she opens the link on her phone, she immediately sees the **exact week's dinners, step-by-step cooking instructions, and interactive shopping list**—even without entering a Gemini API key.

### Option 2: Add to Phone Home Screen (Full Access)
1. Open your GitHub Pages URL in **Safari (iPhone)** or **Chrome (Android)**.
2. Tap **Share → Add to Home Screen** (iPhone) or **Menu → Add to Home Screen** (Android) so it opens like a native app.
3. She can use the Built-in Heuristic Engine immediately, or paste your Gemini API key once in **Section 4 → Gemini AI Chef** (saved only in her phone's browser) to generate AI plans from her phone too.

---

## Local Usage
You can also double-click `index.html` directly on your computer—all scripts are loaded without ES module CORS issues so it works straight from `file://` as well as HTTPS.
