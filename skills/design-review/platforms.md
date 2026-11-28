# Platform notes for the design review

The loop and the judgement are the same everywhere. What differs is how the screens are shot, how they
are measured, and which platform rules apply. The session reads the section it needs while preparing;
the reviewer gets its path in the brief.

## Web, any stack

- **Shots and numbers**: `measure.mjs` from the project folder, against the development server the
  Workflow section names. It finds the project's Playwright (`playwright` or `@playwright/test`); a
  project without one uses the copy in `/tmp/pk-pw` (the skill's step 1 says how to install it).
- **As a visitor sees it**: `--locale de-CH` (or the site's language) so a language prompt does not
  cover the page; a cookie banner closed with `--eval` (`document.querySelector('…accept…')?.click()`),
  and shot once open as a state of its own. Pages behind a login with `--storage`, from the project's
  test login and never a real account.
- **Gaps of a local copy** go into the brief, so they are not taken for design: media missing from a
  copied database, a font the machine lacks (a system-font site renders a fallback on Linux, so its
  line lengths differ a little on a Mac), third-party embeds that do not load.
- **Next.js, Astro, Vite**: the project's dev server. Development badges are hidden by the script.
- **Craft CMS** (DDEV): `https://<project>.ddev.site`, resolvable on the machine that runs DDEV only;
  started the project's way (on the box `box-project start <folder>`). Templates in `templates/`
  (Twig); tokens in a CSS `@theme` or custom properties, `tailwind.config.*`, SCSS variables. Some
  projects load CSS only from the Vite dev server: start it first, or the shots show an unstyled page.
  The Yii debug toolbar is hidden by the script.
- **Magento** (DDEV): the theme in `app/design/frontend/<Vendor>/<theme>/`, its tokens in
  `web/css/source/_variables.less` and `_theme.less`. After a style change, compile the theme the
  project's way and flush the cache (`ddev magento cache:flush`) before shooting again, or round 2
  sees round 1. Review the storefront only: no checkout, no account pages, no orders.
- **Shopify themes**: `shopify theme dev` creates a development theme on the store, so it needs the
  owner's go; without it, review a preview link the owner gives. Tokens in
  `config/settings_schema.json` and the CSS variables the layout prints (`layout/theme.liquid`, a
  `snippets/*tokens*` file).

## Mail

Rendered to HTML the project's way (a preview route or a render script), then shot with `measure.mjs`
at `--widths 600,375`, light and `--scheme dark`. Mail clients differ: say which were not checked
(Outlook, Gmail's dark mode). Mail typography is coarser: two sizes and one weight change are often
enough.

## PDF

`pdftoppm -png -r 110 <file>.pdf <folder>/page` makes one image per page. Measure from the template:
sizes and spacing in pt, the grid in mm. Print rules: nothing under 7 pt, a margin of at least 10 mm,
the address in the envelope window where it is a letter.

## iOS and iPadOS

- **Shots** need a Mac with Xcode. The project's screenshot script if it has one (UI tests that save
  each screen, as sold-ios's `scripts/screenshots`); otherwise the simulator: run the app, then
  `xcrun simctl io booted screenshot <file>.png`. Dark: `xcrun simctl ui booted appearance dark`.
  Largest text: `xcrun simctl ui booted content_size accessibility-extra-extra-extra-large`. Every
  orientation the app supports; on iPad also a split window.
- **Without a Mac** (the box): a review of the code and the tokens only, and the report says so in its
  first line.
- **Measuring** is reading the code. The design system module (typography, palette, metrics) is the
  source of tokens. Search for what bypasses it: `rg -n '\.font\(|Font\.(system|custom)|UIFont|Color\(red:|UIColor\(|\.padding\([0-9]|\.frame\((width|height): ?[0-9]'`
  outside that module, and run the project's own lint if it checks this. Count the text styles defined
  and the ones the screens use. Sizes are points, not pixels.
- **Apple's rules** a review checks; where the project has its own HIG file (sold-ios:
  `docs/reference/design/apple-hig.md`), it wins:
  1. Tap targets 44 × 44 pt at least, with room between them.
  2. Text follows Dynamic Type to the accessibility sizes; rows stack rather than cut words.
  3. Nothing under 11 pt; 17 pt is the reading size.
  4. Contrast 4.5:1 for text up to 17 pt (3:1 from 18 pt or bold), in light, in dark and with Increase
     Contrast; colour never the only signal.
  5. One or two filled buttons per view at most; the preferred one set apart by style, not size.
  6. A sheet holds one task, names it in its title, and has an obvious way out; an alert is for
     critical news only, its buttons say what they do, Cancel on the leading side.
  7. Status shown in place, not as an alert; a finished task confirmed; progress that moves.
  8. Reduce Motion turns slides and zooms into fades; nothing important disappears on a timer.
  9. Every symbol-only control has a VoiceOver label.
  10. System parts where they serve (navigation, tab bar, lists, SF Symbols); a custom part earns its
      difference.
