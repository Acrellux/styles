// ==UserScript==
// @name         SoundCloud Glass
// @namespace    https://github.com/Acrellux/glass-styles
// @version      2026.12.25.0559
// @description  Glass styling for SoundCloud with an audio-reactive artwork glow.
// @author       Acrellux
// @match        https://soundcloud.com/*
// @updateURL    https://raw.githubusercontent.com/Acrellux/glass-styles/main/scripts/soundcloud.user.js
// @downloadURL  https://raw.githubusercontent.com/Acrellux/glass-styles/main/scripts/soundcloud.user.js
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==
(function () {
  "use strict";

  const win = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
  const isTopFrame = win.self === win.top;

  const sharedPanelCSS = `
    .l-container, .l-content, #content, .stream, .g-bg-primary,
    header.header, .searchBar, .footer, .sidebarModule {
      background: transparent !important;
      background-color: transparent !important;
    }
    .playControls__inner, .playControls__wrapper, .playControls__bg,
    .playControls__panel, .playControlsPanel, .playControlsPanel.sc-background-darkgrey {
      background-image: none !important;
      background-color: transparent !important;
    }
    .playControls__inner::before, .playControls__inner::after,
    .playControls__wrapper::before, .playControls__wrapper::after {
      background: none !important;
      background-image: none !important;
      box-shadow: none !important;
      display: none !important;
    }
    .playControls__inner {
      position: fixed !important;
      bottom: 10px !important;
      width: 50% !important;
      min-width: 900px !important;
      left: 0 !important;
      right: 0 !important;
      margin-left: auto !important;
      margin-right: auto !important;
      border-radius: 16px !important;
      background-color: rgba(80, 80, 80, 0.6) !important;
      box-shadow: 0 0px 20px 10px rgba(35, 35, 35, 0.6) !important;
    }
    .playControls__bg { background-color: transparent !important; box-shadow: none !important; }
    .playControls__inner .sc-button.sc-button-secondary,
    .playControls__inner .sc-button.sc-button-secondary:visited {
      background-color: rgba(255, 255, 255, 0.0) !important;
    }
    .playControls__wrapper.l-container.l-fullwidth { width: 100% !important; max-width: 100% !important; }
    #main section[aria-label$="header"] {
      background: transparent !important;
      background-color: transparent !important;
      background-image: none !important;
    }

    .MuiButton-outlined.MuiButton-colorSecondary { outline-color: rgba(255, 255, 255, 0.16) !important; }
    .soundBadge__additional { background-image: none !important; }

    .modal.modalWhiteout:not(#_) { background-color: rgba(0, 0, 0, 0) !important; }

    .createPlaylistSuggestion__addContainer:not(#_) { background: transparent !important; }
    .createPlaylistSuggestion .soundBadge.compact:not(#_) { padding-right: 150px !important; }
  `;

  const topFrameOnlyCSS = `
    html, body { background: #000 !important; }
    body { position: relative !important; }
    body::before {
      content: "" !important;
      position: fixed !important;
      top: -400px !important;
      left: 60px !important;
      right: 0 !important;
      height: 60vh !important;
      z-index: -1 !important;
      background-image: var(--sc-now-playing-art) !important;
      background-size: 350% !important;
      background-position: center top !important;
      filter: blur(220px) saturate(2) brightness(1) !important;
      opacity: var(--sc-glow-opacity, 1) !important;
      pointer-events: none !important;
      transition: background-image 0.3s ease !important;
    }
    iframe.webiIframe, iframe.webiIframeV2Layout { background: transparent !important; }

    .velvetCakeIframe,
    iframe[src*="artist-events.soundcloud.com"] {
      display: none !important;
    }

    [data-test-id="velvet-cake__title-text"],
    .velvetCakeModule__titleText {
      visibility: hidden;
    }
  `;

  const iframeOnlyCSS = `
    html, body {
      background: transparent !important;
      color-scheme: normal !important;
    }
  `;

  const GLASS_TINT = "rgba(14, 16, 20, 0.66)";
  const GLASS_BLUR = "24px";
  const PAGE_BLUR = "14px";
  const FADE_TIME = "220ms";
  const GLASS_SATURATE = 1.5;
  const GLASS_RADIUS = "14px";
  const GLASS_SHADOW = "0 18px 40px rgba(0, 0, 0, 0.32)";
  const PLATE = "rgba(255, 255, 255, 0.055)";
  const PLATE_HOVER = "rgba(255, 255, 255, 0.08)";
  const PLATE_ACTIVE = "rgba(255, 255, 255, 0.17)";
  const PANEL_TINT = "rgba(250, 250, 250, 0.08)";
  const PANEL_MIN_W = 80;
  const PANEL_MIN_H = 40;

  const FLOAT =
    ':is(.modal__modal, .dropdownMenu, .MuiDialog-paper, .MuiPopover-paper, .MuiMenu-paper, .MuiAutocomplete-paper, [role="menu"])';
  const CONTROLS =
    'button, input, textarea, select, option, img, video, canvas, svg, [role="button"], [role="switch"], [role="slider"], [role="progressbar"], .sc-button';

  const SURFACE = "data-sc-surface";
  const MEASURE = "data-sc-measure";
  const FADE = "data-sc-kill-fade";

  const staticOverrideCSS = `
    ${FLOAT}:not(#_) {
      background-color: ${GLASS_TINT} !important;
      background-image: none !important;
      backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;
      -webkit-backdrop-filter: blur(${GLASS_BLUR}) saturate(${GLASS_SATURATE}) !important;
      border: none !important;
      border-radius: ${GLASS_RADIUS} !important;
      box-shadow: ${GLASS_SHADOW} !important;
    }
    .modal__modal input[type="text"]:not(#_),
    .modal__modal textarea:not(#_) {
      background-color: ${PLATE} !important;
      border: 1px solid transparent !important;
      border-radius: 10px !important;
    }
    .modal__modal input[type="text"]:focus:not(#_),
    .modal__modal textarea:focus:not(#_) { border-color: ${PLATE_ACTIVE} !important; }
    .modal__modal :is(.createPlaylistSuggestion__add, .addToPlaylistButton):not(#_) {
      background-color: ${PLATE_HOVER} !important;
      border: none !important;
      border-radius: 8px !important;
    }
    .modal__modal :is(.createPlaylistSuggestion__add, .addToPlaylistButton):hover:not(#_) {
      background-color: ${PLATE_ACTIVE} !important;
    }
    ${FLOAT} ${FLOAT}:not(#_) {
      background-color: transparent !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: 0 !important;
      box-shadow: none !important;
    }
    :is(iframe[class*="webiIframe"], #content, header.header, .playControls__inner):not(#_) {
      transition: filter ${FADE_TIME} ease !important;
    }
    .modal:not(#_) { transition: opacity ${FADE_TIME} ease !important; }
    .modal :is(.modal__modal, .modal__header):not(#_) {
      transition: opacity ${FADE_TIME} ease, transform ${FADE_TIME} cubic-bezier(0.2, 0.9, 0.2, 1), visibility 0s !important;
    }
    .modal.invisible :is(.modal__modal, .modal__header):not(#_) {
      opacity: 0 !important;
      transform: translateY(8px) !important;
      visibility: hidden !important;
      transition: opacity ${FADE_TIME} ease, transform ${FADE_TIME} ease, visibility 0s linear ${FADE_TIME} !important;
    }
    .dropdownMenu:not(#_) { animation: sc-fade-in ${FADE_TIME} ease both; }
    @keyframes sc-fade-in { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) {
      .modal :is(.modal__modal, .modal__header):not(#_) { transform: none !important; }
    }
    html:has(.modal.showBackground:not(.invisible)) :is(iframe[class*="webiIframe"], #content, header.header, .playControls__inner):not(#_) {
      filter: blur(${PAGE_BLUR}) !important;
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
    [${FADE}]::after {
      display: none !important;
      background: none !important;
      content: none !important;
    }
  `;

  const css =
    sharedPanelCSS +
    (isTopFrame ? topFrameOnlyCSS : iframeOnlyCSS) +
    staticOverrideCSS;

  let styleEl = null;

  function inject() {
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "sc-bg-strip-allframes";
      styleEl.textContent = css;
    }
    (document.head || document.documentElement).appendChild(styleEl);
  }

  function keepLast() {
    new MutationObserver(() => {
      if (document.head.lastElementChild !== styleEl) inject();
    }).observe(document.head, { childList: true });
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
    return level >= 16 && level <= 64 ? level : null;
  }

  function classify(el, bg) {
    const level = darkGrayLevel(bg);
    if (level === null) return null;
    if (el.matches(CONTROLS)) return null;
    if (el.matches(FLOAT)) return null;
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
    if (el === document.body || el === document.documentElement) return;
    const mark = el.getAttribute(SURFACE);
    const next = classify(el, nativeBackground(el, mark));
    if (next === mark) return;
    if (next) el.setAttribute(SURFACE, next);
    else el.removeAttribute(SURFACE);
  }

  const TRANSPARENT_STOP_RE = /transparent|,\s*0\s*\)/;

  function killFadeOverlay(el) {
    if (el.hasAttribute(FADE)) return;
    const cs = getComputedStyle(el);
    if (cs.overflow !== "hidden" && cs.overflowY !== "hidden") return;
    if (cs.maxHeight === "none") return;
    const after = getComputedStyle(el, "::after");
    if (after.content === "none" || after.position !== "absolute") return;
    const img = after.backgroundImage;
    if (img.includes("linear-gradient") && TRANSPARENT_STOP_RE.test(img))
      el.setAttribute(FADE, "1");
  }

  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "META", "NOSCRIPT"]);

  function processElement(el) {
    if (
      !el ||
      el.nodeType !== 1 ||
      SKIP_TAGS.has(el.tagName) ||
      el.closest("[data-sc-ui]")
    )
      return;
    fixBackground(el);
    killFadeOverlay(el);
  }

  function scanSubtree(root) {
    processElement(root);
    root.querySelectorAll("*").forEach(processElement);
  }

  const deep = new Set();
  const shallow = new Set();
  let scheduled = false;

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    const run = () => {
      scheduled = false;
      const d = [...deep],
        s = [...shallow];
      deep.clear();
      shallow.clear();
      d.forEach((n) => n.isConnected && scanSubtree(n));
      s.forEach((n) => n.isConnected && processElement(n));
    };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 250 });
    else setTimeout(run, 100);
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

    scanSubtree(document.body);
    window.addEventListener("load", () => scanSubtree(document.body), {
      once: true,
    });

    new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "childList") {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1) deep.add(node);
          }
          for (let p = m.target, i = 0; p && i < 4; p = p.parentElement, i++)
            shallow.add(p);
        } else if (m.attributeName === "class") {
          deep.add(m.target);
        } else {
          shallow.add(m.target);
        }
      }
      schedule();
    }).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    });
  }

  function recheckChain(target) {
    for (
      let n = target, i = 0;
      n && n.nodeType === 1 && i < 8;
      n = n.parentElement, i++
    ) {
      if (!n.closest("[data-sc-ui]")) fixBackground(n);
    }
  }

  function installHoverRecheck() {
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
    n.setAttribute("data-sc-ui", "");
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
    for (let n = el; n && n !== document.documentElement; n = n.parentElement)
      chain.push(n);
    return chain;
  }

  const shortName = (el) => {
    const cls = (el.getAttribute("class") || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3);
    return (
      el.tagName.toLowerCase() +
      (el.id ? "#" + el.id : "") +
      (cls.length ? "." + cls.join(".") : "")
    );
  };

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
    picker.tag.textContent = `${shortName(el)}  ${getComputedStyle(el).backgroundColor}${mark ? "  [" + mark + "]" : ""}`;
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
    const info = {
      el: shortName(el),
      mark: el.getAttribute(SURFACE),
      size: `${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`,
      ...paintOf(getComputedStyle(el)),
      pointerEvents: getComputedStyle(el).pointerEvents,
      inline: el.getAttribute("style"),
    };
    for (const pseudo of ["::before", "::after"]) {
      const cs = getComputedStyle(el, pseudo);
      if (cs.content !== "none") info[pseudo] = paintOf(cs);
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
      chain: picker.stack.slice(picker.depth, picker.depth + 8).map(describe),
      html: el.outerHTML.slice(0, 1500),
    };
    const text = JSON.stringify(report, null, 2);
    win.__picked = el;
    console.log("[picker]", text);
    const done = () => toast("Copied " + shortName(el));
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

  const ART_FADE_DURATION_MS = 900;
  const ART_POLL_INTERVAL_MS = 1500;

  const BASE_GLOW_OPACITY = 0.4;

  const RMS_SMOOTHING = 0.1;

  const PEAK_ATTACK = 1;
  const PEAK_DECAY = 0.06;

  const SILENCE_FLOOR = 0.005;

  const RMS_CEILING = 0.5;
  const PEAK_CEILING = 0.95;
  const GLOW_MIN_FLOOR = 0.15;
  const GLOW_MAX_MULTIPLIER = 0.85;

  const TRANSIENT_WEIGHT = 0.75;

  const USE_PERCEPTUAL_CURVE = true;
  const PERCEPTUAL_CURVE_EXPONENT = 0.5;

  const FFT_SIZE = 512;

  let lastUrl = null;
  let fading = false;

  let analyser = null;
  let audioReactiveEnabled = true;
  let capturedCtx = null;

  const NativeAudioContext = win.AudioContext || win.webkitAudioContext;

  function attachAnalyserToContext(ctx) {
    if (capturedCtx === ctx) return;
    capturedCtx = ctx;
    try {
      const tapAnalyser = ctx.createAnalyser();
      tapAnalyser.fftSize = FFT_SIZE;
      tapAnalyser.smoothingTimeConstant = 0;

      const originalConnect = win.AudioNode.prototype.connect;
      win.AudioNode.prototype.connect = function (destination, ...args) {
        const result = originalConnect.call(this, destination, ...args);
        if (destination === ctx.destination) {
          try {
            originalConnect.call(this, tapAnalyser);
          } catch (e) {}
        }
        return result;
      };

      analyser = tapAnalyser;
    } catch (err) {
      console.warn("[SC glow] Failed to attach analyser:", err);
    }
  }

  if (NativeAudioContext) {
    const PatchedAudioContext = function (...args) {
      const ctx = new NativeAudioContext(...args);
      attachAnalyserToContext(ctx);
      return ctx;
    };
    PatchedAudioContext.prototype = NativeAudioContext.prototype;
    win.AudioContext = PatchedAudioContext;
    if (win.webkitAudioContext) {
      win.webkitAudioContext = PatchedAudioContext;
    }
  }

  function syncArt() {
    if (fading) return;
    const art = document.querySelector(
      ".playbackSoundBadge__avatar .image span.sc-artwork.image__full",
    );
    if (!art) return;
    let bg = getComputedStyle(art).backgroundImage;
    if (!bg || !bg.includes("sndcdn.com")) return;
    bg = bg.replace(/-t\d+x\d+\.(jpg|png)/, "-t500x500.$1");
    if (bg === lastUrl) return;
    const isFirstLoad = lastUrl === null;
    lastUrl = bg;
    const root = document.documentElement;
    if (isFirstLoad) {
      root.style.setProperty("--sc-now-playing-art", bg);
      root.style.setProperty("--sc-glow-opacity", "0");
      return;
    }
    fading = true;
    audioReactiveEnabled = false;
    root.style.setProperty("--sc-glow-opacity", "0");
    setTimeout(() => {
      root.style.setProperty("--sc-now-playing-art", bg);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          audioReactiveEnabled = true;
          fading = false;
        });
      });
    }, ART_FADE_DURATION_MS);
  }

  function initArtSync() {
    const observer = new MutationObserver(syncArt);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
    });
    syncArt();
    setInterval(syncArt, ART_POLL_INTERVAL_MS);
  }

  let smoothedRms = 0;
  let peakEnvelope = 0;

  function computeRmsAndPeak(dataArray) {
    let sumSquares = 0;
    let peak = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const v = (dataArray[i] - 128) / 128;
      const abs = Math.abs(v);
      sumSquares += v * v;
      if (abs > peak) peak = abs;
    }
    return {
      rms: Math.sqrt(sumSquares / dataArray.length),
      peak: peak,
    };
  }

  function mapToOpacity(value, ceiling) {
    const normalized = Math.min(value / ceiling, 1);
    const shaped = USE_PERCEPTUAL_CURVE
      ? Math.pow(normalized, PERCEPTUAL_CURVE_EXPONENT)
      : normalized;
    return shaped;
  }

  function updateGlowFromAudio() {
    const root = document.documentElement;

    if (!analyser) {
      requestAnimationFrame(updateGlowFromAudio);
      return;
    }

    const bufferLength = analyser.fftSize;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteTimeDomainData(dataArray);

    const { rms, peak } = computeRmsAndPeak(dataArray);

    if (Number.isFinite(rms)) {
      smoothedRms += (rms - smoothedRms) * RMS_SMOOTHING;
    }

    if (Number.isFinite(peak)) {
      if (peak > peakEnvelope) {
        peakEnvelope += (peak - peakEnvelope) * PEAK_ATTACK;
      } else {
        peakEnvelope += (peak - peakEnvelope) * PEAK_DECAY;
      }
    }

    if (audioReactiveEnabled && !fading) {
      const isSilent =
        smoothedRms < SILENCE_FLOOR && peakEnvelope < SILENCE_FLOOR;

      if (isSilent) {
        root.style.setProperty("--sc-glow-opacity", "0");
      } else {
        const rmsShaped = mapToOpacity(smoothedRms, RMS_CEILING);
        const peakShaped = mapToOpacity(peakEnvelope, PEAK_CEILING);
        const blended =
          rmsShaped * (1 - TRANSIENT_WEIGHT) + peakShaped * TRANSIENT_WEIGHT;
        const target =
          BASE_GLOW_OPACITY * (GLOW_MIN_FLOOR + GLOW_MAX_MULTIPLIER * blended);
        const safeTarget = Number.isFinite(target)
          ? Math.min(target, BASE_GLOW_OPACITY)
          : 0;
        root.style.setProperty("--sc-glow-opacity", safeTarget.toFixed(3));
      }
    }

    requestAnimationFrame(updateGlowFromAudio);
  }

  function startNowPlaying() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initArtSync);
    } else {
      initArtSync();
    }
    requestAnimationFrame(updateGlowFromAudio);
  }

  if (isTopFrame) startNowPlaying();

  function boot() {
    inject();
    keepLast();
    watchForTargets();
    installHoverRecheck();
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
