// ==UserScript==
// @name         styles
// @namespace    https://github.com/Acrellux
// @version      2026.12.25.0930
// @description  Batch install and update every userscript in Acrellux/styles
// @author       Acrellux
// @icon         data:image/png;base64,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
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
// @updateURL    https://raw.githubusercontent.com/Acrellux/styles/main/scripts/styles.user.js
// @downloadURL  https://raw.githubusercontent.com/Acrellux/styles/main/scripts/styles.user.js
// ==/UserScript==

(() => {
  'use strict';

  const REPO = 'Acrellux/styles';
  const DIR = 'scripts';
  const SELF = 'styles.user.js';
  const SENT_KEY = 'sentVersions'; // { filename: version last sent to the installer }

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
    header img { border-radius: 8px; }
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
    soundcloud: 'M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4',
    youtube: 'M8 5l11 7-11 7z',
    google: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
    github: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
    fallback: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  };

  const icon = (key, size = 18) => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const path = document.createElementNS(ns, 'path');
    const attrs = {
      viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
      'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
    };
    Object.entries(attrs).forEach(([name, value]) => svg.setAttribute(name, value));
    path.setAttribute('d', ICONS[key] ?? ICONS.fallback);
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

  const get = (url) => new Promise((resolve, reject) => {
    GM_xmlhttpRequest({
      method: 'GET',
      url,
      nocache: true,
      timeout: 15000,
      onload: (r) => (r.status === 200
        ? resolve(r.responseText)
        : reject(new Error(r.status === 403 ? 'GitHub rate limit, try again later' : `HTTP ${r.status}`))),
      onerror: () => reject(new Error('Network error')),
      ontimeout: () => reject(new Error('Request timed out')),
    });
  });

  const meta = (source, key) =>
    source.match(new RegExp(`^//\\s*@${key}\\s+(.+?)\\s*$`, 'm'))?.[1] ?? '';

  async function loadScripts() {
    const listing = JSON.parse(await get(`https://api.github.com/repos/${REPO}/contents/${DIR}`));
    const files = listing.filter((f) => f.name.endsWith('.user.js') && f.name !== SELF);
    return Promise.all(files.map(async (f) => {
      const source = await get(f.download_url);
      return {
        file: f.name,
        url: f.download_url,
        name: meta(source, 'name') || f.name,
        description: meta(source, 'description'),
        version: meta(source, 'version') || '?',
      };
    }));
  }

  function stateOf(script) {
    const sent = GM_getValue(SENT_KEY, {})[script.file];
    if (!sent) return { label: 'New', pending: true };
    if (sent !== script.version) return { label: 'Update', pending: true };
    return { label: 'Sent', pending: false };
  }

  function render() {
    const query = ui.search.value.trim().toLowerCase();
    const visible = scripts.filter((s) => `${s.name} ${s.description} ${s.file}`.toLowerCase().includes(query));

    ui.list.replaceChildren(...visible.map((script) => {
      const state = stateOf(script);
      const box = el('input', { type: 'checkbox', checked: script.checked, disabled: queue.length > 0 });
      box.addEventListener('change', () => { script.checked = box.checked; syncFooter(); });

      return el('label', { className: `row${queue[position - 1] === script ? ' current' : ''}` },
        box,
        el('div', { className: 'tile' }, icon(script.file.replace('.user.js', ''))),
        el('div', { className: 'info' },
          el('div', { className: 'name', textContent: script.name }),
          el('div', { className: 'desc', textContent: script.description, title: script.description })),
        el('div', { className: 'state', textContent: state.label },
          el('small', { textContent: script.version })));
    }));
    if (scripts.length && !visible.length) {
      ui.list.append(el('div', { className: 'empty', textContent: 'No match' }));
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
    ui.go.textContent = done ? 'Finish' : `Next (${position + 1}/${queue.length})`;
    ui.status.textContent = done
      ? 'Confirm the last tab, then finish.'
      : 'Confirm in the new tab, come back, press Next.';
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
      stopQueue('Done. Reload open tabs to apply.');
      scripts.forEach((s) => { s.checked = stateOf(s).pending; });
    }
    render();
  }

  function stopQueue(message) {
    queue = [];
    position = 0;
    ui.status.textContent = message;
  }

  async function refresh() {
    stopQueue('Reading repo…');
    scripts = [];
    render();
    try {
      scripts = await loadScripts();
      if (!ui) return;
      scripts.forEach((s) => { s.checked = stateOf(s).pending; });
      const pending = scripts.filter((s) => s.checked).length;
      ui.status.textContent = pending ? `${pending} new or updated` : 'Nothing new';
    } catch (error) {
      if (!ui) return;
      ui.status.textContent = error.message;
    }
    render();
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (ui.search.value) {
        ui.search.value = '';
        render();
      } else {
        close();
      }
    } else if (event.key === '/' && ui.root.activeElement !== ui.search) {
      event.preventDefault();
      event.stopImmediatePropagation();
      ui.search.focus();
    }
  }

  function close() {
    if (!host) return;
    const closing = host;
    ui.backdrop.classList.remove('open');
    host = null;
    ui = null;
    queue = [];
    position = 0;
    removeEventListener('keydown', onKey, true);
    setTimeout(() => closing.remove(), 220);
  }

  function open() {
    if (host) return close();
    host = document.createElement('div');
    const root = host.attachShadow({ mode: 'closed' });
    GM_addElement(root, 'style', { textContent: CSS });

    const button = (text, onClick, className = '') => {
      const node = el('button', { type: 'button', textContent: text, className });
      node.addEventListener('click', onClick);
      return node;
    };

    ui = {
      root,
      search: el('input', { type: 'text', placeholder: 'Search styles  ( / )', spellcheck: false, autocomplete: 'off' }),
      list: el('div', { className: 'list' }),
      status: el('div', { className: 'status' }),
      go: button('Install 0', advance, 'primary'),
      cancel: button('Cancel', () => { stopQueue('Cancelled'); render(); }),
      copy: button('Copy URLs', () => {
        GM_setClipboard(scripts.filter((s) => s.checked).map((s) => s.url).join('\n'), 'text');
        ui.status.textContent = 'URLs copied';
      }),
    };

    ui.search.setAttribute('aria-label', 'Search styles');
    ui.search.addEventListener('input', () => { ui.list.scrollTop = 0; render(); });
    // Keep typing from triggering the site's own hotkeys.
    ['keydown', 'keypress', 'keyup'].forEach((type) => host.addEventListener(type, (e) => e.stopPropagation()));

    ui.header = el('header', {},
      el('h1', { textContent: 'styles' }),
      el('small', { textContent: GM_info.script.version }),
      button('Refresh', refresh),
      button('Close', close));

    // GM_addElement gets the data: image past strict page CSPs.
    GM_addElement(ui.header, 'img', { src: GM_info.script.icon, alt: '', width: 34, height: 34 });
    ui.header.prepend(ui.header.lastElementChild);

    ui.backdrop = el('div', { className: 'backdrop' },
      el('div', { className: 'panel' },
        ui.header,
        el('div', { className: 'search' }, icon('search', 16), ui.search),
        ui.list,
        el('footer', {}, ui.status, ui.copy, ui.cancel, ui.go)));

    ui.backdrop.addEventListener('click', (event) => {
      if (event.target === ui.backdrop && !queue.length) close();
    });

    root.append(ui.backdrop);
    document.documentElement.append(host);
    addEventListener('keydown', onKey, true);
    requestAnimationFrame(() => ui?.backdrop.classList.add('open'));
    refresh();
  }

  GM_registerMenuCommand('Open styles', open);
})();