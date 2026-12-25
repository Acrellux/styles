// ==UserScript==
// @name         YouTube Glass
// @namespace    https://github.com/Acrellux/styles
// @version      2026.12.25.0559
// @description  Translucent glass styling for YouTube.
// @author       Acrellux
// @match        https://www.youtube.com/*
// @updateURL    https://raw.githubusercontent.com/Acrellux/styles/main/scripts/youtube.user.js
// @downloadURL  https://raw.githubusercontent.com/Acrellux/styles/main/scripts/youtube.user.js
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
  "use strict";

  const isTopFrame = window === window.top;
  if (!isTopFrame && !location.pathname.startsWith("/live_chat")) return;

  const PAGE_BG = "transparent";
  const GLASS_TINT = "rgba(14, 16, 20, 0.66)";
  const GLASS_BLUR = "24px";
  const GLASS_SATURATE = 1.5;
  const GLASS_RADIUS = "14px";
  const GLASS_SHADOW = "0 18px 40px rgba(0, 0, 0, 0.32)";
  const PILL_TINT = "rgba(80, 80, 80, 0.45)";
  const PAGE_BLUR = "14px";
  const FADE_TIME = "220ms";
  const AMBIENT_SPREAD_X = 0.9;
  const AMBIENT_SPREAD_Y = 0.85;
  const AMBIENT_BLUR = "40px";
  const AMBIENT_SATURATE = 1.4;
  const AMBIENT_BRIGHTNESS = 1.05;
  const AMBIENT_KEY_GAIN = 2.5;
  const PLATE = "rgba(255, 255, 255, 0.055)";
  const PANEL_TINT = "rgba(250, 250, 250, 0.08)";
  const PANEL_MIN_W = 80;
  const PANEL_MIN_H = 40;

  const FLOAT =
    ":is(tp-yt-paper-dialog, ytd-menu-popup-renderer, ytd-multi-page-menu-renderer, yt-sheet-view-model, yt-dialog-view-model, .ytSearchboxComponentSuggestionsContainer, .ytp-popup)";
  const BARS =
    ":is(#background.ytd-masthead, ytd-feed-filter-chip-bar-renderer #chips-wrapper)";
  const CONTROLS =
    'button, input, textarea, select, option, img, video, canvas, svg, [role="button"], [role="switch"], [role="slider"], [role="progressbar"]';
  const IGNORE =
    "#movie_player, #cinematics, ytd-thumbnail, yt-thumbnail-view-model, [data-yt-ui]";

  const SURFACE = "data-yt-surface";
  const MEASURE = "data-yt-measure";

  const glass = (tint) => `
    background-color: ${tint} !important;
    background-image: none !important;
    backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;
    -webkit-backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;`;

  const sharedCSS = `
    ${FLOAT}:not(#_) {
      ${glass(GLASS_TINT)}
      border: none !important;
      border-radius: ${GLASS_RADIUS} !important;
      box-shadow: ${GLASS_SHADOW} !important;
    }
    ${FLOAT} ${FLOAT}:not(#_) {
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      box-shadow: none !important;
    }
    [${SURFACE}="panel"]:not(#_) {
      background-color: ${PANEL_TINT} !important;
      background-image: none !important;
    }
    [${SURFACE}="clear"]:not(#_) {
      background-color: transparent !important;
      background-image: none !important;
    }
    [${MEASURE}]:not(#_) { transition: none !important; }
  `;

  const topCSS = `
    html:not(#_):not(#_) { background: ${PAGE_BG} !important; }
    body:not(#_), ytd-app:not(#_) { background: transparent !important; }

    html, body { overflow-x: clip !important; }
    #full-bleed-container.ytd-watch-flexy:not(#_) {
      background: transparent !important;
      overflow: visible !important;
    }
    #cinematics.ytd-watch-flexy:not(#_) {
      overflow: visible !important;
      pointer-events: none !important;
      transform: scale(${AMBIENT_SPREAD_X}, ${AMBIENT_SPREAD_Y}) !important;
      filter: ${AMBIENT_KEY_GAIN ? "url(#yt-ambient-key)" : ""} blur(${AMBIENT_BLUR}) saturate(${AMBIENT_SATURATE}) brightness(${AMBIENT_BRIGHTNESS}) !important;
    }
    ytd-watch-flexy :is(#columns, #below, #secondary).ytd-watch-flexy:not(#_) {
      position: relative !important;
      z-index: 1 !important;
    }

    ${BARS}:not(#_) {
      background: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      opacity: 1 !important;
      transition: background-color ${FADE_TIME} ease, backdrop-filter ${FADE_TIME} ease !important;
    }
    html[data-yt-scrolled] #background.ytd-masthead:not(#_) {
      ${glass("rgba(14, 16, 20, 0.45)")}
    }
    ytd-feed-filter-chip-bar-renderer :is(#left-arrow-button, #right-arrow-button):not(#_) {
      background: transparent !important;
    }
    ytd-feed-filter-chip-bar-renderer :is(#left-arrow, #right-arrow):not(#_)::after {
      background: none !important;
    }
    #frosted-glass.ytd-app:not(#_) {
      background: transparent !important;
      backdrop-filter: none !important;
    }
    #guide-content.ytd-app:not(#_),
    ytd-mini-guide-renderer:not(#_),
    ytd-mini-guide-entry-renderer:not(#_) { background: transparent !important; }
    tp-yt-app-drawer #contentContainer:not(#_) { ${glass(GLASS_TINT)} }
    ytd-app[guide-persistent-and-visible] tp-yt-app-drawer :is(#contentContainer, #scrim):not(#_) {
      background: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }

    #tabs-divider.ytd-tabbed-page-header:not(#_) { display: none !important; }
    tp-yt-app-header#header.ytd-tabbed-page-header:not(#_)::before { box-shadow: none !important; }
    tp-yt-app-header#header.ytd-tabbed-page-header tp-yt-app-toolbar:not(#_) { box-shadow: none !important; }

    .ytSearchboxComponentInputBox:not(#_) { background-color: ${PLATE} !important; }
    yt-copy-link-renderer #bar:not(#_) { background-color: ${PLATE} !important; }

    .ytp-time-wrapper:not(#_),
    .ytp-right-controls:not(#_),
    .ytp-left-controls > .ytp-play-button:not(#_) { ${glass(PILL_TINT)} }

    tp-yt-iron-overlay-backdrop:not(#_) { background-color: transparent !important; }
    ytd-page-manager:not(#_), #masthead-container:not(#_) { transition: filter ${FADE_TIME} ease !important; }
    html:has(tp-yt-iron-overlay-backdrop.opened) :is(ytd-page-manager, #masthead-container):not(#_) {
      filter: blur(${PAGE_BLUR}) !important;
    }
  `;

  const chatCSS = `
    html, body, yt-live-chat-app, yt-live-chat-renderer,
    yt-live-chat-header-renderer, yt-live-chat-message-input-renderer,
    yt-live-chat-item-list-renderer {
      background: transparent !important;
    }
  `;

  let styleEl = null;

  const syncTheme = () => {
    if (styleEl && styleEl.sheet)
      styleEl.sheet.disabled = !document.documentElement.hasAttribute("dark");
  };

  function inject() {
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "yt-bg-strip";
      styleEl.textContent = sharedCSS + (isTopFrame ? topCSS : chatCSS);
    }
    (document.head || document.documentElement).appendChild(styleEl);
    syncTheme();
  }

  function keepLast() {
    new MutationObserver(() => {
      if (document.head.lastElementChild !== styleEl) inject();
    }).observe(document.head, { childList: true });
    new MutationObserver(syncTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dark"],
    });
  }

  function installAmbientKey() {
    if (!isTopFrame || !AMBIENT_KEY_GAIN) return;
    const make = (tag, attrs, parent) => {
      const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      parent.appendChild(n);
      return n;
    };
    const svg = make(
      "svg",
      {
        "data-yt-ui": "",
        width: 0,
        height: 0,
        "aria-hidden": "true",
        style: "position:absolute;pointer-events:none",
      },
      document.documentElement,
    );
    const filter = make(
      "filter",
      { id: "yt-ambient-key", "color-interpolation-filters": "sRGB" },
      svg,
    );
    const g = AMBIENT_KEY_GAIN;
    make(
      "feColorMatrix",
      {
        in: "SourceGraphic",
        type: "matrix",
        result: "luma",
        values: `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  ${0.21 * g} ${0.72 * g} ${0.07 * g} 0 0`,
      },
      filter,
    );
    make(
      "feComposite",
      { in: "SourceGraphic", in2: "luma", operator: "in" },
      filter,
    );
  }

  function syncScroll() {
    document.documentElement.toggleAttribute(
      "data-yt-scrolled",
      window.scrollY > 8,
    );
  }

  function darkGrayLevel(color) {
    const m = color.match(/^rgba?\(([^)]+)\)$/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1]
      .split(/[\s,\/]+/)
      .filter(Boolean)
      .map(Number);
    if (a < 0.9) return null;
    if (Math.max(r, g, b) - Math.min(r, g, b) > 8) return null;
    const level = (r + g + b) / 3;
    return level >= 10 && level <= 64 ? level : null;
  }

  function classify(el, bg) {
    const level = darkGrayLevel(bg);
    if (level === null) return null;
    if (el.matches(CONTROLS) || el.matches(FLOAT) || el.matches(BARS))
      return null;
    if (el.closest(FLOAT)) return "clear";
    if (level <= 19) return "clear";
    const box = el.getBoundingClientRect();
    return box.width >= PANEL_MIN_W && box.height >= PANEL_MIN_H
      ? "panel"
      : null;
  }

  function nativeBackground(el, mark) {
    if (!mark) return getComputedStyle(el).backgroundColor;
    el.setAttribute(MEASURE, "");
    el.removeAttribute(SURFACE);
    const bg = getComputedStyle(el).backgroundColor;
    el.setAttribute(SURFACE, mark);
    getComputedStyle(el).backgroundColor;
    el.removeAttribute(MEASURE);
    return bg;
  }

  function fixBackground(el) {
    if (
      !el.isConnected ||
      el === document.body ||
      el === document.documentElement
    )
      return;
    if (el.closest(IGNORE)) return;
    const mark = el.getAttribute(SURFACE);
    const next = classify(el, nativeBackground(el, mark));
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
      fixBackground(el);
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
      fixBackground(n);
    }
  }

  function installRechecks() {
    const onEvent = (e) => recheckChain(e.target);
    document.addEventListener("pointerover", onEvent, { passive: true });
    document.addEventListener("pointerout", onEvent, { passive: true });
    document.addEventListener(
      "transitionend",
      (e) => {
        if (e.propertyName === "background-color") recheckChain(e.target);
      },
      { passive: true },
    );
    document.addEventListener("yt-navigate-finish", () => {
      syncScroll();
      rescanAll();
    });
    window.addEventListener("scroll", syncScroll, { passive: true });
    window.addEventListener("load", rescanAll, { once: true });
  }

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
    n.setAttribute("data-yt-ui", "");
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
      .filter((c) => !/\d/.test(c) && c !== "style-scope" && c !== tag)
      .slice(0, 2)
      .map((c) => "." + CSS.escape(c))
      .join("");
    return tag + id + cls;
  }

  function stableSelector(el) {
    const parts = [segment(el)];
    for (
      let n = el.parentElement;
      n && n !== document.body && parts.length < 3;
      n = n.parentElement
    ) {
      if (n.tagName.includes("-")) parts.unshift(segment(n));
    }
    return parts.join(" ");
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
      filter: cs.filter,
      opacity: cs.opacity,
    };
  }

  function describe(el) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const info = {
      selector: stableSelector(el),
      matches: document.querySelectorAll(stableSelector(el)).length,
      mark: el.getAttribute(SURFACE),
      size: `${Math.round(r.width)}x${Math.round(r.height)}`,
      ...paintOf(cs),
      pointerEvents: cs.pointerEvents,
      inline: el.getAttribute("style"),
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
    const report = {
      url: location.pathname,
      frame: isTopFrame ? "top" : "iframe",
      rootBackground: getComputedStyle(document.documentElement)
        .backgroundColor,
      chain: picker.stack.slice(picker.depth, picker.depth + 8).map(describe),
      html: el.outerHTML.slice(0, 1500),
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
    keepLast();
    installAmbientKey();
    syncScroll();
    watchForTargets();
    installRechecks();
    installPicker();
  }

  if (document.head) {
    boot();
  } else {
    new MutationObserver((_, obs) => {
      if (document.head) {
        obs.disconnect();
        boot();
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
})();
