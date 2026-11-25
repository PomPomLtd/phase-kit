# Changelog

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
