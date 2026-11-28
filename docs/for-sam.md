# Notes for Sam

What the kit took from each project, what it changes, and how to use it in the existing repos.

## Where it comes from

| Idea | From |
|---|---|
| One folder per initiative: README (table), PROGRESS (status + log), one doc per phase; the phase doc's sections; one session = one phase; the Handoff at the back of the doc | k4-swisssystem |
| A hard gate on an unconfirmed spec; spec sessions as interviews with batched AskUserQuestion and recommendations; numbered decisions cited everywhere; a TODO file for the owner; revival triggers on backlog entries; adversarial plan reviews on risky work; worktree rule, no bare stash | batzen |
| Status vs sign-off as two states (`built` vs `awaiting <Owner>` vs `verified`); evidence on every acceptance criterion; "plan once, resume many" for multi-session phases; every doc says its own role; BACKLOG with From / Why / Opinion | selnau |
| Spec interview, plan mode first, "give Claude a check it can run", CLAUDE.md under 200 lines | Claude Code docs, best practices |

## What is different from the three repos

- **Paths are a setting**, not a convention: `CLAUDE.md` › Workflow (phase-kit) names where specs,
  phases, decisions, backlog, the owner's TODO and the changelog live. New projects get `docs/…`;
  k4 keeps `_SPECS/`, batzen `docs/specs/phase-N/`, selnau `docs/phases/` as they are.
- **Decisions are one sequence per initiative** (`D-shop-1`…) in `docs/decisions/<initiative>.md`,
  with the rulings that belong to no initiative in `docs/DECISIONS.md` (`D-001`…), instead of
  batzen's `D-14.1-a` or k4's `D1…D19` inside each spec. Until 0.4.0 it was one sequence per
  project; in sold-ios, parallel branches then took the same numbers and every merge collided at
  the top of one 3,000-line file. Still simple to cite, never renumbered.
- **"Your turn" replaces "Manual stop" / "Sam verification"**, written for someone who does not
  read code. Same thing.
- **Branching is a setting** (`main directly` / phase branches / pull requests) and the handoff
  does the branch, push and pull request; the merge stays the owner's go.
- **Two reviews** by a fresh subagent: the plan review, at the level the plan calls for (it began as
  batzen's review of risky phases), and a diff review once per phase (new; `/code-review` where it
  exists).
- **A PROGRESS archive rule** (over ~400 lines, oldest entries move out): k4's classical PROGRESS
  is near 1,000 lines and batzen's was split by hand.
- **`/handoff` is its own command**, so a session that ran long can still close properly; k4's
  Step 5 assumed the phase finished in one go.
- **`/progress`** is the morning command; `/backlog` the "park it" command.
- **No hooks**: nothing fires without being asked, so nothing to debug from the desktop app.

## What the research said (24 Oct 2026)

A research pass compared the workflow with GitHub's spec-kit, AWS Kiro, BMAD, Ralph loops,
Anthropic's best practices and long-running-agent harness, OpenAI's harness engineering, Cursor's
plan mode, memory banks and PRPs. The short version:

- **Shared with the consensus**: a spec from an interview before code; one bounded unit per fresh
  context; state in versioned markdown in the repo; plan approval before edits; a progress file
  the next session reads first. Anthropic's own docs describe nearly this loop.
- **Stronger than the field**: numbered decisions and an open-questions list that must be empty
  before building (the one controlled study on this, SpecFirst, found resolving ambiguity before
  synthesis lifts pass rates by 7 to 21 points); an "Out of scope" fence per phase (unwanted
  features are a top reason agent PRs are not merged); evidence on criteria; it is proven on live
  products, where spec-kit and Ralph say they are greenfield tools; less ceremony than spec-kit,
  Kiro or BMAD, which Thoughtworks rates "Assess" for heavy spec files.
- **Weaker, and now addressed in the kit**: the builder graded its own work (→ the diff review by a
  fresh subagent at handoff); nothing executable proved a phase still works (→ a verify command per
  phase, run at the start of the next session); small changes paid full ceremony (→ `/quick`); specs
  froze while the product moved (→ the spec is corrected in the handoff);
  the always-loaded docs grew unbounded (→ CLAUDE.md under 200 lines, PROGRESS archive).
- **Weaker, and left so on purpose**: serial by construction (no task graph, no parallel agents;
  worktrees exist when two independent phases must run at once); no automatic loop (Ralph-style
  retries suit mechanical tasks with automatic checks, not design decisions; a later option for a
  phase whose criteria are all executable); the human is the loop, which for a non-coder means
  the verify commands and the reviews carry the weight a code review would.

## What the first week of use said (30 Oct 2026)

Measured from the box's transcripts, across the kit sessions in six projects, counting active time
only (gaps over 3 minutes and waits on you left out). The stage clock runs until the next kit command,
so `/handoff` is an upper bound: it includes work done after the handoff.

| Stage | Active minutes, total | Median per session |
|---|---|---|
| The build itself | 327 | 47 |
| `/spec` | 126 | 14 |
| `/handoff` | 99 | 10 |
| `/phase` before the plan is approved | 67 | 9 |
| `/phases` | 43 | 8 |
| `/kit-setup` | 32 | 3 |

So a bit over half the active time went around the build rather than into it. The docs look like a
large part of that, though the numbers do not prove it: phase docs averaged 126–242 lines per project,
and one project's four phase docs reached 969 lines. The 238-line example set that size. Across all 39
phase docs the Session protocol, which mostly repeats `/phase`, ran to a median of 11 lines (up to 27),
and one approved Plan block sat beside the Tasks at 60 lines.

What 0.2.0 did about it: `/quick`, a shorter phase doc (Read first instead of Session protocol, Why
folded into Goal, Testing folded into the criteria), a trimmed example, "Say it once" with target sizes,
and the slow steps cut (no full checks before starting, no copy of the plan, templates loaded at
handoff only when a file is missing, one diff review per phase). Left alone on purpose: the gate on an
unconfirmed spec, plan approval before phase code, decisions, evidence, "Your turn".

Docs written before 0.2.0 keep their old sections; `/phase` reads both.

## What the reviews cost (31 Oct 2026)

**The plan review.** Measured from the box's transcripts. Clock time from `/phase` to the first plan
shown, waits on you included:

| Sessions | Count | Minutes to the first plan |
|---|---|---|
| With a plan review | 5 | 30–43 |
| Without | 8 | 2–15, median 7 |

Those plans were also bigger, so the review is not the whole gap; on its own it ran 7 minutes on
28 Oct and 14–20 from 30 Oct, at about 300,000 tokens and 48–61 tool calls, and the session then has
to check and fold in a long report. The old trigger went by topic, so even a VAT line printed on an
invoice would count as "money".

It earns its wait where the plan touches something live. It found a rollback that would have stopped
at its first step, and a `craft up` that would have skipped a production migration on an Enter, with
exit 0. So 0.3.0 keeps it and scales it: none by default, light, or deep, by what a mistake would cost,
asking you with what is at stake when unsure.

Fresh sessions given five made-up phases picked as intended: a sort and the VAT line got none, a local
change behind a switch light, a payment cutover deep, and a customer data export asked first.

The light brief was replayed on one real plan, rotpunkt's Phase A as it stood before its deep review.
One plan, one run each, so these are indications:

| Run | Minutes | Tool calls | Tokens | Its 5 plan-changing findings, found |
|---|---|---|---|---|
| Deep, 28 Oct (the original) | 6.8 | 26 | 157,000 | all 5 |
| Light brief, session's model | 7.4 | 12 | 132,000 | 4 |
| Light brief, smaller model | 3.0 | 11 | 107,000 | 3 (one only named as unsettled), and not the top one |

Capping the reads alone saved no time on this plan. The smaller model is what made it fast, and it
costs findings, so light is a quick look for contained plans, and anything live gets deep.

**The diff review** had grown to the same size: 10–22 minutes and 233,000–316,000 tokens on the seven
project phases reviewed on 30 Oct, up from 2–7 minutes on 28 Oct. It earns that on live work ("category
pages can fatal during the deploy", a pasted runbook that would run on past a failed line). On small
local phases the reports were mostly script nits. So one level per phase now sets both reviews, and a
build that turned out riskier than its plan raises it.

The light brief replayed on norkind's Phase A, a code change behind a flag, at the commit the original
review saw. Again one run, so an indication:

| Run | Minutes | Tool calls | Tokens | Findings |
|---|---|---|---|---|
| Deep, 30 Oct (the original) | 20.7 | 44 | 275,000 | 1 real, and nitpicks |
| Light brief, smaller model | 3.3 | 12 | 100,000 | led with that same 1, plus 4 nobody has checked |

The deep run also rendered pages and scrolled listings to prove things fine, which the light run could
only name as unsettled. That is the difference you pay for on live work.

## Where the rest of the time goes (31 Oct 2026)

Ten real kit sessions since 0.2.0, active minutes, waits on you left out, the handoff measured from
`/handoff` to your next message:

| Stage | Sessions | Total | What fills it |
|---|---|---|---|
| `/phase` to the first plan | 8 | 133 | model 56, subagents 41, shell 37 |
| The build | 4 | 153 | shell 67 (the projects' site and verify scripts the largest part), model 47, subagents 35 |
| The handoff | 6 | 90 | median 9 minutes; the two over 30 were waiting on a diff review |

The earlier table's `/handoff` looked far bigger only because its clock ran on after the handoff.

What 0.3.0 did about it:

- **The diff review runs in the background** while the docs get written, so it stops blocking the
  handoff. No code changes until it reports, because one review caught the tree moving under it.
- **The plan's length goes with the level.** Plans ran a median of 81 lines (56–169) against a target of
  "a dozen or so", and they are what you read and what a review reads.
- **The handoff's length goes with the level too**: a few lines at None. Handoffs reached 52–107 lines
  on norkind's and fabrikat's first phases, against a target of 10–20.
- **A slow verify command is skipped at the start** when nothing landed since it last passed (site and
  verify scripts took 15 minutes across 28 runs before plans, plus `ddev start`).
- **`/quick` takes bigger one-sitting jobs**, with a ten-line plan in the chat first. Until now the only
  step up from a small fix was a spec, phases, a phase doc and a handoff.

Left alone: running the checks before each commit (about 4 minutes across the builds, so not the
problem), plan approval, the spec gate and evidence. Deep phases stay slow on purpose; a production
cutover is where that time belongs.

## Your steps, in full and bundled (31 Oct 2026)

From you: "ALWAYS give me the exact steps there, step-by-step", not "now do step 3", and "bundle my
manual steps, doing everything else you can do first". `/handoff` used to do the opposite and point at
the TODO file and "Your turn". The conventions now have "The owner's steps", and `/phase`, `/handoff`,
`/progress`, `/phases`, `/quick` and the phase template follow it. The docs still keep one copy ("Say it
once"); a message to you is the exception and always carries the steps.

Fresh `/handoff` sessions on made-up phases, with the steps buried in a runbook behind "do steps 3 and 4":
all the steps came through in the message, numbered, with the commands and Cloudflare clicks written
out and what to send back. At level None no subagent ran. At level light the capped brief ran in the
background. A phase marked light whose runbook had you typing a migration on a live server raised itself
to deep, and recorded why in the doc.

## The design review (28 Nov 2026)

From you: a senior design review that looks at what was built "with independent fresh eyes": vertical
rhythm, white space, composition, typography, hierarchy, the priority of elements, UI and UX, and how it
relates to the design system and its tokens. The most important points, a score per category and
suggestions, in rounds "until the expert is happy", at a depth that suits each phase. The principle:
"reduce to the max", Swiss, unless the project has its own direction.

**Where it comes from**

| Idea | From |
|---|---|
| A fresh senior design agent on screenshots; its findings fixed, then screenshots again | selnau, Werkschau Phase D (12 findings, all fixed) |
| Type styles counted the way the eye counts them (size, weight and face together); every screen measured in the DOM rather than judged from the picture | k4-swisssystem's design final check (411 screenshots, each measured) |
| Four sizes and two weights, as a rule a script can check | k4, faros (`reference/type-audit.mjs`), niklauserismann (`outsideTheTypeSystem`), selnau |
| 390 and 1440 px as the two widths | every project's screenshot scripts |
| No hard-coded values beside the tokens | get-sold.ch (`scripts/check-tokens.mjs`), niklauserismann, k4's design guard |

**What the research said**

- **The Swiss sources give few numbers, but clear ones.** Müller-Brockmann: sizes must be clearly
  different (his example is 6 against 9 pt), never two faces of the same kind, and the gaps between
  title, text and captions are one or more lines of text. Vignelli: "no more than two type sizes on a
  printed page", heads and subheads in one size with the subhead in bold, a gutter the height of a line,
  flush left. Bringhurst: 45–75 characters a line, 66 ideal. The reviewer's defaults come from these and
  from your own projects, four of which already hold to four sizes and two weights: four sizes at most
  (three is better), at least 1.25× apart, two weights, one family, one spacing scale, 45–75 characters.
- **Claude is a lenient judge out of the box.** Anthropic's harness article (March 2026): it "would
  identify legitimate issues, then talk itself into deciding they weren't a big deal". A hard threshold
  per criterion and calibrating examples helped. So the reviewer has anchors for what each score means,
  a good and a bad finding as an example, measurements that cap the scores, and the instruction not to
  talk itself out of what it saw.
- **Vision models are poor at geometry**: two edges 2 px apart or two sizes 6% apart do not show in a
  screenshot. So `measure.mjs` counts them from the page: type styles, sizes, weights, spacing off the
  grid, left edges and the ones a few pixels apart, colours, line lengths, contrast, small tap targets,
  sideways scrolling.
- **Scores are noisy** (in UICrit, seven designers rating the same screens agreed only "fairly"), and a
  judge's scores creep up over rounds while the work does not. So the scores drive the loop, the
  measurements keep them honest, and each later round scores what is on the screen, not the effort.

**Your answers (28 Nov)**: approved at 8 of 10 or more in every category with no must fix left, at most
three rounds, then you decide; a project's own system is held to, and cuts to it are proposed to you;
each phase gets a design level of its own, apart from its review level; the page is measured as well as
looked at.

**How it was tested** (one run each, so these are indications):

- **get-sold.ch's home page, light, round 1**: 7.1 minutes, 35 tool calls, 171,000 tokens. It held to
  the project's system (five sizes and three weights "all within the system", so no finding on them).
  Its four must fixes were concrete, each with file and line: feature cards set at 23–38 characters a
  line with hyphenation in seven of eight; 6 px `mt-1.5` off the grid; the selected tour tab in the
  button's solid navy, so it read as the call to action, and 4 px off the button's edge; footer links
  18 px high. What the run changed in the kit: the script now scrolls each page first (lazy photos were
  blank, and the reviewer spent minutes shooting again), and it lists small targets that pass WCAG's
  exceptions apart (links in a sentence, or with room around them), because those footer links pass.
- **The whole loop, headless** (`claude -p` with the kit from its folder, on a messy one-page test site
  in `/tmp`, light): it fixed what was broken first (cards running off the phone), spawned
  `phase-kit:design-reviewer`, and continued the same reviewer with SendMessage. Approved in round 3,
  221 seconds in all; the review rounds took 54, 35 and 59 seconds on a page that small. Seven sizes
  became three, four weights two, twelve colours four, and ten contrast failures none. The cuts to the
  tokens (drop the unused grey, name the 64 px gap) came out as questions for the owner, not as edits.
  It also proposed the Design line the project lacked.
- **Blumerei, deep** (Craft 5 on DDEV, without a Playwright of its own, so the copy in `/tmp/pk-pw`): the
  script took about 11 seconds a page and width. Its first runs measured Craft's debug toolbar, misread
  `oklch()` colours as 1:1 contrast and shot a language prompt over the page, so it now hides development
  toolbars, reads any CSS colour by painting it, and takes `--locale`.
  - **Round 1**: 8.7 minutes, 70 tool calls. Scores 2 to 5, ten findings with file and line. No text
    meets AA (lime on violet, 2.99:1). The desktop type scale never applies: the classes sit in
    `@layer components`, so Tailwind 4 generates no `md:` variants. The header collides and the page
    scrolls sideways at 768. Five greens beside the tokens. The home page opens on a greeting and eleven
    lines instead of what and where. A delivery-postcode dialog with no way out. Two points marked for
    the owner: cutting eight sizes to four, and one horizontal navigation instead of the side columns.
  - **The mockup**: the colour pair, as it is against a deeper violet (4.57:1) and white text (4.76:1),
    shot on the real pages with only the colours injected. Looking at it before showing it caught a
    faulty option: the headline used Tailwind's `lime-400`, not the token, so it stayed lime.
  - **Round 2**, the same reviewer with four fixes injected as CSS: 2.7 minutes, 17 tool calls. Scores
    hardly moved (colour 3 → 4, accessibility 2 → 4); every earlier finding was marked fixed, partly,
    not or worse; and the only new findings were the ones the fixes caused (54 px product names
    overflowing their cards, a 108 px shop title pushing the bouquets below the first screen, the
    footer fix moving the newsletter 24 px off the edge at 1440). That is the behaviour the harness
    article found missing: no talking itself out of a problem, no drifting scores.
- **iOS**, without a Mac: the code audit from `platforms.md` on sold-ios found no font or colour set
  outside its design system (its lint holds), seven literal paddings and frames in the reports screens,
  and its seven text styles at five sizes. Shots on a Mac are untested.

**Your verdict, and 0.5.1 (28 Nov, evening)**: on the test page's approved "after": "looks super basic
and almost unstyled", though "defo going in the right direction". It was Georgia, black on white,
underlined links and hairline rules at a 2× scale, which is the broadsheet look the frontend-design
skill lists as a generic default. Every category had rewarded taking away, and none asked whether the
page looked like anyone in particular. Anthropic's harness article had weighted originality above
craft for this reason. So 0.5.1 adds **Character** as a tenth category, capped at 6 for anything that
could pass for a template or browser defaults, and restates the stance: the fewest means for the most
effect, with what is taken away handing its job to what stays (scale that grows with the room, a
chosen typeface, colour used as a field).

- **The new reviewer on the old "after"**: Character 4, "the broadsheet look"; it proposed two
  directions from the subject (a price list on an orange field, or the workshop's own photo).
- **The whole loop again from the messy start**: approved in round 2 in about three minutes, Character
  4 → 8. An orange band with a large black grotesk headline and one black button: reduced, and its own.
  On desktop the headline was still 3× the body in a third of the width, which led to the line that
  scale grows with the room.
- **Once more with that line**: approved in round 3, 206 seconds in all. A 112 px white headline across
  a burnt-orange field on desktop (39 px on a phone), one typeface, three sizes, one black action. The
  session also cut "oder am Telefon" from the copy because the page gives no number, and said so.

**Left out on purpose**: a pixel comparison against a mockup (faros has one; it belongs to the project);
axe and Lighthouse (the projects that use them run them in their own checks); a design gate in CI (the
review is judgement; the checks stay the projects').

## Using it in the existing repos

Each repo has its own `/phase` (k4, batzen as skills; selnau as a command). **A project skill with
the same name shadows the plugin's**, so nothing changes there until you decide to. Options:

1. Leave the repo's `/phase` and use only the kit's `/handoff`, `/progress`, `/backlog`, `/quick` there: run
   `/kit-setup`, which writes the Workflow section with the repo's real paths and nothing else.
2. Retire the repo's `/phase` in favour of the kit's: the repo-specific steps (k4's dev DB check,
   batzen's RLS choreography, selnau's locales) move into the Workflow section's Rules line or
   the initiative README's Conventions, which the kit's `/phase` reads.

I would do 1 now and 2 per repo when its next initiative starts.

The Workflow sections written before 0.4.0 have no **Design** line. Nothing breaks: `/design-review`
looks for the tokens, the design doc and a screenshot script itself, and the handoff adds the line it
had to look for. Phase docs written before 0.4.0 have no `**Design review**` line either; `/phase` picks
the level when the plan is drafted.

## Installing it for yourself

On the box it is installed at user scope from the local clone (`~/code/phase-kit`), so every
project's Remote Control session has it. Sessions run a **cached copy**
(`~/.claude/plugins/cache/pompom/phase-kit/<version>`), not the working tree: edits reach them only
after a version bump and `claude plugin update phase-kit@pompom`, and only in sessions started after
that. On the Mac:

```bash
claude plugin marketplace add PomPomLtd/phase-kit
claude plugin install phase-kit@pompom --scope user
```

Updates: `claude plugin update phase-kit@pompom` (or turn auto-update on under `/plugin` ›
Marketplaces).

## Releasing

Bump `version` in `.claude-plugin/plugin.json` and add the `CHANGELOG.md` entry; `claude plugin
validate --strict .` before pushing. Marketplace installs update to the new version on
`claude plugin update phase-kit@pompom` (the version must change for an update to be seen). The
box's install is a local-path marketplace, so there `git pull` plus the same update command.
