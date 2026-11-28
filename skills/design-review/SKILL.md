---
name: design-review
description: A senior designer's review of what was built, with fresh eyes, in rounds until it is good. A subagent that knows nothing of the session looks at the rendered screens, measures them and reads the design tokens. It scores each category out of 10 (character, hierarchy, typography, rhythm and white space, composition, colour, the design system, states, content, accessibility), names the points that matter most with a fix for each, and looks again after the fixes until every category reaches 8. Use at a phase's design review, or when the user asks for a design review or critique, or for the UI to be looked at the way a designer would.
argument-hint: "[light|deep] [pages, URLs or screens]"
---

# /design-review — a senior designer's eyes, until it is good

Load `phase-kit:conventions` with the Skill tool unless this session already has, then read the
project's `CLAUDE.md` › Workflow, its **Design** line above all. No Workflow section is fine here: find
what the Design line would say (step 1) and carry on.

The session that built a screen is the worst judge of it: it knows what it meant. So the reviewer is a
subagent that never saw the build, and it gets the screens, the numbers and the project's design rules,
not the reasons. The stance is **reduce to the max**: the fewest means for the most effect, not the
fewest means. The project's own design direction where it has one, otherwise the reviewer's Swiss
defaults (few sizes far apart, few weights, one family, one spacing scale, nothing without a job).
Reduced is not default: a tidy screen that could be anyone's is not approved.

## 0. Level and screens

- **The level**: the phase doc's `**Design review**` line; else the argument; else pick one from the
  conventions' "Design reviews" table and say which and why in a line. None → no subagent: say so,
  look at the screens yourself at phone and desktop width, and stop.
- **The screens**: the ones the phase made or changed (its Tasks, criteria and diff), or the ones the
  argument names. For each, the states that matter: empty, one item, many, long text, an error,
  loading, logged in and out. Light: the main states at 390 and 1440 px. Deep: all of them, at 390, 768
  and 1440 px (or the project's breakpoints), dark and each locale where the project has them, plus
  menus and dialogs open. Write the list down: it is the reviewer's brief and your checklist.

## 1. Prepare

1. **The design source**: the Workflow's Design line. Without one, look for the tokens (a CSS `@theme`
   or custom properties, `tailwind.config.*`, `tokens.ts` or `.json`, a Swift design-system module,
   LESS or SCSS variables), a design spec or `DESIGN.md`, a `/styleguide` page, and the design rulings
   in the decisions files the Workflow's Decisions line names. Nothing found → the defaults; say so,
   and propose the Design line at the handoff. Not a Next.js-style web app (Craft, Magento, Shopify, a
   mail, a PDF, an iOS app) → read its section of [platforms.md](platforms.md) now.
2. **The app**, run the Workflow's way, with the states seeded on development data only; never point
   the review at production, and never submit a form that sends mail or takes money.
3. **First, fix the obvious.** A broken layout at 390 px, a placeholder text, a missing state: a senior
   should not have to find those. Look once yourself and fix them before the first round. What this
   copy lacks and the product will not (media missing from a copied database, a font the machine does
   not have) goes into the brief as a gap.
4. **Shots and numbers** into one folder outside the repository. The project's own screenshot script if
   the Design line names one; the numbers always, from the project folder:

   ```bash
   node ${CLAUDE_SKILL_DIR}/measure.mjs --out /tmp/design-review-<phase>/r1 --widths 390,1440 <url> …
   ```

   It scrolls each page once (so lazy images load), writes screen-high slices, and prints the type
   styles, sizes, weights, spacing off the grid, left edges a few pixels apart, colours, line lengths,
   contrast, small tap targets and sideways scrolling. Five to fifteen seconds a page and width.
   Options: `--locale de-CH` as the site's visitors (a language prompt otherwise covers the page),
   `--scheme dark`, `--eval "<js>"` to open a menu or dialog or close a cookie banner, `--storage
   <file>` behind a test login, `--base 8` for an 8-pixel grid, `--css "<css>"` with `--label after` to
   see a proposed fix on the real page. No Playwright in the project → once, `npm i --prefix /tmp/pk-pw
   playwright` and `/tmp/pk-pw/node_modules/.bin/playwright install chromium-headless-shell` (a
   download of about 130 MB), then run it with `PLAYWRIGHT_MODULE=/tmp/pk-pw/node_modules/playwright`.

## 2. The reviewer

Spawn the `phase-kit:design-reviewer` agent; where plugin agents are not available, a general-purpose
subagent, told to read `${CLAUDE_PLUGIN_ROOT}/agents/design-reviewer.md` first and work by it. Give it:

- the level and the round ("round 1 of at most 3");
- what the screens are for and who uses them: the phase's Goal or the spec's section, in a few lines;
- the screen list with URLs and states, the shot folder, the measurements, and how to take more
  (the command above, with the base URL);
- the design source: the files, and the decisions on design by id;
- the gaps of this copy (step 1.3), and for a non-web project the path of
  `${CLAUDE_SKILL_DIR}/platforms.md`;
- what the phase touched (the files) and what is out of its scope.

Never give it the plan's design reasoning, this conversation, or what you think of the work. It forms
its own view; that is the point.

## 3. Rounds until it is good

1. **Read the report.** Must fix and should fix inside the phase's scope: fix them, the checks still
   green. Consider: fix when cheap and in line with the direction; otherwise note it. When a fix takes
   something away, give its job to what stays (a bigger step in scale, the accent at full strength,
   more room around the one important thing), so the screen gets stronger, not plainer; where the
   project designs with the `frontend-design` skill, use it for these fixes too.
2. **Not fixed here**:
   - a change to the design system itself (a token, a size, a cut to the scale), to the spec or to a
     recorded decision → the owner decides; it goes to them with the reviewer's reason;
   - anything outside the phase → `docs/BACKLOG.md`;
   - a finding you think is wrong → do not argue it with the reviewer; it goes to the owner, with both
     views.

   Where the owner has to choose a direction (two good ways, a cut to the system), show them the
   options rather than describe them: `/mockup`, then one AskUserQuestion; the answer is a decision.
3. **The next round**: new shots and numbers into `…/r2`, then back to the same reviewer (`SendMessage`
   where it exists, so it remembers what it asked for; otherwise a fresh one with the last report). Tell
   it, one line per finding, what changed or why not. Nothing else.
4. **Done** when the reviewer approves: every category at 8 or more and no must fix left. At most three
   rounds. Still not approved after the third → stop and give the owner what is left as one
   AskUserQuestion: each point with the reviewer's view, yours, and a recommendation.

## 4. Record and show

- **The phase doc**: tick the design criterion with its evidence in a line ("approved in round 2, all
  categories 8 or more, typography 6 → 9; 7 findings fixed, 1 to the owner, 1 to the backlog"), and two
  or three lines in the Handoff. Not the report.
- **The owner**: the last round's score table, the before and after of the main screen at phone width
  (shown the way `/mockup` shows its options), and what waits on them.
- **Shots stay out of the repository** unless the project keeps its own.
- **Without a phase** (asked for directly, on an existing site): the report comes first, and nothing is
  changed until the owner says what to fix: now (as `/quick`, or the loop above), as a phase, or
  parked in the backlog.
