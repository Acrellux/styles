// ==UserScript==
// @name         Google Glass
// @namespace    https://github.com/Acrellux/styles
// @version      2026.12.25.0559
// @description  Translucent glass styling for Google Search and AI Mode. Removes the footer, location, AI promo and feedback popup.
// @author       Acrellux
// @match        https://www.google.com/
// @match        https://www.google.com/?*
// @match        https://www.google.com/webhp*
// @match        https://www.google.com/search*
// @match        https://ogs.google.com/widget/*
// @match        https://ogs.google.com/u/*/widget/*
// @updateURL    https://raw.githubusercontent.com/Acrellux/styles/main/scripts/google.user.js
// @downloadURL  https://raw.githubusercontent.com/Acrellux/styles/main/scripts/google.user.js
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
  "use strict";

  // The apps and account menus are their own cross-origin frames. No other frames are touched.
  const isMenuFrame = location.hostname === "ogs.google.com";
  if (!isMenuFrame && window !== window.top) return;

  const PAGE_BG = "transparent";
  const GLASS_TINT = "rgba(14, 16, 20, 0.66)";
  const GLASS_BLUR = "24px";
  const GLASS_SATURATE = 1.5;
  const GLASS_RADIUS = "14px";
  const GLASS_SHADOW = "0 18px 40px rgba(0, 0, 0, 0.32)";
  const GLASS_EDGE =
    "inset 0 0 0 1px rgba(255, 255, 255, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.07)";
  const PLATE = "rgba(255, 255, 255, 0.075)";
  const DROPDOWN_TINT = "rgba(14, 16, 20, 0.82)";
  const LINE = "rgba(255, 255, 255, 0.11)";
  const FADE_TIME = "220ms";

  const SURFACE = "data-g-surface";
  const MEASURE = "data-g-measure";
  const NOFADE = "data-g-nofade";
  const HIDDEN = "data-g-hidden";
  const ACCOUNT = "data-g-account";
  const SHAPE_MESSAGE = "g-glass-account";
  const ACCOUNT_ROOT = ".XCZuF";
  const MENU_ROOTS = `.EHzcec, ${ACCOUNT_ROOT}`;

  const SEARCHBOX = ".RNNXgb";
  const SUGGEST = ".aajZCb";
  const RAIL = ".qEn1od, .Lrx7Fc, .X1pLC";
  const DRAWER = ".ho072b";
  const CARDS = ".lE72Gc";
  const FLOAT = `:is(${SEARCHBOX}, ${SUGGEST}, ${RAIL}, ${DRAWER}, #action-menu, [role="menu"], [role="dialog"])`;
  const CONTROLS = "input, textarea, select, option";
  const IGNORE =
    "img, video, canvas, svg, iframe, g-img, #sfooter, #footcnt, [data-g-ui]";
  const LOCATION_TEXT = /^(update location|use precise location|choose area)$/i;
  const NAG_TEXT =
    /^(do you want to provide feedback\?|please help us improve google\.?)$/i;

  const glass = (tint) => `
    background-color: ${tint} !important;
    background-image: none !important;
    backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;
    -webkit-backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;`;

  // Applies in light and dark theme.
  const cleanCSS = isMenuFrame
    ? ""
    : `
    #sfooter, #footcnt, #fbar, [role="contentinfo"],
    #swml, #oFNiHe,
    [${HIDDEN}] { display: none !important; }
  `;

  // Applies in dark theme only.
  const pageCSS = `
    html:not(#_):not(#_) { background: ${PAGE_BG} !important; }
    body:not(#_):not(#_) { background: transparent !important; }

    ${SEARCHBOX}:not(#_) {
      ${glass(GLASS_TINT)}
      border-color: ${LINE} !important;
      box-shadow: none !important;
    }
    ${SEARCHBOX} :is(.SDkEP, .dRYYxd, .GtQXf, textarea):not(#_) { background: transparent !important; }
    ${SEARCHBOX} :is(.plR5qb, .bvUkz):not(#_) { background-color: ${PLATE} !important; }

    /* Open search: bar and dropdown read as one pane, so no seam and no extra rounding */
    .emcav ${SEARCHBOX}:not(#_) {
      background-color: ${DROPDOWN_TINT} !important;
      border-bottom-color: transparent !important;
    }
    ${SUGGEST}:not(#_) {
      ${glass(DROPDOWN_TINT)}
      box-shadow: inset 1px 0 0 ${LINE}, inset -1px 0 0 ${LINE}, inset 0 -1px 0 ${LINE}, ${GLASS_SHADOW} !important;
    }

    #action-menu:not(#_), [role="menu"]:not(#_) {
      ${glass(GLASS_TINT)}
      border: none !important;
      border-radius: ${GLASS_RADIUS} !important;
      box-shadow: ${GLASS_SHADOW}, ${GLASS_EDGE} !important;
    }

    /* Collapsed side rail has no background at all; only the opened drawer is glass */
    /* Apps menu: the blur has to live on the frame element, clipped to the panel Google draws inside it */
    :is(iframe[name="app"], iframe[src*="ogs.google.com"][src*="/widget/app"]):not(#_) {
      ${glass(DROPDOWN_TINT)}
      clip-path: inset(6px 13px 12px 13px round 28px) !important;
    }

    /* Account menu: same idea; the frame reports its card's shape and fitAccountFrame() clips to it */
    :is(iframe[name="account"], iframe[${ACCOUNT}]):not(#_) {
      ${glass(DROPDOWN_TINT)}
      clip-path: inset(6px 13px 12px 13px round 28px) !important;
    }

    :is(${RAIL}):not(#_), :is(${RAIL}):not(#_)::before, :is(${RAIL}):not(#_)::after {
      background: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      box-shadow: none !important;
      border-color: transparent !important;
    }
    ${DRAWER}:not(#_) { ${glass(GLASS_TINT)} }

    /* Doodles ship with a solid backdrop baked into the image, so frame it as a card */
    #hplogo[src*="/logos/doodles/"]:not(#_) {
      border-radius: ${GLASS_RADIUS} !important;
      box-shadow: ${GLASS_SHADOW}, 0 0 0 1px ${LINE} !important;
    }

    /* Fade strips and the AI Mode glow that paint a solid slab over the page */
    .bPlg5e:not(#_), .Zze5V:not(#_), .UEnp2c:not(#_),
    [${NOFADE}]:not(#_) { background-image: none !important; }

    [${SURFACE}="clear"]:not(#_) {
      background-color: transparent !important;
      background-image: none !important;
    }
    [${SURFACE}="chip"]:not(#_) {
      background-color: ${PLATE} !important;
      box-shadow: ${GLASS_EDGE} !important;
    }
    :is([${SURFACE}="card"], [${SURFACE}="float"], ${CARDS}):not(#_) {
      ${glass(GLASS_TINT)}
      box-shadow: ${GLASS_SHADOW}, ${GLASS_EDGE} !important;
    }
    :is([${SURFACE}="card"], [${SURFACE}="float"], ${CARDS}) :is([${SURFACE}="card"], [${SURFACE}="float"], ${CARDS}):not(#_) {
      background-color: ${PLATE} !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      box-shadow: none !important;
    }

    [${SURFACE}] { transition: background-color ${FADE_TIME} ease; }
    [${MEASURE}]:not(#_) { transition: none !important; }
  `;

  const APP_SHELL =
    ":is(.EHzcec, .v7bWUd, .o83JEf, .o5acrb, .jTv5ud, .LjMy5d, .WwFbJd, .ngVsM)";
  // Icon sprites and hover highlights keep their own paint.
  const APP_KEEP = ".MrEfLc, .icMay, .LVal7b, .NQV3m, .Agku8b, .DyC1Je";
  // Account menu wrappers that only paint the solid backdrop.
  const ACCOUNT_SHELL = ":is(.XCZuF, .isCFFd, .fHnZse)";

  const appsCSS = `
    html:not(#_):not(#_), body:not(#_):not(#_),
    ${APP_SHELL}:not(#_), ${APP_SHELL}:not(#_)::before, ${APP_SHELL}:not(#_)::after {
      background: transparent !important;
    }
    .EHzcec:not(#_) {
      border-radius: 28px !important;
      box-shadow: ${GLASS_EDGE} !important;
    }
    .LVal7b:not(#_) {
      border: none !important;
      border-radius: 24px !important;
    }
    .LVal7b:not(#_), .NQV3m:not(#_) {
      background: ${PLATE} !important;
      box-shadow: ${GLASS_EDGE} !important;
    }
    ${ACCOUNT_SHELL}:not(#_), ${ACCOUNT_SHELL}:not(#_)::before, ${ACCOUNT_SHELL}:not(#_)::after {
      background: transparent !important;
    }
    /* Header card, account rows, add account, sign out; Google's own corner radii are kept */
    .Agku8b:not(#_), .DyC1Je:not(#_) {
      background-color: ${PLATE} !important;
    }
    a.Agku8b:not(#_):hover, .DyC1Je:not(#_):hover {
      background-color: rgba(255, 255, 255, 0.13) !important;
    }
    [${SURFACE}="clear"]:not(#_) { background-color: transparent !important; }
    [${SURFACE}="head"]:not(#_) {
      ${glass(DROPDOWN_TINT)}
    }
  `;

  const glassCSS = isMenuFrame ? appsCSS : pageCSS;

  const sheets = {};
  let dark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  function makeStyle(id, css) {
    const el = document.createElement("style");
    el.id = id;
    el.textContent = css;
    return el;
  }

  function inject() {
    sheets.clean = sheets.clean || makeStyle("g-clean", cleanCSS);
    sheets.glass = sheets.glass || makeStyle("g-glass", glassCSS);
    const host = document.head || document.documentElement;
    host.append(sheets.clean, sheets.glass);
    if (sheets.glass.sheet) sheets.glass.sheet.disabled = !dark;
  }

  // Google's theme setting can differ from the OS, so read the text colour: light text means dark theme.
  function syncTheme() {
    if (!document.body) return;
    const probe =
      (isMenuFrame && document.querySelector(".Rq5Gcb, .Cop04b")) ||
      document.body;
    const m = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g);
    if (m) dark = (Number(m[0]) + Number(m[1]) + Number(m[2])) / 3 > 140;
    if (sheets.glass.sheet) sheets.glass.sheet.disabled = !dark;
  }

  function parseColor(color) {
    const m = color.match(/^rgba?\(([^)]+)\)$/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1]
      .split(/[\s,\/]+/)
      .filter(Boolean)
      .map(Number);
    return { r, g, b, a };
  }

  // Google's dark greys are blue-tinted, so the neutrality tolerance is wider than on YouTube.
  function isSurfaceGrey(c) {
    if (!c || c.a < 0.9) return false;
    if (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) > 20) return false;
    const level = (c.r + c.g + c.b) / 3;
    return level >= 18 && level <= 75;
  }

  let pageColor = { r: 34, g: 36, b: 42 };

  function readPageColor() {
    if (!document.body || !sheets.glass.sheet) return;
    sheets.glass.sheet.disabled = true;
    const c = parseColor(getComputedStyle(document.body).backgroundColor);
    sheets.glass.sheet.disabled = !dark;
    if (isSurfaceGrey(c)) pageColor = c;
  }

  const isPageColor = (c) =>
    Math.abs(c.r - pageColor.r) +
      Math.abs(c.g - pageColor.g) +
      Math.abs(c.b - pageColor.b) <=
    6;

  function isFade(image) {
    if (!image.startsWith("linear-gradient")) return false;
    const stops = (image.match(/rgba?\([^)]+\)/g) || []).map(parseColor);
    return (
      stops.some((c) => isSurfaceGrey(c) && isPageColor(c)) &&
      stops.every((c) => c.a === 0 || isPageColor(c))
    );
  }

  function classify(el, cs) {
    const c = parseColor(cs.backgroundColor);
    if (!isSurfaceGrey(c)) return null;
    if (el.matches(CONTROLS) || el.matches(FLOAT) || el.matches(CARDS))
      return null;
    // Keep the highlight on the selected suggestion.
    if (el.closest(SUGGEST)) return el.closest("li") ? "chip" : "clear";
    if (el.closest(`${SEARCHBOX}, ${RAIL}, ${DRAWER}`)) return "clear";

    const box = el.getBoundingClientRect();
    if (box.width < 24 || box.height < 16) return null;

    const rounded = [
      cs.borderTopLeftRadius,
      cs.borderTopRightRadius,
      cs.borderBottomRightRadius,
    ].some((r) => parseFloat(r) >= 10);
    const bordered =
      parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none";

    if (isPageColor(c) && !bordered) return "clear";
    if (box.width >= 150 && box.height >= 80) {
      if (
        cs.position === "sticky" ||
        cs.position === "fixed" ||
        cs.position === "absolute"
      )
        return "float";
      return "card";
    }
    return rounded ? "chip" : "card";
  }

  function nativeState(el, mark) {
    const cs = getComputedStyle(el);
    if (!mark)
      return { next: classify(el, cs), fade: isFade(cs.backgroundImage) };
    el.setAttribute(MEASURE, "");
    el.removeAttribute(SURFACE);
    const state = { next: classify(el, cs), fade: isFade(cs.backgroundImage) };
    el.setAttribute(SURFACE, mark);
    cs.backgroundColor;
    el.removeAttribute(MEASURE);
    return state;
  }

  function hideNag(el) {
    if (el.childElementCount || !NAG_TEXT.test((el.textContent || "").trim()))
      return;
    const panel = el.closest('[role="complementary"], [role="dialog"]');
    if (panel) panel.setAttribute(HIDDEN, "");
  }

  function hideLocation(el) {
    if (
      el.childElementCount ||
      !LOCATION_TEXT.test((el.textContent || "").trim())
    )
      return;
    let row = el;
    for (
      let p = el.parentElement, i = 0;
      p && i < 3;
      p = p.parentElement, i++
    ) {
      if (p.getBoundingClientRect().height > 70) break;
      row = p;
    }
    row.setAttribute(HIDDEN, "");
  }

  function fixAppElement(el) {
    if (el.hasAttribute(SURFACE) || el.matches(APP_KEEP)) return;
    const cs = getComputedStyle(el);
    if (!isSurfaceGrey(parseColor(cs.backgroundColor))) return;
    // A sticky header needs a tint, or icons scroll visibly through its text.
    el.setAttribute(SURFACE, cs.position === "sticky" ? "head" : "clear");
  }

  function fixElement(el) {
    if (
      !el.isConnected ||
      el === document.body ||
      el === document.documentElement
    )
      return;
    if (el.closest(IGNORE)) return;
    hideLocation(el);
    hideNag(el);
    if (!dark) return;
    if (isMenuFrame) {
      if (document.querySelector(MENU_ROOTS)) fixAppElement(el);
      return;
    }
    if (el.hasAttribute(NOFADE)) return;
    const mark = el.getAttribute(SURFACE);
    const { next, fade } = nativeState(el, mark);
    if (fade) el.setAttribute(NOFADE, "");
    if (next === mark) return;
    if (next) el.setAttribute(SURFACE, next);
    else el.removeAttribute(SURFACE);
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

  function run(deadline) {
    scheduled = false;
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

  function rescanAll() {
    if (!document.body) return;
    syncTheme();
    readPageColor();
    roots.add(document.body);
    schedule();
  }

  function watchForTargets() {
    if (!document.body) {
      new MutationObserver((_, obs) => {
        if (!document.body) return;
        obs.disconnect();
        watchForTargets();
      }).observe(document.documentElement, { childList: true, subtree: true });
      return;
    }

    inject();
    rescanAll();

    new MutationObserver((mutations) => {
      for (const m of mutations) {
        const target = m.target;
        if (target.closest(IGNORE)) continue;
        if (m.type === "childList") {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1) roots.add(node);
          }
          for (let p = target, i = 0; p && i < 4; p = p.parentElement, i++)
            queue.add(p);
        } else if (m.attributeName === "class") {
          roots.add(target);
        } else {
          queue.add(target);
        }
      }
      if (roots.size || queue.size) schedule();
    }).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden"],
    });
  }

  function recheckChain(target) {
    for (
      let n = target, i = 0;
      n && n.nodeType === 1 && i < 8;
      n = n.parentElement, i++
    ) {
      fixElement(n);
    }
  }

  function installRechecks() {
    const onEvent = (e) => recheckChain(e.target);
    document.addEventListener("pointerover", onEvent, { passive: true });
    document.addEventListener("pointerout", onEvent, { passive: true });
    document.addEventListener("focusin", onEvent, { passive: true });
    document.addEventListener(
      "transitionend",
      (e) => {
        if (e.propertyName === "background-color") recheckChain(e.target);
      },
      { passive: true },
    );
    window.addEventListener("popstate", rescanAll);
    window.addEventListener("load", rescanAll, { once: true });
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", () => setTimeout(rescanAll, 100));
  }

  // Element picker: Alt+C toggles, Up/Down walks parents, X or click copies a report.
  const picker = { on: false, stack: [], depth: 0, box: null, tag: null };

  function uiNode(styles) {
    const n = document.createElement("div");
    n.setAttribute("data-g-ui", "");
    n.style.cssText =
      "position:fixed;z-index:2147483647;pointer-events:none !important;display:none;" +
      styles;
    document.documentElement.appendChild(n);
    return n;
  }

  function hitTest(x, y) {
    const force = makeStyle(
      "g-force",
      "*, *::before, *::after { pointer-events: auto !important; }",
    );
    document.documentElement.appendChild(force);
    const el = document.elementFromPoint(x, y);
    force.remove();
    const chain = [];
    for (let n = el; n; n = n.parentElement) chain.push(n);
    return chain;
  }

  function segment(el) {
    const tag = el.tagName.toLowerCase();
    const id = el.id && !/\d/.test(el.id) ? "#" + CSS.escape(el.id) : "";
    const cls = [...el.classList]
      .slice(0, 3)
      .map((c) => "." + CSS.escape(c))
      .join("");
    return tag + id + cls;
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
      backgroundImage: cs.backgroundImage,
      boxShadow: cs.boxShadow,
      backdropFilter: cs.backdropFilter || cs.webkitBackdropFilter,
      opacity: cs.opacity,
    };
  }

  function describe(el) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const info = {
      selector: segment(el),
      mark: el.getAttribute(SURFACE),
      size: `${Math.round(r.width)}x${Math.round(r.height)}`,
      position: cs.position,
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

  function capture() {
    const el = picker.stack[picker.depth];
    if (!el) return toast("Move the mouse over something first");
    // Path only, no query string or page HTML, so a shared report carries no searches or location.
    const report = {
      url: location.pathname,
      chain: picker.stack.slice(picker.depth, picker.depth + 8).map(describe),
    };
    const text = JSON.stringify(report, null, 2);
    window.__picked = el;
    console.log("[picker]", text);
    const done = () => toast("Copied " + segment(el));
    const failed = () => toast("Clipboard blocked, copy it from the console");
    if (navigator.clipboard)
      navigator.clipboard.writeText(text).then(done, failed);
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
        if (!picker.on) return;
        picker.stack = hitTest(e.clientX, e.clientY);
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

  // Inside the account frame: tell the page where the card is, so the blur matches it exactly.
  function reportAccountShape() {
    let last = "";
    const watched = new Set();
    const send = () => {
      const root = document.querySelector(ACCOUNT_ROOT);
      if (!root) return;
      // The card is the outermost rounded box around the menu; unrounded wrappers are just spacing.
      let card = root;
      let radius = parseFloat(getComputedStyle(root).borderTopLeftRadius) || 0;
      for (
        let n = root.parentElement;
        n && n !== document.body;
        n = n.parentElement
      ) {
        const rounded =
          parseFloat(getComputedStyle(n).borderTopLeftRadius) || 0;
        if (rounded >= 16) {
          card = n;
          radius = rounded;
        }
      }
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const inset = [
        r.top,
        window.innerWidth - r.right,
        window.innerHeight - r.bottom,
        r.left,
      ].map((v) => Math.max(0, Math.round(v)));
      const shape = { type: SHAPE_MESSAGE, inset, radius: radius || 28 };
      const key = JSON.stringify(shape);
      if (key === last) return;
      last = key;
      window.parent.postMessage(shape, "https://www.google.com");
    };
    const sizes = new ResizeObserver(send);
    const watch = () => {
      for (const el of [
        document.documentElement,
        document.querySelector(ACCOUNT_ROOT),
      ]) {
        if (el && !watched.has(el)) {
          watched.add(el);
          sizes.observe(el);
        }
      }
      send();
    };
    new MutationObserver(watch).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    window.addEventListener("load", () => {
      last = "";
      watch();
    });
    window.addEventListener("resize", send);
    // The frame is preloaded hidden; resend when it is shown in case the page missed the first report.
    document.addEventListener("visibilitychange", () => {
      last = "";
      send();
    });
    window.addEventListener("focus", () => {
      last = "";
      send();
    });
    window.addEventListener(
      "pointerover",
      () => {
        last = "";
        send();
      },
      { once: true },
    );
    watch();
  }

  function fitAccountFrame() {
    window.addEventListener("message", (e) => {
      if (
        e.origin !== "https://ogs.google.com" ||
        !e.data ||
        e.data.type !== SHAPE_MESSAGE
      )
        return;
      const { inset, radius } = e.data;
      if (
        !Array.isArray(inset) ||
        inset.length !== 4 ||
        ![...inset, radius].every(Number.isFinite)
      )
        return;
      const frame = [...document.querySelectorAll("iframe")].find(
        (f) => f.contentWindow === e.source,
      );
      if (!frame) return;
      frame.setAttribute(ACCOUNT, "");
      if (!dark) return;
      const sides = inset.map((v) => v + "px").join(" ");
      frame.style.setProperty(
        "clip-path",
        `inset(${sides} round ${radius}px)`,
        "important",
      );
    });
  }

  if (isMenuFrame) reportAccountShape();
  else fitAccountFrame();

  inject();
  watchForTargets();
  installRechecks();
  installPicker();
})();
