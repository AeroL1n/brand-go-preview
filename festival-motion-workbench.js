'use strict';

const byId = (id) => document.getElementById(id);
const areas = ['hero', 'link'];
const effectsPath = './brandgo-assets/festival-effects/';
const themes = {
  snow: {
    label: '福瑞降雪',
    thumbnails: {
      page: { poster: 'covers-v2/snow-page.webp', video: 'theme-previews/snow-page.webm' },
      hero: { poster: 'covers-v2/snow-hero.webp', video: 'theme-previews/snow-hero.webm' },
      link: { poster: 'covers-v2/snow-link.webp', video: 'theme-previews/snow-link.webm' },
    },
  },
  gold: {
    label: '金羊送福',

    thumbnails: {
      page: { poster: 'covers-v2/gold-page.webp', video: 'theme-previews/gold-page.webm' },
      hero: { poster: 'covers-v2/gold-hero.webp', video: 'theme-previews/gold-hero.webm' },
      link: { poster: 'covers-v2/gold-link.webp', video: 'theme-previews/gold-link.webm' },
    },
  },
  celebration: {
    label: '新春庆典',
    thumbnails: {
      page: { poster: 'covers-v2/celebration-page.webp', video: 'theme-previews/celebration-page.webm' },
      hero: { poster: 'covers-v2/celebration-hero.webp', video: 'theme-previews/celebration-hero.webm' },
      link: { poster: 'covers-v2/celebration-link.webp', video: 'theme-previews/celebration-link.webm' },
    },
  },
  fireworks: {
    label: '火树银花',
    originalColor: '#FFF1BC',
    thumbnails: {
      page: { poster: 'covers-v2/fireworks-page.webp', video: 'theme-previews/ae-fireworks-page.webm' },
      hero: { poster: 'covers-v2/fireworks-hero.webp', video: 'fireworks-hero.webm' },
      link: { poster: 'covers-v2/fireworks-link.webp', video: 'fireworks-link.webm' },
    },
  },
  koi: {
    label: '锦鲤送福',
    originalColor: '#FF5962',
    thumbnails: {
      page: { poster: 'covers-v2/koi-page.webp?v=2', video: 'theme-previews/ae-koi-page.webm' },
      hero: { poster: 'covers-v2/koi-hero.webp', video: 'koi-hero.webm' },
      link: { poster: 'covers-v2/koi-link.webp', video: 'koi-link.webm' },
    },
  },
  celebrationTextless: {
    label: '新春庆典（无字版）',
    originalColor: '#FFCF83',
    thumbnails: {
      page: { poster: 'covers-v2/celebrationTextless-page.webp', video: 'theme-previews/ae-celebrationTextless-page.webm' },
      hero: { poster: 'covers-v2/celebrationTextless-hero.webp', video: 'celebrationTextless-hero.webm' },
      link: { poster: 'covers-v2/celebrationTextless-link.webp', video: 'celebrationTextless-link.webm' },
    },
  },
  spark: {
    label: '烟火精灵',
    originalColor: '#FFF6DA',
    thumbnails: {
      page: { poster: 'covers-v2/spark-page.webp', video: 'theme-previews/ae-spark-page.webm' },
      hero: { poster: 'covers-v2/spark-hero.webp', video: 'spark-hero.webm' },
      link: { poster: 'covers-v2/spark-link.webp', video: 'spark-link.webm' },
    },
  },
  confetti: {
    label: '惊喜彩带',
    originalColor: window.festivalParticles.specs.confetti.colors.classic,
    thumbnails: {
      page: { poster: 'covers-v2/confetti-page.webp', video: 'theme-previews/ae-confetti-page.webm' },
      hero: { poster: 'covers-v2/confetti-hero.webp', video: 'confetti-hero.webm' },
      link: { poster: 'covers-v2/confetti-link.webp', video: 'confetti-link.webm' },
    },
  },
};
const areaNames = { hero: '顶部动效', link: '底部动效' };
const defaultThemeShortcuts = ['snow', 'gold'];
const snowIntensityOptions = [['light', '稀疏'], ['standard', '标准'], ['dense', '密集']];
// The lower region has less room around the silhouette and trail.
const goldOriginalColors = { hero: '#F1CCA2', link: '#EBBB88' };
const sharedSnow = { intensity: 'standard', flakeSize: 1, color: null, strongStyle: false };
const defaultGoldText = '福';
const goldTextPresets = [defaultGoldText, '2027', '喜'];
const goldTextPreviewTime = text => text === '喜' ? 2.39 : 2.65;
const goldDigitLimit = 4;
const sharedGold = { color: null, strongStyle: false, speed: 1, text: defaultGoldText };
const sharedCelebration = { color: null, strongStyle: false, speed: 1 };
const celebrationPresets = [
  { text: '2027', video: 'celebration-hero.webm', poster: themes.celebration.thumbnails.hero.poster },
  { text: '新春快乐', video: 'celebration-hero-spring.webm', poster: 'covers-v2/celebration-hero-spring.webp' },
  { text: '开门红', video: 'celebration-hero-red.webm', poster: 'covers-v2/celebration-hero-red.webp' },
];
let celebrationPreset = celebrationPresets[0];
let celebrationPrompt = '';
const particles = window.festivalParticles;
const themeSettings = {
  snow: sharedSnow, gold: sharedGold, celebration: sharedCelebration,
  fireworks: { color: null, strongStyle: false, speed: 1, ...particles.defaults },
  koi: { color: null, strongStyle: false, speed: 1 },
  celebrationTextless: { color: null, strongStyle: false, speed: 1, ...particles.defaults },
  confetti: { color: null, strongStyle: false, speed: 1, ...particles.defaults },
  spark: { color: null, strongStyle: false, speed: 1 },
};
const sparkPaths = [['original','原轨迹'],['soft','轻起伏'],['wave','双波浪']];
const sparkSelection = { hero:'original', link:'original' };
const fishDefaults = { fishShape:'original', fishColor:null };
const paperDefaults = { ...window.festivalKoi.original, paperColor:null };
const koiSettings = { ...fishDefaults, ...paperDefaults };
function customKoi(area) {
  if (zones[area].style !== 'koi') return null;
  const {fishShape, fishColor} = koiSettings;
  const fishChanged = fishShape !== fishDefaults.fishShape || fishColor !== fishDefaults.fishColor;
  if (area === 'link') return {fishShape, fishColor};
  const paperChanged = Object.keys(paperDefaults).some(key => koiSettings[key] !== paperDefaults[key]);
  return fishChanged || paperChanged ? {...koiSettings} : null;
}
// All visual presets share the snow card layout, hover preview and reset behavior.
function renderVisualChoices(container, label, choices, current, choose, tile) {
  const group = el('fieldset');
  group.append(el('legend', '', label));
  const grid = el('div', 'snow-presets');
  const buttons = [];
  for (const [value, name] of choices) {
    const button = createPresetButton();
    const sync = () => button.setAttribute('aria-pressed', String(current() === value));
    resetField.set(button,sync);
    buttons.push(sync);
    sync();
    button.addEventListener('click', () => {
      cancelThumbnailPreviews();
      choose(value);
      for (const refresh of buttons) refresh();
      syncResets();
    });
    grid.append(tile(button,value,name));
  }
  group.append(grid);
  container.append(group);
}

function particleSettings(theme) {
  const result = particles.settings(theme, themeSettings[theme]);
  if (result && theme === 'confetti') result.tinted = Boolean(themeSettings[theme].color);
  return result;
}

function particleTile(button, theme, area, variant, name) {
  const part = area === 'page' ? 'hero' : area;
  const state = themeSettings[theme];
  const spec = particles.specs[theme];
  const tile = el('div','theme-preview-tile');
  const art = el('span','snow-preset-art');
  art.setAttribute('aria-hidden','true');
  const canvas = el('canvas');
  canvas.width = 786;
  const height = region => region === 'hero' ? 360 : 250;
  const original = variant === 'classic' ? el('img') : null;
  if (original) {
    original.src = effectsPath + themes[theme].thumbnails[part].poster;
    original.alt = '';
    art.append(original);
  }
  art.append(canvas);
  button.append(art,el('span','workbench-option-caption',name));
  tile.append(button);
  let frame, clip;
  function poster() {
    cancelAnimationFrame(frame);
    if (clip) {
      clip.pause();
      clip.removeAttribute('src');
      clip.load();
      clip.remove();
      clip = null;
    }
    canvas.hidden = Boolean(original);
    if (original) {
      original.hidden = false;
      return;
    }
    canvas.height = height(part);
    const index = spec.cards.findIndex(([id]) => id === variant);
    particles.draw(canvas, theme, part, spec.poster[part][index], {...particles.defaults, variant});
  }
  function play(stop) {
    const opt = particles.settings(theme, {...state,variant});
    if (!opt) {
      const video = clip = el('video');
      video.muted = true;
      video.playsInline = true;
      video.onerror = () => { if (clip === video) stop(); };
      video.onplaying = () => { if (clip === video) original.hidden = true; };
      function start(region) {
        video.src = effectsPath + themes[theme].thumbnails[region].video;
        video.playbackRate = speedSettings(theme).speed;
        video.onended = () => {
          if (clip !== video) return;
          if (region === 'link' && area === 'page') start('hero');
          else stop();
        };
        video.play().catch(() => { if (clip === video) stop(); });
      }
      art.append(video);
      start(area === 'page' ? 'link' : area);
      return;
    }
    if (original) original.hidden = true;
    canvas.hidden = false;
    let start = performance.now();
    const handoff = sourceDuration(theme,'link',variant);
    const speed = Math.max(minimumSpeed(theme,variant),speedSettings(theme).speed);
    function advance(now) {
      const elapsed = Math.max(0, (now-start)*speed/1000);
      const region = area === 'page' ? (elapsed < handoff ? 'link' : 'hero') : area;
      const t = area === 'page' && region === 'hero' ? elapsed-handoff : elapsed;
      if (!tile.isConnected || t >= sourceDuration(theme,region,variant)) return stop();
      if (canvas.height !== height(region)) canvas.height = height(region);
      if (theme === 'fireworks') {
        if (!clip) {
          clip = el('video');
          clip.playsInline = true;
          clip.muted = true;
          art.append(clip);
        }
        if (clip.dataset.part !== region) {
          clip.dataset.part = region;
          clip.src = effectsPath + themes[theme].thumbnails[region].video;
          clip.playbackRate = speed;
          const video = clip;
          video.play().catch(() => { if (clip === video) stop(); });
        }
        if (clip.readyState < 2 && !clip.error) {
          start = now - (elapsed-t)*1000/speed;
          frame = requestAnimationFrame(advance);
          return;
        }
        const alpha = particles.leadOpacity(region,t,opt);
        clip.style.opacity = alpha;
        if (!alpha && !clip.paused) clip.pause();
      }
      particles.draw(canvas,theme,region,t,opt);
      frame = requestAnimationFrame(advance);
    }
    advance(start);
  }
  poster();
  bindThumbnailPreview(tile,button,play,poster);
  return tile;
}

function renderParticleControls(parent, theme, area) {
  const spec = particles.specs[theme];
  if (!spec) return;
  const state = themeSettings[theme];
  function replay() {
    updateChecks();
    showMobilePreview();
    switchPreview(area);
  }
  renderVisualChoices(parent,'动效样式',spec.cards,() => state.variant, id => {
    state.variant = id;
    if (theme === 'fireworks') syncSpeedLimit();
    if (theme === 'confetti') {
      const hex = parent.querySelector('[data-confetti-color] .workbench-hex-input');
      if (hex && !state.color) resetField.get(hex)?.();
    }
    replay();
  }, (button,id,label) => particleTile(button,theme,area,id,label));
  if (spec.range) {
    motionRange(parent,spec.range,60,125,1,state.extent,100,'%',value => {
      state.extent = value;
      const part = area === 'page' ? 'hero' : area;
      const index = spec.cards.findIndex(([id]) => id === state.variant);
      const time = spec.poster[part][index] / speedSettings(theme).speed;
      // Show the peak during a drag, without jumping back to the lead-in on every step.
      const offset = area === 'page' ? durationFor('link') : 0;
      switchPreview(area, false, offset + time);
    });
  }
  const labels = theme === 'celebrationTextless' ? ['较少','标准','较多'] : ['稀疏','标准','密集'];
  addMotionChoices(parent, spec.choices, labels.map((label,i) => [i,label]), () => state.amount, value => {
    state.amount = value;
    replay();
  });
}

function renderSparkControls(container, area) {
  renderVisualChoices(container,'动效样式',sparkPaths,() => sparkSelection[area], path => {
    sparkSelection[area] = path;
    applyMotionAppearance(area);
    updateChecks();
    showMobilePreview();
    switchPreview(area);
  }, (button,path,label) => makeMotionThumbnail(button, {
    poster: 'covers-v2/spark-' + area + '-' + path + '.webp',
    video: 'spark-' + area + (path === 'original' ? '' : '-' + path) + '.webm',
  }, label, 'snow-preset-art', 1.25));
}

function koiTile(button, name, area, settings, value, posters) {
  const tile = el('div','theme-preview-tile');
  const art = el('span','snow-preset-art');
  const poster = el('canvas');
  poster.width = 576;
  poster.height = 270;
  const options = () => ({...settings,fishShape:value});
  function refresh() {
    if (window.festivalKoi.ready) window.festivalKoi.poster(poster,options());
  }
  posters.push(refresh);
  art.append(poster);
  button.append(art,el('span','workbench-option-caption',name));
  tile.append(button);
  let id, motion;
  function reset() {
    cancelAnimationFrame(id);
    motion?.remove();
    poster.hidden = false;
  }
  function play(stop) {
    if (!window.festivalKoi.ready) return stop();
    motion = el('canvas');
    motion.width = 786;
    motion.height = area === 'hero' ? 360 : 250;
    art.append(motion);
    poster.hidden = true;
    const start = performance.now();
    function tick(now) {
      const elapsed = (now-start)/1000 * speedSettings('koi').speed;
      const handoff = videoFrames.koi.link / videoFrameRate;
      const part = area === 'page' ? (elapsed < handoff ? 'link' : 'hero') : area;
      const time = area === 'page' && part === 'hero' ? elapsed - handoff : elapsed;
      if (!tile.isConnected || time >= videoFrames.koi[part]/videoFrameRate) return stop();
      const height = part === 'hero' ? 360 : 250;
      if (motion.height !== height) motion.height = height;
      window.festivalKoi.draw(motion,part,time,options());
      id = requestAnimationFrame(tick);
    }
    tick(start);
  }
  bindThumbnailPreview(tile,button,play,reset);
  return tile;
}
function renderKoiControls(container, area) {
  const settings = koiSettings;
  const speed = () => speedSettings('koi').speed;
  const posters = [];
  const refresh = () => posters.forEach(draw => draw());
  function prepare() {
    window.festivalKoi.load().then(() => { refresh(); paint(); }).catch(() => {
      const message = byId('preview-media-error');
      message.textContent = '锦鲤素材无法加载，请重试';
      message.hidden = false;
    });
  }
  function change(key, value, time) {
    settings[key] = value;
    syncResets();
    if (key !== 'paperColor' && key !== 'fishColor') previewStill(area, time/speed());
    if (window.festivalKoi.ready) refresh();
    else prepare();
  }
  function blessing(side, label) {
    const field = el('label','motion-choice-row gold-text-field');
    const editor = el('span','gold-text-editor');
    const input = el('input','workbench-card-copy');
    const counter = el('span','gold-text-counter');
    input.type = 'text';
    input.setAttribute('aria-label',label);
    input.placeholder = '最多 4 个字';
    const sync = () => {
      input.value = settings[side];
      counter.textContent = Array.from(input.value).length + ' / 4';
    };
    sync();
    resetField.set(input, sync);
    let composing = false;
    function update() {
      const value = Array.from(input.value.trim()).slice(0,4).join('');
      if (value !== settings[side]) change(side,value,2.24);
      if (value !== input.value) input.value = value;
      counter.textContent = Array.from(value).length + ' / 4';
    }
    input.oncompositionstart = () => { composing = true; };
    input.oncompositionend = () => { composing = false; update(); };
    input.oninput = event => { if (!composing && !event.isComposing) update(); };
    editor.append(input,counter);
    field.append(el('span','motion-choice-label',label),editor);
    container.append(field);
  }
  if (area === 'hero') {
    blessing('left','左侧祝福语');
    blessing('right','右侧祝福语');
    renderMotionColor(container,'福纸颜色',settings.paperColor,'#FF4F65', value => change('paperColor', value), { area });
  }
  if (area === 'page' || zones.hero.style !== zones.link.style) {
    const t = area === 'hero' ? .65 : 1.14;
    renderVisualChoices(container,'锦鲤形状',[['original','原版'],['fan','扇尾']],() => settings.fishShape, value => {
      change('fishShape',value,t);
      showMobilePreview();
      switchPreview(area);
    }, (button,value,name) => koiTile(button,name,area,settings,value,posters));
    renderMotionColor(container,'锦鲤颜色',settings.fishColor,'#FF354F',value => change('fishColor', value), { area: area === 'page' ? null : area });
  }
  prepare();
}

// A mixed pair has two distinct themes. Each keeps its own color across swaps.
const mixedAppearance = { strongStyle: false };
const mixedPlayback = { speed: 1 };
function bothVideo() {
  return areas.every(area => zones[area].style !== 'snow');
}
function speedSettings(theme) {
  return zones.hero.style !== zones.link.style && bothVideo() ? mixedPlayback : themeSettings[theme];
}
// These clips already include the authored placement and playback speed.
const videoFrameRate = 60;
const videoFrames = { gold: { hero: 268, link: 141 }, celebration: { hero: 240, link: 240 },
  fireworks: { hero: 240, link: 150 }, koi: { hero: 240, link: 150 },
  celebrationTextless: { hero: 240, link: 240 }, spark: { hero: 240, link: 150 }, confetti: { hero: 240, link: 150 },
};
const preview = Object.fromEntries(areas.map((area) => [area, {
  layer: byId(area + '-layer'),
  canvas: byId('snow-' + area),
  video: byId('gold-' + area),
  controls: byId(area + '-controls'),
  filter: window.createFestivalMotionFilter(byId('motion-filter-defs'), area + '-motion'),
}]));
const snow = window.createFestivalSnowRenderer(preview.hero.canvas, preview.link.canvas);
const koiGlow = byId('koi-glow');
const koiGlowCanvas = koiGlow.querySelector('canvas');
const searchResults = document.querySelector('.festival-notes');
const zones = Object.fromEntries(areas.map((area) => [area, {
  style: 'snow',
  snow: { values: {}, fallDensity: 1 },
  goldScale: 1,
}]));
const screen = byId('phone-screen');
const scene = byId('phone-scene');
const highlight = byId('preview-highlight');
const previewButtons = [...document.querySelectorAll('[data-preview]')];
const highlightHero = byId('preview-highlight-hero');
const highlightLink = byId('preview-highlight-link');
const linkCopyLayer = scene.querySelector('.festival-brand-info').cloneNode(true);
linkCopyLayer.classList.add('festival-link-copy-layer');
linkCopyLayer.hidden = true;
scene.append(linkCopyLayer);
const festivalSurface = byId('festival-surface');
const workspace = festivalSurface.closest('.workspace');
const festivalLibrary = byId('festival-library');
const libraryGrid = byId('festival-library-grid');
const mobilePanelButtons = [...festivalSurface.querySelectorAll('[data-mobile-panel-target]')];
const mobileConfigurationButton = mobilePanelButtons.find((button) => button.dataset.mobilePanelTarget === 'configuration');
const mobilePreviewButton = mobilePanelButtons.find((button) => button.dataset.mobilePanelTarget === 'preview');
const seek = byId('motion-seek');
const handoffMarker = byId('handoff-marker');
const frameInspection = byId('frame-inspection');
const image = byId('preview-image');
const demoImage = image.getAttribute('src');
const motionConfiguration = byId('motion-configuration');
const configurationModeSwitch = byId('motion-configuration-tab').parentElement;
const configurationContent = motionConfiguration.closest('.configuration-content');
const pageThemePicker = byId('page-theme-picker');
const pageThemeCurrent = byId('page-theme-current');
const themeLibrary = byId('theme-library');
const themeGallery = byId('theme-library-grid');
const themeLibraryResults = byId('theme-library-results');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let mode = 'page';
let playing = false;
let position = 0;
let previousFrame;
let frameRequest;
let themeAnchor;
let snowState = 'loading';
let currentThumbnail;

function el(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== undefined) element.textContent = value;
  return element;
}

// Measure the actual selected item (labels may have unequal widths). No extra
// button children: choice handlers iterate over the original buttons.
const segmentSelector = '.configuration-mode,.workbench-segmented,.mobile-workspace-switch > div';
function alignPill(group) {
  const button = group.querySelector(':scope > button[aria-pressed=true]:not([hidden])');
  if (!button?.offsetWidth) return;
  group.classList.add('motion-segments');
  for (const [key, n] of Object.entries({x:button.offsetLeft,top:button.offsetTop,width:button.offsetWidth,height:button.offsetHeight})) {
    group.style.setProperty('--pill-' + key, n + 'px');
  }
}
function watchSegments() {
  const size = new ResizeObserver(entries => entries.forEach(({target}) => alignPill(target)));
  function mount(node) {
    if (node.nodeType !== 1) return;
    const groups = [...node.querySelectorAll(segmentSelector)];
    if (node.matches(segmentSelector)) groups.push(node);
    for (const group of groups) {
      size.observe(group);
      alignPill(group);
    }
  }
  mount(workspace);
  new MutationObserver(records => {
    const changed = new Set();
    for (const record of records) {
      if (record.type === 'attributes') {
        const parent = record.target.parentElement;
        if (parent?.matches(segmentSelector)) changed.add(parent);
        continue;
      }
      for (const node of record.removedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(segmentSelector)) size.unobserve(node);
        node.querySelectorAll(segmentSelector).forEach(group => size.unobserve(group));
      }
      for (const node of record.addedNodes) {
        if (node.isConnected && !node.closest?.('.motion-exit')) mount(node);
      }
    }
    changed.forEach(alignPill);
  }).observe(workspace,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed','hidden']});
}

const uiEase = 'cubic-bezier(.22,.72,.24,1)';
let uiReady = false;
const shifts = new Set();
function motionTween(node, frames, options = {}) {
  const anim = node.animate(frames, {duration:230,easing:uiEase,...options});
  shifts.add(anim);
  anim.onfinish = anim.oncancel = () => shifts.delete(anim);
  return anim;
}
function cancelShifts() {
  for (const animation of shifts) animation.cancel();
  shifts.clear();
  configurationContent.querySelectorAll('.motion-exit').forEach(row => row.remove());
}
reducedMotion.addEventListener('change', cancelShifts);
function measureControls() {
  const groups = new Map();
  for (const zone of motionConfiguration.querySelectorAll('.motion-zone')) {
    const rows = new Map();
    for (const node of zone.querySelectorAll('.zone-controls > *')) {
      const rect = node.getBoundingClientRect();
      if (!rect.height) continue;
      const label = node.querySelector('legend,.motion-choice-label,h3')?.textContent ?? node.className;
      const variants = [...node.querySelectorAll('.workbench-option-caption')].map(text => text.textContent).join('|');
      rows.set([node.tagName, node.className, label, variants].join(':'), {node,rect});
    }
    groups.set(zone.id,{node:zone,rect:zone.getBoundingClientRect(),rows});
  }
  return groups;
}
// Keep all hit targets at their final layout positions. Only the inert
// visual copy moves, clipped to the scroll pane so it can't extend the page.
const reflowMs = 180;
function slideArtwork({node,rect}, pane, shift) {
  const top = Math.max(pane.top,rect.top + Math.min(0,shift));
  const bottom = Math.min(pane.top + configurationContent.clientHeight,rect.bottom + Math.max(0,shift));
  if (bottom <= top) return;
  const art = node.cloneNode(true);
  for (const item of [art,...art.querySelectorAll('[id]')]) item.removeAttribute('id');
  art.querySelectorAll('video').forEach(video => video.remove());
  art.querySelectorAll('img').forEach(image => image.loading = 'eager');
  const layer = el('div','motion-zones motion-exit');
  layer.inert = true;
  layer.setAttribute('aria-hidden','true');
  layer.dataset.themeMotion = '';
  Object.assign(layer.style,{
    top: top - pane.top + configurationContent.scrollTop + 'px',
    left: rect.left - pane.left + 'px', width:rect.width+'px', height:bottom-top+'px'
  });
  const holder = el('div','zone-controls');
  Object.assign(holder.style,{position:'absolute',top:rect.top-top+'px',left:'0',width:'100%'});
  holder.append(art);
  layer.append(holder);
  configurationContent.append(layer);
  // Posters such as the koi may finish drawing after the first frame.
  const sources = node.querySelectorAll('canvas');
  const canvases = art.querySelectorAll('canvas');
  function syncPosters() {
    if (!layer.isConnected || !node.isConnected) return;
    canvases.forEach((canvas,i) => {
      const ctx = canvas.getContext('2d');
      if (!ctx || !sources[i].width || !sources[i].height) return;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(sources[i],0,0);
    });
    requestAnimationFrame(syncPosters);
  }
  if (canvases.length) syncPosters();
  const glide = motionTween(holder,{
    transform:['translateY('+shift+'px)','translateY(0)']
  },{duration:reflowMs});
  // A constant zero hides only the duplicate pixels. No opacity interpolation.
  motionTween(node,{opacity:[0,0]},{duration:reflowMs});
  const remove = () => layer.remove();
  glide.finished.then(remove,remove);
}
function settleThemeMotion() {
  if (configurationContent.querySelector('[data-theme-motion]')) cancelShifts();
}
motionConfiguration.addEventListener('pointerdown',settleThemeMotion,true);
motionConfiguration.addEventListener('focusin',settleThemeMotion,true);
function beforeThemeChange() {
  cancelShifts();
  if (!uiReady || reducedMotion.matches || !motionConfiguration.offsetHeight) return () => {};
  const previous = measureControls();
  return () => {
    const pane = configurationContent.getBoundingClientRect();
    const next = measureControls();
    for (const [key, {node,rect,rows}] of next) {
      const old = previous.get(key);
      if (!old || !rect.height || rect.top >= pane.bottom || rect.bottom <= pane.top) continue;
      if (workspace.dataset.layout === 'two') {
        // Resize the painted background only, without changing scroll extent.
        const start = Math.min(old.rect.height,Math.max(rect.height,pane.bottom-rect.top-1));
        if (Math.abs(start-rect.height) > .5) {
          motionTween(node,{transform:['scaleY('+start/rect.height+')','scaleY(1)']},
            {duration:reflowMs,pseudoElement:'::before'});
        }
      }
      // New rows are fully visible from frame one. Keep moving rows in order
      // when an entire block of settings is inserted or removed above them.
      const items = [...rows].map(([id,row]) => {
        const prior = old.rows.get(id);
        const shift = prior ? prior.rect.top - row.rect.top : 6;
        return {row, shift:Math.min(32,Math.max(-32,shift))};
      });
      let edge = items[0]?.row.rect.top - 8;
      for (const item of items) {
        const r = item.row.rect;
        item.shift = Math.max(item.shift,edge-r.top);
        edge = r.bottom + item.shift + 4;
      }
      edge = rect.bottom + 2;
      for (let i=items.length-1; i>=0; i--) {
        const {row,shift} = items[i];
        const distance = Math.min(shift,edge-row.rect.bottom);
        edge = row.rect.top + distance - 4;
        if (Math.abs(distance) > .5) slideArtwork(row,pane,distance);
      }
    }
  };
}

// Cover the renderer handoff with its last visible frame. At most one
// thumbnail plays; the overlay is a short-lived still, never a second video.
function stillForFade(tile) {
  const art = tile.querySelector('.theme-gallery-art,.snow-preset-art');
  if (!art || !art.isConnected || reducedMotion.matches || !art.offsetWidth) return;
  art.querySelector('.motion-still')?.remove();
  const layers = [...art.querySelectorAll('img,canvas,video')];
  const source = layers.reverse().find(v => !v.hidden && v.style.opacity !== '0' && (v.tagName !== 'VIDEO' || v.readyState >= 2));
  if (!source) return;
  // Keep the library's cropped artwork and the separate koi paper garlands.
  if (source.tagName === 'IMG' && art.matches('.festival-library-grid .theme-gallery-art')) {
    const poster = el('span','theme-gallery-art motion-still');
    poster.append(source.cloneNode(false));
    fadeStill(art,poster);
    return;
  }
  const saved = el('canvas','motion-still');
  saved.width = Math.ceil(art.clientWidth*2);
  saved.height = Math.ceil(art.clientHeight*2);
  const ctx = saved.getContext('2d');
  const sw = source.videoWidth || source.naturalWidth || source.width;
  const sh = source.videoHeight || source.naturalHeight || source.height;
  if (!sw || !sh || !ctx) return;
  const fit = getComputedStyle(source).objectFit === 'cover' ? Math.max : Math.min;
  const factor = fit(saved.width/sw,saved.height/sh);
  ctx.fillStyle = '#0c0e14';
  ctx.fillRect(0,0,saved.width,saved.height);
  try { ctx.drawImage(source,(saved.width-sw*factor)/2,(saved.height-sh*factor)/2,sw*factor,sh*factor); }
  catch { return; }
  fadeStill(art,saved);
}
function fadeStill(art,saved) {
  saved.setAttribute('aria-hidden','true');
  art.append(saved);
  const fade = saved.animate({opacity:[1,0]},{duration:140,easing:'ease-out'});
  fade.onfinish = fade.oncancel = () => saved.remove();
}

function seconds(value) { return value.toFixed(2) + ' 秒'; }

// Keep the full exit of each clip by limiting its controls, not trimming frames.
const regionLimit = 5;
function sourceDuration(theme,area,variant=themeSettings[theme].variant) {
  const fuse = theme === 'fireworks' && particles.fuseFor(area,variant);
  return fuse ? fuse.duration : videoFrames[theme][area] / videoFrameRate;
}
function minimumSpeed(theme,variant=themeSettings[theme].variant) {
  let min = .5;
  for (const area of areas) {
    const style = zones[area].style;
    if (style === 'snow') continue;
    const duration = sourceDuration(style,area,style===theme ? variant : themeSettings[style].variant);
    // A shared slider must satisfy both clips. Round up to its next tenth.
    min = Math.max(min,Math.ceil(duration * 10 / regionLimit) / 10);
  }
  return min;
}

function durationFor(area) {
  const zone = zones[area];
  if (zone.style === 'snow') return snow.duration(area);
  // Match the exported frame count so the handoff lands on the same frame.
  const frames = Math.round(sourceDuration(zone.style,area) * videoFrameRate);
  return Math.ceil(frames / themeAppearance(area).speed - 1e-9) / videoFrameRate;
}

function playbackPlan() {
  const hero = durationFor('hero');
  const link = durationFor('link');
  return { hero, link, start: link, end: link + hero };
}

function visibleDuration(plan) { return mode === 'page' ? plan.end : plan[mode]; }

function displayTime(plan) {
  const end = visibleDuration(plan);
  seek.max = end;
  seek.value = position;
  seek.style.setProperty('--range-progress', (end > 0 ? 100 * position / end : 0) + '%');
  seek.setAttribute('aria-valuetext', seconds(position));
  byId('playback-time').value = position.toFixed(2) + ' / ' + seconds(end);
}

function customGoldText(area) {
  if (area !== 'hero' || zones[area].style !== 'gold' || sharedGold.text === defaultGoldText) return '';
  return sharedGold.text;
}

function paintTrack(area, time, plan) {
  const track = preview[area];
  const active = !motionConfiguration.hidden && time >= 0 && time < plan[area];
  track.layer.hidden = !active;
  if (area === 'link') koiGlow.hidden = !active || zones.link.style !== 'koi' || !window.festivalKoi.ready;
  if (!active) {
    if (!track.video.paused) track.video.pause();
    return;
  }
  const style = zones[area].style;
  const goldText = customGoldText(area);
  const koi = window.festivalKoi.ready && customKoi(area);
  const params = particleSettings(style);
  const lead = params && style === 'fireworks' ? particles.leadOpacity(area,time * speedSettings(style).speed,params) : 0;
  const usesVideo = style !== 'snow' && !goldText && !koi && (!params || lead > 0);
  track.video.style.opacity = lead || 1;
  track.layer.dataset.style = style;
  track.canvas.hidden = usesVideo && !params;
  track.video.hidden = !usesVideo;
  if (params) {
    if (area === 'link' && track.canvas.height !== 250) track.canvas.height = 250;
    particles.draw(track.canvas,style,area,time * speedSettings(style).speed,params);
  }
  if (!usesVideo) {
    if (!track.video.paused) track.video.pause();
    if (params) return;
    if (koi) {
      window.festivalKoi.draw(track.canvas, area, time * speedSettings(style).speed, koi, area === 'link' ? koiGlowCanvas : null);
    } else if (goldText) {
      window.drawFestivalGoldText(track.canvas, goldText, time * speedSettings(style).speed, zones[area].goldScale);
    } else if (snowState === 'ready') {
      const cardTop = area === 'link' ? searchResults.offsetTop - track.layer.offsetTop : undefined;
      snow.draw(area, time, cardTop);
    }
    return;
  }
  if (track.video.readyState < 1) return;
  const speed = themeAppearance(area).speed;
  if (track.video.playbackRate !== speed) track.video.playbackRate = speed;
  const clipTime = Math.min(time * speed, (videoFrames[style][area] - .5) / videoFrameRate);
  const tolerance = playing ? .16 : .014;
  if (Math.abs(track.video.currentTime - clipTime) > tolerance) track.video.currentTime = clipTime;
  if (playing && track.video.paused) void track.video.play().catch(() => {});
  if (!playing && !track.video.paused) track.video.pause();
}

function paint() {
  const plan = playbackPlan();
  paintTrack('hero', mode === 'hero' ? position : mode === 'page' ? position - plan.start : -1, plan);
  paintTrack('link', mode === 'hero' ? -1 : position, plan);
  displayTime(plan);
}

function setPlaying(value) {
  playing = value && !motionConfiguration.hidden;
  if (playing) clearPreviewHighlight(true);
  for (const button of previewButtons) {
    const current = button.dataset.preview === mode;
    button.setAttribute('aria-pressed', current);
    if (workspace.dataset.layout === 'one') {
      button.setAttribute('aria-label', button.textContent + (current && playing ? '，暂停' : '，播放'));
    }
  }
  const playButton = byId('pause');
  const action = playing ? '暂停' : '播放';
  playButton.dataset.playing = String(playing);
  playButton.setAttribute('aria-label', action);
  playButton.title = action;
  previousFrame = undefined;
  if (playing && frameRequest === undefined) frameRequest = requestAnimationFrame(tick);
  if (!playing && frameRequest !== undefined) {
    cancelAnimationFrame(frameRequest);
    frameRequest = undefined;
  }
  paint();
}

function tick(now) {
  frameRequest = undefined;
  if (!playing) return;
  const plan = playbackPlan();
  const area = mode === 'page' ? (position < plan.start ? 'link' : 'hero') : mode;
  const style = zones[area].style;
  const { video } = preview[area];
  if (style !== 'snow' && !customGoldText(area) && (style === 'fireworks' || !particleSettings(style)) && !video.error && video.readyState < 2) {
    previousFrame = undefined;
    frameRequest = requestAnimationFrame(tick);
    return;
  }
  if (previousFrame !== undefined) position += Math.min(.10, (now - previousFrame) / 1000);
  previousFrame = now;
  const end = visibleDuration(plan);
  if (position >= end) {
    position = end;
    setPlaying(false);
    return;
  }
  paint();
  frameRequest = requestAnimationFrame(tick);
}

function updateHandoffMarker(plan) {
  const visible = mode === 'page';
  handoffMarker.hidden = !visible;
  if (!visible) return;

  handoffMarker.style.left = (100 * plan.start / plan.end) + '%';
}

function clearFrameInspection() {
  frameInspection.hidden = true;
}

function switchPreview(target, play = true, at = 0) {
  mode = target;
  position = at;
  clearFrameInspection();
  updateHandoffMarker(playbackPlan());
  setPlaying(play);
}

function previewStill(area, time) {
  const lastFrame = Math.max(0, (area === 'page' ? playbackPlan().end : durationFor(area)) - 1 / 60);
  switchPreview(area, false, Math.min(time, lastFrame));
  frameInspection.hidden = false;
}

function selectMobilePanel(button) {
  cancelThumbnailPreviews();
  festivalSurface.dataset.mobilePanel = button.dataset.mobilePanelTarget;
  for (const option of mobilePanelButtons) option.setAttribute('aria-pressed', option === button);
  if (button === mobilePreviewButton) paint();
}

function showMobilePreview() {
  if (workspace.dataset.layout === 'two') return;
  if (!mobilePreviewButton.getClientRects().length || festivalSurface.dataset.mobilePanel === 'preview') return;
  selectMobilePanel(mobilePreviewButton);
  mobilePreviewButton.focus({ preventScroll: true });
}

function updateChecks() {
  const plan = playbackPlan();
  const failedAreas = [];
  updateHandoffMarker(plan);
  for (const area of areas) {
    const zone = zones[area];
    const video = preview[area].video;
    const failed = zone.style === 'snow' ? snowState === 'error' : !customGoldText(area) && (zone.style === 'fireworks' || !particleSettings(zone.style)) && Boolean(video.error);
    if (failed) failedAreas.push(areaNames[area]);
  }
  const mediaError = byId('preview-media-error');
  mediaError.textContent = failedAreas.length ? failedAreas.join('、') + '素材无法加载' : '';
  mediaError.hidden = !failedAreas.length;
}

function showThemeState() {
  const together = zones.hero.style === zones.link.style;
  const expanded = workspace.dataset.layout === 'two';
  for (const area of areas) {
    const name = themes[zones[area].style].label;
    const trigger = byId(area + '-theme');
    trigger.textContent = name;
    trigger.setAttribute('aria-label', name + '，更换' + areaNames[area] + '主题');
  }
  const title = byId(expanded ? 'festival-library-title' : 'theme-title');
  title.textContent = '动效主题';
  if (!together) title.append(el('span', 'combo-tag', '自定义组合'));
  if (!expanded) renderThemeShortcuts(together ? zones.hero.style : null);
  for (const card of libraryGrid.querySelectorAll('[data-theme]')) {
    card.setAttribute('aria-pressed', together && zones.hero.style === card.dataset.theme);
  }
}

function renderThemeShortcuts(theme) {
  const focusedCard = pageThemeCurrent.contains(document.activeElement);
  if (currentThumbnail && pageThemeCurrent.contains(currentThumbnail.tile)) currentThumbnail.stop();
  const shortcuts = theme && !defaultThemeShortcuts.includes(theme)
    ? [...defaultThemeShortcuts.slice(0, -1), theme]
    : defaultThemeShortcuts;
  const cards = shortcuts.map(key => {
    const card = pageThemeCurrent.querySelector('[data-theme="' + key + '"]');
    if (!card) return makeThemeCard(key, themes[key], 'page');
    card.setAttribute('aria-pressed', key === theme);
    return card.closest('.theme-preview-tile');
  });
  cards.forEach((tile,i) => {
    const old = pageThemeCurrent.children[i];
    if (!old) pageThemeCurrent.append(tile);
    else if (old !== tile) old.replaceWith(tile);
  });
  if (focusedCard) pageThemeCurrent.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
}

function setAreaTheme(area, theme) {

  if (zones[area].style !== theme) {
    const finishMotion = beforeThemeChange();
    const restore = themeAnchor ?? pinHeading(area);
    const otherTheme = zones[area === 'hero' ? 'link' : 'hero'].style;
    const carrySpeed = speedSettings(otherTheme).speed;
    if (zones.hero.style === zones.link.style) {
      mixedAppearance.strongStyle = themeSettings[otherTheme].strongStyle;
    } else if (otherTheme === theme && theme !== 'koi') {
      themeSettings[theme].strongStyle = mixedAppearance.strongStyle;
    }
    if (theme === 'gold' && zones[area === 'hero' ? 'link' : 'hero'].style === theme) {
      const size = Math.min(1.04,zones[area === 'hero' ? 'link' : 'hero'].goldScale);
      for (const zone of Object.values(zones)) zone.goldScale = size;
    }
    zones[area].style = theme;
    if (carrySpeed !== undefined) speedSettings(otherTheme).speed = carrySpeed;
    areas.forEach(applyMotionAppearance);
    showThemeState();
    renderControls();
    restore();
    finishMotion();
    updateChecks();
  }
  showMobilePreview();
  switchPreview(area);
}

function cancelThumbnailPreviews() {
  currentThumbnail?.stop();
}
reducedMotion.addEventListener('change', (event) => {
  if (event.matches) cancelThumbnailPreviews();
});

function makeThemePreview(button, details, scope) {
  const scopeName = areaNames[scope] ?? '动效主题';
  const thumbnail = details.thumbnails?.[scope] ?? {};
  button.setAttribute('aria-label', scopeName + '：' + details.label + (button.disabled ? '，' + (button.title || '待上线') : ''));
  const playbackRate = scope === 'page' ? 1.5 : 1.25;
  return makeMotionThumbnail(button, thumbnail,
    details.label, 'theme-gallery-art', playbackRate);
}

function makeMotionThumbnail(button, thumbnail, label, visualClass, playbackRate) {
  const tile = el('div', 'theme-preview-tile');
  const visual = el('span', visualClass);
  if (!thumbnail.poster) {
    visual.append(el('span', 'theme-placeholder-status', button.title || '待上线'));
    button.append(visual, el('span', 'workbench-option-caption', label));
    tile.append(button);
    return tile;
  }
  const image = el('img');
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.src = effectsPath + thumbnail.poster;
  visual.append(image);
  if (button.disabled && visualClass === 'theme-gallery-art') {
    visual.append(el('span', 'theme-placeholder-status', button.title || '待上线'));
  }
  button.append(visual, el('span', 'workbench-option-caption', label));
  tile.append(button);
  if (button.disabled || !thumbnail.video) return tile;

  const video = el('video');
  video.muted = true;
  video.playsInline = true;
  video.defaultPlaybackRate = playbackRate;
  video.preload = 'none';
  video.hidden = true;
  video.setAttribute('aria-hidden', 'true');
  visual.append(video);

  let request;
  function reset() {
    request = undefined;
    image.hidden = false;
    video.hidden = true;
    if (video.hasAttribute('src')) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
  }

  let nextClip;
  function start(stop, clip = thumbnail.video) {
    nextClip = clip === thumbnail.video ? thumbnail.next : null;
    video.src = effectsPath + clip;
    video.playbackRate = playbackRate;
    const playback = video.play();
    request = playback;
    void playback.then(() => {
      if (request !== playback) return;
      if (!button.isConnected) {
        stop();
        return;
      }
      if (video.hidden) stillForFade(tile);
      image.hidden = true;
      video.hidden = false;
    }).catch(() => {
      if (request === playback) stop();
    });
  }

  const stop = bindThumbnailPreview(tile, button, start, reset, true);
  video.addEventListener('ended', () => {
    if (!video.ended || !request) return;
    if (nextClip) start(stop, nextClip);
    else stop();
  });
  return tile;
}

// Videos and live text share the same hover delay and single-preview limit.
function bindThumbnailPreview(tile, button, play, reset, waitsForVideo = false) {
  let started = false;
  const thumbnailPlayback = { tile, stop };
  let timer;
  function stop() {
    if (currentThumbnail !== thumbnailPlayback) return;
    currentThumbnail = undefined;
    clearTimeout(timer);
    if (started && (!waitsForVideo || tile.querySelector('video:not([hidden])'))) stillForFade(tile);
    started = false;
    reset();
  }

  function start() {
    if (currentThumbnail !== thumbnailPlayback) return;
    if (!button.getClientRects().length || reducedMotion.matches) {
      stop();
      return;
    }
    if (!waitsForVideo) stillForFade(tile);
    started = true;
    play(stop);
  }

  function schedule() {
    if (currentThumbnail === thumbnailPlayback) return;
    cancelThumbnailPreviews();
    if (reducedMotion.matches) return;
    currentThumbnail = thumbnailPlayback;
    timer = setTimeout(start, 250);
  }

  tile.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') schedule();
  });
  tile.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') stop();
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) schedule();
  });
  button.addEventListener('blur', () => {
    if (!button.matches(':hover')) stop();
  });
  button.addEventListener('click', stop);
  return stop;
}

function canApplyTheme(details, scope) {
  return Boolean(details.thumbnails?.[scope]?.video);
}

function themesForScope(scope) {
  return Object.entries(themes)
    .sort(([, first], [, second]) => Number(canApplyTheme(second, scope)) - Number(canApplyTheme(first, scope)));
}

const switchConfirm = byId('theme-switch-confirm');

function needsThemeConfirmation(theme) {
  if (zones.hero.style !== zones.link.style) return true;
  if (zones.hero.style === theme) return false;
  // Use the same defaults as module reset, including edits returned to their initial value.
  return ['shared-theme', ...areas].some(scope => sectionChanges(scope)) ||
    Boolean(motionConfiguration.querySelector('input[aria-invalid="true"]'));
}

function applyThemeSelection(theme, scope) {
  if (themeLibrary.open) themeLibrary.close();
  if (scope !== 'page') {
    setAreaTheme(scope, theme);
    return;
  }
  const expanded = workspace.dataset.layout === 'two';
  if (!expanded) showMobilePreview();
  if (areas.every(area => zones[area].style === theme)) switchPreview('page');
  else setTheme(theme);
  if (expanded && mobileConfigurationButton.getClientRects().length) {
    selectMobilePanel(mobileConfigurationButton);
    byId('shared-theme-title').focus({ preventScroll: true });
  }
}

function requestThemeSelection(theme, scope) {
  if (scope !== 'page' || !needsThemeConfirmation(theme)) {
    applyThemeSelection(theme, scope);
    return;
  }
  const resume = playing;
  if (resume) setPlaying(false);
  cancelThumbnailPreviews();
  byId('theme-switch-message').textContent =
    '切换到「' + themes[theme].label + '」将替换顶部和底部动效。';
  // Esc and light dismissal can leave the last method="dialog" value in place.
  switchConfirm.returnValue = '';
  switchConfirm.addEventListener('close', () => {
    if (switchConfirm.returnValue === 'apply') applyThemeSelection(theme, scope);
    else if (resume) setPlaying(true);
  }, { once: true });
  switchConfirm.showModal();
}

function makeThemeCard(theme, details, scope) {
  const button = el('button', 'theme-gallery-card workbench-option-card');
  button.type = 'button';
  button.dataset.theme = theme;
  if (scope !== 'page') button.dataset.area = scope;
  button.disabled = !canApplyTheme(details, scope);
  const selected = scope === 'page'
    ? areas.every((area) => zones[area].style === theme)
    : zones[scope].style === theme;
  button.setAttribute('aria-pressed', selected);
  button.addEventListener('click', () => requestThemeSelection(theme, scope));
  return makeThemePreview(button, details, scope);
}

function renderLibrary() {
  const libraryThemes = Object.entries(themes)
    .sort(([, a], [, b]) => Number(!!b.thumbnails?.page?.video) - Number(!!a.thumbnails?.page?.video));
  libraryGrid.replaceChildren(...libraryThemes.map(([key, details]) =>
    makeThemeCard(key, details, 'page')));
}

// Use the native phone scene coordinates. Keep this overlay outside the
// scene so its outlines and dimming never enter the exported artwork.
function showPreviewHighlight(target) {
  if (playing || motionConfiguration.hidden) return;
  const artwork = byId('preview-image');
  const sceneBounds = scene.getBoundingClientRect();
  if (!sceneBounds.height) return;
  const toSceneY = (y) => (y - sceneBounds.top) * scene.offsetHeight / sceneBounds.height;
  const avatar = scene.querySelector('.festival-brand-avatar');
  const titleText = document.createRange();
  titleText.selectNodeContents(scene.querySelector('.festival-showcase-card > span').lastChild);
  const heroBottom = toSceneY(avatar.getBoundingClientRect().bottom);
  const linkTop = toSceneY(titleText.getBoundingClientRect().top);
  const regions = [
    [highlightHero, artwork.offsetLeft, artwork.offsetTop, artwork.offsetWidth, heroBottom - artwork.offsetTop],
    [highlightLink, 0, linkTop, scene.offsetWidth, searchResults.offsetTop - linkTop],
  ];
  for (const [shape, x, y, width, height] of regions) {
    shape.setAttribute('x', x);
    shape.setAttribute('y', y);
    shape.setAttribute('width', width);
    shape.setAttribute('height', height);
  }
  highlight.dataset.region = target;
}

function clearPreviewHighlight(immediate = false) {
  if (immediate) highlight.setAttribute('hidden', '');
  highlight.removeAttribute('data-region');
}

function initializePreviewTools() {
  const playback = byId('festival-playback');
  const downloads = byId('festival-downloads');
  const range = festivalSurface.querySelector('.preview-switch');
  range.className = 'festival-play-list';
  playback.append(range);
  for (const button of previewButtons) {
    const settings = button.dataset.preview === 'page'
      ? 'page-theme-picker shared-theme-settings'
      : button.dataset.preview + '-settings';
    button.setAttribute('aria-controls', 'phone-screen ' + settings);
    // Only a fresh entry can reveal the overlay. Pausing or finishing a
    // preview while the pointer is stationary must not bring it back.
    const locate = () => {
      if (playing || motionConfiguration.hidden) return;
      highlight.removeAttribute('hidden');
      showPreviewHighlight(button.dataset.preview);
    };
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') locate();
    });
    button.addEventListener('pointerleave', () => clearPreviewHighlight());
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) locate();
    });
    button.addEventListener('blur', () => clearPreviewHighlight());
  }
  window.addEventListener('blur', () => clearPreviewHighlight(true));

  // Keep the original controls and their export handlers in both layouts.
  setupDownloads(downloads);
}

function setupDownloads(downloads) {
  const exports = byId('festival-export-actions');
  downloads.append(exports);
  for (const kind of ['page', 'assets']) {
    const button = byId('export-' + kind);
    const info = byId('download-' + kind + '-info');
    button.setAttribute('aria-label', button.textContent);
    button.setAttribute('aria-describedby', info.id);

    const row = info.closest('.festival-download-row');
    row.append(button);
    exports.append(row);
  }
  const row = el('div', 'festival-download-row');
  const copy = el('div');
  const hint = el('p', '', '将当前方案带入 Hera 继续配置');
  copy.append(el('h3', '', 'Hera 投放配置'), hint);
  const go = el('button', 'workbench-preview-action', '去配置');
  go.type = 'button';
  const goTitle = '在新标签页打开 Hera 本地演示';
  go.title = goTitle;
  go.setAttribute('aria-live', 'polite');
  function retry(reason) {
    go.textContent = '重试';
    go.title = reason;
    go.setAttribute('aria-label', 'Hera 配置失败，' + reason);
  }
  row.append(copy, go);
  exports.append(row);
  go.addEventListener('click', () => {
    const key = 'festival-hera-demo';
    try {
      const draft = motionSnapshot().map(item => ({
        ...item, label: themes[item.theme].label, areaName: areaNames[item.area],
        trajectory: item.particles ? particles.specs[item.theme].cards.find(([id]) => id === item.particles.variant)[1]
            : item.theme === 'spark' ? sparkPaths.find(([key]) => key === sparkSelection[item.area])[1]
            : item.area === 'hero' && item.theme === 'celebration' ? celebrationPreset.text
            : preview[item.area].controls.querySelector('[data-snow-preset][aria-pressed="true"]')?.textContent
      }));
      const missing = draft.find(item => !(item.duration > 0) || (item.theme !== 'snow' && !item.videoSource));
      if (missing) {
        retry(missing.areaName + '尚未就绪，请检查后重试');
        return;
      }
      sessionStorage.setItem(key, JSON.stringify(draft));
      const page = window.open('hera-demo.html', '_blank');
      sessionStorage.removeItem(key);
      if (!page) throw new Error('popup');
      go.disabled = true;
      go.textContent = '同步中…';
      go.title = goTitle;
      go.removeAttribute('aria-label');
      go.setAttribute('aria-busy', 'true');
      function finish(ok) {
        clearTimeout(timer);
        window.removeEventListener('message', ready);
        go.disabled = false;
        go.removeAttribute('aria-busy');
        if (ok) go.textContent = '去配置';
        else retry('同步失败，请重试');
      }
      function ready(event) {
        if (event.origin === location.origin && event.source === page && event.data === key) finish(true);
      }
      const timer = setTimeout(() => finish(false), 10000);
      window.addEventListener('message', ready);
    } catch (error) {
      retry(error.message === 'popup' ? '请允许打开新标签页后重试' : '无法生成本地草稿，请重试');
    }
  });
  if (workspace.dataset.layout === 'two') {
    byId('festival-preview').querySelector('.preview-feedback').before(exports);
    exports.replaceChildren(byId('export-page'), byId('export-assets'), go);
    go.title = 'Hera 投放配置 · 将当前方案带入 Hera 继续配置';
    for (const button of exports.children) button.removeAttribute('aria-describedby');
    return;
  }
  const side = byId('festival-side');
  const checks = byId('festival-checks');
  const playback = byId('festival-playback');
  const narrow = window.matchMedia('(max-width: 650px)');
  function placePreviewActions() {
    clearPreviewHighlight(true);
    if (narrow.matches) {
      festivalSurface.querySelector('.phone-stage').before(playback);
      byId('festival-preview').append(downloads);
    } else {
      checks.before(playback);
      checks.after(downloads);
    }
  }
  placePreviewActions();
  narrow.addEventListener('change', placePreviewActions);
  side.hidden = false;
}

function initializeAiPreview() {
  const previewPanel = byId('festival-preview');
  const range = previewPanel.querySelector('.preview-switch');
  range.className = 'workbench-segmented ai-preview-range';
  const buttons = new Map([...range.querySelectorAll('[data-preview]')]
    .map(button => [button.dataset.preview, button]));
  for (const scope of ['page', 'hero', 'link']) {
    const button = buttons.get(scope);
    button.setAttribute('aria-controls', 'phone-screen');
    range.append(button);
  }
  const heading = el('div', 'ai-festival-preview-heading');
  heading.append(range);
  previewPanel.setAttribute('aria-label', '效果预览');
  previewPanel.prepend(heading);
  mobilePreviewButton.textContent = '效果预览';
}

function initializeLayout(layout) {
  const expanded = layout === 'two';
  cancelThumbnailPreviews();
  workspace.dataset.layout = layout;
  if (expanded) {
    configurationModeSwitch.remove();
    byId('material-configuration').remove();
    mobileConfigurationButton.textContent = '动效参数';
    byId('shared-theme-settings').append(byId('shared-theme-empty'));
    initializeAiPreview();
    setupDownloads(byId('festival-downloads'));
  } else {
    byId('config-title').textContent = '节日氛围品专';
    document.title = '节日氛围品专 · BRAND GO';
    initializePreviewTools();
  }
  const nav = document.querySelector('header.brand-navbar');
  if (nav) {
    nav.querySelector('[aria-current="page"]')?.removeAttribute('aria-current');
    nav.querySelector(expanded ? '[href="./#ai-tools"]' : '[href="./#brand-zone"]').setAttribute('aria-current', 'page');
  }
  workspace.querySelector('.directory').hidden = expanded;
  festivalLibrary.hidden = !expanded;
  pageThemePicker.hidden = expanded;
  for (const button of mobilePanelButtons) {
    if (button.dataset.mobilePanelTarget === 'library') button.hidden = !expanded;
  }
  const target = expanded ? 'library' : 'configuration';
  selectMobilePanel(mobilePanelButtons.find((button) => button.dataset.mobilePanelTarget === target));
  renderControls();
  const resizeTargets = [motionConfiguration];
  if (expanded) renderLibrary();
  else {
    initializeMaterialConfiguration();
    resizeTargets.push(byId('material-configuration'));
  }
  window.brandgoWorkbenchControls.bindScrollFades(configurationContent.parentElement, [configurationContent], {
    alignToContent: expanded,
    resizeTargets,
  });
  updateChecks();
}

function clearThemeGallery() {
  cancelThumbnailPreviews();
  themeGallery.replaceChildren();
}

function initializeMotionUpload() {
  const dialog = byId('motion-upload');
  const videos = dialog.querySelectorAll('video');
  for (const trigger of workspace.querySelectorAll('button[aria-controls="motion-upload"]')) {
    trigger.addEventListener('click', () => {
      cancelThumbnailPreviews();
      dialog.showModal();
    });
  }
  dialog.addEventListener('close', () => {
    for (const video of videos) video.pause();
  });

  for (const slot of dialog.querySelectorAll('.motion-upload-slot')) {
    const input = slot.querySelector('input');
    const video = slot.querySelector('video');
    const selectLabel = slot.querySelector('.motion-upload-select > span');
    const remove = slot.querySelector('button');
    const status = slot.querySelector('[role="status"]');
    let url;

    function clearVideo() {
      if (url) URL.revokeObjectURL(url);
      url = undefined;
      video.removeAttribute('src');
      video.load();
      video.hidden = remove.hidden = true;
      selectLabel.textContent = '选择视频';
      status.textContent = '';
      status.removeAttribute('data-error');
    }

    function reportUnreadableVideo() {
      clearVideo();
      status.textContent = '无法预览此文件，请换一个视频。';
      status.setAttribute('data-error', '');
    }

    input.addEventListener('change', () => {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      clearVideo();
      url = URL.createObjectURL(file);
      status.textContent = file.name;
      selectLabel.textContent = '更换视频';
      remove.hidden = false;
      video.src = url;
    });
    video.addEventListener('loadedmetadata', () => {
      if (!url) return;
      if (video.videoWidth) video.hidden = false;
      else reportUnreadableVideo();
    });
    video.addEventListener('error', () => {
      if (url) reportUnreadableVideo();
    });
    remove.addEventListener('click', () => {
      clearVideo();
      input.focus();
    });
  }
}

function openThemeLibrary(scope) {
  // Capture before dialog focus restoration or a pending smooth scroll can move the pane.
  configurationContent.scrollTo({top: configurationContent.scrollTop, behavior: 'instant'});
  themeAnchor = scope === 'page' ? null : pinHeading(scope);
  byId('theme-library-title').textContent = scope === 'page' ? '全部主题' : '选择' + areaNames[scope] + '主题';
  clearThemeGallery();
  const cards = themesForScope(scope).map(([key, details]) => makeThemeCard(key, details, scope));
  themeGallery.replaceChildren(...cards);
  themeLibrary.showModal();
  themeLibraryResults.scrollTop = 0;
}

function setTheme(theme) {
  const finishMotion = beforeThemeChange();
  const savedTop = configurationContent.scrollTop;
  clearHeadingSpace();
  if (theme === 'gold') {
    const size = Math.min(1.04,zones.hero.style === 'gold' ? zones.hero.goldScale : zones.link.goldScale);
    for (const zone of Object.values(zones)) zone.goldScale = size;
  }
  for (const area of areas) zones[area].style = theme;
  areas.forEach(applyMotionAppearance);
  showThemeState();
  renderControls();
  alignEditor(savedTop);
  finishMotion();
  updateChecks();
  switchPreview('page');
}

function currentSnowValue(area, key) {
  return zones[area].snow.values[key] ?? snow.parameters[key].initial;
}

function updateSnowPresetIndicators(area) {
  const controls = preview[area].controls;
  const active = snow.presets[area].find((preset) => Object.entries(preset.values).every(
    ([key, value]) => Math.abs(currentSnowValue(area, key) - value) < 1e-8,
  ));
  controls.querySelector('legend').textContent = active ? '动效样式' : '动效样式 · 自定义';
  for (const button of controls.querySelectorAll('[data-snow-preset]')) {
    button.setAttribute('aria-pressed', button.dataset.snowPreset === active?.id);
  }
}

function createPresetButton() {
  const button = el('button', 'snow-preset-card workbench-option-card');
  button.type = 'button';
  return button;
}

function createSnowPresetCard(area, preset) {
  const button = createPresetButton();
  const asset = 'snow-presets/' + preset.id;
  button.dataset.snowPreset = preset.id;
  button.addEventListener('click', () => {
    Object.assign(zones[area].snow.values, preset.values);
    snow.update(preset.values);
    if (area === 'hero') syncSnowLimit();
    // Flow presets only affect path parameters. Keep controls and thumbnails mounted.
    updateSnowPresetIndicators(area);
    updateChecks();
    switchPreview(area);
  });
  return makeMotionThumbnail(button, { poster: 'covers-v2/' + preset.id + '.webp', video: asset + '.webm' },
    preset.label, 'snow-preset-art', 1.25);
}

// Reset only mounted fields in the requested section, without firing change handlers.
const resetField = new WeakMap();

function addMotionSwitch(parent, name, checked, onChange) {
  const label = el('label', 'workbench-switch');
  const input = el('input');
  input.type = 'checkbox';
  input.setAttribute('role', 'switch');
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  const track = el('span', 'workbench-switch-track');
  track.setAttribute('aria-hidden', 'true');
  label.append(el('span', 'motion-choice-label', name), input, track);
  parent.append(label);
  return label;
}

function addMotionChoices(parent, name, options, readValue, onChange) {
  const row = el('div', 'motion-choice-row');
  const choices = el('div', 'workbench-segmented');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', name);
  for (const [option, label] of options) {
    const button = el('button', '', label);
    button.type = 'button';
    const sync = () => button.setAttribute('aria-pressed', option === readValue());
    resetField.set(button, sync);
    sync();
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      for (const peer of choices.children) peer.setAttribute('aria-pressed', peer === button);
      onChange(option);
    });
    choices.append(button);
  }
  row.append(el('span', 'motion-choice-label', name), choices);
  parent.append(row);
}

function snowAppearance(area) {
  const { intensity, flakeSize } = sharedSnow;
  return { intensity, flakeSize, fallDensity: zones[area].snow.fallDensity };
}

function refreshSnowAppearance(area) {
  snow.setAppearance(area, snowAppearance(area));
  applyMotionAppearance(area);
}

function renderSnowAppearanceControls(parent, area) {
  const update = (key, value) => {
    sharedSnow[key] = value;
    for (const target of areas) refreshSnowAppearance(target);
  };
  const replay = () => switchPreview(area ?? 'page');
  addMotionChoices(parent, '雪花密度', snowIntensityOptions, () => sharedSnow.intensity, (value) => {
    update('intensity', value);
    replay();
  });
}

// Measure distance on the painted track, independent of the parameter's step.
function defaultDetent(start, track, targetX, fine, atDefault) {
  const enter = fine ? 3 : 5;
  const leave = fine ? 5 : 8;
  let armed = !atDefault;
  let x = start.clientX, time = start.timeStamp;
  return {
    id: start.pointerId,
    held: false,
    move(event) {
      const dx = Math.abs(event.clientX - x);
      if (!dx) return false;
      const previous = Math.abs(x - targetX);
      const fast = dx / Math.max(1, event.timeStamp - time) > .32;
      x = event.clientX;
      time = event.timeStamp;
      const distance = Math.abs(x - targetX);
      // The gold size limit (104%) can be less than 8px from 100%.
      // Always let the pointer reach either end of a short track.
      if (distance > leave || x <= track.left || x >= track.right) {
        this.held = false;
        armed = true;
      } else if (!this.held && distance > enter) {
        armed = true;
      } else if (!this.held && armed && distance < previous) {
        // A quick pass must not catch on the following, slower sample.
        armed = false;
        this.held = !fast;
        return this.held;
      }
      return false;
    }
  };
}

function motionRange(group, label, min, max, step, value, initial, unit, apply, snowfall = false) {
  const row = el('div', 'motion-choice-row snow-range-row');
  const field = el('span', 'snow-range-field');
  const slider = el('span', 'motion-slider');
  const rail = el('span', 'motion-slider-rail');
  rail.setAttribute('aria-hidden', 'true');
  rail.append(el('span', 'motion-slider-thumb'));
  const input = el('input', 'snow-range');
  Object.assign(input, { type: 'range', min, max, step, value });
  input.setAttribute('aria-label', label);
  const readout = el('span', 'snow-value');
  const editor = el('input', 'snow-number');
  const digits = unit === '秒' ? 2 : unit === '×' ? 1 : 0;
  Object.assign(editor, { type: 'text', inputMode: digits ? 'decimal' : 'numeric', readOnly: true });
  editor.setAttribute('aria-label', label + '数值（' + unit + '）');
  readout.title = '点击编辑，方向键微调';
  readout.append(editor, el('span', '', unit));
  const fraction = n => max > min ? Math.min(1, Math.max(0, (n - min) / (max - min))) : 0;
  const markDefault = () => rail.style.setProperty('--default-pos', fraction(initial) * 100 + '%');
  markDefault();
  function display() {
    const v = input.valueAsNumber;
    rail.style.setProperty('--snow-progress', fraction(v) * 100 + '%');
    editor.value = v.toFixed(digits);
    input.setAttribute('aria-valuetext', editor.value + ' ' + unit);
  }
  function edit() {
    editor.readOnly = false;
    editor.focus();
    editor.select();
  }
  function commit() {
    if (editor.readOnly) return;
    editor.readOnly = true;
    const raw = editor.value.trim().replace('。', '.');
    if (!/^(?:[+-]?(?:[0-9]+[.]?[0-9]*|[.][0-9]+))$/.test(raw)) return display();
    const old = input.value;
    input.value = Math.min(max, Math.max(min, Number(raw)));
    if (old === input.value) return display();
    change();
    updateChecks();
  }
  readout.onclick = () => { if (editor.readOnly) edit(); };
  editor.onblur = commit;
  editor.onkeydown = e => {
    if (e.isComposing) return;
    if (!['Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') {
      editor.readOnly = true;
      display();
      editor.blur();
    } else if (e.key === 'Enter') {
      if (editor.readOnly) edit();
      else editor.blur();
    } else {
      const editing = !editor.readOnly;
      commit();
      if (e.key === 'ArrowUp') input.stepUp();
      else input.stepDown();
      change();
      updateChecks();
      if (editing) edit();
    }
  };
  function change() {
    display();
    apply(input.valueAsNumber);
    syncResets();
    if (!snowfall) return;
    const start = snow.inspectionFrame('heroSnowTime').time;
    if (mode !== 'hero' || !playing || position < start || position >= durationFor('hero')) {
      switchPreview('hero', true, start);
    } else paint();
  }
  function animateJump() {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) input.classList.add('snow-jump');
  }
  let detent;
  function endDrag() {
    detent = null;
  }
  input.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    input.classList.remove('snow-jump','snow-snap');
    const thumb = rail.firstElementChild.getBoundingClientRect();
    const onThumb = event.clientX >= thumb.left && event.clientX <= thumb.right;
    if (!onThumb) animateJump();
    const track = rail.getBoundingClientRect();
    const targetX = track.left + track.width * fraction(initial);
    detent = defaultDetent(event, track, targetX, unit === '秒', onThumb && input.valueAsNumber === initial);
  };
  input.onpointermove = event => {
    if (detent?.id !== event.pointerId) return;
    if (!event.buttons) return endDrag();
    input.classList.remove('snow-jump');
    const entered = detent.move(event);
    if (!detent.held) input.classList.remove('snow-snap');
    if (!entered) return;
    // The native thumb may already be on this step, with no new input event.
    if (input.valueAsNumber !== initial) {
      input.classList.add('snow-snap');
      input.value = initial;
      change();
    }
  };
  input.onpointerup = input.onpointercancel = input.onlostpointercapture = event => {
    if (event.pointerId === detent?.id) endDrag();
  };
  input.onkeydown = () => {
    endDrag();
    input.classList.remove('snow-jump','snow-snap');
  };
  rail.ontransitionend = event => {
    if (event.propertyName === 'left') input.classList.remove('snow-jump','snow-snap');
  };
  input.oninput = () => {
    if (detent?.held) {
      input.value = initial;
      return; // Already applied on entry. Do not restart the preview.
    }
    change();
  };
  input.onchange = () => updateChecks();
  input.ondblclick = () => { animateJump(); input.value = initial; change(); updateChecks(); };
  display();
  resetField.set(input, () => {
    endDrag();
    input.value = initial;
    display();
  });
  slider.append(input, rail);
  field.append(slider, readout);
  row.append(el('span', 'motion-choice-label', label), field);
  group.append(row);
  // Refresh in place without remounting cards or losing focus.
  return (lower, upper, current) => {
    endDrag();
    min = lower;
    max = upper;
    Object.assign(input, { min, max, value:current });
    markDefault();
    display();
  };
}

function renderSnowfallControls(parent) {
  const state = zones.hero.snow;
  const originalDuration = snow.parameters.heroSnowTime.initial;
  const group = el('fieldset', 'snowfall-controls');
  const legend = el('legend');
  legend.append(el('span', 'snowfall-title', '持续降雪'));
  group.append(legend);
  const speed = currentSnowValue('hero', 'heroSpeed');
  const timing = snow.parameters.heroSnowTime;
  const slider = (...args) => motionRange(group, ...args, true);
  const secondsOfSnow = value => Number((value / speed).toFixed(2));
  const defaultSeconds = secondsOfSnow(originalDuration);
  // Entrance length varies by path. Reserve it before rounding to 0.01 s.
  function maxSeconds() {
    const entrance = snow.duration('hero') - currentSnowValue('hero','heroSnowTime') / speed;
    return Math.floor(Math.min(timing.max/speed,regionLimit-entrance)*100 + 1e-8)/100;
  }
  const bounds = slider('降雪时长', secondsOfSnow(timing.min), maxSeconds(), .01,
    secondsOfSnow(currentSnowValue('hero', 'heroSnowTime')), defaultSeconds, '秒', seconds => {
      const heroSnowTime = seconds === defaultSeconds ? originalDuration
        : Math.min(timing.max, Math.max(timing.min, seconds * speed));
      state.values.heroSnowTime = heroSnowTime;
      snow.update({ heroSnowTime });
    });
  syncSnowLimit = () => {
    const max = maxSeconds();
    const current = currentSnowValue('hero','heroSnowTime') / speed;
    if (current > max) {
      state.values.heroSnowTime = max * speed;
      snow.update({heroSnowTime:state.values.heroSnowTime});
    }
    bounds(secondsOfSnow(timing.min),max,Math.min(max,Number(current.toFixed(2))));
  };
  syncSnowLimit();
  slider('降雪密度', 72, 118, 1, Math.round(state.fallDensity * 100), 100, '%', v => {
    state.fallDensity = v / 100;
    snow.setAppearance('hero', snowAppearance('hero'));
  });
  parent.append(group);
}

function renderSnowControls(parent, area, together) {
  const state = zones[area].snow;
  const group = el('fieldset');
  group.append(el('legend', '', '动效样式'));
  const presets = el('div', 'snow-presets');
  const choices = snow.presets[area].toSorted((first, second) =>
    Number(second.id === area + '-classic') - Number(first.id === area + '-classic'));
  for (const preset of choices) presets.append(createSnowPresetCard(area, preset));
  group.append(presets);
  parent.append(group);
  updateSnowPresetIndicators(area);
  if (!together) renderSnowAppearanceControls(parent, area);
  if (area === 'hero') renderSnowfallControls(parent);

  if (area === 'link') {
    const snowbankEnabled = Boolean(currentSnowValue(area, 'linkSnowEnabled'));
    const bank = addMotionSwitch(parent, '底部积雪', snowbankEnabled, (enabled) => {
      state.values.linkSnowEnabled = Number(enabled);
      snow.update({ linkSnowEnabled: Number(enabled) });
      updateChecks();
      showMobilePreview();
      const frame = snow.inspectionFrame('linkSnowEnabled');
      previewStill('link', frame.time);
    });
    const checkbox = bank.querySelector('input');
    resetField.set(checkbox, () => { checkbox.checked = Boolean(currentSnowValue(area, 'linkSnowEnabled')); });
  }
}

function themeAppearance(area) {
  const theme = zones[area].style;
  const settings = themeSettings[theme];
  if (zones.hero.style === zones.link.style) return settings;
  const mixed = { ...settings, ...mixedAppearance };
  if (theme === 'koi') mixed.strongStyle = false;
  if (theme !== 'snow') mixed.speed = speedSettings(theme).speed;
  return mixed;
}

function renderStrongStyle(parent, settings, area) {
  const clarity = addMotionSwitch(parent, '增强对比', settings.strongStyle, (enabled) => {
    settings.strongStyle = enabled;
    if (area) applyMotionAppearance(area);
    else areas.forEach(applyMotionAppearance);
    showMobilePreview();
    switchPreview(area ?? 'page');
  });
  const help = el('button', 'contrast-help');
  help.type = 'button';
  help.setAttribute('aria-label','增强对比说明');
  const tip = el('span', 'contrast-tip','增强动效与背景的对比，使动效在浅色或复杂背景下更清晰。');
  tip.id = 'contrast-tip-' + (area || 'page');
  tip.setAttribute('role','tooltip');
  help.setAttribute('aria-describedby',tip.id);
  const checkbox = clarity.querySelector('input');
  checkbox.setAttribute('aria-describedby', tip.id);
  resetField.set(checkbox, () => { checkbox.checked = settings.strongStyle; });
  const line = el('div','contrast-line');
  parent.append(line);
  const caption = el('div','contrast-caption');
  const label = el('label','motion-choice-label',clarity.querySelector('.motion-choice-label').textContent);
  clarity.querySelector('.motion-choice-label').remove();
  const toggle = clarity.querySelector('input');
  toggle.id = 'contrast-toggle-' + (area || 'page');
  label.htmlFor = toggle.id;
  caption.append(label, help, tip);
  line.append(caption, clarity);
  help.onclick = () => help.focus({preventScroll:true});
  help.onkeydown = e => { if (e.key === 'Escape') help.blur(); };
}

function motionBlendMode(theme, area, strongStyle) {
  if (theme === 'koi') return 'normal';
  if (theme !== 'snow' && strongStyle) return 'plus-lighter';
  if (['fireworks', 'celebrationTextless', 'spark'].includes(theme)) return 'screen';
  return theme === 'celebration' && area === 'hero' ? 'screen' : 'normal';
}

// Static preview hosts may serve new clips without byte ranges. Keep only
// the active clips seekable locally and keep their stable URLs for handoff.
function setTrackSource(track, source, buffer) {
  if (track.source === source && !track.video.error) return;
  track.controller?.abort();
  if (track.blobURL) URL.revokeObjectURL(track.blobURL);
  track.blobURL = null;
  track.source = source;
  track.buffer = buffer;
  const video = track.video;
  if (!buffer) {
    video.src = source;
    return;
  }
  video.removeAttribute('src');
  video.load();
  const controller = track.controller = new AbortController();
  fetch(source, {signal: controller.signal})
    .then(response => {
      if (!response.ok) throw new Error('无法读取动效素材');
      return response.blob();
    })
    .then(blob => {
      if (controller.signal.aborted) return;
      track.blobURL = URL.createObjectURL(blob);
      video.src = track.blobURL;
    })
    .catch(() => {
      if (!controller.signal.aborted) video.src = source;
    });
}

function applyMotionAppearance(area) {
  const zone = zones[area];
  const track = preview[area];
  const { color, strongStyle } = themeAppearance(area);
  const filter = track.filter(color, zone.style, area, strongStyle);
  if (zone.style !== 'snow') {
    const suffix = zone.style === 'spark' && sparkSelection[area] !== 'original' ? '-' + sparkSelection[area] : '';
    const source = effectsPath + (zone.style === 'celebration' && area === 'hero'
      ? celebrationPreset.video : zone.style + '-' + area + suffix + '.webm');
    setTrackSource(track, source, zone.style === 'confetti' || !!suffix);
  } else if (track.buffer) {
    track.controller?.abort();
    if (track.blobURL) URL.revokeObjectURL(track.blobURL);
    track.source = track.blobURL = null;
    track.buffer = false;
    track.video.removeAttribute('src');
    track.video.load();
  }
  track.video.style.transform = zone.style === 'gold' ? `scale(${zone.goldScale})` : '';
  track.canvas.style.filter = filter;
  track.video.style.filter = filter;
  const blendMode = motionBlendMode(zone.style, area, strongStyle);
  track.layer.style.mixBlendMode = blendMode;
  if (area === 'link') {
    const protectLinkCopy = zone.style === 'koi' || zone.style === 'confetti' || blendMode === 'plus-lighter' || blendMode === 'screen';
    scene.dataset.linkCopyFront = String(protectLinkCopy);
    linkCopyLayer.hidden = !protectLinkCopy;
  }
}

// Freeze the frame being edited. If the requested clip is off screen or
// playback has ended, use a representative frame instead of the blank lead-in.
function previewMotionColor(scope, paper) {
  const plan = playbackPlan();
  const active = mode === 'page' ? (position < plan.start ? 'link' : 'hero') : mode;
  const localTime = position - (mode === 'page' && active === 'hero' ? plan.start : 0);
  const inClip = localTime > 0 && localTime < plan[active] - 1 / 60;
  if ((!scope || scope === active) && inClip) {
    if (playing) setPlaying(false);
    else paint();
    frameInspection.hidden = false;
    return;
  }
  const target = scope || mode;
  const area = target === 'page' ? (zones.hero.style === 'koi' ? 'link' : 'hero') : target;
  const zone = zones[area];
  let time;
  if (zone.style === 'gold') {
    const heroTime = customGoldText('hero') ? goldTextPreviewTime(sharedGold.text) : 2.8;
    time = (area === 'hero' ? heroTime : 1.05) / speedSettings('gold').speed;
  } else if (zone.style === 'koi') {
    time = (paper ? 2.24 : area === 'hero' ? .65 : 1.14) / speedSettings('koi').speed;
  } else if (zone.style !== 'snow') {
    const fraction = zone.style === 'confetti' ? (area === 'hero' ? .15 : .25) : zone.style === 'fireworks' ? .68 : zone.style === 'spark' && area === 'hero' ? .3 : .5;
    time = durationFor(area) * fraction;
  } else if (area === 'hero') {
    time = snow.inspectionFrame('heroSnowCount').time;
  } else {
    time = durationFor(area) * .45;
  }
  previewStill(target, time + (target === 'page' && area === 'hero' ? plan.start : 0));
}

function renderMotionColor(parent, label, customColor, original, onChange, { isGold = false, area } = {}) {
  const group = el('section', 'motion-color');
  group.setAttribute('aria-label', label);
  const freeze = () => previewMotionColor(area, label === '福纸颜色');
  group.addEventListener('pointerdown', event => {
    if (event.button === 0 && event.target.closest('.workbench-color-field')) freeze();
  });
  group.addEventListener('focusin', freeze);
  const field = window.brandgoWorkbenchControls.createColorField({
    label: area ? areaNames[area] + '的' + label : label,
    onChange(value) {
      onChange(value);
      freeze();
      syncResets();
      if (isGold) hex.removeAttribute('title');
    },
  });
  const hex = field.element.querySelector('.workbench-hex-input');
  const hexField = el('label', 'material-hex-field motion-hex-field');
  hex.before(hexField);
  hexField.append(hex);
  const describeOriginalColor = () => {
    if (isGold) hex.title = '此处显示顶部原色色值，顶部和底部各自保留主题原色。';
  };
  function showOriginal() {
    field.setValue(typeof original === 'function' ? original() : original);
    describeOriginalColor();
  }
  if (typeof original === 'function') {
    group.dataset.confettiColor = '';
    hex.addEventListener('blur', () => {
      if (hex.value.trim()) return;
      showOriginal();
      onChange(null);
      freeze();
      syncResets();
    }, true);
  }
  if (customColor === null) showOriginal();
  else field.setValue(customColor);
  resetField.set(hex, showOriginal);
  group.append(el('h3', '', label), field.element);
  parent.append(group);
}

let syncSpeedLimit = () => {};
let syncSnowLimit = () => {};
function renderSpeedControl(parent, theme, area = 'page') {
  const settings = speedSettings(theme);
  const bounds = motionRange(parent, '播放速度', minimumSpeed(theme), 2, .1, settings.speed, 1, '×', value => {
    settings.speed = value;
    updateChecks();
    showMobilePreview();
    switchPreview(area);
  });
  syncSpeedLimit = () => {
    const min = minimumSpeed(theme);
    settings.speed = Math.max(min,settings.speed);
    bounds(min,2,settings.speed);
  };
  syncSpeedLimit();
}

function makeGoldTextThumbnail(button, text) {
  if (text === defaultGoldText) {
    return makeMotionThumbnail(button, themes.gold.thumbnails.hero, text, 'snow-preset-art', 1.25);
  }
  const tile = el('div', 'theme-preview-tile');
  const artwork = el('span', 'snow-preset-art');
  artwork.setAttribute('aria-hidden', 'true');
  const canvas = el('canvas');
  canvas.width = 640;
  canvas.height = 300;
  artwork.append(canvas);
  button.append(artwork, el('span', 'workbench-option-caption', text));
  tile.append(button);

  // Keep the poster and hover in sync with the same glyphs as the phone.
  let frame;
  function reset() {
    cancelAnimationFrame(frame);
    window.drawFestivalGoldText(canvas, text, goldTextPreviewTime(text));
  }
  function start(stop) {
    const startTime = performance.now();
    let lastDraw = -Infinity;
    function tick(now) {
      const time = .16 + (now - startTime) / 1000 * 1.25;
      if (!tile.isConnected || time >= videoFrames.gold.hero / videoFrameRate) {
        stop();
        return;
      }
      if (now - lastDraw >= 32) {
        window.drawFestivalGoldText(canvas, text, time);
        lastDraw = now;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  reset();
  bindThumbnailPreview(tile, button, start, reset);
  return tile;
}

function renderCelebrationTextPresets(parent) {
  const group = el('fieldset');
  group.append(el('legend', '', '动效样式'));
  const grid = el('div', 'snow-presets celebration-text-presets');
  for (const preset of celebrationPresets) {
    const button = createPresetButton();
    button.dataset.celebrationPreset = preset.text;
    button.setAttribute('aria-pressed', String(preset === celebrationPreset));
    button.addEventListener('click', () => {
      cancelThumbnailPreviews();
      celebrationPreset = preset;
      for (const card of grid.querySelectorAll('[data-celebration-preset]')) {
        card.setAttribute('aria-pressed', String(card === button));
      }
      applyMotionAppearance('hero');
      updateChecks();
      showMobilePreview();
      switchPreview('hero');
    });
    grid.append(makeMotionThumbnail(button, preset, preset.text, 'snow-preset-art', 1));
  }
  group.append(grid);

  const field = el('div', 'motion-choice-row gold-text-field celebration-prompt');
  const label = el('label', 'motion-choice-label', '自定义文字');
  label.htmlFor = 'celebration-prompt';
  const editor = el('div', 'gold-text-editor celebration-prompt-editor');
  const input = el('input', 'workbench-card-copy');
  input.id = label.htmlFor;
  input.type = 'text';
  input.value = celebrationPrompt;
  resetField.set(input, () => {
    input.value = celebrationPrompt;
    for (const card of grid.children) {
      card.setAttribute('aria-pressed', card.dataset.celebrationPreset === celebrationPreset.text);
    }
  });
  input.addEventListener('input', () => { celebrationPrompt = input.value; });
  const generate = el('button', 'button', '生成');
  generate.type = 'button';
  generate.onclick = () => {
    const match = celebrationPresets.find(item => item.text === input.value.trim());
    if (match) grid.querySelector('[data-celebration-preset="' + match.text + '"]').click();
    else if (!input.value.trim()) input.focus();
    else { input.select(); switchPreview('hero'); }
  };
  input.placeholder = '如「好运连连」';
  editor.append(input, generate);
  field.append(label, editor);
  parent.append(group, field);
}

function renderGoldTextControl(parent) {
  const presets = el('fieldset');
  presets.append(el('legend', '', '动效样式'));
  const grid = el('div', 'snow-presets');
  const presetButtons = new Map();
  const field = el('label', 'motion-choice-row gold-text-field');
  const label = el('span', 'motion-choice-label', '自定义文字');
  label.id = 'gold-text-label';
  const editor = el('span', 'gold-text-editor');
  const input = el('input', 'workbench-card-copy');
  const counter = el('span', 'gold-text-counter');
  counter.setAttribute('aria-hidden', 'true');
  const feedback = el('span', 'gold-text-feedback');
  feedback.id = 'gold-text-feedback';
  feedback.setAttribute('aria-live', 'polite');
  input.type = 'text';
  input.setAttribute('aria-labelledby', label.id);
  input.setAttribute('aria-describedby', feedback.id);
  input.value = sharedGold.text;
  input.placeholder = defaultGoldText;

  function applyText(text) {
    sharedGold.text = text;
    for (const [value, button] of presetButtons) {
      button.setAttribute('aria-pressed', String(text === value));
    }
    updateChecks();
  }

  for (const text of goldTextPresets) {
    const button = createPresetButton();
    button.setAttribute('aria-pressed', String(text === sharedGold.text));
    button.addEventListener('click', () => {
      input.value = text;
      update();
      showMobilePreview();
      switchPreview('hero');
    });
    presetButtons.set(text, button);
    grid.append(makeGoldTextThumbnail(button, text));
  }
  presets.append(grid);

  function update() {
    // Validate the complete input before limiting its length, including pasted text.
    const raw = input.value.replace(/[０-９]/g, digit => String.fromCharCode(digit.charCodeAt(0) - 0xFEE0));
    const han = /^[\p{Unified_Ideograph}〇]+$/u.test(raw);
    const valid = han || /^[0-9]*$/.test(raw);
    const limit = han ? 1 : goldDigitLimit;
    const draft = valid ? [...raw].slice(0, limit).join('') : raw;
    if (draft !== input.value) {
      const caret = input.selectionStart;
      input.value = draft;
      input.setSelectionRange(caret, caret);
    }
    counter.hidden = !valid;
    counter.textContent = valid ? [...draft].length + ' / ' + limit : '';
    if (feedback.dataset.valid !== String(valid)) {
      feedback.dataset.valid = String(valid);
      const hint = '仅支持 1 个汉字或 1–4 位数字';
      const animate = !reducedMotion.matches && field.isConnected && feedback.textContent;
      const from = feedback.getBoundingClientRect().height;
      feedback.getAnimations().forEach(a => a.cancel());
      feedback.textContent = hint;
      feedback.hidden = valid;
      if (animate) {
        feedback.hidden = false;
        const to = valid ? 0 : feedback.scrollHeight;
        const effect = feedback.animate({height:[from+'px',to+'px'],opacity:valid?[1,0]:[0,1]}, {duration:150,easing:uiEase});
        effect.onfinish = () => { feedback.hidden = valid; };
      }
    }
    if (!valid) {
      input.setAttribute('aria-invalid', 'true');
      syncDownloads?.();
      // Keep the message above the editor’s scroll fade when typing near the edge.
      if (document.activeElement === input) field.scrollIntoView({block: 'nearest', inline: 'nearest'});
      return;
    }
    input.removeAttribute('aria-invalid');
    syncDownloads?.();
    const text = draft || defaultGoldText;
    if (text === sharedGold.text) return;
    applyText(text);
    previewStill('hero', goldTextPreviewTime(text) / speedSettings('gold').speed);
  }
  // Leave phonetic input untouched until the user commits a character.
  let composing = false;
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => {
    composing = false;
    update();
  });
  input.addEventListener('input', (event) => {
    if (!composing && !event.isComposing) update();
  });
  editor.append(input, counter);
  field.append(label, editor, feedback);
  resetField.set(input, () => {
    input.value = sharedGold.text;
    for (const [text, button] of presetButtons) button.setAttribute('aria-pressed', text === sharedGold.text);
    update();
  });
  parent.append(presets, field);
  update();
}

function renderGoldSizeControl(parent) {
  const target = areas.filter(a => zones[a].style === 'gold');
  const limit = target.includes('link') ? 104 : 108;
  motionRange(parent, '动效大小', 50, limit, 1, Math.round(zones[target[0]].goldScale*100), 100, '%', value => {
    for (const area of target) {
      zones[area].goldScale = value / 100;
      applyMotionAppearance(area);
    }
    showMobilePreview();
    switchPreview(target.length === 2 ? 'page' : target[0]);
  });
}

// Order the actual rows so keyboard navigation follows the visual order in both layouts.
// Keep related fields (for example, duration and density) together within their fieldset.
const motionRowOrder = [
  'fieldset:has(> .snow-presets)',
  '.gold-text-field',
  '.motion-color',
  '.snow-range-row, .snowfall-controls',
  '.motion-choice-row:has(> .workbench-segmented)',
  '.workbench-switch, .contrast-line',
];

function orderMotionRows(container) {
  const rows = Array.from(container.children, row => {
    const rank = motionRowOrder.findIndex(selector => row.matches(selector));
    return { row, rank: rank < 0 ? motionRowOrder.length - 2 : rank };
  });
  rows.sort((a, b) => a.rank - b.rank);
  rows.forEach(({ row }, i) => {
    const current = container.children[i];
    if (row !== current) container.insertBefore(row, current);
  });
}

function renderControls() {
  syncSpeedLimit = syncSnowLimit = () => {};
  const theme = zones.hero.style;
  const together = theme === zones.link.style;
  const shared = byId('shared-theme-controls');
  byId('shared-theme-settings').hidden = false;
  byId('shared-theme-empty').hidden = true;
  shared.hidden = false;
  if (currentThumbnail && motionConfiguration.contains(currentThumbnail.tile)) cancelThumbnailPreviews();
  shared.replaceChildren();
  const appearance = together ? themeSettings[theme] : mixedAppearance;
  function colorField(parent, area) {
    const style = zones[area].style;
    const settings = themeSettings[style];
    const original = style === 'confetti'
      ? () => particles.specs.confetti.colors[themeSettings.confetti.variant]
      : style === 'snow' ? '#FFFFFF' : themes[style].originalColor ?? goldOriginalColors[area];
    const label = style === 'confetti' ? '彩带颜色' : '动效颜色';
    renderMotionColor(parent, label, settings.color, original, value => {
      settings.color = value;
      if (together) areas.forEach(applyMotionAppearance);
      else applyMotionAppearance(area);
    }, { isGold: style === 'gold' && together, area: together ? null : area });
  }
  if (together && theme === 'snow') renderSnowAppearanceControls(shared);
  if (together && theme === 'koi') renderKoiControls(shared,'page');
  if (together && theme !== 'koi') colorField(shared, 'hero');
  if (bothVideo()) renderSpeedControl(shared,theme);
  if (together && theme === 'gold') renderGoldSizeControl(shared);
  if (together) renderParticleControls(shared,theme,'page');
  const hasKoi = areas.some(a => zones[a].style === 'koi');
  if (!hasKoi) renderStrongStyle(shared, appearance);
  byId('shared-theme-settings').hidden = !shared.childElementCount;
  shared.closest('.overall-motion-card').hidden = !shared.childElementCount && pageThemePicker.hidden;
  orderMotionRows(shared);
  for (const area of areas) {
    const style = zones[area].style;
    const container = preview[area].controls;
    container.replaceChildren();
    if (style === 'gold' && area === 'hero') renderGoldTextControl(container);
    if (style === 'celebration' && area === 'hero') renderCelebrationTextPresets(container);
    if (style === 'snow') renderSnowControls(container, area, together);
    if (style === 'spark') renderSparkControls(container,area);
    if (style === 'koi' && (!together || area === 'hero')) renderKoiControls(container,area);
    if (!together && style !== 'koi') colorField(container, area);
    if (!bothVideo() && style !== 'snow') renderSpeedControl(container,style,area);
    if (!together && style === 'gold') renderGoldSizeControl(container);
    if (!together) renderParticleControls(container,style,area);
    if (hasKoi && style !== 'koi') renderStrongStyle(container, mixedAppearance, area);
    orderMotionRows(container);
  }
  syncDownloads?.();
  syncResets();
}

for (const area of areas) {
  for (const event of ['loadeddata', 'error']) {
    preview[area].video.addEventListener(event, () => { updateChecks(); paint(); });
  }
}
festivalSurface.addEventListener('click', (event) => {
  const trigger = event.target.closest('button[data-theme-scope]');
  if (!trigger) return;
  trigger.focus({ preventScroll: true });
  openThemeLibrary(trigger.dataset.themeScope);
});
themeLibrary.addEventListener('close', () => {
  cancelThumbnailPreviews();
  // The dialog leaves the top layer only after the exit transition.
  Promise.allSettled(themeLibrary.getAnimations().map(a => a.finished)).then(() => {
    if (!themeLibrary.open) clearThemeGallery();
  });
});
for (const button of previewButtons) {
  button.addEventListener('click', () => {
    const target = button.dataset.preview;
    if (target === mode) togglePlayback();
    else switchPreview(target);
    if (target !== 'page' && playing) revealZone(target);
  });
}

function revealZone(area) {
  const panel = byId(area + '-settings');
  if (!panel.getClientRects().length) return;

  const behavior = reducedMotion.matches ? 'auto' : 'smooth';
  const { clientHeight, scrollHeight, scrollTop } = configurationContent;
  if (area === 'link') {
    configurationContent.scrollTo({ top: scrollHeight - clientHeight, behavior });
    return;
  }

  const viewportTop = configurationContent.getBoundingClientRect().top + configurationContent.clientTop;
  const { top, height } = panel.getBoundingClientRect();
  if (top >= viewportTop && top + height <= viewportTop + clientHeight) return;
  const leadingSpace = height <= clientHeight ? (clientHeight - height) / 2 : 16;
  const destination = Math.max(0, top - viewportTop + scrollTop - leadingSpace);
  configurationContent.scrollTo({ top: destination, behavior });
}
for (const button of mobilePanelButtons) {
  button.addEventListener('click', () => selectMobilePanel(button));
}
function togglePlayback() {
  clearFrameInspection();
  if (position >= visibleDuration(playbackPlan())) position = 0;
  setPlaying(!playing);
}
byId('pause').addEventListener('click', togglePlayback);
byId('replay').addEventListener('click', event => {
  const button = event.currentTarget;
  button.classList.remove('is-turning');
  if (!reducedMotion.matches) {
    void button.offsetWidth;
    button.classList.add('is-turning');
  }
  switchPreview(mode);
});
function motionSnapshot() {
    return areas.map((area) => {
      const zone = zones[area];
      const { color, strongStyle, speed = 1 } = themeAppearance(area);
      return {
        area,
        theme: zone.style,
        color,
        duration: durationFor(area),
        strongStyle,
        blendMode: motionBlendMode(zone.style, area, strongStyle),
        snow: { values: { ...zone.snow.values }, appearance: snowAppearance(area) },
        videoSource: zone.style === 'snow' ? null : new URL(preview[area].source, location.href).href,
        buffer: preview[area].buffer,
        goldScale: zone.goldScale,
        goldText: customGoldText(area),
        koi: customKoi(area),
        particles: particleSettings(zone.style),
        speed,
      };
    });
}

const syncDownloads = window.bindFestivalMotionExport({
  invalid: () => Boolean(motionConfiguration.querySelector('input[aria-describedby="gold-text-feedback"][aria-invalid="true"]')),
  scene,
  artwork: image,
  tracks: preview,
  snapshot: motionSnapshot,
});
seek.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  clearFrameInspection();
  if (playing) setPlaying(false);
});
seek.addEventListener('input', () => {
  clearFrameInspection();
  position = Number(seek.value);
  setPlaying(false);
});
function bindImageUpload({ zone, input, thumbnail, label, status, image, mirror, replacementLabel, onApply }) {
  let currentUrl;
  let revision = 0;

  function apply(url, decoded) {
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = url;
    image.src = url;
    if (mirror) mirror.src = image.src;
    thumbnail.hidden = false;
    thumbnail.src = url;
    zone.classList.add('has-asset');
    label.textContent = replacementLabel;
    status.textContent = '';
    status.removeAttribute('data-error');
    onApply(url, decoded);
    paint();
  }

  function report(message) {
    status.textContent = message;
    status.setAttribute('data-error', '');
  }

  async function read(file) {
    if (!file) return;
    const request = ++revision;
    if (!input.accept.split(',').includes(file.type)) {
      report('请选择 PNG、JPG 或 WebP 图片。');
      return;
    }
    const url = URL.createObjectURL(file);
    const decoded = new Image();
    decoded.src = url;
    try {
      await decoded.decode();
      if (request === revision) apply(url, decoded);
      else URL.revokeObjectURL(url);
    } catch {
      URL.revokeObjectURL(url);
      if (request === revision) report('图片无法读取，请更换文件。');
    }
  }

  input.addEventListener('change', () => {
    void read(input.files[0]);
    input.value = '';
  });
  zone.addEventListener('dragover', (event) => {
    event.preventDefault();
    zone.classList.add('drag-over');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', (event) => {
    event.preventDefault();
    zone.classList.remove('drag-over');
    void read(event.dataTransfer.files[0]);
  });
}

function initializeMaterialConfiguration() {
  const configurationModes = configurationModeSwitch.querySelectorAll('[data-configuration]');
  const mobileChecksButton = mobilePanelButtons.find((button) => button.dataset.mobilePanelTarget === 'checks');
  const checksPanel = byId('festival-checks');
  const materialChecks = window.createFestivalMaterialChecks(scene, () => {
    if (!mobileChecksButton.getClientRects().length) return;
    selectMobilePanel(mobileChecksButton);
    mobileChecksButton.focus({ preventScroll: true });
  });
  function showSidePanel(materialsActive, animate = true) {
    festivalSurface.dataset.configuration = materialsActive ? 'materials' : 'motion';
    byId('festival-playback').hidden = materialsActive;
    byId('festival-downloads').hidden = false;
    festivalSurface.querySelector('.motion-transport').hidden = materialsActive;
    checksPanel.hidden = !materialsActive;
    clearPreviewHighlight(true);
    if (materialsActive) setPlaying(false);
    else if (animate) paint();
    mobileChecksButton.hidden = !materialsActive;
    if (!materialsActive && festivalSurface.dataset.mobilePanel === 'checks') {
      selectMobilePanel(mobileConfigurationButton);
    }
    if (animate && !reducedMotion.matches) {
      const visible = materialsActive ? checksPanel : byId('festival-playback');
      motionTween(visible,{opacity:[.25,1],translate:['0 4px','0 0']},{duration:170});
    }
    materialChecks.setActive(materialsActive);
  }
  showSidePanel(false, false);
  const scrollPositions = { motion: 0, materials: 0 };
  for (const button of configurationModes) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      cancelThumbnailPreviews();
      cancelShifts();
      scrollPositions[festivalSurface.dataset.configuration] = configurationContent.scrollTop;
      const previous = configurationContent.querySelector(':scope > div:not([hidden])');
      const outgoing = !reducedMotion.matches && previous?.cloneNode(true);
      if (outgoing) {
        outgoing.removeAttribute('id');
        outgoing.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
        outgoing.querySelectorAll('video').forEach(n=>n.remove());
        outgoing.inert = true;
        outgoing.setAttribute('aria-hidden','true');
        outgoing.classList.add('pane-exit');
        const box = previous.getBoundingClientRect();
        const clip = configurationContent.getBoundingClientRect();
        outgoing.style.cssText = 'width:'+box.width+'px;left:'+(box.left-clip.left)+'px;top:'+(box.top-clip.top)+'px';
      }
      for (const option of configurationModes) {
        const active = option === button;
        option.setAttribute('aria-pressed', active);
        byId(option.getAttribute('aria-controls')).hidden = !active;
      }
      showSidePanel(button.dataset.configuration === 'materials');
      alignEditor(scrollPositions[button.dataset.configuration]);
      if (outgoing) {
        const clip = el('div','pane-clip motion-exit');
        clip.style.top = configurationContent.scrollTop + 'px';
        clip.style.height = configurationContent.clientHeight + 'px';
        clip.append(outgoing);
        configurationContent.append(clip);
        const fade = motionTween(clip,{opacity:[1,0]},{duration:105});
        fade.onfinish = () => { shifts.delete(fade); clip.remove(); };
        motionTween(byId(button.getAttribute('aria-controls')),{opacity:[0,1],translate:['0 3px','0 0']},
          {delay:65,duration:140,fill:'backwards'});
      }
    });
  }

  const upload = byId('background-upload');
  bindImageUpload({
    zone: byId('upload-zone'), input: upload, thumbnail: byId('upload-thumbnail'),
    label: byId('upload-label'), status: byId('asset-status'), image,
    replacementLabel: '更换品牌主图', onApply: materialChecks.setArtwork,
  });

  for (const [index, card] of [...scene.querySelectorAll('.festival-showcase-card')].slice(0, 3).entries()) {
    const product = '商品 ' + (index + 1);
    const section = el('section', 'product-material');
    const zone = el('label', 'upload workbench-card-upload');
    const input = el('input');
    input.type = 'file';
    input.accept = upload.accept;
    input.setAttribute('aria-label', '上传' + product + '图片');
    const thumbnail = el('img', 'upload-thumbnail');
    thumbnail.alt = '';
    thumbnail.hidden = true;
    const copy = el('span', 'upload-copy');
    const label = el('span', 'workbench-card-upload-label', '上传图片');
    copy.append(label, el('small', '', 'PNG、JPG、WebP'));
    zone.append(input, thumbnail, copy);
    const title = el('input', 'workbench-card-copy');
    title.type = 'text';
    title.placeholder = '商品标题';
    title.maxLength = 12;
    title.setAttribute('aria-label', product + '标题');
    for (const group of [scene.querySelector('.festival-brand-info'), linkCopyLayer]) {
      const caption = group.querySelectorAll('.festival-showcase-card span')[index];
      const text = caption.lastChild;
      const original = text.textContent;
      title.addEventListener('input', () => { text.textContent = title.value.trim() || original; });
    }
    const status = el('p', 'form-message');
    status.setAttribute('role', 'status');
    section.append(zone, title, status);
    byId('product-materials').append(section);
    const image = card.querySelector('img');
    const matchingImage = linkCopyLayer.querySelectorAll('.festival-showcase-card > img')[index];
    bindImageUpload({ zone, input, thumbnail, label, status, image, mirror: matchingImage,
      replacementLabel: '更换商品图片', onApply: (url) => materialChecks.setCard(index, url) });
  }

  const materialColors = [
    { label: '顶部渐变色', property: '--festival-header-color' },
    { label: '底部渐变色', property: '--festival-brand-background' },
  ];
  for (const { label, property } of materialColors) {
    const field = window.brandgoWorkbenchControls.createColorField({
      label,
      onChange: (value) => {
        scene.style.setProperty(property, value);
        materialChecks.refreshColors();
      },
    });
    field.setValue(getComputedStyle(scene).getPropertyValue(property).trim());
    const hex = field.element.querySelector('.workbench-hex-input');
    const caption = el('span', '', label + '：');
    caption.setAttribute('aria-hidden', 'true');
    const hexField = el('label', 'material-hex-field');
    hex.before(hexField);
    hexField.append(caption, hex);
    window.brandgoWorkbenchControls.connectColorSwatch(
      field.element.querySelector('.workbench-color-swatch'),
      field.element.querySelector('input[type="color"]'),
    );
    byId('material-colors').append(field.element);
  }

  const materialTextLink = byId('material-text-link');
  const linkTitles = scene.querySelectorAll('.festival-topic-link-title');
  const defaultLinkTitle = linkTitles[0].textContent;
  materialTextLink.addEventListener('input', () => {
    const title = materialTextLink.value.trim() || defaultLinkTitle;
    for (const target of linkTitles) target.textContent = title;
  });
}

function fitPhoneScene() {
  const scale = screen.getBoundingClientRect().width / 393;
  if (!scale) return;
  screen.style.setProperty('--phone-preview-scale', scale);
  screen.parentElement.style.setProperty('--workbench-phone-scale', scale);
  if (highlight.dataset.region) showPreviewHighlight(highlight.dataset.region);
}

new ResizeObserver(fitPhoneScene).observe(screen);
fitPhoneScene();
const workbenchParams = new URLSearchParams(location.search);
if (window !== window.top && workbenchParams.get('embed') === '1') {
  document.body.style.paddingTop = '0';
  document.documentElement.style.setProperty('--festival-shell-height', '74px');
  window.addEventListener('festival-hide', () => {
    setPlaying(false);
    cancelThumbnailPreviews();
    clearPreviewHighlight(true);
    document.querySelectorAll('video').forEach(video => video.pause());
  });
}
// Each theme keeps its own settings for the lifetime of this editor.
const defaults = structuredClone(themeSettings);
const resetButtons = new Map();
// Whole themes and short panels always use their natural scroll range.
function alignEditor(top) {
  const pane = configurationContent;
  if (!pane.clientHeight) return;
  const limit = pane.scrollHeight - pane.clientHeight;
  pane.scrollTop = limit <= 1 ? 0 : Math.max(0, Math.min(top, limit));
}
// Anchor the section the user actually opened, even if shared controls move
// into or out of it. Read the final layout without any earlier compensation.
function clearHeadingSpace() {
  motionConfiguration.style.paddingBlockEnd = '';
}
function pinHeading(area) {
  const pane = configurationContent;
  const section = byId(area + '-settings');
  const heading = section.querySelector('h2');
  const relativeTop = () => heading.getBoundingClientRect().top - pane.getBoundingClientRect().top;
  const anchor = relativeTop();
  return () => {
    clearHeadingSpace();
    if (!pane.clientHeight) return;
    // Never create space above a group: at the top edge the natural layout wins.
    const target = Math.max(0, pane.scrollTop + relativeTop() - anchor);
    // Test natural height before reserving space. A shared preset may
    // still have local controls, e.g. the koi greetings in the top section.
    const limit = pane.scrollHeight - pane.clientHeight;
    if (limit <= 1) {
      alignEditor(0);
      return;
    }
    // Only a visible anchor is worth holding. Leave at most three control
    // rows and never more than one quarter of the visible editor underneath.
    const visible = anchor >= 0 && anchor + heading.offsetHeight <= pane.clientHeight;
    const allowance = visible ? Math.min(156, Math.floor(pane.clientHeight / 4)) : 0;
    const extra = Math.min(allowance, Math.max(0, target - limit));
    if (extra > 0) motionConfiguration.style.paddingBlockEnd = extra + 'px';
    pane.scrollTo({top: Math.min(target, limit + extra), behavior:'instant'});
  };
}
// Consume only the extra space scrolled past. It cannot accumulate over switches.
function releaseHeadingSpace() {
  const pane = configurationContent;
  const style = motionConfiguration.style;
  if (motionConfiguration.hidden || !pane.clientHeight) return;
  const end = parseFloat(style.paddingBlockEnd);
  if (end) {
    const used = pane.scrollHeight - pane.clientHeight - pane.scrollTop;
    if (used > .5) style.paddingBlockEnd = used < end ? (end - used) + 'px' : '';
  }
}
configurationContent.addEventListener('scroll', releaseHeadingSpace, {passive:true});
window.addEventListener('resize', clearHeadingSpace);
function resetSection(scope) {
  if (!sectionChanges(scope, true)) return;
  const section = byId(scope + '-settings');
  for (const field of section.querySelectorAll('input, button')) resetField.get(field)?.();
  if (scope === 'shared-theme' ? zones.hero.style === 'koi' && zones.link.style === 'koi'
    : zones[scope].style === 'koi') renderControls();
  if (scope !== 'shared-theme' && zones[scope].style === 'snow') updateSnowPresetIndicators(scope);
  const values = {};
  for (const area of areas) {
    Object.assign(values, zones[area].snow.values);
    refreshSnowAppearance(area);
  }
  for (const [key, spec] of Object.entries(snow.parameters)) values[key] ??= spec.initial;
  snow.update(values);
  syncSpeedLimit();
  syncSnowLimit();
  syncResets();
  updateChecks();
  switchPreview(scope === 'shared-theme' ? mode : scope, !motionConfiguration.hidden);
}
function sectionChanges(scope, reset = false) {
  const global = scope === 'shared-theme';
  const together = zones.hero.style === zones.link.style;
  const area = global ? 'hero' : scope;
  const zone = zones[area];
  const theme = zone.style;
  let changed = false;
  function check(obj, key, initial) {
    if (obj[key] === initial) return;
    changed = true;
    if (reset) obj[key] = initial;
  }
  if (!together) {
    const hasKoi = areas.some(a => zones[a].style === 'koi');
    if (hasKoi ? !global && theme !== 'koi' : global) check(mixedAppearance,'strongStyle',false);
    if (global && bothVideo()) check(mixedPlayback,'speed',1);
  }
  if (global === together) {
    for (const [key, initial] of Object.entries(defaults[theme])) {
      if (key === 'text' || (!together && (key === 'strongStyle' || (key === 'speed' && bothVideo())))) continue;
      check(themeSettings[theme],key,initial);
    }
    if (theme === 'gold') for (const a of areas) if (zones[a].style === 'gold') check(zones[a],'goldScale',1);
    if (theme === 'koi') for (const [key,initial] of Object.entries(fishDefaults)) check(koiSettings,key,initial);
  }
  if (!global && theme === 'spark') check(sparkSelection,area,'original');
  if (!global && area === 'hero' && theme === 'koi') {
    for (const [key,initial] of Object.entries(paperDefaults)) check(koiSettings,key,initial);
  }
  if (!global && theme === 'snow') {
    check(zone.snow,'fallDensity',1);
    for (const key of Object.keys(zone.snow.values)) check(zone.snow.values,key,snow.parameters[key]?.initial);
  }
  if (!global && area === 'hero') {
    if (theme === 'gold') check(sharedGold,'text',defaultGoldText);
    if (theme === 'celebration' && (celebrationPreset !== celebrationPresets[0] || celebrationPrompt)) {
      changed = true;
      if (reset) { celebrationPrompt = ''; celebrationPreset = celebrationPresets[0]; }
    }
  }
  return changed;
}
function syncResets() {
  for (const [scope,button] of resetButtons) button.hidden = !sectionChanges(scope);
}
for (const scope of ['shared-theme', ...areas]) {
  const title = byId(scope + '-settings').querySelector('h2');
  const button = el('button','text-button motion-color-reset zone-reset','恢复默认');
  button.type = 'button';
  button.setAttribute('aria-label',title.textContent + '恢复默认');
  button.hidden = true;
  title.after(button);
  resetButtons.set(scope,button);
  button.onclick = () => {
    const zone = title.parentElement.parentElement;
    if (!reducedMotion.matches) {
      zone.classList.add('is-resetting');
      setTimeout(() => zone.classList.remove('is-resetting'), 290);
    }
    resetSection(scope);
  };
}
for (const event of ['click','input','change','focusout','keydown']) {
  motionConfiguration.addEventListener(event, () => queueMicrotask(syncResets));
}

initializeLayout(workbenchParams.get('layout') === 'two' ? 'two' : 'one');
initializeMotionUpload();
// Optional links to a specific example. Regular entries retain the default theme.
const exampleTheme = workbenchParams.get('theme');
const exampleVariant = workbenchParams.get('variant');
if (exampleTheme === 'spark') {
  for (const area of areas) {
    const path = workbenchParams.get(area);
    if (sparkPaths.some(([id]) => id === path)) sparkSelection[area] = path;
  }
  setTheme('spark');
} else if (Object.hasOwn(particles.specs,exampleTheme)) {
  if (particles.specs[exampleTheme].cards.some(([id]) => id === exampleVariant)) {
    themeSettings[exampleTheme].variant = exampleVariant;
  }
  setTheme(exampleTheme);
}
showThemeState();
watchSegments();
uiReady = true;
updateChecks();
paint();
void snow.ready.then((ready) => {
  snowState = ready ? 'ready' : 'error';
  updateChecks();
  paint();
});
