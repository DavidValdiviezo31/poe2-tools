# PoE2 Tools

**English** · [Español](README.es.md)

PoE2 Tools includes a weapon DPS calculator, an item comparator and a gear simulator with set comparison and a currency converter for Path of Exile 2. You can use the interface in English or Spanish and paste item text in either language.

[PoE2 Tools](https://davidvaldiviezo31.github.io/poe2-tools/) · [DPS](https://davidvaldiviezo31.github.io/poe2-tools/dps-calc/) · [Items](https://davidvaldiviezo31.github.io/poe2-tools/items/) · [Sets](https://davidvaldiviezo31.github.io/poe2-tools/sets/) · [Currency](https://davidvaldiviezo31.github.io/poe2-tools/currency/) · [Original calculator](https://marantle.github.io/poe2-item-dps/) · [Original source](https://github.com/Marantle/poe2-item-dps)

## Changelog

### 0.5.2 · 2027-01-01 · Currency and layout review

- Preserve exchange settings within the browser tab, display small rate differences and keep long values readable on narrow screens.
- Keep the amount controls stable on focus, improve contrast over the background and restore navigation focus when resizing.

### 0.5.1 · 2027-01-01 · Navigation and currency interface

- Use the mobile tool menu and open each guide beside its page title. The footer displays the package version and repository link.
- Choose a quick amount, reverse the exchange and copy the result. The converter shows quote details and a separate volume for each currency.
- Shorter headers, translucent panels and animated focus states improve readability across the tools. Motion follows the browser's reduced-motion preference.

### 0.5.0 · 2027-01-01 · Currency converter

- Convert currencies within a league, reverse the exchange and review the observation date, trading volume and low-volume warnings.
- Keep the last valid quote after a request failure and enter a manual rate when needed.
- Keep incomplete DPS warnings visible in Sets and detect saved-set changes from another tab.

### 0.4.1 · 2027-01-01 · Set comparison review

- Expand a stat to compare contributions by slot, including changes that cancel each other out. **Only changes** filters individual effects and sources.
- Compare active weapon effects and flask rolls across languages. Edit a piece directly from the comparison and keep the selected set on reload.

### 0.4.0 · 2027-01-01 · Set comparison

- Copy A to B or load two saved sets. Each set keeps its own weapons, active pair and character settings.
- Compare gear bonuses, DPS by hand, requirements, charm capacity, effects and equipment by slot. Expand a stat to see its sources.

### 0.3.4 · 2027-01-01 · Gear simulator review

- Count paired attributes and resistances, respect weapon restrictions and include extra charm slots from active equipment.
- Paste onto a focused slot, open the editor from a conflict and inspect available values alongside targets.
- Validate character settings and saved sets, and protect the current equipment from late file imports.

### 0.3.3 · 2027-01-01 · Weapon pair switching

- Weapon pair indicators now update in the same frame as the weapons. Selecting the active pair skips redundant updates.

### 0.3.2 · 2027-01-01 · Equipment details

- Equipment borders reflect item rarity. Hover over an equipped item or focus it with the keyboard to see its stats, requirements, modifiers and weapon DPS.

### 0.3.1 · 2027-01-01 · Weapon pair layout

- The active pair occupies the large inner slots. Switching pairs moves the alternate weapons into those slots and the previous pair to the smaller outer slots.

### 0.3.0 · 2027-01-01 · Gear simulator

- Build one loadout with 17 slots, two selectable weapon pairs and a shared equipment board.
- Inspect gear bonuses, individual weapon DPS, requirements and conditional effects. Check attribute and resistance targets.
- Send items from Items, save named sets and import or export JSON files.

### 0.2.4 · 2026-12-31 · Modifier comparison

- Compare flask recovery, duration, current charges, capacity and charges per use in English and Spanish.
- Align effects with matching wording, units, conditions and scope even when their rolls differ. Show changes in the order the numbers appear.
- Use the actual roll from advanced item text and preserve the original line for inspection.

### 0.2.3 · 2026-12-31 · Same-class comparisons

- Compare items of the same class across languages. Both previews stay available when the classes differ.

### 0.2.2 · 2026-12-31 · Stable item previews and DPS results

- Item cards and DPS results now reserve space for artwork and show a loading placeholder until the image is decoded. Missing or slow images fall back to a category icon after at most four seconds.
- Added localized rarity badges, item level and quality, and a reveal animation that respects reduced motion preferences.
- Refined the DPS summary and contained tall weapon artwork within its frame.

### 0.2.1 · 2026-12-31 · Item previews and comparison filters

- Added base artwork, rarity colors and compact item previews. Select **Edit** to reopen the text.
- Added filters for gains, losses and other changes, with matching colors for damage and resistance stats.
- Matched inferred elemental ranges to their labelled equivalents and excluded global modifiers from elemental damage inference.

### 0.2.0 · 2026-12-31 · Item comparison

- Compare items A and B across languages, pin A, swap the two items and filter for changes.
- Compare total and per-type DPS for weapons, including damage ranges, attack speed and critical chance.
- Enter a price for B to calculate the cost per 10 DPS gained or per resistance point gained.

### 0.1.0 · 2026-12-31 · Navigation and item reading

- **Navigation.** The new home page at `/poe2-tools/` links to dedicated DPS and Items pages. Each tool keeps its own draft for the browser session.
- **Item reader.** Groups properties, requirements and modifiers in English and Spanish. It preserves the original text and distinguishes missing values from zero. You can send a weapon from DPS to reference slot A in Items.
- **DPS and history.** Improved elemental damage detection and decimal range parsing. History holds up to 25 weapons, skips duplicates and lets you undo a deletion.
- **Interface.** The page width stays stable when the scrollbar appears. Switching languages reuses the existing history rows and damage bars.
- **Performance.** Draft edits are saved in batches and images adapt to the screen. GitHub Actions runs tests and type checks in parallel before building the site.

### 0.0.1 · 2026-12-30 · DPS calculator

- Migrated to Astro and Tailwind CSS with physical, elemental and chaos DPS calculations, weapon validation and local history.
- Added a language selector and support for English and Spanish item stats. The interface language is independent of the language used in the game.
- Published to GitHub Pages with asset paths that include the repository subdirectory.

## Local development

The project uses Astro 7, TypeScript in strict mode and Tailwind CSS 4 with the Vite plugin. It requires Node.js 22.23.4 or later and pnpm 12.31.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The server starts in the background. Open the [local site](http://localhost:4321/poe2-tools/) in your browser. If Astro selects a different port, run `pnpm astro dev status` to find the address.

| Command | Purpose |
| --- | --- |
| `pnpm astro dev status` | Check the server status |
| `pnpm astro dev logs` | Read the logs |
| `pnpm astro dev stop` | Stop the server |
| `pnpm check` | Check Astro and TypeScript files |
| `pnpm lint` | Check JavaScript, TypeScript and Astro with ESLint and Neostandard |
| `pnpm lint:fix` | Apply automatic ESLint fixes |
| `pnpm update:bases` | Refresh the bilingual base image catalog from PoE2DB |
| `pnpm test` | Run the item reader, comparison and DPS tests |
| `pnpm build` | Generate the static site in `dist/` |
| `pnpm preview` | Preview the build locally |

The home page is in `src/pages/index.astro`, the calculator in `src/pages/dps-calc/index.astro` and the comparator in `src/pages/items/index.astro`. Routes are defined in `src/lib/routes.ts`. The tools share the header, navigation and help layout in `src/layouts/Layout.astro`. The color palette and typography are defined in `src/styles/global.css`.

## Using DPS

1. Choose **English** or **Español** in the header. The site defaults to English and remembers your choice in the browser.
2. Hover over a weapon in Path of Exile 2 and press Ctrl+C. Use **Paste** or Ctrl+V to enter the full text in **Weapon stats**. You can also use **Example**.
3. Select **Calculate DPS** or press Ctrl+Enter (⌘+Enter on Mac). Select a **History** entry to restore the weapon text and damage breakdown.

**Clear** resets the form and result. The **×** next to a weapon removes that entry. **Undo** restores it until the next history change. **Clear history** removes all saved calculations after confirmation.

If you calculate the same weapon again, the calculator displays the result and tells you the weapon is already in your history. It compares the full item text while ignoring differences in capitalization, spacing and blank lines. Weapons with the same name and different stats are saved separately.

## Comparing items

1. In [Items](http://localhost:4321/poe2-tools/items/), paste a reference item into A and select **Inspect A**. You can also send a weapon from DPS with **Open in Items**. Replacing A requires confirmation and preserves B.
2. Paste an item of the same class into B and select **Inspect B**. You can mix English and Spanish or use Ctrl+Enter (⌘+Enter on Mac) in either field.
3. Select **Pin A** to try other candidates. Unpin A to swap the items. Clear **Only changes** to see all stats.

The comparison in `src/lib/comparison.ts` calculates B minus A. It displays percentage points for percentage stats and skips relative changes when A is zero. An absent value appears as **No data**. For two weapons, it uses `calculateItem` to compare DPS. If a weapon lacks attack speed or damage, its other stats remain available.

When B improves total DPS or a comparable resistance, expand **Upgrade cost** and enter its price and currency. The estimate uses the price of B and the gain over A. It resets when you change B.

For effects without a known stat identifier, the comparator matches the wording within the same language and compares the numeric values in order. A change such as `+5 pp / +1 / +2` refers to three values in the same line. Different conditions, units and scopes stay separate.

Each slot keeps its text and inspection state in `sessionStorage` for the browser session. Restoring a calculation recomputes DPS without adding a history entry.

The reader in `src/lib/item.ts` detects the language from `Item Class` or `Clase de objeto`. It preserves the original lines and assigns shared identifiers to recognized fields. You can inspect unknown item classes. Missing properties and zero values are distinct.

The [PoE2DB item catalog](https://poe2db.tw/us/Items) supplies base names and artwork. The app matches names locally against `src/data/item-bases.json` and requests only the matching image from the PoE2DB CDN. Unknown bases and failed image requests use a category icon. The catalog is loaded on demand and can be refreshed independently of the build.

The module `src/lib/item-text/fields.ts` parses individual fields, including inline requirements and modifiers with roll ranges. Unrecognized fields retain their text for display and comparison.

## Gear simulator and set comparison

Open [Sets](https://davidvaldiviezo31.github.io/poe2-tools/sets/) and select an equipment slot. Paste an item and choose **Equip** or press Ctrl+Enter. You can also paste on a focused slot to open the editor or use **Open in Sets** in Items and choose a destination. **Example set** fills an empty board.

Select I or II above either hand to switch weapon pairs. The large inner slots show the active pair. The smaller outer slots hold the alternate pair. A quiver needs a bow and the belt determines the available charm slots. Conflicting items remain visible and are excluded from the totals. Select a total to see each contribution.

**Character settings** checks level and base attributes against the highest equipped requirements. Resistance targets are measured against gear contributions. Local modifiers and triggered effects appear separately. The simulator calculates weapon DPS per hand.

Choose **Set A** or **Set B** to edit a loadout. **Copy A to B** duplicates the equipment and profile and selects B. In **Saved sets**, choose **Load A** or **Load B** next to each saved name. The browser keeps both drafts independently. Import, export and clear apply to the selected set.

**Compare sets** shows B minus A. Resistance differences use percentage points. If a weapon lacks DPS data, the comparison displays a dash for the difference. Expand a stat to see each slot's contribution and use **Only changes** to hide matching rows. Select a piece under **Equipment by slot** to edit it in A or B. The comparison in `src/lib/gear-comparison.ts` uses the results of the simulator in `src/lib/gear.ts`.

## Currency converter

In [Currency](https://davidvaldiviezo31.github.io/poe2-tools/currency/), choose a league and a pair. Enter an amount with a decimal point or comma. Swapping the pair uses the result as the new amount. The rate divides the source price in Divine Orbs by the target price. If a quote is missing, enable **Manual rate** and enter the number of target units per source unit.

Requests and caching live in `src/lib/economy/client.ts`. Validation and calculations live in `src/lib/economy/data.ts`. The browser shares data across tabs, waits at least five minutes between requests for the same file and shows the last valid observation date after a failed refresh. Prices are estimates based on completed trades. [Price data from POE 2 Economy](https://poe2economy.com/) · [Documentation](https://poe2economy.com/developers/)

To use a shared cache across visitors, set `PUBLIC_ECONOMY_BASE_URL` at build time. The service must expose `leagues.json` and `<league>/prices.json` in the v1 format and allow requests from the site. The public API is the default.

## Calculation and history

For each damage type, weapon DPS equals `(minimum + maximum) / 2 × attacks per second`. For example, a weapon with 20–40 physical damage and 1.5 attacks per second has 45 physical DPS. The elemental subtotal combines fire, cold and lightning. Total DPS combines physical, elemental and chaos damage.

The module `src/lib/dps.ts` provides `calculate(data)` for copied text and `calculateItem(item)` for items already parsed by `readItem`. Both require a valid weapon class, at least one damage range and the `Attacks per Second` or `Ataques por segundo` stat. Older entries without attack speed retain the original estimate of one attack per second.

The reader supports decimal ranges, spaces as thousands separators and the labels `(fire)`, `(cold)` and `(lightning)` or `(fuego)`, `(hielo)` and `(rayo)`. Spanish text can use a decimal point or comma. When labels are missing, the reader looks for modifiers with matching values. If several elements match, the range stays classified as elemental.

The component `src/components/Calculator.astro` contains the results and history. The module `src/lib/history.ts` handles deduplication, recovery and the 25-entry limit. The script `src/scripts/calculator.ts` uses the original storage key, `poe2_dps_calculations`. The local server and GitHub Pages have separate histories.

## Adding a tool

1. Register its route, icon, text and help in `src/lib/routes.ts`. The home page and tabs use this registry.
2. Create a page under `src/pages/` with `Layout` and the tool identifier. Add its text to the language catalogs.
3. For tools that accept items, reuse `ItemInput.astro` and `bindItemForm` from `src/scripts/item-form.ts` to handle the form, clipboard and session draft.

## Adding a language

1. Create a catalog in `src/i18n/` following the structure of `en.ts` and register it in `src/i18n/index.ts`. The selector lists registered languages and `browser.ts` stores the preference in `poe2_language`.
2. To recognize item text from the game client in that language, create a file in `src/lib/item-text/` with classes, labels, modifiers and decimal formats. Register it in `src/lib/item-text/index.ts`.
3. Add item and weapon examples to `tests/item.test.mjs` and `tests/dps.test.mjs`, then run `pnpm test` and `pnpm check`.

## Roadmap

The [PoE2 Tools roadmap in Spanish](ROADMAP.md) lists milestones and acceptance tests. Upcoming features include an item price checker using POE 2 Economy as its primary source. Character import is pending registration with GGG.

## GitHub Pages

`astro.config.mjs` targets `https://davidvaldiviezo31.github.io` with the base path `/poe2-tools`. Prefix internal links and assets from `public/` with `import.meta.env.BASE_URL`.

The [deployment workflow](.github/workflows/pages.yml) runs lint, type checks and tests in parallel. All three must pass before the site is built and published. It runs on every push to `main` or when triggered manually from **Actions**. To enable it, select **GitHub Actions** under **Settings → Pages → Build and deployment → Source**.

If you move the project to another repository, set `site` to the GitHub Pages domain and `base` to the repository name prefixed with `/` before publishing.
