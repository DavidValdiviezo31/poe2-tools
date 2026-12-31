# PoE2 Tools

**English** · [Español](README.es.md)

PoE2 Tools includes a weapon DPS calculator and an item reader for Path of Exile 2. You can use the interface in English or Spanish and paste item text in either language.

[PoE2 Tools](https://davidvaldiviezo31.github.io/poe2-tools/) · [DPS](https://davidvaldiviezo31.github.io/poe2-tools/dps-calc/) · [Items](https://davidvaldiviezo31.github.io/poe2-tools/items/) · [Original calculator](https://marantle.github.io/poe2-item-dps/) · [Original source](https://github.com/Marantle/poe2-item-dps)

## Changelog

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
| `pnpm test` | Run the item reader and DPS tests |
| `pnpm build` | Generate the static site in `dist/` |
| `pnpm preview` | Preview the build locally |

The home page is in `src/pages/index.astro`, the calculator in `src/pages/dps-calc/index.astro` and the reader in `src/pages/items/index.astro`. Routes are defined in `src/lib/routes.ts`. The tools share the header, navigation and help layout in `src/layouts/Layout.astro`. The color palette and typography are defined in `src/styles/global.css`.

## Using DPS

1. Choose **English** or **Español** in the header. The site defaults to English and remembers your choice in the browser.
2. Hover over a weapon in Path of Exile 2 and press Ctrl+C. Use **Paste** or Ctrl+V to enter the full text in **Weapon stats**. You can also use **Example**.
3. Select **Calculate DPS** or press Ctrl+Enter (⌘+Enter on Mac). Select a **History** entry to restore the weapon text and damage breakdown.

**Clear** resets the form and result. The **×** next to a weapon removes that entry. **Undo** restores it until the next history change. **Clear history** removes all saved calculations after confirmation.

If you calculate the same weapon again, the calculator displays the result and tells you the weapon is already in your history. It compares the full item text while ignoring differences in capitalization, spacing and blank lines. Weapons with the same name and different stats are saved separately.

## Reading items

In [Items](http://localhost:4321/poe2-tools/items/), paste the full item text and select **Inspect item**. Reference slot A shows the class, rarity, name, base type, properties, requirements, modifiers and other available details. Select **Open in Items** in DPS to send the calculated weapon to the reader. If the slot already contains a different item, the app asks for confirmation before replacing it.

Each tool keeps its text and result in `sessionStorage` for the browser session. Restoring a calculation recomputes DPS without adding a history entry.

The reader in `src/lib/item.ts` detects the language from `Item Class` or `Clase de objeto`. It preserves the original lines and assigns shared identifiers to recognized fields. You can inspect unknown item classes. Missing properties and zero values are distinct.

The module `src/lib/item-text/fields.ts` parses individual fields, including inline requirements and modifiers with roll ranges. Unrecognized fields retain their text for display and comparison.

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

The [PoE2 Tools roadmap in Spanish](ROADMAP.md) lists milestones and acceptance tests. Upcoming features include item and equipment set comparisons, currency conversion and an item price checker using POE 2 Economy as its primary source.

## GitHub Pages

`astro.config.mjs` targets `https://davidvaldiviezo31.github.io` with the base path `/poe2-tools`. Prefix internal links and assets from `public/` with `import.meta.env.BASE_URL`.

The [deployment workflow](.github/workflows/pages.yml) runs lint, type checks and tests in parallel. All three must pass before the site is built and published. It runs on every push to `main` or when triggered manually from **Actions**. To enable it, select **GitHub Actions** under **Settings → Pages → Build and deployment → Source**.

If you move the project to another repository, set `site` to the GitHub Pages domain and `base` to the repository name prefixed with `/` before publishing.
