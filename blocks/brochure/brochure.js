/*
 * Brochure – corporate block for fixed-layout publications shown page by page (digital
 * brochures, magazines, flipbooks). Works with any source: the migration kit fills it from
 * InDesign/Webpublication brochures, and authors can build or edit pages by hand.
 *
 * Content model: one section per page, each with one Brochure block. One row per layer:
 * | Brochure                                                                    |
 * | content (text, image or video link) | x y w h | options, one "key: value" per line |
 * Options: font-family, font-size, font-weight, font-style, line-height, letter-spacing, color,
 *   text-align, text-transform, background, border-radius, opacity (CSS values) · rotate: -5 ·
 *   accent: <colour of underlined words> · strong-font: <font of bold words> ·
 *   image: x y w h (picture inside a cropped frame) · video: autoplay loop muted controls ·
 *   animation: fade, from -307 0, scale 0.8, rotate 10, 0.75s, delay 1.25s, ease-out ·
 *   link: #page=4 | #state=go:<group>:<name> | #state=next:<group> | URL ·
 *   state: <group> / <index> / <name> / current  (tabs or sliders inside the page) ·
 *   scroll: <id> (this layer is a scrollable frame) · in: <id> (layer inside that frame)
 *   inner: x y w h (text that shows through a window, like rolling counters)
 * Section Metadata "background" colours the page. Metadata "brochure-size" (e.g. 1024x1460) is the
 * page size; pages scale to fit the screen like the original viewer. On wide screens two pages show
 * side by side; metadata "brochure-spreads" says how they pair: "pairs" (1-2, 3-4…, the default),
 * "cover" (1 alone, then 2-3, 4-5…) or "none".
 *
 * Viewer: arrows, keyboard, swipe, #page=N links, page counter and "all pages". Entry animations
 * play when a page is shown (never with prefers-reduced-motion). Authored content is moved, not
 * recreated. No module-level state: everything hangs from <main>.
 */
import { getMetadata } from '../../scripts/aem.js';

const STYLE_PROPS = {
  'font-family': (v) => `"${v.replace(/["';{}<>]/g, '')}", var(--body-font-family, sans-serif)`,
  'font-size': (v) => (/^\d+(\.\d+)?px$/.test(v) ? v : null),
  'font-weight': (v) => (/^(normal|bold|[1-9]00)$/.test(v) ? v : null),
  'font-style': (v) => (/^(normal|italic)$/.test(v) ? v : null),
  'line-height': (v) => (/^\d+(\.\d+)?(px)?$/.test(v) ? v : null),
  'letter-spacing': (v) => (/^-?\d+(\.\d+)?px$/.test(v) ? v : null),
  color: (v) => (/^(#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\))$/i.test(v) ? v : null),
  'text-align': (v) => (/^(left|center|right|justify)$/.test(v) ? v : null),
  'text-transform': (v) => (/^(uppercase|lowercase|capitalize|none)$/.test(v) ? v : null),
  background: (v) => (/^(#[0-9a-f]{3,8}|rgba?\([\d.,\s%]+\)|transparent)$/i.test(v) ? v : null),
  'border-radius': (v) => (/^\d+(\.\d+)?(px|%)$/.test(v) ? v : null),
  opacity: (v) => (/^(0|1|0?\.\d+)$/.test(v) ? v : null),
};
// options that become CSS custom properties: accent colour of <u> words, font of <strong> words
const VAR_PROPS = {
  accent: ['--brochure-accent', STYLE_PROPS.color],
  'strong-font': ['--brochure-strong-font', STYLE_PROPS['font-family']],
};
const nums = (text) => (text || '').trim().split(/\s+/).map(Number);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function parseOptions(cell) {
  const opts = { style: {} };
  if (!cell) return opts;
  const paras = [...cell.querySelectorAll('p')];
  const lines = paras.length ? paras.map((p) => p.textContent) : cell.innerText.split('\n');
  lines.forEach((line) => {
    const m = line.match(/^\s*([\w-]+)\s*:\s*(.+?)\s*$/);
    if (!m) return;
    const [, key, value] = m;
    if (STYLE_PROPS[key]) {
      const safe = STYLE_PROPS[key](value);
      if (safe) opts.style[key] = safe;
    } else if (VAR_PROPS[key]) {
      const [prop, check] = VAR_PROPS[key];
      const safe = check(value);
      if (safe) opts.style[prop] = safe;
    } else if (key === 'rotate') opts.rotate = parseFloat(value) || 0;
    else if (key === 'image') opts.image = nums(value);
    else if (key === 'inner') opts.inner = nums(value);
    else if (key === 'video') opts.video = value.split(/\s+/);
    else if (key === 'animation') opts.animation = value;
    else if (key === 'link') opts.link = value;
    else if (key === 'scroll') opts.scroll = value;
    else if (key === 'in') opts.in = value;
    else if (key === 'state') {
      const [group, index, name, current] = value.split('/').map((s) => s.trim());
      opts.state = {
        group, index: Number(index) || 0, name: name === 'current' ? '' : name || '', current: [name, current].includes('current'),
      };
    }
  });
  return opts;
}

/** "fade, from -307 0, scale 0.8, rotate 10, 0.75s, delay 1.25s, ease-out" → keyframes. */
export function parseAnimation(text) {
  if (!text) return null;
  const from = {
    opacity: 1, x: 0, y: 0, scale: 1, rotate: 0,
  };
  const timing = {
    duration: 600, delay: 0, easing: 'ease-out', fill: 'backwards',
  };
  let seenDuration = false;
  const rules = [
    [/^fade$/, () => { from.opacity = 0; }],
    [/^opacity\s+([\d.]+)$/, (m) => { from.opacity = Number(m[1]); }],
    [/^from\s+(-?[\d.]+)\s+(-?[\d.]+)$/, (m) => { from.x = Number(m[1]); from.y = Number(m[2]); }],
    [/^scale\s+([\d.]+)$/, (m) => { from.scale = Number(m[1]); }],
    [/^rotate\s+(-?[\d.]+)$/, (m) => { from.rotate = Number(m[1]); }],
    [/^delay\s+([\d.]+)s$/, (m) => { timing.delay = Number(m[1]) * 1000; }],
    [/^([\d.]+)s$/, (m) => {
      if (!seenDuration) timing.duration = Number(m[1]) * 1000;
      seenDuration = true;
    }],
    [/^(linear|ease|ease-in|ease-out|ease-in-out)$/, (m) => { [, timing.easing] = m; }],
  ];
  text.split(',').map((t) => t.trim()).forEach((t) => {
    const rule = rules.find(([re]) => re.test(t));
    if (rule) rule[1](t.match(rule[0]));
  });
  return { from, timing };
}

function buildLayer(row) {
  const [content, geometry, options] = [...row.children];
  const [x, y, w, h] = nums(geometry?.textContent);
  if ([x, y, w, h].some((n) => Number.isNaN(n))) return null;
  const opts = parseOptions(options);
  const isAnchor = opts.link && !content.querySelector('a');
  const layer = document.createElement(isAnchor ? 'a' : 'div');
  layer.className = 'brochure-layer';
  if (isAnchor) layer.href = opts.link;
  Object.assign(layer.style, {
    left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`,
  });
  Object.entries(opts.style).forEach(([k, v]) => layer.style.setProperty(k, v));
  if (opts.rotate) layer.style.setProperty('--brochure-rotate', `${opts.rotate}deg`);
  if (opts.animation) layer.dataset.animation = opts.animation;
  if (opts.in) layer.dataset.in = opts.in;
  if (opts.state) {
    Object.assign(layer.dataset, {
      stateGroup: opts.state.group, stateIndex: opts.state.index, stateName: opts.state.name,
    });
    if (opts.state.current) layer.dataset.stateCurrent = '';
  }

  const picture = content.querySelector('picture') || content.querySelector('img');
  const videoLink = [...content.querySelectorAll('a[href]')]
    .find((a) => /\.(mp4|webm|mov)(\?|$)/i.test(a.href));
  if (videoLink) {
    layer.classList.add('brochure-video');
    const video = document.createElement('video');
    video.src = videoLink.href;
    video.playsInline = true;
    video.preload = 'none';
    const flags = opts.video || ['controls'];
    video.loop = flags.includes('loop');
    video.muted = flags.includes('muted') || flags.includes('autoplay');
    video.controls = flags.includes('controls') || !flags.includes('autoplay');
    if (flags.includes('autoplay')) video.dataset.autoplay = '';
    const poster = content.querySelector('img');
    if (poster) video.poster = poster.currentSrc || poster.src;
    const label = videoLink.textContent.trim();
    video.setAttribute('aria-label', label === videoLink.href ? 'Vídeo' : label);
    layer.append(video);
  } else if (picture && !content.textContent.trim()) {
    layer.classList.add('brochure-image');
    const img = picture.tagName === 'IMG' ? picture : picture.querySelector('img');
    if (img) img.loading = 'lazy';
    if (opts.image?.length === 4 && opts.image.every((n) => !Number.isNaN(n))) {
      const [ix, iy, iw, ih] = opts.image;
      picture.classList.add('brochure-crop');
      Object.assign(picture.style, {
        left: `${ix}px`, top: `${iy}px`, width: `${iw}px`, height: `${ih}px`,
      });
    }
    layer.append(picture);
  } else if (opts.scroll) {
    layer.classList.add('brochure-scroll');
    layer.dataset.scroll = opts.scroll;
    layer.tabIndex = 0; // scrollable with the keyboard
  } else if (content.textContent.trim() && content.textContent.trim() !== 'shape') {
    layer.classList.add('brochure-text');
    if (opts.inner?.length === 4 && opts.inner.every((n) => !Number.isNaN(n))) {
      const [ix, iy, iw, ih] = opts.inner;
      const inner = document.createElement('div');
      inner.className = 'brochure-inner';
      Object.assign(inner.style, {
        left: `${ix}px`, top: `${iy}px`, width: `${iw}px`, height: `${ih}px`,
      });
      inner.append(...content.childNodes);
      layer.classList.add('brochure-window');
      layer.append(inner);
    } else layer.append(...content.childNodes);
  } else {
    layer.classList.add('brochure-shape');
  }
  return layer;
}

function showStates(page, group, pick) {
  const layers = [...page.querySelectorAll(`[data-state-group="${CSS.escape(group)}"]`)];
  const indexes = [...new Set(layers.map((l) => Number(l.dataset.stateIndex)))]
    .sort((a, b) => a - b);
  const marked = layers.find((l) => l.dataset.stateCurrent !== undefined)?.dataset.stateIndex;
  const current = Number(page.dataset[`state${group}`] ?? (marked || indexes[0]));
  const next = pick(indexes, current, layers);
  if (next === undefined || next === null) return;
  page.dataset[`state${group}`] = next;
  layers.forEach((l) => { l.hidden = Number(l.dataset.stateIndex) !== next; });
}

function stateAction(page, spec) {
  const [kind, group, name] = spec.split(':').map((s) => decodeURIComponent(s || ''));
  showStates(page, group, (indexes, current, layers) => {
    const pos = indexes.indexOf(current);
    if (kind === 'next') return indexes[(pos + 1) % indexes.length];
    if (kind === 'prev') return indexes[(pos - 1 + indexes.length) % indexes.length];
    if (kind === 'first') return indexes[0];
    if (kind === 'last') return indexes[indexes.length - 1];
    const byName = layers.find((l) => l.dataset.stateName === name);
    return byName ? Number(byName.dataset.stateIndex) : undefined;
  });
}

function playAnimations(page) {
  if (reducedMotion()) return;
  page.querySelectorAll('.brochure-layer[data-animation]').forEach((layer) => {
    const a = parseAnimation(layer.dataset.animation);
    if (!a) return;
    // text behind a window moves inside it (rolling counters); everything else moves as a whole
    const target = layer.querySelector(':scope > .brochure-inner') || layer;
    const rot = target === layer ? getComputedStyle(layer).getPropertyValue('--brochure-rotate') || '0deg' : '0deg';
    const { from } = a;
    target.getAnimations().forEach((anim) => anim.cancel());
    target.animate([
      { opacity: from.opacity, transform: `translate(${from.x}px, ${from.y}px) scale(${from.scale}) rotate(calc(${rot} + ${from.rotate}deg))` },
      { opacity: 1, transform: `translate(0, 0) scale(1) rotate(${rot})` },
    ], a.timing);
  });
}

/** Pages shown together on a wide screen. */
function spreadOf(index, total, mode) {
  if (mode === 'cover') {
    if (index === 0) return [0, 0];
    const left = index % 2 ? index : index - 1;
    return [left, Math.min(left + 1, total - 1)];
  }
  const left = index - (index % 2);
  return [left, Math.min(left + 1, total - 1)];
}

function setupViewer(main, size) {
  const viewer = {
    main,
    size,
    current: -1,
    last: -1,
    spread: false,
    pages: [],
    // a long brochure can be split in several documents (AEM: at most 200 images per document)
    total: Number(getMetadata('brochure-pages')) || main.querySelectorAll('div.brochure').length,
    pairing: (getMetadata('brochure-spreads') || 'pairs').toLowerCase(),
  };
  main.classList.add('brochure-viewer');
  main.style.setProperty('--brochure-w', size.w);
  main.style.setProperty('--brochure-h', size.h);

  const controls = document.createElement('div');
  controls.className = 'brochure-controls';
  controls.innerHTML = `
    <button type="button" class="brochure-prev" aria-label="Página anterior"><span aria-hidden="true">‹</span></button>
    <button type="button" class="brochure-next" aria-label="Página siguiente"><span aria-hidden="true">›</span></button>
    <div class="brochure-bar">
      <button type="button" class="brochure-all" aria-haspopup="dialog">Todas las páginas</button>
      <span class="brochure-count" aria-live="polite"></span>
    </div>`;
  main.append(controls);
  const dialog = document.createElement('dialog');
  dialog.className = 'brochure-pages';
  dialog.setAttribute('aria-label', 'Todas las páginas');
  main.append(dialog);

  viewer.go = (index, { focus = false, fromHash = false, force = false } = {}) => {
    const n = Math.max(0, Math.min(viewer.total - 1, index));
    const [a, b] = viewer.spread ? spreadOf(n, viewer.total, viewer.pairing) : [n, n];
    viewer.target = n;
    if (!viewer.pages[a] || !viewer.pages[b]) return; // not decorated yet: shown when it arrives
    if (a === viewer.current && b === viewer.last && !force) return;
    viewer.pages.forEach((p, i) => {
      if (!p) return;
      const on = i >= a && i <= b;
      p.section.classList.toggle('brochure-current', on);
      p.section.hidden = !on;
      if (!on) p.section.querySelectorAll('video').forEach((v) => v.pause());
    });
    viewer.current = a;
    viewer.last = b;
    main.style.setProperty('--brochure-stage', viewer.pages[a].section.dataset.background || '#fff');
    for (let i = a; i <= b; i += 1) {
      const { section } = viewer.pages[i];
      section.querySelectorAll('video[data-autoplay]').forEach((v) => { v.play().catch(() => {}); });
      playAnimations(section);
    }
    const count = controls.querySelector('.brochure-count');
    count.textContent = a === b
      ? `Página ${a + 1} de ${viewer.total}` : `Páginas ${a + 1}-${b + 1} de ${viewer.total}`;
    count.dataset.short = a === b ? `${a + 1}/${viewer.total}` : `${a + 1}-${b + 1}/${viewer.total}`;
    controls.querySelector('.brochure-prev').disabled = a === 0;
    controls.querySelector('.brochure-next').disabled = b === viewer.total - 1;
    if (!fromHash) window.history.replaceState(null, '', `#page=${n + 1}`);
    if (focus) viewer.pages[a].section.focus({ preventScroll: true });
  };

  // one page, or two side by side when the screen is wide enough (like the original viewer)
  const fit = () => {
    const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 0;
    const availW = main.clientWidth || window.innerWidth;
    const barEl = controls.querySelector('.brochure-bar');
    const layout = (availH) => {
      const single = Math.min(availW / size.w, availH / size.h);
      const double = Math.min(availW / (2 * size.w), availH / size.h);
      const two = viewer.pairing !== 'none' && viewer.total > 1 && double >= single * 0.9;
      const scale = two ? double : single;
      return {
        availH, spread: two, scale, side: (availW - (two ? 2 : 1) * size.w * scale) / 2,
      };
    };
    // full height, like the original viewer: the bar goes to a corner when the pages leave room at
    // the sides (whole, or as a small pill like the original's side controls); otherwise the pages
    // sit above it, never under it
    main.classList.remove('brochure-bar-aside', 'brochure-bar-compact');
    const fullW = barEl.offsetWidth;
    let l = layout(Math.max(200, window.innerHeight - nav));
    const aside = l.side >= fullW + 32;
    const compact = !aside && l.side >= 64;
    const under = barEl.offsetHeight + 24;
    if (!aside && !compact) l = layout(Math.max(200, window.innerHeight - nav - under));
    main.classList.toggle('brochure-bar-aside', aside || compact);
    main.classList.toggle('brochure-bar-compact', compact);
    const { spread, scale, availH } = l;
    main.style.setProperty('--brochure-scale', scale);
    main.style.setProperty('--brochure-view-h', `${availH}px`);
    if (spread !== viewer.spread) {
      viewer.spread = spread;
      main.classList.toggle('brochure-spread', spread);
      if (viewer.current >= 0) viewer.go(viewer.current, { force: true, fromHash: true });
    }
  };

  const fromHash = () => {
    const m = window.location.hash.match(/^#page=(\d+)/);
    return m ? Number(m[1]) - 1 : null;
  };
  viewer.target = fromHash() ?? 0;

  controls.querySelector('.brochure-prev').addEventListener('click', () => viewer.go(viewer.current - 1));
  controls.querySelector('.brochure-next').addEventListener('click', () => viewer.go(viewer.last + 1));
  main.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select, [contenteditable]') || e.altKey || e.ctrlKey || e.metaKey) return;
    const back = ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key);
    const fwd = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key);
    if (back || fwd) {
      e.preventDefault();
      viewer.go(back ? viewer.current - 1 : viewer.last + 1, { focus: true });
    }
    if (e.key === 'Home') { e.preventDefault(); viewer.go(0, { focus: true }); }
    if (e.key === 'End') { e.preventDefault(); viewer.go(viewer.total - 1, { focus: true }); }
  });
  window.addEventListener('hashchange', () => { const n = fromHash(); if (n !== null) viewer.go(n, { fromHash: true }); });
  main.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#page="], a[href^="#state="]');
    if (!a || !main.contains(a)) return;
    e.preventDefault();
    const href = a.getAttribute('href');
    if (href.startsWith('#page=')) viewer.go(Number(href.slice(6)) - 1, { focus: true });
    else stateAction(a.closest('.brochure-canvas'), href.slice(7));
  });
  let start = null;
  main.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') start = { x: e.clientX, y: e.clientY }; });
  main.addEventListener('pointerup', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x; const dy = e.clientY - start.y;
    start = null;
    const swipe = Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5;
    if (swipe) viewer.go(dx < 0 ? viewer.last + 1 : viewer.current - 1);
  });

  controls.querySelector('.brochure-all').addEventListener('click', () => {
    // built again when more pages have arrived (brochures split in several documents)
    const ready = viewer.pages.filter(Boolean).length;
    if (Number(dialog.dataset.count) !== ready) {
      dialog.replaceChildren();
      dialog.dataset.count = ready;
      const list = document.createElement('ol');
      viewer.pages.forEach((p, i) => {
        if (!p) return;
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', `Página ${i + 1}`);
        const thumb = p.canvas.cloneNode(true);
        thumb.querySelectorAll('video').forEach((v) => v.removeAttribute('autoplay'));
        thumb.querySelectorAll('img').forEach((img) => { img.loading = 'lazy'; });
        thumb.querySelectorAll('a, [tabindex]').forEach((a) => { a.removeAttribute('href'); a.setAttribute('tabindex', '-1'); });
        thumb.setAttribute('aria-hidden', 'true');
        thumb.style.background = p.section.dataset.background || '#fff';
        b.append(thumb, Object.assign(document.createElement('span'), { textContent: `${i + 1}` }));
        b.addEventListener('click', () => { dialog.close(); viewer.go(i, { focus: true }); });
        li.append(b);
        list.append(li);
      });
      const close = Object.assign(document.createElement('button'), { type: 'button', className: 'brochure-close', textContent: 'Cerrar' });
      close.addEventListener('click', () => dialog.close());
      dialog.append(close, list);
    }
    dialog.showModal();
  });

  fit();
  window.addEventListener('resize', fit);
  return viewer;
}

/**
 * Pages kept in other documents next to this one ("brochure-parts": names relative to its folder),
 * loaded after the first pages and shown as they arrive.
 */
async function loadParts(main) {
  const names = (getMetadata('brochure-parts') || '').split(',').map((s) => s.trim()).filter((s) => /^[a-z0-9-]+$/.test(s));
  // one after the other, in order: pages keep their numbers
  await names.reduce(async (before, name) => {
    await before;
    const url = new URL(name, window.location.href);
    try {
      const resp = await fetch(`${url.pathname}.plain.html`);
      if (!resp.ok) throw new Error(resp.status);
      const holder = document.createElement('div');
      holder.innerHTML = await resp.text();
      // relative media (./media_…) belong to the part's own folder
      holder.querySelectorAll('img[src]').forEach((img) => { img.src = new URL(img.getAttribute('src'), url).href; });
      holder.querySelectorAll('source[srcset]').forEach((src) => {
        src.srcset = src.getAttribute('srcset').split(',').map((c) => {
          const [u, ...rest] = c.trim().split(/\s+/);
          return [new URL(u, url).href, ...rest].join(' ');
        }).join(', ');
      });
      [...holder.children].forEach((sec) => {
        const block = sec.querySelector(':scope > .brochure');
        if (!block) return;
        const section = document.createElement('div');
        // .plain.html already turns Section Metadata into data-* attributes and classes
        section.className = ['section', 'brochure-container', ...sec.classList].join(' ');
        Object.assign(section.dataset, sec.dataset);
        sec.querySelectorAll(':scope > .section-metadata > div').forEach((row) => {
          const key = row.children[0]?.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
          if (key) section.dataset[key.replace(/-([a-z])/g, (m, c) => c.toUpperCase())] = row.children[1]?.textContent.trim() || '';
        });
        const wrapper = document.createElement('div');
        wrapper.className = 'brochure-wrapper';
        block.classList.add('block');
        block.dataset.blockName = 'brochure';
        wrapper.append(block);
        section.append(wrapper);
        const last = [...main.querySelectorAll(':scope > .section')].filter((s) => s.querySelector('div.brochure')).pop();
        if (last) last.after(section); else main.prepend(section);
        // eslint-disable-next-line no-use-before-define
        decorate(block);
      });
    } catch { /* the pages of that part stay out; the rest of the brochure works */ }
  }, Promise.resolve());
  const viewer = main.brochureViewer;
  if (viewer) viewer.total = main.querySelectorAll('div.brochure').length;
}

export default function decorate(block) {
  const main = block.closest('main') || document.querySelector('main');
  const section = block.closest('.section');
  const [w, h] = (getMetadata('brochure-size') || '1024x1440').split('x').map(Number);
  const size = { w: w || 1024, h: h || 1440 };

  const canvas = document.createElement('div');
  canvas.className = 'brochure-canvas';
  [...block.children].forEach((row) => {
    const layer = buildLayer(row);
    if (layer) canvas.append(layer);
  });
  // layers that live inside a scrollable frame move into it (their x y are relative to the frame)
  canvas.querySelectorAll('[data-in]').forEach((layer) => {
    const frame = canvas.querySelector(`[data-scroll="${CSS.escape(layer.dataset.in)}"]`);
    if (frame) frame.append(layer);
  });
  block.replaceChildren(canvas);
  // tabs and sliders inside the page start on their "current" state
  const groups = new Set([...canvas.querySelectorAll('[data-state-group]')].map((l) => l.dataset.stateGroup));
  groups.forEach((g) => showStates(canvas, g, (indexes, current) => current));

  if (!section || !main) return;
  if (section.dataset.background) section.style.setProperty('--brochure-bg', section.dataset.background);
  if (!main.brochureViewer) {
    main.brochureViewer = setupViewer(main, size);
    if (getMetadata('brochure-parts')) setTimeout(() => loadParts(main), 0);
  }
  const viewer = main.brochureViewer;
  const index = [...main.querySelectorAll('div.brochure')].indexOf(block);
  section.setAttribute('role', 'group');
  section.setAttribute('aria-roledescription', 'página');
  section.setAttribute('aria-label', `Página ${index + 1} de ${viewer.total}`);
  section.tabIndex = -1;
  section.hidden = true;
  viewer.pages[index] = { section, canvas };
  // show the target page (or spread) as soon as all of it is decorated
  viewer.go(viewer.target, { fromHash: true });
}
