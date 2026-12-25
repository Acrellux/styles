// ==UserScript==
// @name         GitHub Glass
// @namespace    https://github.com/Acrellux/styles
// @version      2026.12.25.0637
// @description  Translucent glass styling for GitHub.
// @author       Acrellux
// @match        https://github.com/*
// @match        https://gist.github.com/*
// @updateURL    https://raw.githubusercontent.com/Acrellux/styles/main/scripts/github.user.js
// @downloadURL  https://raw.githubusercontent.com/Acrellux/styles/main/scripts/github.user.js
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
  const PLATE_HOVER = "rgba(255, 255, 255, 0.11)";
  const DROPDOWN_TINT = "rgba(14, 16, 20, 0.82)";
  const LINE = "rgba(255, 255, 255, 0.11)";
  const FADE_TIME = "220ms";

  const SURFACE = "data-gh-surface";
  const CORNERS = "data-gh-corners";
  const STUCK = "data-gh-stuck";
  const MEASURE = "data-gh-measure";
  // A README code block is a wrapper around a <pre>, and the <pre> is often narrower than the wrapper.
  const CODE_WRAP =
    ".markdown-body :is(.snippet-clipboard-content, .highlight)";
  const CODE = `.markdown-body pre, ${CODE_WRAP}`;
  const TRIMMED = "data-gh-trimmed";
  const BADGE = ".user-status-circle-badge";
  const CARD = `:is([${SURFACE}="card"], [${SURFACE}="strip"])`;

  const FLOAT = `:is([class*="prc-Overlay-Overlay"], .Overlay:not(.Overlay--hidden), .dropdown-menu, .SelectMenu-modal, .Popover-message, .Box-overlay, .suggester, [role="menu"], [role="dialog"], [role="listbox"], [class*="Dropdown-module"], [class*="Dropdown__"])`;
  const HEADERS = `:is(header.GlobalNav, header.AppHeader, .AppHeader, .header-logged-out, header.HeaderMktg)`;
  const IGNORE = "img, video, canvas, svg, iframe, [data-gh-ui]";
  const SKIP_CARD =
    "a, button, input, textarea, select, summary, label, [role='button'], .btn, .Label, .Counter, .State";

  const glass = (tint) => `
    background-color: ${tint} !important;
    background-image: none !important;
    backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;
    -webkit-backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;`;

  // GitHub paints almost everything from these variables, so most of the work happens here.
  const clearTokens = [
    "--bgColor-default",
    "--page-header-bgColor",
    "--header-bgColor",
    "--dashboard-bgColor",
    "--color-canvas-default",
    "--color-project-header-bg",
    "--codeMirror-bgColor",
    "--codeMirror-gutters-bgColor",
    "--codeMirror-lines-bgColor",
  ];
  const plateTokens = [
    "--bgColor-muted",
    "--bgColor-inset",
    "--card-bgColor",
    "--color-canvas-subtle",
    "--color-canvas-inset",
    "--control-bgColor-rest",
    "--button-default-bgColor-rest",
    "--diffBlob-emptyLine-bgColor",
    "--diffBlob-emptyNum-bgColor",
    "--color-workflow-card-bg",
  ];
  const tokenCSS = [
    ...clearTokens.map((t) => `${t}: transparent !important;`),
    ...plateTokens.map((t) => `${t}: ${PLATE} !important;`),
    `--button-default-bgColor-hover: ${PLATE_HOVER} !important;`,
    `--control-bgColor-hover: ${PLATE_HOVER} !important;`,
    `--overlay-bgColor: ${DROPDOWN_TINT} !important;`,
    `--color-canvas-overlay: ${DROPDOWN_TINT} !important;`,
    `--overlay-borderRadius: ${GLASS_RADIUS} !important;`,
  ].join("\n");

  // Cards are tint only. A blur on a card would trap menus and stop sticky headers inside it from blurring.
  const css = `
    :root:not(#_), [data-color-mode]:not(#_) { ${tokenCSS} }

    html:not(#_):not(#_), body:not(#_):not(#_) { background: transparent !important; }

    ${HEADERS}:not(#_), footer:not(#_) {
      background: transparent !important;
      box-shadow: none !important;
    }

    [${SURFACE}="clear"]:not(#_) {
      background-color: transparent !important;
      background-image: none !important;
    }
    [${SURFACE}="shell"]:not(#_) {
      background: transparent !important;
      border-color: transparent !important;
      box-shadow: none !important;
    }
    ${CARD}:not(#_) {
      background-color: ${GLASS_TINT} !important;
      box-shadow: none !important;
    }
    ${CARD} ${CARD}:not(#_):not(#_) {
      background-color: ${PLATE} !important;
      box-shadow: none !important;
    }

    /* One fill and one rounded shape per code block, owned by the outermost element */
    ${CODE_WRAP}:not(#_), .markdown-body pre:not(#_) {
      background-color: ${PLATE} !important;
      border-radius: ${GLASS_RADIUS} !important;
    }
    ${CODE_WRAP}:not(#_) { overflow: clip !important; }
    ${CODE_WRAP} pre:not(#_) {
      background-color: transparent !important;
      border-radius: 0 !important;
    }

    /* The options strip under the dashboard's Copilot box has no background at all */
    [class*="NewSession__"] [class*="Strip__"]:not(#_):not(#_):not(#_) {
      background: transparent !important;
      box-shadow: none !important;
    }

    /* Status button on the profile picture: solid, in the picture's average color */
    ${BADGE}[data-gh-avatar]:not(#_) {
      background-color: var(--gh-avatar-bg) !important;
      backdrop-filter: none !important;
    }
    ${BADGE}[data-gh-avatar] *:not(#_) {
      color: var(--gh-avatar-fg) !important;
      fill: currentColor;
      background-color: transparent !important;
    }

    [${CORNERS}="all"]:not(#_) { border-radius: ${GLASS_RADIUS} !important; }
    [${CORNERS}="top"]:not(#_) { border-radius: ${GLASS_RADIUS} ${GLASS_RADIUS} 0 0 !important; }
    [${CORNERS}="bottom"]:not(#_) { border-radius: 0 0 ${GLASS_RADIUS} ${GLASS_RADIUS} !important; }
    /* Rounded cards clip their painted rows, unless a sticky header lives inside */
    table[${CORNERS}]:not(#_) { border-collapse: separate !important; border-spacing: 0 !important; overflow: clip !important; }

    /* Sticky bars are invisible at rest and turn to glass once content passes under them */
    [${STUCK}]:not(#_) {
      ${glass("rgba(14, 16, 20, 0.78)")}
      box-shadow: 0 1px 0 ${LINE}, ${GLASS_SHADOW} !important;
    }

    ${FLOAT}:not(#_) {
      ${glass(DROPDOWN_TINT)}
      border-radius: ${GLASS_RADIUS} !important;
      box-shadow: ${GLASS_SHADOW}, inset 0 0 0 1px ${LINE} !important;
    }
    ${FLOAT} ${FLOAT}:not(#_) {
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      box-shadow: none !important;
    }

    /* Side sheets and dialogs rise and fade like the SoundCloud cards instead of sliding in sideways */
    [class*="prc-Dialog-Dialog-"]:not(#_) {
      animation: gh-rise ${FADE_TIME} cubic-bezier(0.2, 0.9, 0.2, 1) backwards !important;
    }
    [class*="prc-Dialog-Backdrop-"]:not(#_) {
      animation: gh-fade ${FADE_TIME} ease backwards !important;
    }
    @keyframes gh-rise { from { opacity: 0; transform: translateY(8px); } }
    @keyframes gh-fade { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      [class*="prc-Dialog-Dialog-"]:not(#_) { animation-name: gh-fade !important; }
    }

    [${SURFACE}] { transition: background-color ${FADE_TIME} ease; }
    [${MEASURE}]:not(#_) { transition: none !important; }
  `;

  let styleEl = null;
  let dark = true;

  function inject() {
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "gh-glass";
      styleEl.textContent = css;
    }
    const host = document.head || document.documentElement;
    if (!host) return;
    if (styleEl.parentNode !== host) host.appendChild(styleEl);
    if (styleEl.sheet) styleEl.sheet.disabled = !dark;
  }

  // GitHub states its theme on <html>: a mode, plus the theme used for light and for dark.
  function syncTheme() {
    const root = document.documentElement;
    const mode = root.getAttribute("data-color-mode");
    if (mode) {
      const osDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const useDark = mode === "dark" || (mode === "auto" && osDark);
      const theme =
        root.getAttribute(useDark ? "data-dark-theme" : "data-light-theme") ||
        (useDark ? "dark" : "light");
      dark = theme.startsWith("dark");
    }
    if (styleEl && styleEl.sheet) styleEl.sheet.disabled = !dark;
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

  // Page-level darks that are hard coded instead of using a variable.
  function isPageDark(c) {
    if (!c || c.a < 0.9) return false;
    if (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) > 20) return false;
    return (c.r + c.g + c.b) / 3 <= 30;
  }

  const stickies = new Set();

  function classify(el) {
    const cs = getComputedStyle(el);
    const out = { surface: null, corners: null };
    if (cs.position === "sticky" && cs.top !== "auto") stickies.add(el);
    if (el.matches(FLOAT) || el.matches(SKIP_CARD) || el.closest(FLOAT))
      return out;

    // Page layout wrappers have rounded corners too, but they are the page, not a card.
    if (el.matches("main") || el.querySelector(":scope > main")) {
      out.surface = "shell";
      return out;
    }

    // Code blocks are styled by CSS alone, so the scan never adds a second layer to them.
    if (el.closest(CODE)) return out;

    const box = el.getBoundingClientRect();
    if (box.width < 200 || box.height < 36) return out;

    const top =
      parseFloat(cs.borderTopLeftRadius) >= 4 &&
      parseFloat(cs.borderTopRightRadius) >= 4;
    const bottom =
      parseFloat(cs.borderBottomLeftRadius) >= 4 &&
      parseFloat(cs.borderBottomRightRadius) >= 4;
    const bordered = ["Top", "Bottom", "Left"].some(
      (side) =>
        parseFloat(cs[`border${side}Width`]) > 0 &&
        cs[`border${side}Style`] !== "none",
    );
    const color = parseColor(cs.backgroundColor);

    if (top || bottom) {
      // A rounded box is a card if something draws it: a border or its own fill.
      if (bordered || (color && color.a > 0)) {
        out.corners = top && bottom ? "all" : top ? "top" : "bottom";
        const strip = !bottom || (!top && box.height < 80);
        out.surface = strip ? "strip" : "card";
        // A body that fills its card adds no second layer, or that card reads brighter than the rest.
        const parent = el.parentElement && el.parentElement.closest(CARD);
        if (parent) {
          const p = parent.getBoundingClientRect();
          if (box.width >= p.width * 0.9 && box.height >= p.height * 0.6)
            out.surface = "clear";
        }
      }
      return out;
    }
    if (isPageDark(color) && cs.position !== "absolute") out.surface = "clear";
    return out;
  }

  function setAttr(el, name, value) {
    if (el.getAttribute(name) === value) return;
    if (value) el.setAttribute(name, value);
    else el.removeAttribute(name);
  }

  // A footer strip can be tucked under the box above it. Solid, that is invisible; translucent,
  // the two tints stack, so cut away the covered part.
  function trimTuckedStrip(el, surface, corners) {
    let overlap = 0;
    const above = el.previousElementSibling;
    if (surface === "strip" && corners === "bottom" && above) {
      const a = above.getBoundingClientRect();
      const own = el.getBoundingClientRect();
      if (a.height > 0) overlap = Math.round(a.bottom - own.top);
    }
    if (overlap > 0 && overlap < el.offsetHeight) {
      el.style.setProperty(
        "clip-path",
        `inset(${overlap}px 0 0 0 round 0 0 ${GLASS_RADIUS} ${GLASS_RADIUS})`,
      );
      el.setAttribute(TRIMMED, "");
    } else if (el.hasAttribute(TRIMMED)) {
      el.style.removeProperty("clip-path");
      el.removeAttribute(TRIMMED);
    }
  }

  function fixElement(el) {
    if (
      !dark ||
      !el.isConnected ||
      el === document.body ||
      el === document.documentElement ||
      el.closest(IGNORE)
    )
      return;
    const marked = el.hasAttribute(SURFACE) || el.hasAttribute(CORNERS);
    const mark = el.getAttribute(SURFACE);
    const corners = el.getAttribute(CORNERS);
    if (marked) {
      el.setAttribute(MEASURE, "");
      el.removeAttribute(SURFACE);
      el.removeAttribute(CORNERS);
    }
    const next = classify(el);
    if (marked) {
      if (mark) el.setAttribute(SURFACE, mark);
      if (corners) el.setAttribute(CORNERS, corners);
      getComputedStyle(el).backgroundColor;
      el.removeAttribute(MEASURE);
    }
    setAttr(el, SURFACE, next.surface);
    setAttr(el, CORNERS, next.corners);
    trimTuckedStrip(el, next.surface, next.corners);
  }

  const avatarColors = new Map();

  function averageColor(img) {
    const size = 32;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    // Only the circle you can actually see counts.
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    let r = 0,
      g = 0,
      b = 0,
      total = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      r += data[i] * a;
      g += data[i + 1] * a;
      b += data[i + 2] * a;
      total += a;
    }
    if (!total) return null;
    return [r, g, b].map((v) => Math.round(v / total));
  }

  function loadAverage(src) {
    if (!avatarColors.has(src)) {
      avatarColors.set(
        src,
        new Promise((resolve) => {
          // A separate CORS copy, because the page's own <img> would taint the canvas.
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            try {
              resolve(averageColor(img));
            } catch {
              resolve(null);
            }
          };
          img.onerror = () => resolve(null);
          img.src = src + (src.includes("?") ? "&" : "?") + "gh-glass=1";
        }),
      );
    }
    return avatarColors.get(src);
  }

  function tintBadges() {
    const avatar = document.querySelector(
      "img.avatar-user[width='296'], .js-profile-editable-replace img.avatar",
    );
    if (!avatar) return;
    const src = avatar.currentSrc || avatar.src;
    for (const badge of document.querySelectorAll(BADGE)) {
      if (badge.getAttribute("data-gh-avatar") === src) continue;
      loadAverage(src).then((rgb) => {
        if (!rgb || !badge.isConnected) return;
        const light = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] > 140;
        badge.style.setProperty("--gh-avatar-bg", `rgb(${rgb.join(", ")})`);
        badge.style.setProperty(
          "--gh-avatar-fg",
          light ? "#1f2328" : "#f0f6fc",
        );
        badge.setAttribute("data-gh-avatar", src);
      });
    }
  }

  let stuckScheduled = false;

  function updateStuck() {
    stuckScheduled = false;
    for (const el of stickies) {
      if (!el.isConnected) {
        stickies.delete(el);
        continue;
      }
      const offset = parseFloat(getComputedStyle(el).top) || 0;
      // The code viewer's sticky wrapper is 0px tall, so its child is what gets painted.
      const pane =
        el.getBoundingClientRect().height > 0 ? el : el.firstElementChild;
      if (!pane) continue;
      const r = pane.getBoundingClientRect();
      // Only horizontal bars turn to glass. Tall sticky columns (sidebars, file trees) stay clear.
      const bar = r.height > 0 && r.height <= 160 && r.width > r.height;
      const stuck = dark && window.scrollY > 0 && bar && r.top <= offset + 1;
      if (pane.hasAttribute(STUCK) !== stuck)
        pane.toggleAttribute(STUCK, stuck);
    }
  }

  function scheduleStuck() {
    if (stuckScheduled) return;
    stuckScheduled = true;
    requestAnimationFrame(updateStuck);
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
    tintBadges();
    if (queue.size) schedule();
    else scheduleStuck();
  }

  function rescanAll() {
    inject();
    syncTheme();
    if (!document.body) return;
    roots.add(document.body);
    schedule();
  }

  // Watches <html>, not <body>: GitHub swaps the whole body when you navigate.
  function watch() {
    new MutationObserver((mutations) => {
      if (!styleEl.isConnected) inject();
      for (const m of mutations) {
        const target = m.target;
        if (target === document.documentElement && m.type === "attributes") {
          if (
            /^data-(color-mode|light-theme|dark-theme)$/.test(m.attributeName)
          )
            rescanAll();
          continue;
        }
        if (target.closest(IGNORE)) continue;
        if (m.type === "childList") {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1 && node !== styleEl) roots.add(node);
          }
          for (let p = target, i = 0; p && i < 4; p = p.parentElement, i++)
            queue.add(p);
        } else {
          roots.add(target);
        }
      }
      if (roots.size || queue.size) schedule();
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "class",
        "hidden",
        "open",
        "data-color-mode",
        "data-light-theme",
        "data-dark-theme",
      ],
    });
  }

  function installRechecks() {
    for (const type of [
      "turbo:load",
      "turbo:render",
      "soft-nav:end",
      "popstate",
    ])
      document.addEventListener(type, rescanAll);
    window.addEventListener("popstate", rescanAll);
    window.addEventListener("load", rescanAll, { once: true });
    window.addEventListener("resize", rescanAll, { passive: true });
    window.addEventListener("scroll", scheduleStuck, {
      passive: true,
      capture: true,
    });
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", () => setTimeout(rescanAll, 100));
  }

  // Element picker: Alt+C toggles, Up/Down walks parents, X or click copies a report.
  const picker = { on: false, stack: [], depth: 0, box: null, tag: null };

  function uiNode(styles) {
    const n = document.createElement("div");
    n.setAttribute("data-gh-ui", "");
    n.style.cssText =
      "position:fixed;z-index:2147483647;pointer-events:none !important;display:none;" +
      styles;
    document.documentElement.appendChild(n);
    return n;
  }

  function hitTest(x, y) {
    const force = document.createElement("style");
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
      borderRadius: cs.borderRadius,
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
    // No page path or HTML: on GitHub both can name private repositories.
    const report = {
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
    if (on && !picker.box?.isConnected) {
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

  function boot() {
    inject();
    syncTheme();
    watch();
    installRechecks();
    installPicker();
    rescanAll();
  }

  if (document.documentElement) boot();
  else
    new MutationObserver((_, obs) => {
      if (!document.documentElement) return;
      obs.disconnect();
      boot();
    }).observe(document, { childList: true });
})();
