---
name: mockup
description: Show the owner two or three design options to choose from, made with the project's real tokens and content. Where possible on the live page, with each option's change injected and shot before and after; otherwise one self-contained HTML page with the options side by side. Then one question, and the answer becomes a decision. Use when a design direction is the owner's call (a cut to the design system, a design review's point that changes the look, a screen in a spec whose layout is not obvious) or when the user asks for a mockup, options or variants.
argument-hint: "<what to show> [how many options]"
---

# /mockup — options to look at, not words

A direction the owner has to choose is chosen faster from pictures than from a paragraph. A choice
with one obvious answer needs no mockup: say it and go.

## 1. The question and the options

The question in one line ("The product tile: price first or name first?"). Two or three options
that really differ, not one option and the same with a tweak; the current state is one of them when
there is one. One is the recommendation, with the reason in a sentence.

## 2. Make them with the real thing

- **On the live page**, when the options are a change of styles (sizes, spacing, colour, order,
  something hidden): nothing in the code changes. Each option is a style sheet injected into the
  running page and shot with the design review's script, into one folder:

  ```bash
  node ${CLAUDE_PLUGIN_ROOT}/skills/design-review/measure.mjs --out /tmp/mockup-<slug> --widths 390,1440 \
    --label a --css "<option a's CSS>" <url>
  ```

  (again with `--label b` and its CSS; `--locale`, `--eval` and the rest as in `/design-review`). The
  numbers it prints show what each option does to the type styles, spacing and contrast.
- **As a page**, when the options are a new layout or a screen that does not exist yet: one
  self-contained HTML file. The project's tokens are copied in as CSS custom properties, and the
  content is real (from the spec, the CMS or the copy files; no lorem ipsum). The options sit side by
  side at desktop width and stack at phone width. Each has its label, what it changes and its trade-off
  in a line. No frameworks, no requests to other hosts, the project's own fonts where the file can load
  them.
- **An iOS app**: a SwiftUI `#Preview` per option, shot on a Mac; elsewhere a page as above, in the
  app's sizes (points as pixels), saying that it is an approximation.

Look at what you made before showing it. A mockup with a mistake in it decides the wrong question.

## 3. Show it and ask

- **Show**: through the Artifact tool where the session has one; otherwise send the HTML file or the
  shots as files (SendUserFile, the HTML rendered). Where neither works (a session that cannot place
  files) and the owner reaches the machine over a private network, serve the folder on a free port
  (`python3 -m http.server <port> --bind 0.0.0.0 --directory <folder>`, as a background job that
  stops itself) and give the address; only then the paths. One message: the question, the options with
  their trade-offs, the recommendation.
- **Ask**: one AskUserQuestion, an option for each, the recommendation first, with a preview where
  the tool shows one.
- **Record**: the answer is a decision (the Workflow's Decisions line says where), naming the mockup;
  a design review in progress continues with it. The files stay in `/tmp`, or in the project's mockup
  folder if it has one; they are committed only if the owner wants them kept.
