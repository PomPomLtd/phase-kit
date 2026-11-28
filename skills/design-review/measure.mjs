#!/usr/bin/env node
// phase-kit design review: screenshots and a measured inventory of what a page really renders.
//
// Run it from the project folder, so the project's own Playwright is found:
//   node <this file> [options] URL...
//     --out DIR          where screenshots and measure.json go (default: a new folder in /tmp)
//     --widths 390,1440  viewport widths (phone widths are shot at 2x, the rest at 1x)
//     --base 4           the spacing grid in px; values off it are listed
//     --scheme dark      prefers-color-scheme (default light)
//     --locale de-CH     the browser's language (default en-US): a site that offers another language
//                        or shows a banner by language opens as its visitors see it
//     --eval "JS"        run in the page before measuring, e.g. to open a menu or a dialog
//     --css "CSS"        add a style sheet first: a proposed fix seen on the real page, untouched code
//     --storage FILE     a Playwright storageState file, for pages behind a login
//     --slices 10        at most this many screen-high slices of the page (default 10)
//     --label NAME       added to the file names (e.g. "after"), so two runs can share a folder
//
// For each URL and width it writes screen-high slices of the page (a full-page shot of a long
// page is scaled down until it cannot be read), and prints what a reviewer would otherwise have
// to guess: the distinct type styles (family, size, weight, line height, tracking, case),
// spacing values and which of them are off the grid, the left edges text aligns to and the ones
// a few pixels apart, colours, radii, shadows, line lengths, text contrast, small tap targets and
// sideways scrolling. Eyes, human or model, miss a 2px misalignment; the numbers do not.
// The full data goes to DIR/measure.json. It only reads pages: never point it at a form that
// sends something.

import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function parseArgs(argv) {
  const opts = {
    out: null, widths: [390, 1440], base: 4, scheme: "light", evalJs: null, css: null, storage: null, slices: 10,
    label: null, locale: "en-US", urls: [],
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") opts.out = argv[++i];
    else if (a === "--widths") opts.widths = argv[++i].split(",").map(Number);
    else if (a === "--base") opts.base = Number(argv[++i]);
    else if (a === "--scheme") opts.scheme = argv[++i];
    else if (a === "--eval") opts.evalJs = argv[++i];
    else if (a === "--css") opts.css = argv[++i];
    else if (a === "--label") opts.label = argv[++i];
    else if (a === "--locale") opts.locale = argv[++i];
    else if (a === "--storage") opts.storage = argv[++i];
    else if (a === "--slices") opts.slices = Number(argv[++i]);
    else if (a === "--help" || a === "-h") opts.help = true;
    else opts.urls.push(a);
  }
  return opts;
}

function loadPlaywright() {
  const tries = [process.env.PLAYWRIGHT_MODULE, "playwright", "@playwright/test", "playwright-core"]
    .filter(Boolean);
  const req = createRequire(join(process.cwd(), "noop.js"));
  for (const name of tries) {
    try {
      const mod = req(name);
      if (mod.chromium) return mod;
    } catch {
      // try the next one
    }
  }
  throw new Error(
    "No Playwright found from " + process.cwd() + ". Run this from the project folder, or install " +
      "one outside the project (npm i --prefix /tmp/pk-pw playwright) and set " +
      "PLAYWRIGHT_MODULE=/tmp/pk-pw/node_modules/playwright.",
  );
}

// Runs inside the page. Returns plain data only.
function inventory(base) {
  const px = (v) => Math.round(parseFloat(v) * 2) / 2;
  // Visually hidden helpers (skip links, screen-reader text) are 1×1 or clipped away.
  const visible = (el, cs, r) =>
    r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.display !== "none" &&
    parseFloat(cs.opacity) > 0 && !/rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)|inset\(50%\)/.test(cs.clip + cs.clipPath);
  const ownText = (el) =>
    [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
  // Any CSS colour (rgb, oklch, color-mix…) to sRGB, by painting one pixel.
  const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  pixel.canvas.width = pixel.canvas.height = 1;
  const seen = new Map();
  const parseRGB = (c) => {
    if (!c || c === "transparent") return null;
    if (seen.has(c)) return seen.get(c);
    pixel.clearRect(0, 0, 1, 1);
    pixel.fillStyle = "rgba(0,0,0,0)";
    pixel.fillStyle = c;
    pixel.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
    const rgb = { r, g, b, a: a / 255 };
    seen.set(c, rgb);
    return rgb;
  };
  const hex = (c) => {
    const v = parseRGB(c);
    if (!v) return c;
    const h = "#" + [v.r, v.g, v.b].map((n) => n.toString(16).padStart(2, "0")).join("");
    return v.a < 0.99 ? `${h} at ${Math.round(v.a * 100)}%` : h;
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const background = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null; // image or gradient
      const c = parseRGB(cs.backgroundColor);
      if (c && c.a >= 0.99) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const tally = (map, key, sample) => {
    const e = map.get(key) || { count: 0, sample };
    e.count++;
    map.set(key, e);
  };

  const TARGETS = "a[href], button, input:not([type=hidden]), select, textarea, [role=button], summary";
  const targets = [...document.querySelectorAll(TARGETS)];
  const styles = new Map();
  const families = new Map();
  const sizes = new Map();
  const weights = new Map();
  const spacing = new Map();
  const colours = new Map();
  const radii = new Map();
  const shadows = new Map();
  const lowContrast = [];
  const smallTargets = [];
  const lines = [];
  const edges = new Map();

  for (const el of document.querySelectorAll("body, body *")) {
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "PATH"].includes(el.tagName.toUpperCase())) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (!visible(el, cs, r)) continue;

    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      for (const prop of ["margin", "padding"]) {
        const v = px(cs[prop + side]);
        if (v > 0) tally(spacing, v, el.tagName.toLowerCase());
      }
    }
    if (/flex|grid/.test(cs.display)) {
      for (const g of [cs.rowGap, cs.columnGap]) {
        const v = px(g);
        if (v > 0) tally(spacing, v, el.tagName.toLowerCase() + " gap");
      }
    }
    const bg = parseRGB(cs.backgroundColor);
    if (bg && bg.a > 0) tally(colours, "bg " + hex(cs.backgroundColor), el.tagName.toLowerCase());
    if (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0) {
      tally(colours, "border " + hex(cs.borderTopColor), el.tagName.toLowerCase());
    }
    if (parseFloat(cs.borderTopLeftRadius) > 0) {
      tally(radii, parseFloat(cs.borderTopLeftRadius) > 999 ? "full (pill)" : cs.borderRadius, el.tagName.toLowerCase());
    }
    if (cs.boxShadow !== "none") tally(shadows, cs.boxShadow, el.tagName.toLowerCase());

    const interactive = el.matches(TARGETS);
    if (interactive && (r.width < 24 || r.height < 24)) {
      // WCAG 2.5.8 lets a small target pass inside a sentence, or when a 24px circle on its centre
      // touches no other target.
      const inSentence = cs.display === "inline" && el.parentElement && ownText(el.parentElement).length > 0;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let nearest = Infinity;
      for (const o of targets) {
        if (o === el || o.contains(el) || el.contains(o)) continue;
        const q = o.getBoundingClientRect();
        if (q.width === 0 || q.height === 0) continue;
        const dx = Math.max(q.left - cx, 0, cx - q.right), dy = Math.max(q.top - cy, 0, cy - q.bottom);
        nearest = Math.min(nearest, Math.hypot(dx, dy));
      }
      smallTargets.push({
        el: el.tagName.toLowerCase(), text: (el.innerText || el.value || "").trim().slice(0, 40),
        w: Math.round(r.width), h: Math.round(r.height),
        passes: inSentence ? "in a sentence" : nearest >= 12 ? "spaced" : null,
      });
    }

    const text = ownText(el);
    if (!text) continue;
    // Left edges of text blocks: the alignment axes. Inline runs inside a sentence do not count.
    if (cs.display !== "inline" && cs.textAlign !== "center" && r.left >= 0 && r.left < innerWidth) {
      tally(edges, Math.round(r.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)), text.slice(0, 30));
    }
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const size = px(cs.fontSize);
    const lh = cs.lineHeight === "normal" ? "normal" : px(cs.lineHeight);
    const tracking = cs.letterSpacing === "normal" ? "0" : cs.letterSpacing;
    const key = [family, size + "px", cs.fontWeight, "lh " + lh, "ls " + tracking, cs.textTransform, cs.fontStyle].join(" · ");
    tally(styles, key, text.slice(0, 50));
    tally(families, family, text.slice(0, 30));
    tally(sizes, size, text.slice(0, 30));
    tally(weights, cs.fontWeight, text.slice(0, 30));
    tally(colours, "text " + hex(cs.color), text.slice(0, 30));

    const fg = parseRGB(cs.color);
    const back = background(el);
    if (fg && back) {
      const a = lum(fg), b = lum(back);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) {
        lowContrast.push({ text: text.slice(0, 40), ratio: Math.round(ratio * 100) / 100, color: hex(cs.color), size });
      }
    }
    if (text.length > 120 && lh !== "normal" && /^(P|LI|DD|BLOCKQUOTE|TD)$/.test(el.tagName)) {
      const rows = Math.max(1, Math.round(r.height / lh));
      if (rows > 1) lines.push({ chars: Math.round(el.innerText.length / rows), size, sample: text.slice(0, 40) });
    }
  }

  const sorted = (map) => [...map.entries()].sort((a, b) => b[1].count - a[1].count)
    .map(([value, e]) => ({ value, count: e.count, sample: e.sample }));
  const spacingList = sorted(spacing).sort((a, b) => a.value - b.value);
  const edgeList = sorted(edges).sort((a, b) => a.value - b.value);
  const nearMisses = [];
  for (let i = 1; i < edgeList.length; i++) {
    const a = edgeList[i - 1], b = edgeList[i];
    if (b.value - a.value <= 4) nearMisses.push({ a: a.value, b: b.value, sampleA: a.sample, sampleB: b.sample });
  }
  return {
    viewport: { width: innerWidth, height: innerHeight },
    sidewaysScroll: document.documentElement.scrollWidth > innerWidth + 1,
    rootFontSize: px(getComputedStyle(document.documentElement).fontSize),
    typeStyles: sorted(styles),
    families: sorted(families),
    fontSizes: sorted(sizes).sort((a, b) => a.value - b.value),
    fontWeights: sorted(weights),
    spacing: spacingList,
    offGrid: spacingList.filter((s) => s.value % base !== 0),
    leftEdges: edgeList,
    nearMisses,
    colours: sorted(colours),
    radii: sorted(radii),
    shadows: sorted(shadows),
    lineLengths: lines,
    lowContrast: lowContrast.slice(0, 30),
    smallTargets: smallTargets.slice(0, 30),
  };
}

function summary(label, d, base) {
  const list = (arr, fmt) => arr.map(fmt).join(", ") || "none";
  const long = d.lineLengths.filter((l) => l.chars > 80);
  const short = d.lineLengths.filter((l) => l.chars < 40);
  return [
    `## ${label} (${d.viewport.width}×${d.viewport.height}, root ${d.rootFontSize}px)`,
    `type styles: ${d.typeStyles.length}`,
    ...d.typeStyles.map((s) => `  ${s.count}× ${s.value}  "${s.sample}"`),
    `families: ${list(d.families, (f) => `${f.value} (${f.count})`)}`,
    `sizes: ${d.fontSizes.length}: ${list(d.fontSizes, (s) => `${s.value}px (${s.count})`)}`,
    `weights: ${d.fontWeights.length}: ${list(d.fontWeights, (w) => `${w.value} (${w.count})`)}`,
    `spacing values: ${d.spacing.length}: ${list(d.spacing, (s) => `${s.value}`)}`,
    `off the ${base}px grid: ${list(d.offGrid, (s) => `${s.value}px (${s.count}, e.g. ${s.sample})`)}`,
    `left edges of text: ${d.leftEdges.length}: ${list(d.leftEdges, (e) => `${e.value} (${e.count})`)}`,
    `edges 1–4px apart (likely misaligned): ${list(d.nearMisses, (m) => `${m.a}/${m.b} ("${m.sampleA}" / "${m.sampleB}")`)}`,
    `colours: ${d.colours.length}: ${list(d.colours, (c) => `${c.value} (${c.count})`)}`,
    `radii: ${list(d.radii, (r) => `${r.value} (${r.count})`)}`,
    `shadows: ${d.shadows.length}`,
    `line length over 80 characters: ${list(long, (l) => `${l.chars} "${l.sample}"`)}`,
    `line length under 40 characters: ${list(short, (l) => `${l.chars} "${l.sample}"`)}`,
    `text contrast below AA: ${list(d.lowContrast, (c) => `${c.ratio}:1 "${c.text}"`)}`,
    `tap targets under 24px: ${list(d.smallTargets.filter((t) => !t.passes), (t) => `${t.el} ${t.w}×${t.h} "${t.text}"`)}`,
    `  (passing WCAG 2.5.8 anyway: ${list(d.smallTargets.filter((t) => t.passes), (t) => `${t.el} ${t.w}×${t.h} "${t.text}", ${t.passes}`)})`,
    `sideways scrolling: ${d.sidewaysScroll ? "YES" : "no"}`,
  ].join("\n");
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || opts.urls.length === 0) {
    console.log("usage: node measure.mjs [--out DIR] [--widths 390,1440] [--base 4] [--scheme light|dark] " +
      "[--locale de-CH] [--eval JS] [--css CSS] [--storage FILE] [--slices 10] [--label NAME] URL...");
    process.exit(opts.help ? 0 : 1);
  }
  const out = opts.out || join(tmpdir(), "design-review-" + Date.now());
  mkdirSync(out, { recursive: true });
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const results = [];
  try {
    for (const url of opts.urls) {
      for (const width of opts.widths) {
        const height = width < 600 ? 844 : 900;
        const context = await browser.newContext({
          viewport: { width, height },
          deviceScaleFactor: width < 600 ? 2 : 1,
          colorScheme: opts.scheme,
          locale: opts.locale,
          extraHTTPHeaders: { "Accept-Language": opts.locale },
          reducedMotion: "reduce",
          ignoreHTTPSErrors: true,
          ...(opts.storage ? { storageState: opts.storage } : {}),
        });
        const page = await context.newPage();
        const urlPath = decodeURIComponent(new URL(url).pathname);
        const label = urlPath.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\W+/g, "-")
          .replace(/^-|-$/g, "").slice(0, 40) || "home";
        try {
          await page.goto(url, { waitUntil: "load", timeout: 30000 });
          await page.evaluate(() => document.fonts.ready);
          // No motion, and no development toolbars (Next.js, Vite, Astro, Craft/Yii, Symfony, PHP) in the shots.
          await page.addStyleTag({
            content: "*,*::before,*::after{transition:none!important;animation:none!important}" +
              "nextjs-portal,vite-error-overlay,astro-dev-toolbar,#yii-debug-toolbar,.yii-debug-toolbar," +
              ".sf-toolbar,.phpdebugbar,#debug-bar{display:none!important}",
          });
          if (opts.css) await page.addStyleTag({ content: opts.css });
          // Scroll through once so lazy images and sections load, then wait for the images (at most 5 s).
          await page.evaluate(async () => {
            for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
              scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 120));
            }
            scrollTo(0, 0);
          });
          await page.evaluate(() => Promise.race([
            Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => {
              i.addEventListener("load", r, { once: true });
              i.addEventListener("error", r, { once: true });
            }))),
            new Promise((r) => setTimeout(r, 5000)),
          ]));
          if (opts.evalJs) await page.evaluate(opts.evalJs);
          await page.waitForTimeout(300);
          const name = [label, width, opts.scheme === "dark" ? "dark" : null, opts.label].filter(Boolean).join("-");
          const shot = join(out, name);
          const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
          const count = Math.min(opts.slices, Math.ceil(pageHeight / height));
          const shots = [];
          for (let n = 0; n < count; n++) {
            const path = `${shot}-${n + 1}.png`;
            const y = n * height;
            await page.screenshot({ path, fullPage: true, clip: { x: 0, y, width, height: Math.min(height, pageHeight - y) } });
            shots.push(path);
          }
          const data = await page.evaluate(inventory, opts.base);
          results.push({ url, width, scheme: opts.scheme, pageHeight, screenshots: shots, ...data });
          console.log(summary(`${url} at ${width}px`, data, opts.base));
          const rest = Math.ceil(pageHeight / height) - count;
          console.log(`screenshots: ${shots.join(", ")}${rest > 0 ? ` (${rest} more screen${rest > 1 ? "s" : ""} below not shot; raise --slices)` : ""}\n`);
        } catch (err) {
          console.log(`## ${url} at ${width}px\nFAILED: ${err.message}\n`);
          results.push({ url, width, error: err.message });
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
  const data = join(out, opts.label ? `measure-${opts.label}.json` : "measure.json");
  writeFileSync(data, JSON.stringify(results, null, 2));
  console.log(`all data: ${data}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
