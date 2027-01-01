// ==UserScript==
// @name         Instagram Glass
// @namespace    https://github.com/Acrellux/styles
// @version      2027.01.01.0000
// @description  Translucent glass styling for Instagram.
// @author       Acrellux
// @match        https://www.instagram.com/*
// @updateURL    https://raw.githubusercontent.com/Acrellux/styles/main/scripts/instagram.user.js
// @downloadURL  https://raw.githubusercontent.com/Acrellux/styles/main/scripts/instagram.user.js
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==
(function () {
  "use strict";

  const GLASS_TINT = "rgba(14, 16, 20, 0.66)";
  const GLASS_BLUR = "24px";
  const GLASS_SATURATE = 1.5;
  const GLASS_RADIUS = "14px";
  const GLASS_SHADOW = "0 18px 40px rgba(0, 0, 0, 0.32)";
  const PLATE = "rgba(255, 255, 255, 0.055)";
  const DROPDOWN_TINT = "rgba(14, 16, 20, 0.82)";
  const LINE = "rgba(255, 255, 255, 0.11)";
  const FADE_MS = 220;
  const FROST = "rgba(255, 255, 255, 0.09)";
  const FROST_HOVER = "rgba(255, 255, 255, 0.15)";
  const SOLID = "rgb(20, 23, 28)";

  const SURFACE = "data-ig-surface";
  const MEASURE = "data-ig-measure";
  const STILL = "data-ig-still";
  const CORNERS = "data-ig-corners";
  const UI = "data-ig-ui";
  const RAIL = "data-ig-rail";
  const RAIL_TINT = "rgba(14, 16, 20, 0.6)";
  // The closed sidebar is 72px wide. Anything wider means it is opening.
  const RAIL_CLOSED_MAX = 73.5;
  // Breathing room after the longest label, on top of Instagram's own padding.
  const RAIL_END_PAD = 16;
  const RAIL_LABEL = "data-ig-rail-label";
  const RAIL_GLASS = "data-ig-rail-glass";
  const RAIL_INNER = "data-ig-rail-inner";

  // Every override carries this, so setting the attribute reveals Instagram's own paint.
  const LIVE = `:not([${MEASURE}])`;
  const FLOAT = ':is([role="dialog"], [role="menu"], [role="listbox"])';
  const IGNORE = `img, video, canvas, svg, iframe, [${UI}]`;
  const CONTROLS = "input, textarea, select, option";
  const FLOATING = `[${SURFACE}="float"], [${SURFACE}="popover"]`;
  const FIELD =
    'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"])';

  const glass = (tint) => `
    background-color: ${tint} !important;
    background-image: none !important;
    backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;
    -webkit-backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;`;

  // Hex variables Instagram only uses for backgrounds. The RGB-triplet ones are also
  // used for text and borders, so those are handled rule by rule in rewriteSheets().
  const tokenCSS = `
    :root:not(#_), .__ig-dark-mode:not(#_), .__fb-dark-mode:not(#_) {
      --surface-background: transparent !important;
      --nav-bar-background: transparent !important;
      --card-background: ${PLATE} !important;
      --card-background-flat: ${PLATE} !important;
      --comment-background: ${PLATE} !important;
      --input-background: ${PLATE} !important;
      --messenger-card-background: ${GLASS_TINT} !important;
      --messenger-reply-background: ${PLATE} !important;
      --popover-background: ${DROPDOWN_TINT} !important;
      --toast-background: ${DROPDOWN_TINT} !important;
      --chat-incoming-message-bubble-background-color: ${PLATE} !important;
      --modal-border-radius: ${GLASS_RADIUS} !important;
    }
  `;

  const css = `
    ${tokenCSS}

    html:not(#_):not(#_), body:not(#_):not(#_) { background: transparent !important; }
    footer${LIVE}:not(#_) { background: transparent !important; }

    [${SURFACE}="clear"]:not(#_):not(#_)${LIVE} {
      background-color: transparent !important;
      background-image: none !important;
    }
    [${SURFACE}="chip"]:not(#_):not(#_)${LIVE} {
      background-color: ${PLATE} !important;
    }
    /* Cards are tint only: a blur here would trap menus opened from inside them */
    [${SURFACE}="card"]:not(#_):not(#_)${LIVE} {
      background-color: ${GLASS_TINT} !important;
    }
    /* Sticky and fixed bars need a blur, or the feed scrolls through their text */
    [${SURFACE}="bar"]:not(#_):not(#_)${LIVE} {
      ${glass(DROPDOWN_TINT)}
      box-shadow: 0 1px 0 ${LINE} !important;
    }

    /* Dialog, menu and popover cards: whichever element Instagram itself paints */
    [${SURFACE}="float"]:not(#_):not(#_)${LIVE} {
      ${glass(DROPDOWN_TINT)}
      box-shadow: ${GLASS_SHADOW}, inset 0 0 0 1px ${LINE} !important;
    }
    /* Small panels anchored to a button are solid, so nothing reads through them */
    [${SURFACE}="popover"]:not(#_):not(#_)${LIVE} {
      background-color: ${SOLID} !important;
      background-image: none !important;
      box-shadow: ${GLASS_SHADOW}, inset 0 0 0 1px ${LINE} !important;
    }
    [${CORNERS}]:not(#_):not(#_)${LIVE} {
      border-radius: ${GLASS_RADIUS} !important;
    }

    /* Grey buttons and button-like links */
    [${SURFACE}="frost"]:not(#_):not(#_)${LIVE} {
      ${glass(FROST)}
      box-shadow: inset 0 0 0 1px ${LINE} !important;
    }
    [${SURFACE}="frost"]:not(#_):not(#_)${LIVE}:hover {
      background-color: ${FROST_HOVER} !important;
    }

    /* Search fields: the whole pill, icon included, is one surface */
    label:has(> ${FIELD})${LIVE}:not(#_):not(#_):not(#_) {
      ${glass(FROST)}
      box-shadow: inset 0 0 0 1px ${LINE} !important;
    }
    label > ${FIELD}${LIVE}:not(#_):not(#_):not(#_) {
      background: transparent !important;
    }

    /* Side navigation, while open: only as wide as its longest label. It is
       frosted only when it covers something else on the page, with no fade, so
       the glass is there as soon as it expands. It sits on ::before so menus
       inside the strip are not trapped by the blur. */
    [${RAIL}]:not(#_):not(#_) {
      max-width: var(--ig-rail-fit, none) !important;
      min-width: 0 !important;
      isolation: isolate;
    }
    [${RAIL}] [${RAIL_INNER}]:not(#_):not(#_) {
      max-width: 100% !important;
      min-width: 0 !important;
    }
    /* Sidebar labels are never shortened to "..." */
    [${RAIL}] [${RAIL_LABEL}]:not(#_):not(#_) {
      overflow: visible !important;
      text-overflow: clip !important;
      white-space: nowrap !important;
      max-width: none !important;
      flex-shrink: 0 !important;
      -webkit-line-clamp: unset !important;
    }
    [${RAIL_GLASS}]:not(#_)::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      z-index: -1 !important;
      pointer-events: none !important;
      background: ${RAIL_TINT} !important;
      backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;
      -webkit-backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;
      box-shadow: inset -1px 0 0 ${LINE}, ${GLASS_SHADOW} !important;
    }
    [${RAIL}] [${RAIL_GLASS}]:not(#_)::before { display: none !important; }

    /* While measuring, colours change instantly but Instagram's movement keeps running */
    [${STILL}]:not(#_):not(#_):not(#_) {
      transition-property: transform, translate, opacity, left, width, height !important;
    }
  `;

  // ---- Stylesheet rewrite -------------------------------------------------
  // Class names are hashed and change between builds, but the variables they read
  // do not. Find every rule that paints with one and override that exact selector.

  const PAINT = {
    "--ig-primary-background": "transparent",
    "--ig-secondary-background": PLATE,
    "--ig-highlight-background": PLATE,
    "--ig-elevated-background": GLASS_TINT,
  };

  const seen = new WeakMap();
  const done = new Set();

  function splitSelectors(text) {
    const out = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === "(" || ch === "[") depth++;
      else if (ch === ")" || ch === "]") depth--;
      else if (ch === "," && depth === 0) {
        out.push(text.slice(start, i));
        start = i + 1;
      }
    }
    out.push(text.slice(start));
    return out.map((s) => s.trim()).filter(Boolean);
  }

  function raise(selector) {
    const pseudo = selector.search(
      /::|:(before|after|first-line|first-letter)\b/,
    );
    const head = pseudo === -1 ? selector : selector.slice(0, pseudo);
    const tail = pseudo === -1 ? "" : selector.slice(pseudo);
    return `${head || "*"}:not(#_)${LIVE}${tail}`;
  }

  function declarationFor(style) {
    const painted = [
      style.getPropertyValue("background-color"),
      style.getPropertyValue("background-image"),
      style.getPropertyValue("background"),
    ].join(" ");
    const token = Object.keys(PAINT).find((t) => painted.includes(`var(${t})`));
    if (!token) return null;
    // Edge fades would leave a solid slab over a see-through page.
    if (painted.includes("gradient")) return "background-image: none !important;";
    // Translucent variants are scrims and media overlays; leave them alone.
    if (painted.includes("rgba(")) return null;
    return `background-color: ${PAINT[token]} !important;`;
  }

  function collect(rules, out) {
    for (const rule of rules) {
      if (rule.selectorText && rule.style) {
        const decl = declarationFor(rule.style);
        if (!decl) continue;
        for (const selector of splitSelectors(rule.selectorText)) {
          if (/^(:root|html|body)\b/.test(selector)) continue;
          const text = `${raise(selector)} { ${decl} }`;
          if (done.has(text)) continue;
          done.add(text);
          out.push(text);
        }
      } else if (rule.cssRules) {
        collect(rule.cssRules, out);
      }
    }
  }

  function rewriteSheets() {
    if (!sheets.rewrite || !sheets.rewrite.sheet) return;
    const found = [];
    for (const sheet of document.styleSheets) {
      const owner = sheet.ownerNode;
      if (owner && owner.hasAttribute && owner.hasAttribute(UI)) continue;
      let rules;
      try {
        rules = sheet.cssRules;
      } catch {
        continue; // Cross-origin sheet; the element classifier still covers it.
      }
      if (seen.get(sheet) === rules.length) continue;
      seen.set(sheet, rules.length);
      collect(rules, found);
    }
    const target = sheets.rewrite.sheet;
    for (const text of found) {
      try {
        target.insertRule(text, target.cssRules.length);
      } catch {
        // A selector this browser cannot parse; skip just that one.
      }
    }
  }

  // ---- Injection and theme ------------------------------------------------

  const sheets = {};

  function makeStyle(id, text) {
    const el = document.createElement("style");
    el.id = id;
    el.setAttribute(UI, "");
    el.textContent = text;
    return el;
  }

  function isDark() {
    const c = document.documentElement.classList;
    if (c.contains("__ig-dark-mode") || c.contains("__fb-dark-mode"))
      return true;
    if (c.contains("__ig-light-mode") || c.contains("__fb-light-mode"))
      return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function syncTheme() {
    const dark = isDark();
    for (const el of Object.values(sheets))
      if (el.sheet) el.sheet.disabled = !dark;
  }

  function inject() {
    sheets.rewrite = sheets.rewrite || makeStyle("ig-rewrite", "");
    sheets.main = sheets.main || makeStyle("ig-glass", css);
    const host = document.head || document.documentElement;
    for (const el of [sheets.rewrite, sheets.main]) {
      if (el.isConnected) continue;
      host.appendChild(el);
      // Re-attaching a style element empties rules added with insertRule.
      if (el === sheets.rewrite) {
        done.clear();
        for (const sheet of document.styleSheets) seen.delete(sheet);
      }
    }
    syncTheme();
  }

  // ---- Element classifier -------------------------------------------------

  function surfaceGrey(color) {
    const m = color.match(/^rgba?\(([^)]+)\)$/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1]
      .split(/[\s,\/]+/)
      .filter(Boolean)
      .map(Number);
    if (a < 0.9) return null;
    // Instagram's greys lean blue.
    if (Math.max(r, g, b) - Math.min(r, g, b) > 14) return null;
    const level = (r + g + b) / 3;
    // Pure black is left for media letterboxing.
    return level >= 8 && level <= 70 ? level : null;
  }

  // The sidebar is a layer pinned to the left edge, top to bottom. It is found by
  // that shape, since its class names are hashed, and watched from then on.
  function pinnedLeft(r) {
    return (
      r.width <= 420 &&
      r.left >= -8 &&
      r.left <= 8 &&
      r.top <= 8 &&
      r.height >= innerHeight * 0.95
    );
  }

  let lastFit = 0;

  // Width needed to show every label whole, ignoring menus opened inside.
  function labelWidth(rail) {
    const walker = document.createTreeWalker(rail, NodeFilter.SHOW_TEXT);
    const texts = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue.trim()) continue;
      const menu = n.parentElement.closest(FLOAT);
      if (menu && menu !== rail && rail.contains(menu)) continue;
      const item = n.parentElement.closest(
        'a, button, [role="button"], [role="link"]',
      );
      if (!item || item === rail || !rail.contains(item)) continue;
      // Unclip first, so what gets measured is the whole label.
      for (let el = n.parentElement; el && el !== item; el = el.parentElement)
        el.setAttribute(RAIL_LABEL, "");
      texts.push(n);
    }

    const left = rail.getBoundingClientRect().left;
    const range = document.createRange();
    let needed = 0;
    for (const n of texts) {
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (r.width < 8 || r.width > 320 || r.height < 8) continue;
      // Everything Instagram pads on the right, between the label and the edge.
      let inset = 0;
      for (let el = n.parentElement; el && el !== rail; el = el.parentElement) {
        const cs = getComputedStyle(el);
        const margin = parseFloat(cs.marginRight) || 0;
        inset +=
          (parseFloat(cs.paddingRight) || 0) +
          (parseFloat(cs.borderRightWidth) || 0) +
          // Large margins are "auto" spacing that gives way when narrowed.
          (margin > 0 && margin <= 24 ? margin : 0);
      }
      needed = Math.max(needed, r.left - left + r.width + inset);
    }
    const width = Math.ceil(needed + RAIL_END_PAD);
    return needed && width >= 120 && width <= 420 ? width : 0;
  }

  // Left edge of the nearest text or media beside the closed sidebar.
  function contentLeft() {
    let min = Infinity;
    for (const n of document.body.querySelectorAll(
      "img, video, canvas, svg, input, span, h1, h2, div[dir='auto']",
    )) {
      const media = /^(img|video|canvas|svg|input)$/i.test(n.tagName);
      if (
        !media &&
        ![...n.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim())
      )
        continue;
      if (n.closest(`[${RAIL}], [${UI}]`)) continue;
      const r = n.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > innerHeight)
        continue;
      if (r.left <= RAIL_CLOSED_MAX || r.left >= min) continue;
      if (
        n.checkVisibility &&
        !n.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      )
        continue;
      min = r.left;
    }
    return min;
  }

  const contentEdge = new WeakMap();

  function syncRail(el) {
    const r = el.getBoundingClientRect();
    const open = pinnedLeft(r) && r.width > RAIL_CLOSED_MAX;
    el.toggleAttribute(RAIL, open);
    if (!open) {
      contentEdge.delete(el);
      el.removeAttribute(RAIL_GLASS);
      return;
    }
    // Wrappers with a fixed width of their own would otherwise spill past.
    for (let n = el.firstElementChild, i = 0; n && i < 6; i++) {
      if (n.getBoundingClientRect().height >= innerHeight * 0.8)
        n.setAttribute(RAIL_INNER, "");
      for (const child of n.children)
        if (child.getBoundingClientRect().height >= innerHeight * 0.8)
          child.setAttribute(RAIL_INNER, "");
      n = n.firstElementChild;
    }
    const fit = labelWidth(el);
    if (fit) {
      lastFit = fit;
      if (el.style.getPropertyValue("--ig-rail-fit") !== fit + "px")
        el.style.setProperty("--ig-rail-fit", fit + "px");
    }
    if (!contentEdge.has(el)) contentEdge.set(el, contentLeft());
    // Judge by the width it is heading for, so the answer does not change
    // halfway through the expansion.
    el.toggleAttribute(RAIL_GLASS, (lastFit || r.width) > contentEdge.get(el));
  }

  // Resize notifications arrive after layout and before paint, so the glass
  // lands on the same frame as the first pixel of the expansion.
  const railSizes = new ResizeObserver((entries) => {
    for (const entry of entries) syncRail(entry.target);
  });
  const watched = new WeakSet();

  function trackRail(el) {
    if (watched.has(el)) return;
    if (!pinnedLeft(el.getBoundingClientRect())) return;
    const position = getComputedStyle(el).position;
    if (position !== "absolute" && position !== "fixed") return;
    if (el.closest(FLOATING)) return;
    watched.add(el);
    railSizes.observe(el, { box: "border-box" });
    syncRail(el);
  }

  // A sidebar that is mounted on hover sits a few levels inside what was added.
  function trackNewRails(node, depth) {
    if (node.nodeType !== 1 || node.closest(IGNORE)) return;
    trackRail(node);
    if (depth < 4)
      for (const child of node.children) trackNewRails(child, depth + 1);
  }

  // Full-height layers belonging to the strip stay empty behind its own glass.
  function isRailLayer(el, box) {
    const rail = el.closest(`[${RAIL}]`);
    return (
      !!rail &&
      box.height >= innerHeight * 0.8 &&
      box.width <= rail.getBoundingClientRect().width + 4
    );
  }

  function isTallPanel(box) {
    return (
      box.width >= 280 &&
      box.width <= 720 &&
      box.height >= innerHeight * 0.8 &&
      box.left < innerWidth * 0.35
    );
  }

  // The position of the nearest layer holding this element, ignoring layers
  // that cover the whole page (modal scrims and app shells).
  function layerOf(el) {
    for (
      let n = el, i = 0;
      n && n !== document.body && i < 9;
      n = n.parentElement, i++
    ) {
      const position = getComputedStyle(n).position;
      if (position !== "absolute" && position !== "fixed") continue;
      const r = n.getBoundingClientRect();
      if (r.width >= innerWidth * 0.8) return null;
      return position;
    }
    return null;
  }

  function classify(el, cs) {
    const level = surfaceGrey(cs.backgroundColor);
    if (level === null) return null;
    if (el.matches(CONTROLS)) return null;

    const box = el.getBoundingClientRect();
    if (box.width < 24 || box.height < 16) return null;
    if (el.matches('a, button, [role="button"]')) {
      if (level <= 22) return "clear";
      const pill =
        box.width >= 60 &&
        box.height <= 60 &&
        parseFloat(cs.borderTopLeftRadius) >= 6;
      if (pill) return "frost";
      if (!el.matches("a")) return "chip";
    }

    // Elements are visited parents first, so the outermost painted box gets the
    // glass and everything painted inside it stays flat.
    const inFloat = el.parentElement.closest(FLOATING);
    if (inFloat) return level <= 40 ? "clear" : "chip";

    const fullScreen =
      box.width >= innerWidth * 0.95 && box.height >= innerHeight * 0.95;
    if (isRailLayer(el, box)) return "clear";
    // Flyouts such as Notifications: a narrow, full-height layer over the page.
    if (isTallPanel(box) && layerOf(el)) return "float";

    const overlay =
      el.closest(FLOAT) ||
      (cs.boxShadow !== "none" &&
        (cs.position === "absolute" || cs.position === "fixed"));
    if (overlay && !fullScreen && box.width >= 120 && box.height >= 60) {
      const layer = layerOf(el);
      return layer === "absolute" ? "popover" : "float";
    }

    const pinned = cs.position === "sticky" || cs.position === "fixed";
    if (
      pinned &&
      box.width >= 280 &&
      box.height <= 140 &&
      (box.top <= 4 || box.bottom >= innerHeight - 4)
    )
      return "bar";
    if (level <= 22) return "clear";
    // Page-sized wrappers stay empty, or they read as a slab.
    if (box.width >= innerWidth * 0.6 && box.height >= innerHeight * 0.6)
      return "clear";
    return box.width >= 80 && box.height >= 40 ? "card" : "chip";
  }

  function fixElement(el) {
    if (
      !el.isConnected ||
      el === document.body ||
      el === document.documentElement
    )
      return;
    if (el.closest(IGNORE)) return;
    trackRail(el);
    const mark = el.getAttribute(SURFACE);
    el.setAttribute(STILL, "");
    el.setAttribute(MEASURE, "");
    const cs = getComputedStyle(el);
    const next = classify(el, cs);
    // Only add corners: Instagram's own radii, including one-sided ones, are kept.
    const square =
      (next === "float" || next === "popover") &&
      parseFloat(cs.borderTopLeftRadius) === 0 &&
      el.getBoundingClientRect().height < innerHeight * 0.8;
    el.removeAttribute(MEASURE);
    if (next !== mark) {
      if (next) el.setAttribute(SURFACE, next);
      else el.removeAttribute(SURFACE);
    }
    el.toggleAttribute(CORNERS, square);
    // Settle the override while transitions are still off. Without this the
    // element animates from Instagram's solid colour back to clear: a flicker.
    void cs.backgroundColor;
    el.removeAttribute(STILL);
  }

  const roots = new Set();
  const queue = new Set();
  let scheduled = false;

  const idle = window.requestIdleCallback
    ? (fn) => requestIdleCallback(fn, { timeout: 250 })
    : (fn) => setTimeout(() => fn(null), 50);

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    idle(run);
  }

  function drain(deadline) {
    for (const root of roots) {
      if (root.isConnected && !root.closest(IGNORE)) {
        queue.add(root);
        root.querySelectorAll("*").forEach((n) => queue.add(n));
      }
    }
    roots.clear();
    const start = performance.now();
    for (const el of queue) {
      queue.delete(el);
      fixElement(el);
      const spent = performance.now() - start;
      if (
        spent > 12 ||
        (deadline && !deadline.didTimeout && deadline.timeRemaining() < 1)
      )
        break;
    }
    if (queue.size) schedule();
  }

  function run(deadline) {
    scheduled = false;
    drain(deadline);
  }

  // ---- Slide to fade ------------------------------------------------------
  // Jump Instagram's slide to its end state, then fade in. Where the panel ends
  // up is still Instagram's decision, so closing keeps working.

  function swapSlide(el) {
    if (!(el instanceof Element) || !el.getAnimations || !isDark()) return;
    const slides = el.getAnimations().filter(
      (a) =>
        a.playState === "running" &&
        a.effect &&
        a.effect
          .getKeyframes()
          .some((k) => "transform" in k || "translate" in k || "left" in k),
    );
    // The side strip's own expansion is left alone.
    if (el.matches(`[${RAIL}]`) || el.querySelector(`[${RAIL}]`)) return;
    if (!slides.length || !isTallPanel(el.getBoundingClientRect())) return;
    for (const a of slides) {
      try {
        a.finish();
      } catch {
        return; // Endless animations cannot be finished.
      }
    }
    if (el.getBoundingClientRect().right > innerWidth * 0.15)
      el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: FADE_MS,
        easing: "ease",
      });
  }

  let sweepPending = false;

  // Catches script-started animations, which fire no CSS events.
  function sweepSlides() {
    if (sweepPending) return;
    sweepPending = true;
    requestAnimationFrame(() => {
      sweepPending = false;
      for (const a of document.getAnimations())
        if (a.effect) swapSlide(a.effect.target);
    });
  }

  function rescanAll() {
    if (!document.body) return;
    rewriteSheets();
    roots.add(document.body);
    schedule();
  }

  function watch() {
    new MutationObserver(() => {
      syncTheme();
      rescanAll();
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Instagram loads more CSS as you move between pages.
    new MutationObserver((mutations) => {
      inject();
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeName === "LINK")
            node.addEventListener("load", rescanAll, { once: true });
        }
      }
      rewriteSheets();
    }).observe(document.head, { childList: true });

    new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "childList") {
          for (const node of m.addedNodes)
            if (node.nodeType === 1) {
              trackNewRails(node, 0);
              roots.add(node);
            }
        } else {
          trackRail(m.target);
          queue.add(m.target);
        }
      }
      // Observer callbacks run before the next paint, so new panels never
      // show up solid first. Anything over budget finishes when idle.
      if (roots.size || queue.size) drain(null);
      // Labels can arrive after the sidebar has finished resizing.
      const rails = new Set();
      for (const m of mutations) {
        const rail = m.target.closest(`[${RAIL}]`);
        if (rail) rails.add(rail);
      }
      rails.forEach(syncRail);
      sweepSlides();
    }).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    });

    for (const type of ["transitionrun", "animationstart"])
      document.addEventListener(type, (e) => swapSlide(e.target), true);

    const recheck = (e) => {
      let i = 0;
      for (
        let n = e.target;
        n && n.nodeType === 1 && n !== document.body;
        n = n.parentElement, i++
      ) {
        // The sidebar layer can sit many levels above what the pointer hits.
        trackRail(n);
        if (e.type === "transitionend" && n.hasAttribute(RAIL)) syncRail(n);
        if (i < 6) queue.add(n);
      }
      schedule();
    };
    for (const type of ["pointerover", "pointerout", "transitionend"])
      document.addEventListener(type, recheck, { passive: true });

    let resizeTimer = 0;
    window.addEventListener(
      "resize",
      () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(rescanAll, 150);
      },
      { passive: true },
    );
    window.addEventListener("load", rescanAll, { once: true });
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", syncTheme);
  }

  // ---- Alt+C picker -------------------------------------------------------
  // The report holds classes and paint only: no text, labels, links, image URLs
  // or usernames.

  const picker = {
    on: false,
    x: 0,
    y: 0,
    stack: [],
    depth: 0,
    box: null,
    tag: null,
  };

  function uiNode(styles) {
    const n = document.createElement("div");
    n.setAttribute(UI, "");
    n.style.cssText =
      "position:fixed;z-index:2147483647;pointer-events:none !important;display:none;" +
      styles;
    document.documentElement.appendChild(n);
    return n;
  }

  function hitTest(x, y) {
    const force = document.createElement("style");
    force.setAttribute(UI, "");
    force.textContent =
      "*, *::before, *::after { pointer-events: auto !important; }";
    document.documentElement.appendChild(force);
    const el = document.elementFromPoint(x, y);
    force.remove();
    const chain = [];
    for (let n = el; n; n = n.parentElement) chain.push(n);
    return chain;
  }

  function segment(el) {
    const role = el.getAttribute("role");
    const cls = [...el.classList]
      .slice(0, 4)
      .map((c) => "." + c)
      .join("");
    return el.tagName.toLowerCase() + (role ? `[role=${role}]` : "") + cls;
  }

  function paint() {
    const el = picker.stack[picker.depth];
    if (!el) return;
    const r = el.getBoundingClientRect();
    Object.assign(picker.box.style, {
      display: "block",
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      height: r.height + "px",
    });
    const mark = el.getAttribute(SURFACE);
    picker.tag.textContent = `${segment(el)}  ${getComputedStyle(el).backgroundColor}${mark ? "  [" + mark + "]" : ""}`;
    Object.assign(picker.tag.style, {
      display: "block",
      left: Math.max(4, r.left) + "px",
      top: Math.max(4, r.top - 24) + "px",
    });
  }

  function paintOf(cs) {
    return {
      backgroundColor: cs.backgroundColor,
      backgroundImage: cs.backgroundImage.replace(/url\([^)]*\)/g, "url(...)"),
      borderRadius: cs.borderRadius,
      boxShadow: cs.boxShadow,
      backdropFilter: cs.backdropFilter || cs.webkitBackdropFilter,
      opacity: cs.opacity,
      transform: cs.transform,
      transition: cs.transition,
      animationName: cs.animationName,
      zIndex: cs.zIndex,
    };
  }

  function describe(el) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const info = {
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute("role"),
      classes: [...el.classList].join(" "),
      mark: el.getAttribute(SURFACE),
      rail: el.hasAttribute(RAIL),
      railGlass: el.hasAttribute(RAIL_GLASS),
      position: cs.position,
      size: `${Math.round(r.width)}x${Math.round(r.height)}`,
      at: `${Math.round(r.left)},${Math.round(r.top)}`,
      ...paintOf(cs),
    };
    for (const pseudo of ["::before", "::after"]) {
      const ps = getComputedStyle(el, pseudo);
      if (ps.content !== "none") info[pseudo] = paintOf(ps);
    }
    return info;
  }

  function toast(text) {
    const t = uiNode(
      "left:50%;top:16px;transform:translateX(-50%);padding:8px 14px;border-radius:8px;background:#111;color:#fff;font:12px/1.4 monospace;",
    );
    t.textContent = text;
    t.style.display = "block";
    setTimeout(() => t.remove(), 1800);
  }

  // Paths carry usernames and thread ids, so report only the kind of page.
  function pageKind() {
    const first = location.pathname.split("/")[1] || "home";
    const known = [
      "home",
      "direct",
      "explore",
      "reels",
      "reel",
      "p",
      "stories",
      "accounts",
    ];
    return known.includes(first) ? first : "profile";
  }

  function capture() {
    const el = picker.stack[picker.depth];
    if (!el) return toast("Move the mouse over something first");
    const report = {
      page: pageKind(),
      viewport: `${innerWidth}x${innerHeight}`,
      chain: picker.stack.slice(picker.depth, picker.depth + 8).map(describe),
    };
    const text = JSON.stringify(report, null, 2);
    console.log("[picker]", text);
    const ok = () => toast("Copied " + segment(el));
    const failed = () => toast("Clipboard blocked, copy it from the console");
    if (navigator.clipboard)
      navigator.clipboard.writeText(text).then(ok, failed);
    else failed();
  }

  function setPicker(on) {
    picker.on = on;
    if (on && !picker.box) {
      picker.box = uiNode(
        "border:2px solid #ff3b30;background:rgba(255,59,48,0.12);box-sizing:border-box;",
      );
      picker.tag = uiNode(
        "padding:2px 6px;border-radius:4px;background:#111;color:#fff;font:11px/1.5 monospace;white-space:nowrap;",
      );
    }
    if (!on && picker.box)
      picker.box.style.display = picker.tag.style.display = "none";
    toast(
      on ? "Picker ON: hover, Up/Down, X or click. Esc exits" : "Picker OFF",
    );
  }

  function installPicker() {
    window.addEventListener(
      "mousemove",
      (e) => {
        picker.x = e.clientX;
        picker.y = e.clientY;
        if (!picker.on) return;
        picker.stack = hitTest(picker.x, picker.y);
        picker.depth = 0;
        paint();
      },
      true,
    );

    window.addEventListener(
      "keydown",
      (e) => {
        if (e.altKey && e.code === "KeyC") {
          e.preventDefault();
          e.stopImmediatePropagation();
          setPicker(!picker.on);
          return;
        }
        if (!picker.on) return;
        if (e.key === "Escape") setPicker(false);
        else if (e.key === "ArrowUp") {
          picker.depth = Math.min(picker.depth + 1, picker.stack.length - 1);
          paint();
        } else if (e.key === "ArrowDown") {
          picker.depth = Math.max(picker.depth - 1, 0);
          paint();
        } else if (e.code === "KeyX") capture();
        else return;
        e.preventDefault();
        e.stopImmediatePropagation();
      },
      true,
    );

    for (const type of [
      "pointerdown",
      "mousedown",
      "pointerup",
      "mouseup",
      "click",
    ]) {
      window.addEventListener(
        type,
        (e) => {
          if (!picker.on) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          if (type === "click") capture();
        },
        true,
      );
    }
  }

  function boot() {
    inject();
    watch();
    installPicker();
    rescanAll();
  }

  if (document.body) {
    boot();
  } else {
    // Paint the page see-through before the body exists, then boot.
    inject();
    new MutationObserver((_, obs) => {
      if (!document.body) return;
      obs.disconnect();
      boot();
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
})();
