// ==UserScript==
// @name         styles
// @namespace    https://github.com/Acrellux
// @version      2026.12.25.0916
// @description  Batch install and update every userscript in Acrellux/styles
// @author       Acrellux
// @match        *://*/*
// @noframes
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @grant        GM_setClipboard
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        GM_addElement
// @grant        GM_info
// @connect      api.github.com
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/Acrellux/styles/HEAD/scripts/styles.user.js
// @downloadURL  https://raw.githubusercontent.com/Acrellux/styles/HEAD/scripts/styles.user.js
// ==/UserScript==

(() => {
  "use strict";

  const REPO = "Acrellux/styles";
  const DIR = "scripts";
  const SELF = "styles.user.js";
  const SENT_KEY = "sentVersions"; // { filename: version last sent to the installer }

  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .backdrop {
      position: fixed; inset: 0; z-index: 2147483647;
      display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center; padding: 20px;
      background: rgba(0,0,0,0.28);
      font: 13px/1.45 system-ui, sans-serif; color: #f2f3f5;
      opacity: 0; transition: opacity 220ms ease;
    }
    .backdrop.open { opacity: 1; }
    .panel {
      width: min(520px, 100%); height: min(560px, 100%);
      display: flex; flex-direction: column; gap: 12px; padding: 16px;
      background: rgba(14,16,20,0.66);
      backdrop-filter: blur(24px) saturate(1.5);
      -webkit-backdrop-filter: blur(24px) saturate(1.5);
      border-radius: 14px; box-shadow: 0 18px 40px rgba(0,0,0,0.32);
      transform: translateY(8px); transition: transform 220ms ease;
    }
    .open .panel { transform: none; }
    header, footer, .row { display: flex; align-items: center; gap: 10px; }
    header h1 { font-size: 15px; font-weight: 600; }
    header small { flex: 1; opacity: 0.5; font-size: 11px; }
    .search { display: flex; align-items: center; gap: 8px; padding: 0 12px; border-radius: 10px; background: rgba(255,255,255,0.055); }
    .search:focus-within { background: rgba(255,255,255,0.1); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.24); }
    .search svg { opacity: 0.6; flex: none; }
    .search input { flex: 1; min-width: 0; font: inherit; color: inherit; background: none; border: 0; outline: 0; padding: 9px 0; }
    .search input::placeholder { color: rgba(242,243,245,0.45); }
    .tile { width: 34px; height: 34px; flex: none; display: grid; place-items: center; border-radius: 10px; background: rgba(255,255,255,0.08); }
    .empty { margin: auto; opacity: 0.6; }
    svg { display: block; }
    .list {
      flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px;
      overflow-y: auto; overscroll-behavior: contain; border-radius: 10px;
      scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.22) transparent;
    }
    .row { flex: none; padding: 10px 12px; background: rgba(255,255,255,0.055); border-radius: 10px; cursor: pointer; }
    .row.current { background: rgba(255,255,255,0.14); }
    .info { flex: 1; min-width: 0; }
    .name { font-weight: 600; }
    .desc { opacity: 0.6; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .state { flex: none; text-align: right; font-variant-numeric: tabular-nums; }
    .state small { display: block; opacity: 0.6; font-size: 11px; }
    input[type=checkbox] { accent-color: #fff; width: 15px; height: 15px; flex: none; }
    button {
      font: inherit; color: inherit; border: 0; cursor: pointer;
      padding: 7px 12px; border-radius: 10px; background: rgba(250,250,250,0.08);
      transition: background 220ms ease;
    }
    button:hover { background: rgba(250,250,250,0.16); }
    button:focus-visible { outline: 2px solid rgba(255,255,255,0.6); outline-offset: 1px; }
    button:disabled { opacity: 0.4; cursor: default; }
    button.primary { background: rgba(255,255,255,0.9); color: #0e1014; font-weight: 600; }
    .status { flex: 1; opacity: 0.7; }
  `;

  // Line icons on a 24px grid, picked by filename.
  const ICONS = {
    soundcloud: "M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4",
    youtube: "M8 5l11 7-11 7z",
    google: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5",
    github: "M9 7l-5 5 5 5M15 7l5 5-5 5",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5",
    fallback: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  };

  const icon = (key, size = 18) => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const path = document.createElementNS(ns, "path");
    const attrs = {
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    };
    Object.entries(attrs).forEach(([name, value]) =>
      svg.setAttribute(name, value),
    );
    path.setAttribute("d", ICONS[key] ?? ICONS.fallback);
    svg.append(path);
    return svg;
  };

  let host = null;
  let ui = null;
  let scripts = [];
  let queue = [];
  let position = 0;

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  const get = (url) =>
    new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: "GET",
        url,
        nocache: true,
        timeout: 15000,
        onload: (r) =>
          r.status === 200
            ? resolve(r.responseText)
            : reject(
                new Error(
                  r.status === 403
                    ? "GitHub rate limit, try again later"
                    : `HTTP ${r.status}`,
                ),
              ),
        onerror: () => reject(new Error("Network error")),
        ontimeout: () => reject(new Error("Request timed out")),
      });
    });

  const meta = (source, key) =>
    source.match(new RegExp(`^//\\s*@${key}\\s+(.+?)\\s*$`, "m"))?.[1] ?? "";

  async function loadScripts() {
    const listing = JSON.parse(
      await get(`https://api.github.com/repos/${REPO}/contents/${DIR}`),
    );
    const files = listing.filter(
      (f) => f.name.endsWith(".user.js") && f.name !== SELF,
    );
    return Promise.all(
      files.map(async (f) => {
        const source = await get(f.download_url);
        return {
          file: f.name,
          url: f.download_url,
          name: meta(source, "name") || f.name,
          description: meta(source, "description"),
          version: meta(source, "version") || "?",
        };
      }),
    );
  }

  function stateOf(script) {
    const sent = GM_getValue(SENT_KEY, {})[script.file];
    if (!sent) return { label: "New", pending: true };
    if (sent !== script.version) return { label: "Update", pending: true };
    return { label: "Sent", pending: false };
  }

  function render() {
    const query = ui.search.value.trim().toLowerCase();
    const visible = scripts.filter((s) =>
      `${s.name} ${s.description} ${s.file}`.toLowerCase().includes(query),
    );

    ui.list.replaceChildren(
      ...visible.map((script) => {
        const state = stateOf(script);
        const box = el("input", {
          type: "checkbox",
          checked: script.checked,
          disabled: queue.length > 0,
        });
        box.addEventListener("change", () => {
          script.checked = box.checked;
          syncFooter();
        });

        return el(
          "label",
          {
            className: `row${queue[position - 1] === script ? " current" : ""}`,
          },
          box,
          el(
            "div",
            { className: "tile" },
            icon(script.file.replace(".user.js", "")),
          ),
          el(
            "div",
            { className: "info" },
            el("div", { className: "name", textContent: script.name }),
            el("div", {
              className: "desc",
              textContent: script.description,
              title: script.description,
            }),
          ),
          el(
            "div",
            { className: "state", textContent: state.label },
            el("small", { textContent: script.version }),
          ),
        );
      }),
    );
    if (scripts.length && !visible.length) {
      ui.list.append(
        el("div", { className: "empty", textContent: "No match" }),
      );
    }
    syncFooter();
  }

  function syncFooter() {
    const selected = scripts.filter((s) => s.checked).length;
    const running = queue.length > 0;
    ui.go.disabled = !running && selected === 0;
    ui.copy.disabled = selected === 0;
    ui.cancel.hidden = !running;

    if (!running) {
      ui.go.textContent = `Install ${selected}`;
      return;
    }
    const done = position >= queue.length;
    ui.go.textContent = done
      ? "Finish"
      : `Next (${position + 1}/${queue.length})`;
    ui.status.textContent = done
      ? "Confirm the last tab, then finish."
      : "Confirm in the new tab, come back, press Next.";
  }

  function openNext() {
    const script = queue[position++];
    const sent = GM_getValue(SENT_KEY, {});
    sent[script.file] = script.version;
    GM_setValue(SENT_KEY, sent);
    GM_openInTab(script.url, { active: true, setParent: true });
  }

  function advance() {
    if (!queue.length) {
      queue = scripts.filter((s) => s.checked);
      position = 0;
    }
    if (position < queue.length) {
      openNext();
    } else {
      stopQueue("Done. Reload open tabs to apply.");
      scripts.forEach((s) => {
        s.checked = stateOf(s).pending;
      });
    }
    render();
  }

  function stopQueue(message) {
    queue = [];
    position = 0;
    ui.status.textContent = message;
  }

  async function refresh() {
    stopQueue("Reading repo…");
    scripts = [];
    render();
    try {
      scripts = await loadScripts();
      if (!ui) return;
      scripts.forEach((s) => {
        s.checked = stateOf(s).pending;
      });
      const pending = scripts.filter((s) => s.checked).length;
      ui.status.textContent = pending
        ? `${pending} new or updated`
        : "Nothing new";
    } catch (error) {
      if (!ui) return;
      ui.status.textContent = error.message;
    }
    render();
  }

  function onKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (ui.search.value) {
        ui.search.value = "";
        render();
      } else {
        close();
      }
    } else if (event.key === "/" && ui.root.activeElement !== ui.search) {
      event.preventDefault();
      event.stopImmediatePropagation();
      ui.search.focus();
    }
  }

  function close() {
    if (!host) return;
    const closing = host;
    ui.backdrop.classList.remove("open");
    host = null;
    ui = null;
    queue = [];
    position = 0;
    removeEventListener("keydown", onKey, true);
    setTimeout(() => closing.remove(), 220);
  }

  function open() {
    if (host) return close();
    host = document.createElement("div");
    const root = host.attachShadow({ mode: "closed" });
    GM_addElement(root, "style", { textContent: CSS });

    const button = (text, onClick, className = "") => {
      const node = el("button", {
        type: "button",
        textContent: text,
        className,
      });
      node.addEventListener("click", onClick);
      return node;
    };

    ui = {
      root,
      search: el("input", {
        type: "text",
        placeholder: "Search styles  ( / )",
        spellcheck: false,
        autocomplete: "off",
      }),
      list: el("div", { className: "list" }),
      status: el("div", { className: "status" }),
      go: button("Install 0", advance, "primary"),
      cancel: button("Cancel", () => {
        stopQueue("Cancelled");
        render();
      }),
      copy: button("Copy URLs", () => {
        GM_setClipboard(
          scripts
            .filter((s) => s.checked)
            .map((s) => s.url)
            .join("\n"),
          "text",
        );
        ui.status.textContent = "URLs copied";
      }),
    };

    ui.search.setAttribute("aria-label", "Search styles");
    ui.search.addEventListener("input", () => {
      ui.list.scrollTop = 0;
      render();
    });
    // Keep typing from triggering the site's own hotkeys.
    ["keydown", "keypress", "keyup"].forEach((type) =>
      host.addEventListener(type, (e) => e.stopPropagation()),
    );

    ui.backdrop = el(
      "div",
      { className: "backdrop" },
      el(
        "div",
        { className: "panel" },
        el(
          "header",
          {},
          el("h1", { textContent: "styles" }),
          el("small", { textContent: GM_info.script.version }),
          button("Refresh", refresh),
          button("Close", close),
        ),
        el("div", { className: "search" }, icon("search", 16), ui.search),
        ui.list,
        el("footer", {}, ui.status, ui.copy, ui.cancel, ui.go),
      ),
    );

    ui.backdrop.addEventListener("click", (event) => {
      if (event.target === ui.backdrop && !queue.length) close();
    });

    root.append(ui.backdrop);
    document.documentElement.append(host);
    addEventListener("keydown", onKey, true);
    requestAnimationFrame(() => ui?.backdrop.classList.add("open"));
    refresh();
  }

  GM_registerMenuCommand("Open styles", open);
})();
