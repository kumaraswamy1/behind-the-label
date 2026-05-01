# 🏷️ LabelCheck

**Read labels. Choose smarter.**

LabelCheck is a nutrition comparison tool that lets you search or scan up to 3 food products and compare their labels side-by-side — sugar, fat, protein, calories, Nutri-Score, NOVA group, and more — so you can make informed choices without squinting at packaging in the grocery aisle.

---

## 🤔 The Problem

Every packaged food product carries a nutrition label, but comparing two (or three) products in the real world is painful:

- **Labels are in different formats** — one product lists per 100g, another per serving, another per "portion"
- **You can't hold 3 boxes side-by-side** in a store and mentally calculate which has less sugar
- **Marketing is misleading** — "low fat" products often compensate with extra sugar, and "natural" means nothing legally
- **Existing tools are clunky** — most require creating accounts, installing apps, or navigating bloated interfaces

**LabelCheck solves this by normalising all nutrition data to per-100g values and presenting a clean, instant side-by-side comparison** — accessible from any browser, no signup required.

---

## ✨ Features

### 🔍 Smart Product Search
- Debounced, responsive search powered by the [Open Food Facts](https://world.openfoodfacts.org) database (2.5M+ products)
- Real-time dropdown with product images, brand names, and barcodes
- Stale request cancellation via `AbortController` — no outdated results flickering in
- Search history chips for quick re-searches

### 📷 Barcode Scanner
- Built-in camera-based barcode scanner using `html5-qrcode`
- Scan a product's barcode directly from your phone camera
- Instant lookup against Open Food Facts database

### ⚖️ Side-by-Side Comparison
- Compare up to **3 products** simultaneously
- Full **nutrition breakdown table** with per-100g values for:
  - Calories (kcal)
  - Fat, Saturated Fat
  - Carbohydrates, Sugars
  - Fiber, Protein, Sodium
- **Best-in-class highlighting** — the healthiest value in each row gets a ✅

### 📊 Visual Charts
- **Radar chart** ("At a Glance") overlays all products' nutrient values as coloured polygons on a shared axis
- Each nutrient is **scaled relative to the highest value** among the products — the larger the area, the higher the values
- Instantly see which product dominates in protein, which has the most sugar, etc.
- Hover on the chart for exact values
- Responsive, dark-mode aware

### 📱 Product Detail Modal
- Tap any product card to see full details:
  - Ingredients list, allergens, traces
  - Nutri-Score grade with explanation
  - NOVA food processing group with explanation
  - Full-size product image

### 🏆 AI-Style Verdict ("Our Take")
- Automatic insight generation comparing sugar, protein, fat, and calories
- Each insight rendered as a scannable card with emoji + one-liner
- When products are nutritionally similar, it tells you honestly

### 🏅 Nutri-Score & NOVA Group
- **Nutri-Score** (A to E) — A European grading system that rates overall nutritional quality per 100g. It weighs negative factors (calories, sugar, saturated fat, sodium) against positive ones (fiber, protein, fruit/vegetable content). **A = best, E = worst**.
- **NOVA group** (1 to 4) — Classifies food by processing level:
  - **1** — Unprocessed or minimally processed (fruits, eggs, plain rice)
  - **2** — Processed culinary ingredients (oils, butter, sugar)
  - **3** — Processed foods (canned vegetables, cheese, cured meats)
  - **4** — Ultra-processed (soft drinks, instant noodles, packaged snacks)
- Both scores are shown on product cards (hover for details) and explained in the product detail modal

### 🔗 Shareable Comparisons
- Every comparison generates a unique URL with product barcodes
- Click "Share" to copy the link — send it to a friend, paste it in a chat
- Opening a shared link auto-loads the exact same comparison

### 🎨 Design & UX
- **Dark/Light mode** with system-aware toggle
- **Glassmorphism** aesthetics: blurred backgrounds, gradient orbs, smooth animations
- **Fully responsive**: works on phones (320px) through desktops (1440px+)
- **Keyboard shortcuts**: Press `/` from anywhere to jump to search
- Skeleton loading states during URL hydration
- Toast notifications for errors and actions

---

## 🛡️ Quality & Security

| Area | What We Did |
|------|------------|
| **Stability** | AbortController cancels stale requests; double-click guards prevent duplicate fetches; ErrorBoundary catches component crashes |
| **Input Validation** | URL barcodes validated as numeric-only; search queries sanitised; product names HTML-escaped |
| **Accessibility** | ARIA labels on all interactive elements; keyboard navigation (Tab, Enter, Space); `role="dialog"` on modals; focus trapping; `lang="en"` on HTML |
| **Privacy** | `referrerPolicy="no-referrer"` on all external images; no tracking; no accounts; no cookies beyond localStorage for theme/history |
| **Performance** | In-memory request cache; rate limiting; request queue; lazy image loading; debounced search |

---

## 🏗️ Architecture

```
src/
├── App.tsx                  # Main layout, URL hydration, routing
├── SearchBox.tsx            # Debounced search with dropdown
├── SearchHistory.tsx        # Recent search chips
├── ProductCard.tsx          # Product summary card
├── ProductModal.tsx         # Full product detail modal
├── ComparisonTable.tsx      # Nutrient comparison table
├── NutrientRadarChart.tsx   # Radar chart visualisation
├── Verdict.tsx              # "Our Take" insight cards
├── verdictGenerator.ts      # Insight generation logic
├── BarcodeScannerModal.tsx  # Camera barcode scanner
├── ShareButton.tsx          # Copy-to-clipboard share
├── ThemeToggle.tsx          # Dark/light mode switch
├── ErrorBoundary.tsx        # React error boundary
├── Skeletons.tsx            # Loading placeholder components
├── NutriScoreBadge.tsx      # Nutri-Score/NOVA badge
├── api.ts                   # Open Food Facts API client
├── cache.ts                 # In-memory TTL cache
├── requestQueue.ts          # Rate-limited request queue
├── store.ts                 # Zustand global state
├── types.ts                 # TypeScript types & nutrient metadata
├── constants.ts             # App-wide constants
├── nutrientUtils.ts         # Nutrient formatting & comparison
├── nutrientUtils.test.ts    # Unit tests
├── useDebounce.ts           # Custom debounce hook
├── index.css                # Global styles, scrollbar, theme
├── main.tsx                 # React entry point
└── vite-env.d.ts            # Vite type declarations
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 3 |
| State | Zustand (persisted to localStorage) |
| Charts | Recharts |
| Scanner | html5-qrcode |
| Notifications | react-hot-toast |
| Testing | Vitest + Testing Library |
| Data | [Open Food Facts API](https://world.openfoodfacts.org) (free, open-source, community-driven) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd tidal-perseverance

# Install dependencies
npm install

# Start development server
npm run dev
```

Open **http://localhost:5173** in your browser.

### Available Scripts

```bash
npm run dev       # Start dev server with HMR
npm run build     # Type-check + production build
npm run preview   # Preview production build
npm test          # Run unit tests
npm run test:watch # Run tests in watch mode
```

---

## 🎯 Use Cases

### 1. Grocery Shopping
> *"Is Brand A's granola actually healthier than Brand B's?"*

Search both products, compare sugar/fat/protein side-by-side, and get an instant verdict — right from your phone in the store aisle.

### 2. Diet Planning
> *"I'm tracking my macros — which yogurt has the best protein-to-calorie ratio?"*

Add up to 3 yogurt brands, check the radar chart for a visual overview, and pick the winner.

### 3. Allergy & Ingredient Awareness
> *"Does this contain soy? What about traces of nuts?"*

Tap any product card to see the full ingredient list, allergens, and traces in the detail modal.

### 4. Health Education
> *"My nutritionist told me to reduce sodium — which bread has less?"*

The comparison table highlights the healthiest option per nutrient with a ✅, making it instantly scannable.

### 5. Sharing & Discussion
> *"Look at how much sugar is in that 'healthy' cereal!"*

Hit Share, send the link to your group chat — they'll see the exact same comparison without needing to search again.

---

## 📊 Data Source

All product data comes from **[Open Food Facts](https://world.openfoodfacts.org)** — an open-source, community-driven database with **2.5 million+ products** from around the world.

- **Free & open**: No API keys, no rate limits, no account needed
- **Community-verified**: Data is contributed and verified by volunteers
- **Global**: Products from 180+ countries
- **Standardised**: All nutrition values normalised to per-100g

---

## 📝 License

This project is private. Data is provided by Open Food Facts under the [Open Database License (ODbL)](https://opendatacommons.org/licenses/odbl/1-0/).
