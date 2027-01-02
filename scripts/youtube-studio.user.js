// ==UserScript==
// @name         YouTube Studio Glass
// @namespace    https://github.com/Acrellux/styles
// @version      2027.01.02.1200
// @description  Translucent glass styling for YouTube Studio.
// @author       Acrellux
// @match        https://studio.youtube.com/*
// @updateURL    https://raw.githubusercontent.com/Acrellux/styles/main/scripts/youtube-studio.user.js
// @downloadURL  https://raw.githubusercontent.com/Acrellux/styles/main/scripts/youtube-studio.user.js
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==
(function () {
  "use strict";

  // The live chat inside the control room is a www.youtube.com frame,
  // so YouTube Glass styles it. This script only handles Studio's own page.
  const GLASS_TINT = "rgba(16, 16, 16, 0.3)";
  const GLASS_BLUR = "24px";
  const GLASS_SATURATE = 1.5;
  const GLASS_LIFT = 1.35; // brightens what shows through
  const GLASS_RADIUS = "14px";
  const GLASS_SHADOW = "0 18px 40px rgba(0, 0, 0, 0.32)";
  // Sits behind the page, under each popup. A blur over a see-through window is
  // drawn on top of the sharp content instead of replacing it, unless there is
  // something solid at the bottom of the stack.
  const BACKING_TINT = "rgb(28, 28, 28)";
  const BAR_TINT = "rgba(16, 16, 16, 0.72)";
  // Popups sit on already-dark cards, so they need a much thinner tint.
  const POPUP_TINT = "rgba(16, 16, 16, 0.28)";
  const FADE_TIME = "220ms";
  const PLATE = "rgba(255, 255, 255, 0.055)";
  const PANEL_TINT = "rgba(250, 250, 250, 0.08)";
  const PANEL_MIN_W = 160;
  const PANEL_MIN_H = 56;
  // A grey surface covering this much of the window is the page, not a card.
  const PAGE_COVER_W = 0.7;
  const PAGE_COVER_H = 0.7;

  const FLOAT =
    ":is(tp-yt-paper-dialog:not(.yta-explore-dialog > *), tp-yt-iron-dropdown #contentWrapper > *, ytcp-multi-page-menu-renderer, .ytSearchboxComponentSuggestionsContainer, ytcp-paper-tooltip-placeholder:is([type='custom-content'], [type='explanatory']) #tooltip)";
  const CONTROLS =
    'button, input, textarea, select, option, img, video, canvas, svg, [role="button"], [role="switch"], [role="slider"], [role="progressbar"], [role="checkbox"], [role="radio"]';
  const IGNORE =
    "video, canvas, svg, img, iframe, ytcp-video-thumbnail, ytcp-thumbnail-with-title, [class*='Switch'], [data-yts-ui]";

  const SCROLLED = "data-yts-scrolled";
  const SCROLLED_X = "data-yts-scrolled-x";
  const SURFACE = "data-yts-surface";

  const glass = (tint) => `
    background-color: ${tint} !important;
    background-image: none !important;
    backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) brightness(${GLASS_LIFT}) !important;
    -webkit-backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) brightness(${GLASS_LIFT}) !important;`;

  // Known surfaces are styled by CSS alone, so they are glass on their first
  // frame and stay that way. The script below only catches what is not listed.
  const PAGE =
    ":is(body, ytcp-app, ytcp-header, ytcp-navigation-drawer, main.ytcpEntityPageMain, .main-container.ytcd-video-snapshot-upload, ytcp-filter-bar.yta-explore-filter-bar, yta-explore-table, .table.yta-explore-table, #row-container.yta-explore-table-row, .sticky-column-content, #entity-snapshot, #entity-snapshot-content, #metrics-table)";
  const EXPLORE = ".yta-explore-dialog > tp-yt-paper-dialog";
  const CARD = ":is(.card.ytcd-card, .ytCardViewModelCardViewModelInner)";
  const BAR = `:is(.tabs-bar-header, #header.ytcp-video-section-content, yta-explore-table-header, [${SURFACE}="bar"])`;
  const PIN = `:is(.floating-column, .sticky-column.dimension-column, [${SURFACE}="pin"])`;

  const css = `
    [data-yts-ui="backing"] {
      position: fixed;
      z-index: -1;
      pointer-events: none;
      background: ${BACKING_TINT};
    }
    html:not(#_):not(#_) { background: transparent !important; }
    ${PAGE}:not(#_):not(#_),
    [${SURFACE}="clear"]:not(#_):not(#_) {
      background-color: transparent !important;
      background-image: none !important;
    }
    ${CARD}:not(#_):not(#_),
    [${SURFACE}="panel"]:not(#_):not(#_) {
      background-color: ${PANEL_TINT} !important;
      background-image: none !important;
    }
    [${SURFACE}="panel"]:not(#_):not(#_) { border-radius: ${GLASS_RADIUS} !important; }
    ${CARD} ${CARD}:not(#_):not(#_):not(#_) { background-color: transparent !important; }

    /* The side rail needs its own glass only while it covers the page */
    html:has(#nav-backdrop.opened) ytcp-navigation-drawer:not(#_):not(#_):not(#_) {
      ${glass(GLASS_TINT)}
    }

    ${FLOAT}:not(#_):not(#_) {
      ${glass(GLASS_TINT)}
      border-radius: ${GLASS_RADIUS} !important;
      box-shadow: ${GLASS_SHADOW} !important;
    }
    /* Nested floats stay empty; a tooltip keeps its glass even inside a dialog */
    ${FLOAT} ${FLOAT}:not(#_):not(#tooltip) {
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      box-shadow: none !important;
    }

    /* Sticky headers stay empty until something scrolls under them.
       BAR is a header block, PIN is a column held against sideways scroll. */
    ${BAR}:not(#_):not(#_),
    ${PIN}:not(#_):not(#_) {
      background-color: transparent !important;
      background-image: none !important;
      transition: background-color ${FADE_TIME} ease, backdrop-filter ${FADE_TIME} ease !important;
    }
    html[${SCROLLED}] ${BAR}:not(#_):not(#_):not(#_),
    html[${SCROLLED_X}] ${PIN}:not(#_):not(#_):not(#_) {
      ${glass(BAR_TINT)}
    }
    /* The tab strip and table header read as one rounded block */
    .tabs-bar-header:not(#_):not(#_) { border-radius: ${GLASS_RADIUS} 0 0 0 !important; }
    #header.ytcp-video-section-content:not(#_):not(#_) { border-radius: 0 0 0 ${GLASS_RADIUS} !important; }
    /* Advanced mode's table: the header and pinned column share rounded corners */
    yta-explore-table-header:not(#_):not(#_) { border-radius: ${GLASS_RADIUS} ${GLASS_RADIUS} 0 0 !important; }
    yta-explore-table-header .sticky-column:not(#_):not(#_) { border-radius: ${GLASS_RADIUS} 0 0 0 !important; }
    yta-explore-table-row:last-of-type .sticky-column:not(#_):not(#_) { border-radius: 0 0 0 ${GLASS_RADIUS} !important; }

    /* Advanced mode: see-through like any page, with the page under it hidden */
    ${EXPLORE}:not(#_):not(#_):not(#_) {
      background: transparent !important;
      box-shadow: none !important;
      border-radius: 0 !important;
    }
    html:has(${EXPLORE}:not([aria-hidden="true"], [style*="display: none"])) .ytcpEntityPageMainContainer {
      visibility: hidden !important;
    }
    .yta-explore-dialog { visibility: visible !important; }
    yta-explore-table-row:hover #row-container:not(#_):not(#_):not(#_) {
      background-color: ${PLATE} !important;
    }
    #add-metric-icon:not(#_)::before { background-color: ${BAR_TINT} !important; }

    ytcp-searchbox input:not(#_), ytcp-omnisearch input:not(#_) {
      background-color: transparent !important;
    }

    /* Some dialogs (Settings, Advanced mode) bring their own 80% black backdrop */
    .popup-host-behavior-backdrop:not(#_) {
      background-color: transparent !important;
    }
    /* No page-wide dim or blur: each dialog blurs only what is behind itself */
    html:has(:is(ytcp-dialog:not(.yta-explore-dialog), ytcp-uploads-dialog) tp-yt-paper-dialog:not([aria-hidden="true"], .inline)) tp-yt-iron-overlay-backdrop.opened:not(#_) {
      background-color: transparent !important;
    }

    /* Rich popups (video ranking, help text): thinner than menus */
    ytcp-paper-tooltip-placeholder:is([type="custom-content"], [type="explanatory"]) #tooltip:not(#_):not(#_):not(#_) {
      background-color: ${POPUP_TINT} !important;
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
      styleEl.id = "yts-bg-strip";
      styleEl.textContent = css;
    }
    // Added once and never moved: moving a stylesheet restyles the whole page.
    document.documentElement.appendChild(styleEl);
    syncTheme();
  }

  function keepAlive() {
    new MutationObserver(() => {
      if (!styleEl.isConnected) inject();
    }).observe(document.documentElement, { childList: true });
    new MutationObserver(syncTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dark"],
    });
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

  // Studio paints the page, the rail and the cards in the same grey, so the
  // level cannot tell them apart. Size, position and nesting do.
  function classify(el, bg) {
    if (darkGrayLevel(bg) === null) return null;
    if (el.matches(CONTROLS) || el.matches(FLOAT)) return null;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    // Knobs, dots and other small dark shapes are drawings, not surfaces.
    if (box.width < 48 && box.height < 48) return null;
    // A sticky cell inside a header or row must not add a second tint.
    if (getComputedStyle(el).position === "sticky")
      return el.matches(".floating-column, .sticky-column") ||
        el.parentElement?.closest(BAR)
        ? "pin"
        : "bar";
    if (el.closest(FLOAT)) return "clear";
    if (
      box.width >= innerWidth * PAGE_COVER_W &&
      box.height >= innerHeight * PAGE_COVER_H
    )
      return "clear";
    if (el.closest("ytcp-header, ytcp-navigation-drawer, #navigation-drawer"))
      return "clear";
    // One layer per stack: anything inside a card or bar stays empty.
    if (el.parentElement?.closest(`${CARD}, [${SURFACE}="panel"], ${BAR}`))
      return "clear";
    return box.width >= PANEL_MIN_W && box.height >= PANEL_MIN_H
      ? "panel"
      : "clear";
  }

  // A mark is permanent. Nothing is ever stripped and re-applied to re-check it,
  // because that is what shows up as a flash of solid colour.
  function fixBackground(el) {
    if (
      el.hasAttribute(SURFACE) ||
      el === document.body ||
      el === document.documentElement ||
      // A hover colour must not become a permanent mark.
      el.matches(":hover") ||
      el.closest(IGNORE)
    )
      return;
    const next = classify(el, getComputedStyle(el).backgroundColor);
    if (next) el.setAttribute(SURFACE, next);
  }

  // Parents go first, so a child can see that it sits inside a card.
  function fixTree(root) {
    if (root.closest(IGNORE)) return;
    fixBackground(root);
    root.querySelectorAll("*").forEach(fixBackground);
  }

  // Studio often applies a component's colours after its elements are already
  // in the page, with no mutation on them. Look again for anything unmarked.
  let sweepTimer = 0;
  function sweepLater() {
    if (sweepTimer) return;
    sweepTimer = setTimeout(() => {
      sweepTimer = 0;
      fixTree(document.body);
    }, 600);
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

    fixTree(document.body);
    // Late stylesheets are the usual reason a block stays dark.
    new MutationObserver(sweepLater).observe(document.head, { childList: true });
    document.addEventListener("load", sweepLater, { capture: true, passive: true });
    [1000, 2500, 5000].forEach((ms) => setTimeout(() => fixTree(document.body), ms));

    // Runs before the browser paints, so new surfaces never show up solid.
    new MutationObserver((mutations) => {
      const roots = new Set();
      for (const m of mutations) {
        if (m.type === "childList") {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1 && node.isConnected) roots.add(node);
          }
        } else if (!m.target.matches(":hover")) {
          // A hover colour must not become a permanent mark.
          roots.add(m.target);
        }
      }
      roots.forEach(fixTree);
      syncScroll();
      syncBackings();
      sweepLater();
    }).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden", "aria-hidden"],
    });
  }

  const backings = new Map();
  let backingFrame = 0;

  // Product of the element's own and inherited opacity, so a plate fades with
  // its popup. Zero means the popup is not on screen.
  function shownOpacity(el) {
    if (getComputedStyle(el).visibility === "hidden") return 0;
    let opacity = 1;
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === "none") return 0;
      opacity *= Number(style.opacity);
    }
    return opacity;
  }

  // Runs every frame only while a popup is showing, to follow its animation.
  function syncBackings() {
    cancelAnimationFrame(backingFrame);
    const live = new Set();
    if (document.documentElement.hasAttribute("dark")) {
      for (const el of document.querySelectorAll(FLOAT)) {
        if (el.parentElement.closest(FLOAT) && el.id !== "tooltip") continue;
        const box = el.getBoundingClientRect();
        if (!box.width || !box.height) continue;
        const opacity = shownOpacity(el);
        if (!opacity) continue;
        let plate = backings.get(el);
        if (!plate) {
          plate = document.createElement("div");
          plate.setAttribute("data-yts-ui", "backing");
          backings.set(el, plate);
          document.documentElement.appendChild(plate);
        }
        Object.assign(plate.style, {
          left: `${box.left}px`,
          top: `${box.top}px`,
          width: `${box.width}px`,
          height: `${box.height}px`,
          borderRadius: getComputedStyle(el).borderRadius,
          opacity: String(opacity),
        });
        live.add(el);
      }
    }
    for (const [el, plate] of backings) {
      if (live.has(el)) continue;
      plate.remove();
      backings.delete(el);
    }
    if (live.size) backingFrame = requestAnimationFrame(syncBackings);
  }

  let scroller = null;

  function syncScroll() {
    const live = scroller && scroller.isConnected && scroller.clientHeight > 0;
    const root = document.documentElement;
    root.toggleAttribute(SCROLLED, Boolean(live && scroller.scrollTop > 8));
    root.toggleAttribute(SCROLLED_X, Boolean(live && scroller.scrollLeft > 0));
  }

  // Studio scrolls inner containers, not the window, so listen in capture.
  function onScroll(e) {
    const t =
      e.target === document ? document.scrollingElement : e.target;
    if (t.closest(FLOAT) || t.clientWidth < innerWidth * 0.5) return;
    scroller = t;
    syncScroll();
  }

  function installScroll() {
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    window.addEventListener("load", () => fixTree(document.body), {
      once: true,
    });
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
    n.setAttribute("data-yts-ui", "");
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
      inline: (el.getAttribute("style") || "").replace(/url\([^)]*\)/g, "url()"),
      position: cs.position,
      borderRadius: cs.borderRadius,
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
      url: location.pathname.replace(/[\w-]{11,}/g, ":id"),
      rootBackground: getComputedStyle(document.documentElement)
        .backgroundColor,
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
    keepAlive();
    watchForTargets();
    installScroll();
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
