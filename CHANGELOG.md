# Changelog

## 0.5.1 — 2026-11-28

The first design review's "after" was correct and plain: Georgia, black on white, underlined links,
hairline rules. Sam: it "looks super basic and almost unstyled", though "defo going in the right
direction". Every category rewarded taking away, and none asked whether the screen looked like anyone in
particular.

- **A tenth category, Character**: does the screen look like its subject and nobody else, with one
  memorable thing? A screen that could pass for a template or for browser defaults scores 6 at most, so
  it is not approved, however tidy.
- **Reduce to the max, restated**: the fewest means for the most effect. What is taken away hands its job
  to what stays: big steps in scale, a typeface chosen for the subject, colour used with conviction,
  room around the one important thing. A finding that removes something says what carries its job.
- **No direction in the project**: the reviewer proposes one for the owner with two options instead of
  falling back to plain, and the session's fixes make the screen stronger, not plainer.

## 0.5.0 — 2026-11-28

Screens were judged by the session that built them, which knows what it meant and sees what it
intended.

- **`/design-review`, a senior designer's eyes**: a fresh subagent that never saw the build looks at the
  screens at phone and desktop width, measures what they really render and reads the project's design
  tokens. It scores nine categories out of 10 (hierarchy, typography, rhythm and white space,
  composition, colour, the design system, states, content, accessibility) and names the points that
  matter most, each with its fix. The session fixes them and the same reviewer looks again, until every
  category is at 8 or more with no must fix left; after three rounds the owner decides what is left.
- **Reduce to the max**: the project's own design direction where it has one; otherwise Swiss defaults
  (four sizes at most, two weights, one family, one spacing scale, nothing without a job). A cut to a
  project's design system is proposed to the owner, never made inside a phase.
- **Measured, not guessed**: `measure.mjs` takes screen-high screenshots and counts the type styles,
  sizes, weights, spacing off the grid, edges a few pixels apart, colours, line lengths, contrast, small
  tap targets and sideways scrolling, with the project's own Playwright.
- **A design level per phase**, apart from the review level: none, light (the changed screens, 5–10
  minutes a round) or deep (every screen, state and width, 10–20 minutes a round). `/phases` proposes it,
  the plan names it, the phase doc carries it, and the review runs before the diff review.
- **A Design line** in the Workflow section says where the tokens, the design direction and the
  screenshot script live. `/kit-setup` writes it; for older projects the first design review finds it.
- **Beyond Next.js**: notes for Craft, Magento and Shopify sites, mails, PDFs and iOS apps (simulator
  shots on a Mac, Apple's rules; elsewhere a review of the code and tokens only).
- **`/mockup`**: when a direction is the owner's to choose (two good ways, a cut to the design system, a
  screen a spec only describes), the options are shown rather than described: on the live page with
  each option's styles injected for the screenshot only, or as one page with the options side by side,
  made with the project's tokens and content. The owner picks; the answer is a decision.

## 0.4.0 — 2026-11-26

One decisions file per project stopped working once several sessions ran on branches at once
(sold-ios: 284 decisions in three weeks). Parallel branches took the same numbers, every merge
collided at the top of the file, and no session read its 3,000 lines.

- **Decisions per initiative**: each initiative keeps its rulings in `docs/decisions/<initiative>.md`
  with ids of its own (`D-shop-1`, `D-shop-2`…); the rulings that belong to no initiative stay in
  `docs/DECISIONS.md` (`D-001`…). `/kit-setup` gives new projects this layout; a project chooses
  with the new **Decisions** line of its Workflow section, and one without the line keeps one file,
  as before.
- **Moving over** is a change of that line: the ids a project has keep their meaning and are never
  renumbered, and it may keep one initiative (usually its first) in `docs/DECISIONS.md`.
- **"Changed by"**: an old decision that a newer one changes gets one line pointing at it, the only
  edit an old entry ever gets.
- **The next id** is checked on every unmerged branch and uncommitted working tree before it is taken.

## 0.3.0 — 2026-10-31

Reviews were taking up to 20 minutes each on work that did not need them, and the owner's steps were
scattered through the docs.

- **Review levels**: each phase gets one level, which sets both the plan review and the diff review:
  none (the default; the plan comes straight to the owner), light (3–5 minutes each, a smaller model
  and a cap on what it reads) or deep (15–20 minutes each, as before). Claude picks by what a mistake
  would cost rather than by the topic, says which and why, and asks with what is at stake when it is
  unsure. The owner's word overrules it.
- **The owner's steps**: everything else is done first, then all their steps come at once, written out
  in the message: where, the exact command or clicks, what they should see, what to send back. Never
  "now do step 3".
- **Less to wait for**: plans and handoffs get shorter at lower levels, the diff review runs in the
  background while the docs are written, and a slow verify command is skipped at the start when nothing
  has landed since it passed.
- **`/quick` takes bigger jobs** that still fit one sitting, with a plan of about ten lines in the chat
  first.

## 0.2.0 — 2026-10-30

From the first week on real projects, where the kit felt complicated and slow.

- **`/quick`, the quick lane**: a small change with its test and a commit, without a spec, phase doc,
  plan mode or handoff. It stops and says so when the job turns out bigger or risky.
- **The board**: the whole project with a bar per phase and an approximate % done, at the start of
  every `/phase`, whenever a phase stops to wait on the owner, at `/handoff` and in `/progress`, plus
  a one-line update after each finished task.
- **Shorter docs**: a phase doc aims for 40–80 lines (Read first replaces Session protocol, Why folds
  into Goal, Testing into the criteria), the example shrank from 238 lines to about 90, and a new "Say
  it once" rule sets target sizes. Older docs keep working.
- **Faster sessions**: `/phase` runs only the last phase's verify command before starting, and its
  plan says what differs from the Tasks instead of restating them. `/handoff` updates only the docs
  that have something to add and reuses a green check. The diff review runs once per phase. The owner
  can say "keep going" into the next phase.
- The jokes are gone from the README.

## 0.1.0 — 2026-10-24

First version: the seven skills (`kit-setup`, `spec`, `phases`, `phase`, `handoff`, `progress`,
`backlog`), the templates, the conventions, one example phase doc, the guide. Distilled from the
workflow of three Pom Pom projects (k4-swisssystem, batzen, selnau).
