'use strict';

const byId = (id) => document.getElementById(id);
const areas = ['hero', 'link'];
const effectsPath = './brandgo-assets/festival-effects/';
const themes = {
  upload: { label: '上传动效' },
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
// Only sharedGold.text is rendered, saved and exported. Keep typing local to the top track.
let pendingHeroText = null;
function awaitingGeneration() {
  return pendingHeroText !== null || !!motionConfiguration.querySelector('.gold-text-field [aria-busy="true"]:not(.motion-exit *)');
}
function focusMotionText() {
  if (motionConfiguration.hidden) byId('motion-configuration-tab').click();
  if (mobileConfigurationButton.getClientRects().length) selectMobilePanel(mobileConfigurationButton);
  const field = motionConfiguration.querySelector('.gold-text-field:not(.motion-exit *)');
  if (!field) return;
  const target = field.querySelector('input[aria-invalid="true"]') ||
    field.querySelector('button:enabled') || field.querySelector('input');
  target.focus({preventScroll:true});
  const pane = configurationContent.getBoundingClientRect();
  const rect = field.getBoundingClientRect();
  if (rect.top < pane.top || rect.bottom > pane.bottom - 12) {
    configurationContent.scrollTo({
      top:configurationContent.scrollTop + rect.top - pane.top - (pane.height - rect.height)/2,
      behavior:reducedMotion.matches ? 'instant' : 'smooth',
    });
  }
}
function syncOutputActions() {
  syncDownloads?.();
  const invalid = invalidMotionInput();
  const blocked = !!invalid || awaitingGeneration();
  const go = byId('motion-hera');
  if (go) go.disabled = go.hasAttribute('aria-busy') || blocked || motionLibrary.empty;
  const notice = byId('motion-output-notice');
  notice.hidden = !blocked;
  if (!blocked) return;
  const busy = motionConfiguration.querySelector('.gold-text-field button[aria-busy="true"]:not(.motion-exit *)');
  const message = invalid ? '顶部文字格式有误' : busy ? '顶部文字生成中…' : '顶部文字尚未生成';
  const status = notice.firstElementChild;
  if (status.textContent !== message) status.textContent = message;
  const action = notice.lastElementChild;
  action.hidden = !!busy;
  const label = invalid ? '前往修改' : '前往生成';
  if (action.textContent !== label) action.textContent = label;
}
let invalidHeroText = null;
const goldTextPresets = [defaultGoldText, '2027', '喜'];
const goldTextPreviewTime = text => text === '喜' ? 2.39 : 2.65;
const goldDigitLimit = 4;
const sharedGold = { strongStyle: false, speed: 1, text: defaultGoldText };
const sharedCelebration = { strongStyle: false, speed: 1 };
const celebrationPresets = [
  { text: '2027', video: 'celebration-hero.webm', poster: themes.celebration.thumbnails.hero.poster },
  { text: '新春快乐', video: 'celebration-hero-spring.webm', poster: 'covers-v2/celebration-hero-spring.webp' },
  { text: '开门红', video: 'celebration-hero-red.webm', poster: 'covers-v2/celebration-hero-red.webp' },
];
let celebrationPreset = celebrationPresets[0];
const particles = window.festivalParticles;
// Keep one set of independent controls per theme and region for this editor session.
const regionalDefaults = {
  gold: { color: null },
  celebration: { color: null, ...particles.defaults },
  ...Object.fromEntries(Object.keys(particles.specs).map(theme => [
    theme, { color: null, ...particles.defaults },
  ])),
};
const regionalSettings = Object.fromEntries(Object.entries(regionalDefaults).map(([theme, initial]) => [
  theme, { hero: { ...initial }, link: { ...initial } },
]));
const themeSettings = {
  upload: { speed:1, strongStyle:false },
  snow: sharedSnow, gold: sharedGold, celebration: sharedCelebration,
  fireworks: { strongStyle: false, speed: 1 },
  koi: { color: null, strongStyle: false, speed: 1 },
  celebrationTextless: { strongStyle: false, speed: 1 },
  confetti: { strongStyle: false, speed: 1 },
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

function particleVariant(theme, area) {
  return regionalSettings[theme]?.[area]?.variant;
}

function particleSettings(area) {
  const theme = zones[area].style;
  const state = regionalSettings[theme]?.[area];
  const result = particles.settings(theme, state, area, celebrationPreset);
  if (result && theme === 'confetti') result.tinted = Boolean(state.color);
  return result;
}

function particleTile(button, theme, area, variant, name) {
  const state = regionalSettings[theme][area];
  const spec = particles.specFor(theme, area);
  const tile = el('div','theme-preview-tile');
  const art = el('span','snow-preset-art');
  art.setAttribute('aria-hidden','true');
  const canvas = el('canvas');
  canvas.width = 786;
  canvas.height = area === 'hero' ? 360 : 250;
  const original = variant === 'classic' ? el('img') : null;
  if (original) {
    original.src = effectsPath + themes[theme].thumbnails[area].poster;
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
    const index = spec.cards.findIndex(([id]) => id === variant);
    particles.draw(canvas, theme, area, spec.poster[area][index], {...particles.defaults, variant});
  }
  function play(stop) {
    const opt = particles.settings(theme, {...state,variant}, area);
    if (!opt) {
      const video = clip = el('video');
      video.muted = true;
      video.playsInline = true;
      video.onerror = () => { if (clip === video) stop(); };
      video.onplaying = () => { if (clip === video) original.hidden = true; };
      video.src = effectsPath + themes[theme].thumbnails[area].video;
      video.playbackRate = speedSettings(theme).speed;
      video.onended = () => { if (clip === video) stop(); };
      art.append(video);
      video.play().catch(() => { if (clip === video) stop(); });
      return;
    }
    if (original) original.hidden = true;
    canvas.hidden = false;
    const duration = sourceDuration(theme,area,variant);
    const speed = Math.max(minimumSpeed(area,variant),speedSettings(theme).speed);
    if (theme === 'fireworks') {
      const video = clip = el('video');
      video.playsInline = true;
      video.muted = true;
      video.src = effectsPath + themes[theme].thumbnails[area].video;
      video.playbackRate = speed;
      art.append(video);
      video.play().catch(() => { if (clip === video) stop(); });
    }
    let start = performance.now();
    function advance(now) {
      if (clip && clip.readyState < 2 && !clip.error) {
        start = now;
        frame = requestAnimationFrame(advance);
        return;
      }
      const t = Math.max(0, (now-start)*speed/1000);
      if (!tile.isConnected || t >= duration) return stop();
      if (clip) {
        const alpha = particles.leadOpacity(area,t,opt);
        clip.style.opacity = alpha;
        if (!alpha && !clip.paused) clip.pause();
      }
      particles.draw(canvas,theme,area,t,opt);
      frame = requestAnimationFrame(advance);
    }
    advance(start);
  }
  poster();
  bindThumbnailPreview(tile,button,play,poster);
  return tile;
}

function renderParticleStyle(parent, theme, area) {
  const spec = particles.specFor(theme, area);
  renderVisualChoices(parent,'动效样式',spec.cards,() => particleVariant(theme,area), id => {
    const state = regionalSettings[theme][area];
    state.variant = id;
    if (theme === 'fireworks') syncSpeedLimit();
    if (theme === 'confetti' && state.color === null) {
      const hex = parent.querySelector('.workbench-hex-input');
      if (hex) resetField.get(hex)?.();
    }
    updateChecks();
    playStyle(area);
  }, (button,id,label) => particleTile(button,theme,area,id,label));
}

function renderParticleControls(parent, theme, area) {
  const spec = particles.specFor(theme, area);
  if (!spec) return;
  const state = regionalSettings[theme][area];
  function replay() {
    updateChecks();
    switchPreview(area);
  }
  if (spec.range) {
    motionRange(parent,spec.range,60,125,1,state.extent,100,'%',value => {
      state.extent = value;
      const index = spec.cards.findIndex(([id]) => id === state.variant);
      const time = spec.poster[area][index] / speedSettings(theme).speed;
      switchPreview(area, false, time);
    });
  }
  const labels = spec.labels ?? ['稀疏','标准','密集'];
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
    playStyle(area);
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
      playStyle(area);
    }, (button,value,name) => koiTile(button,name,area,settings,value,posters));
    renderMotionColor(container,'锦鲤颜色',settings.fishColor,'#FF354F',value => change('fishColor', value), { area: area === 'page' ? null : area });
  }
  prepare();
}

// Mixed themes share contrast and, when both support it, playback speed.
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
const festivalSurface = byId('festival-surface');
const workspace = festivalSurface.closest('.workspace');
const workbenchParams = new URLSearchParams(location.search);
const festivalLibrary = byId('festival-library');
const libraryGrid = byId('festival-library-grid');
const mobilePanelButtons = [...festivalSurface.querySelectorAll('[data-mobile-panel-target]')];
const mobileConfigurationButton = mobilePanelButtons.find((button) => button.dataset.mobilePanelTarget === 'configuration');
const mobilePreviewButton = mobilePanelButtons.find((button) => button.dataset.mobilePanelTarget === 'preview');
const seek = byId('motion-seek');
const handoffMarker = byId('handoff-marker');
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
let pendingMotionPreview = false;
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
  if (!button) {
    group.classList.remove('motion-segments');
    return;
  }
  if (!button.offsetWidth) return;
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
  if (tile.classList.contains('personal-motion') || !art || !art.isConnected || reducedMotion.matches || !art.offsetWidth) return;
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
function sourceDuration(theme,area,variant=particleVariant(theme,area)) {
  if (theme === 'upload') return zones[area].media.duration;
  const fuse = theme === 'fireworks' && particles.fuseFor(area,variant);
  return fuse ? fuse.duration : videoFrames[theme][area] / videoFrameRate;
}
function minimumSpeed(previewArea,previewVariant) {
  let min = .5;
  for (const area of areas) {
    const style = zones[area].style;
    if (style === 'snow') continue;
    // A hovered card overrides just its region. The other clip keeps its actual timing.
    const duration = sourceDuration(style,area,area === previewArea ? previewVariant : undefined);
    // A shared slider must satisfy both clips. Round up to its next tenth.
    min = Math.max(min,Math.ceil(duration * 10 / regionLimit) / 10);
  }
  return min;
}

function durationFor(area) {
  const zone = zones[area];
  if (zone.style === 'snow') return snow.duration(area);
  return timedClipDuration(zone.style,area,themeAppearance(area).speed);
}

// Shared by the phone and personal cards so each handoff matches export.
function timedClipDuration(theme,area,speed,variant) {
  if (theme === 'upload') return sourceDuration(theme,area) / speed;
  const frames = Math.round(sourceDuration(theme,area,variant) * videoFrameRate);
  return Math.ceil(frames / speed - 1e-9) / videoFrameRate;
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
  // At zero, show the unobstructed artwork until the user starts playback.
  const staticArtwork = motionConfiguration.hidden && !playing && position === 0;
  const active = !staticArtwork && time >= 0 && time < plan[area];
  track.layer.hidden = !active;
  if (area === 'link') koiGlow.hidden = !active || zones.link.style !== 'koi' || !window.festivalKoi.ready;
  if (!active) {
    if (!track.video.paused) track.video.pause();
    return;
  }
  const style = zones[area].style;
  const goldText = customGoldText(area);
  const koi = window.festivalKoi.ready && customKoi(area);
  const params = particleSettings(area);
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
  const clipTime = Math.min(time * speed, Math.max(0,(style === 'upload' ? zones[area].media.duration : videoFrames[style][area]/videoFrameRate) - .5 / videoFrameRate));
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

let editFrame = null;
function playStyle(area) {
  switchPreview(area);
  const target = area === 'page' ? 'hero' : area;
  const speed = zones[target].style === 'snow' ? 1 : themeAppearance(target).speed;
  const still = colorPreviewWindow(target)[1] / speed;
  editFrame = Math.min(durationFor(target)-1/60,still) + (area === 'page' ? playbackPlan().start : 0);
}

function setPlaying(value) {
  if (workspace.hasAttribute('data-motion-empty')) value = false;
  if (value && previewPanelHidden()) {
    if (!motionConfiguration.hidden) pendingMotionPreview = true;
    value = false;
  }
  playing = value;
  if (playing) clearPreviewHighlight(true);
  for (const button of previewButtons) {
    const current = button.dataset.preview === mode;
    button.setAttribute('aria-pressed', current);
    if (workspace.dataset.layout === 'one') {
      const action = button.dataset.preview === 'page' ? '从头播放' : current && playing ? '暂停' : '播放';
      button.setAttribute('aria-label', button.textContent + '，' + action);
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
  if (style !== 'snow' && !customGoldText(area) && (style === 'fireworks' || !particleSettings(area)) && !video.error && video.readyState < 2) {
    previousFrame = undefined;
    frameRequest = requestAnimationFrame(tick);
    return;
  }
  if (previousFrame !== undefined) position += Math.min(.10, (now - previousFrame) / 1000);
  previousFrame = now;
  const end = visibleDuration(plan);
  if (position >= end) {
    position = editFrame ?? end;
    editFrame = null;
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

function switchPreview(target, play = true, at = 0) {
  editFrame = null;
  mode = target;
  // A hidden panel cannot show either playback or a representative edit frame.
  pendingMotionPreview = !motionConfiguration.hidden && previewPanelHidden();
  position = pendingMotionPreview ? 0 : at;
  updateHandoffMarker(playbackPlan());
  setPlaying(play);
}

function previewStill(area, time) {
  const lastFrame = Math.max(0, (area === 'page' ? playbackPlan().end : durationFor(area)) - 1 / 60);
  switchPreview(area, false, Math.min(time, lastFrame));
}

function previewPanelHidden() {
  return festivalSurface.dataset.mobilePanel !== 'preview' && mobilePreviewButton.getClientRects().length > 0;
}

function syncPreviewVisibility() {
  if (previewPanelHidden()) {
    if (playing) {
      pendingMotionPreview = !motionConfiguration.hidden;
      setPlaying(false);
    }
  } else if (pendingMotionPreview && !motionConfiguration.hidden) {
    const still = editFrame;
    switchPreview(mode);
    editFrame = still;
  }
}

function selectMobilePanel(button) {
  cancelThumbnailPreviews();
  // Leaving the materials preview always pauses it, including during a layout change.
  if (motionConfiguration.hidden && playing && button !== mobilePreviewButton) setPlaying(false);
  festivalSurface.dataset.mobilePanel = button.dataset.mobilePanelTarget;
  if (button.dataset.mobilePanelTarget === 'library') motionLibrary.revealPending();
  for (const option of mobilePanelButtons) option.setAttribute('aria-pressed', option === button);
  syncPreviewVisibility();
  if (button === mobilePreviewButton) paint();
}
window.addEventListener('resize', syncPreviewVisibility);

function updateChecks() {
  const plan = playbackPlan();
  const failedAreas = [];
  updateHandoffMarker(plan);
  for (const area of areas) {
    const zone = zones[area];
    const video = preview[area].video;
    const failed = zone.style === 'snow' ? snowState === 'error' : !customGoldText(area) && (zone.style === 'fireworks' || !particleSettings(area)) && Boolean(video.error);
    if (failed || preview[area].uploadFailed) failedAreas.push(areaNames[area]);
  }
  const mediaError = byId('preview-media-error');
  mediaError.textContent = failedAreas.length ? failedAreas.join('、') + '素材无法加载' : '';
  mediaError.hidden = !failedAreas.length;
}

// Keep original filenames in media metadata and file checks, not in motion titles.
function importedMotionName(name) {
  return name.trim().replace(/\.(?:mp4|webm|mov|m4v|mpg|mpeg|avi|mkv|ogv|ogg|3gp|3g2|wmv|flv|ts|m2ts|m4s)$/i, '').trimEnd();
}

function motionAreaLabel(area) {
  const { media, style } = zones[area];
  return (media?.name && importedMotionName(media.name)) || themes[style].label;
}

function showThemeState() {
  const together = zones.hero.style === zones.link.style;
  const expanded = workspace.dataset.layout === 'two';
  for (const area of areas) {
    const name = motionAreaLabel(area);
    const trigger = byId(area + '-theme');
    const currentName = byId(area + '-theme-name');
    currentName.textContent = name;
    currentName.title = name;
    trigger.setAttribute('aria-label', '更换主题（' + areaNames[area] + '）');
    trigger.setAttribute('aria-describedby', currentName.id);
  }
  if (!expanded) {
    if (!motionLibrary.shortcuts()) renderThemeShortcuts(motionLibrary.official && together ? zones.hero.style : null);
  }
  for (const card of festivalLibrary.querySelectorAll('[data-personal]')) {
    card.setAttribute('aria-pressed', motionLibrary.active?.id === card.dataset.personal);
  }
  for (const card of libraryGrid.querySelectorAll('[data-theme]')) {
    card.setAttribute('aria-pressed', motionLibrary.official && together && zones.hero.style === card.dataset.theme);
  }
}

function renderThemeShortcuts(theme) {
  const focusedCard = pageThemeCurrent.contains(document.activeElement);
  if (currentThumbnail && pageThemeCurrent.contains(currentThumbnail.tile)) currentThumbnail.stop();
  const choices = themesForScope('page').filter(([,details]) => canApplyTheme(details,'page')).map(([key]) => key);
  const shortcuts = choices.slice(0, defaultThemeShortcuts.length);
  if (theme && choices.includes(theme) && !shortcuts.includes(theme)) shortcuts[shortcuts.length-1] = theme;
  const cards = shortcuts.map(key => {
    const card = pageThemeCurrent.querySelector('[data-theme="' + key + '"]');
    if (!card) return makeThemeCard(key, themes[key], 'page');
    card.setAttribute('aria-pressed', key === theme);
    return card.closest('.theme-preview-tile');
  });
  while (pageThemeCurrent.children.length > cards.length) pageThemeCurrent.lastElementChild.remove();
  cards.forEach((tile,i) => {
    const old = pageThemeCurrent.children[i];
    if (!old) pageThemeCurrent.append(tile);
    else if (old !== tile) old.replaceWith(tile);
  });
  if (focusedCard) pageThemeCurrent.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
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
    if (currentThumbnail === thumbnailPlayback || tile.closest('[data-card-moving]')) return;
    cancelThumbnailPreviews();
    if (reducedMotion.matches) return;
    currentThumbnail = thumbnailPlayback;
    timer = setTimeout(start, tile.classList.contains('personal-motion') ? 300 : 250);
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
  return Object.entries(themes).filter(([key]) => key !== 'upload')
    .sort(([, first], [, second]) => Number(canApplyTheme(second, scope)) - Number(canApplyTheme(first, scope)));
}

function makeThemeCard(theme, details, scope) {
  const button = el('button', 'theme-gallery-card workbench-option-card');
  button.type = 'button';
  button.dataset.theme = theme;
  if (scope !== 'page') button.dataset.area = scope;
  button.disabled = !canApplyTheme(details, scope);
  const selected = scope === 'page'
    ? motionLibrary.official && areas.every((area) => zones[area].style === theme)
    : motionLibrary.isOfficialArea(scope) && zones[scope].style === theme;
  button.setAttribute('aria-pressed', selected);
  button.addEventListener('click', () => motionLibrary.choose(theme,scope));
  const tile = makeThemePreview(button, details, scope);
  return tile;
}

function renderLibrary() {
  motionLibrary.renderSidebar();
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
  const notice = byId('motion-output-notice');
  notice.lastElementChild.onclick = focusMotionText;
  if (workspace.dataset.layout !== 'two') downloads.append(notice);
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
  const hint = el('p', '', '同步当前动效方案');
  copy.append(el('h3', '', 'Hera 配置'), hint);
  const goLabel = '配置到 Hera';
  const go = el('button', 'workbench-preview-action', goLabel);
  go.type = 'button';
  go.id = 'motion-hera';
  const goTitle = '在新标签页打开 Hera 配置演示';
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
    if (invalidMotionInput() || awaitingGeneration()) return focusMotionText();
    const key = 'festival-hera-demo';
    try {
      const draft = motionSnapshot().map(item => ({
        ...item, label: motionAreaLabel(item.area), areaName: areaNames[item.area],
        trajectory: particles.specFor(item.theme, item.area)?.cards
          .find(([id]) => id === particleVariant(item.theme, item.area))?.[1]
          ?? (item.theme === 'spark' ? sparkPaths.find(([key]) => key === sparkSelection[item.area])[1]
            : item.area === 'hero' && item.theme === 'celebration' ? celebrationPreset.text
            : preview[item.area].controls.querySelector('[data-snow-preset][aria-pressed="true"]')?.textContent)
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
        go.removeAttribute('aria-busy');
        syncOutputActions();
        if (ok) go.textContent = goLabel;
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
    byId('festival-preview').querySelector('.preview-feedback').before(exports,notice);
    const tips = exports.querySelectorAll('p[id]');
    exports.replaceChildren(byId('export-page'), byId('export-assets'), go);
    for (const info of tips) {
      info.className = 'motion-action-tip';
      info.setAttribute('role', 'tooltip');
      exports.append(info);
    }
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
  for (const button of previewButtons) {
    button.setAttribute('aria-controls', 'phone-screen');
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

function bindUploadPlayer(video) {
  const player = el('div', 'upload-player');
  const controls = el('div', 'upload-controls');
  const play = el('button', 'upload-play');
  play.type = 'button';
  const name = video.getAttribute('aria-label');
  const seek = el('input', 'upload-seek');
  seek.type = 'range';
  seek.step = '0.01';
  seek.setAttribute('aria-label', name + '进度');
  function sync() {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    seek.disabled = !duration;
    seek.max = String(duration || 1);
    seek.value = String(duration ? video.currentTime : 0);
    seek.setAttribute('aria-valuetext', Number(seek.value).toFixed(1) + ' 秒');
    seek.style.backgroundSize = (100 * seek.value / seek.max) + '% 2px, 100% 2px';
    play.dataset.playing = String(!video.paused);
    play.setAttribute('aria-label', (video.paused ? '播放' : '暂停') + name);
  }
  function toggle() {
    if (!video.paused) return video.pause();
    for (const other of byId('motion-upload').querySelectorAll('video')) {
      if (other !== video) other.pause();
    }
    video.play().catch(error => {
      if (error.name !== 'AbortError') sync();
    });
  }
  video.before(player);
  controls.append(play, seek);
  player.append(video, controls);
  play.addEventListener('click', toggle);
  video.addEventListener('click', toggle);
  seek.addEventListener('input', () => {
    video.currentTime = Number(seek.value);
    sync();
  });
  for (const type of ['play','pause','ended','timeupdate','durationchange','loadedmetadata','emptied']) {
    video.addEventListener(type, sync);
  }
  sync();
  return player;
}

function initializeMotionUpload() {
  const dialog = byId('motion-upload');
  const help = workspace.querySelector('.motion-upload-help');
  if (workspace.dataset.layout === 'two') {
    const upload = workspace.querySelector('.festival-library-upload');
    upload.after(byId('motion-upload-help-text'));
  }
  if (help) {
    const show = () => help.removeAttribute('data-dismissed');
    help.addEventListener('pointerenter', show);
    help.addEventListener('focus', show);
    help.addEventListener('click', () => {
      show();
      help.focus({ preventScroll: true });
    });
    help.addEventListener('keydown', event => {
      if (event.key === 'Escape') help.setAttribute('data-dismissed', '');
    });
  }
  const form = byId('upload-motion-form');
  const name = byId('upload-motion-name');
  const save = byId('upload-motion-save');
  const error = byId('upload-motion-error');
  const cancel = byId('upload-motion-cancel');
  const slots = {};
  let busy = false, named = false;

  function sync() {
    save.disabled = busy || !name.value.trim() || !areas.every(area => slots[area]?.file && !slots[area].pending);
  }
  for (const trigger of workspace.querySelectorAll('button[aria-controls="motion-upload"]')) {
    trigger.addEventListener('click', () => {
      cancelThumbnailPreviews();
      name.value = motionLibrary.suggest('上传动效');
      named = false;
      error.textContent = '';
      sync();
      dialog.showModal();
    });
  }
  cancel.onclick = () => dialog.close();
  dialog.addEventListener('cancel',event => { if (busy) event.preventDefault(); });
  dialog.addEventListener('close',() => {
    for (const slot of Object.values(slots)) slot.clear();
  });
  name.oninput = () => {
    named = true;
    error.textContent = '';
    sync();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (save.disabled) return;
    busy = true;
    error.textContent = '';
    dialog.setAttribute('aria-busy','true');
    dialog.inert = true;
    save.textContent = '保存中…';
    sync();
    try {
      const record = await motionLibrary.importPair(name.value,slots);
      dialog.close();
      motionLibrary.showImported(record);
    } catch (reason) {
      error.textContent = reason.message;
    } finally {
      dialog.inert = busy = false;
      dialog.removeAttribute('aria-busy');
      save.textContent = '保存到个人动效';
      sync();
    }
  };
  for (const area of areas) {
    const slot = byId('upload-'+area+'-title').closest('.motion-upload-slot');
    const input = slot.querySelector('input');
    let video = slot.querySelector('video');
    const selectLabel = slot.querySelector('.motion-upload-select > span');
    const remove = slot.querySelector('.motion-upload-actions button');
    let player = bindUploadPlayer(video);
    const status = slot.querySelector('[role="status"]');
    const state = slots[area] = {clear,video};
    const empty = el('div','upload-player upload-placeholder');
    empty.append(el('img'));
    empty.firstChild.src = new URL('material-upload.svg',document.querySelector('script[src*="festival-motion-workbench.js"]').src).href;
    empty.firstChild.alt = '';
    empty.onclick = () => input.click();
    player.before(empty);
    player.hidden = true;
    function release(clip) {
      clip.pause();
      if (clip.src) URL.revokeObjectURL(clip.src);
      clip.removeAttribute('src');
      clip.load();
    }
    function cancelPending() {
      const candidate = state.pending;
      if (!candidate) return;
      candidate.onloadeddata = candidate.onerror = null;
      release(candidate);
      state.pending = null;
    }
    function describe(message='',failure=false) {
      const info = state.file ? state.file.name + ' · ' + seconds(video.duration) : 'MP4、WebM 等';
      status.textContent = message || info;
      status.title = info;
      status.toggleAttribute('data-error',failure);
      sync();
    }
    function clear() {
      cancelPending();
      release(video);
      state.file = null;
      player.hidden = video.hidden = remove.hidden = true;
      empty.hidden = false;
      selectLabel.textContent = '选择视频';
      error.textContent = '';
      describe();
    }
    function invalid(reason) {
      cancelPending();
      describe(reason + (state.file ? '，已保留原视频' : '，请更换文件'),true);
    }
    input.onchange = () => {
      const file = input.files[0];
      input.value = '';
      if (!file || busy) return;
      cancelPending();
      error.textContent = '';
      video.pause();
      if (!file.size || (file.type && !file.type.startsWith('video/'))) return invalid('无法读取视频');
      // Decode separately so a bad replacement cannot invalidate the last usable clip.
      const candidate = state.pending = video.cloneNode(false);
      candidate.removeAttribute('src');
      candidate.muted = true;
      candidate.preload = 'auto';
      describe('正在检查视频…');
      candidate.onerror = () => invalid('无法读取视频');
      candidate.onloadeddata = () => {
        if (state.pending !== candidate) return;
        if (!candidate.videoWidth || !Number.isFinite(candidate.duration) || candidate.duration <= 0) return invalid('无法读取视频');
        if (candidate.duration > regionLimit) return invalid('视频超过 5 秒');
        candidate.onloadeddata = candidate.onerror = null;
        state.pending = null;
        const nextPlayer = bindUploadPlayer(candidate);
        player.replaceWith(nextPlayer);
        release(video);
        player = nextPlayer;
        state.video = video = candidate;
        state.file = file;
        if (area === 'hero' && !named) {
          const base = importedMotionName(file.name).replace(/[-_ ]*(顶部动效|顶部|hero|top)$/i,'').trim();
          name.value = motionLibrary.suggest(base || '上传动效');
        }
        empty.hidden = true;
        player.hidden = video.hidden = remove.hidden = false;
        selectLabel.textContent = '更换视频';
        video.currentTime = video.duration * .45;
        describe();
      };
      candidate.src = URL.createObjectURL(file);
    };
    describe();
    remove.onclick = () => { clear(); input.focus(); };
  }
}

function openThemeLibrary(scope,source) {
  // Capture before dialog focus restoration or a pending smooth scroll can move the pane.
  configurationContent.scrollTo({top: configurationContent.scrollTop, behavior: 'instant'});
  themeAnchor = scope === 'page' ? null : pinHeading(scope);
  clearThemeGallery();
  motionLibrary.open(scope,source);
}

function setTheme(theme) {
  const finishMotion = beforeThemeChange();
  const savedTop = configurationContent.scrollTop;
  clearHeadingSpace();
  for (const area of areas) {
    zones[area].style = theme;
    if (theme === 'snow') snow.setAppearance(area, snowAppearance(area));
  }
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
    playStyle(area);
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
  const { intensity } = sharedSnow;
  const { fallDensity } = zones[area].snow;
  return { intensity, flakeSize: sharedSnow.flakeSize, fallDensity };
}

function refreshSnowAppearance(area) {
  snow.setAppearance(area, snowAppearance(area));
  applyMotionAppearance(area);
}

function renderSnowAppearanceControls(parent, scope) {
  addMotionChoices(parent, '雪花密度', snowIntensityOptions, () => sharedSnow.intensity, value => {
    sharedSnow.intensity = value;
    for (const area of areas) {
      if (zones[area].style === 'snow') snow.setAppearance(area, snowAppearance(area));
    }
    switchPreview(scope);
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
    rail.style.setProperty('--snow-fraction', fraction(v));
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

function renderSnowControls(parent, area) {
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
  if (zones.hero.style !== zones.link.style) renderSnowAppearanceControls(parent, area);
  if (area === 'hero') renderSnowfallControls(parent);

  if (area === 'link') {
    const snowbankEnabled = Boolean(currentSnowValue(area, 'linkSnowEnabled'));
    const bank = addMotionSwitch(parent, '底部积雪', snowbankEnabled, (enabled) => {
      state.values.linkSnowEnabled = Number(enabled);
      snow.update({ linkSnowEnabled: Number(enabled) });
      updateChecks();
      const frame = snow.inspectionFrame('linkSnowEnabled');
      previewStill('link', frame.time);
    });
    const checkbox = bank.querySelector('input');
    resetField.set(checkbox, () => { checkbox.checked = Boolean(currentSnowValue(area, 'linkSnowEnabled')); });
  }
}

function themeAppearance(area) {
  const theme = zones[area].style;
  const shared = themeSettings[theme];
  const region = regionalSettings[theme]?.[area];
  const settings = region ? { ...shared, color: region.color } : shared;
  if (zones.hero.style === zones.link.style) return settings;
  const mixed = { ...settings, ...mixedAppearance };
  if (theme === 'koi') mixed.strongStyle = false;
  if (theme !== 'snow') mixed.speed = speedSettings(theme).speed;
  return mixed;
}

// Allow for the blurred scroll edges as well as the actual clipping boundary.
function placeMotionTips() {
  const triggers = motionConfiguration.querySelectorAll('.contrast-help:is(:hover,:focus), .zone-reset:not([hidden]):is(:hover,:focus-visible)');
  for (const trigger of triggers) {
    const host = trigger.closest('.contrast-line') || trigger;
    const rect = trigger.getBoundingClientRect();
    const pane = configurationContent.getBoundingClientRect();
    const mid = rect.top + rect.height / 2;
    const above = mid - pane.top;
    const below = pane.bottom - mid;
    const height = host.querySelector('[role="tooltip"]').offsetHeight + 20;
    host.toggleAttribute('data-tip-below', above < height + 56 && below > above);
  }
}
configurationContent.addEventListener('scroll', placeMotionTips, { passive: true });
new ResizeObserver(placeMotionTips).observe(configurationContent);

function renderStrongStyle(parent, settings, area) {
  const clarity = addMotionSwitch(parent, '增强对比', settings.strongStyle, (enabled) => {
    settings.strongStyle = enabled;
    if (area) applyMotionAppearance(area);
    else areas.forEach(applyMotionAppearance);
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
  help.addEventListener('pointerenter', placeMotionTips);
  help.addEventListener('focus', placeMotionTips);
  help.onclick = () => help.focus({preventScroll:true});
  help.onkeydown = e => { if (e.key === 'Escape') help.blur(); };
}

// Bottom effects always sit between the ad and the notes card, regardless of blend mode.
function foregroundHero(theme, area) {
  return area === 'hero' && theme === 'koi';
}

function motionBlendMode(theme, area, strongStyle) {
  if (theme === 'upload' && !strongStyle) return 'screen';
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
  if (zone.style !== 'upload') {
    if (track.uploadId) track.buffer = true;
    track.uploadId = null;
    track.uploadFailed = false;
  }
  const filter = track.filter(color, zone.style, area, strongStyle);
  if (zone.style === 'upload') {
    const media = zone.media;
    if (track.uploadId !== media.id || track.uploadFailed) {
      track.controller?.abort();
      if (track.blobURL) URL.revokeObjectURL(track.blobURL);
      track.blobURL = track.source = null;
      track.uploadId = media.id;
      track.uploadFailed = false;
      track.buffer = true;
      track.video.removeAttribute('src');
      track.video.load();
      motionLibrary.asset(media.id).then(asset => {
        if (track.uploadId === media.id) setTrackSource(track,asset.url,false);
      }).catch(() => {
        if (track.uploadId === media.id) { track.uploadFailed = true; updateChecks(); }
      });
    }
  } else if (zone.style !== 'snow') {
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
  track.layer.style.zIndex = foregroundHero(zone.style, area) ? '5' : '';
}

// [first clear frame, preferred still, last clear frame] in source seconds.
// A clip can keep playing after the subject being tinted has disappeared.
function colorPreviewWindow(area, paper) {
  const style = zones[area].style;
  const hero = area === 'hero';
  if (style === 'snow') {
    if (!hero) {
      const duration = durationFor(area);
      return [duration * .25, duration * .45, duration * .64];
    }
    const turn = snow.inspectionFrame('heroTurnX').time;
    return [turn * .65, turn, turn + .18];
  }
  if (style === 'koi') {
    if (paper) return [2.1, 2.24, 2.4];
    return hero ? [.5, .65, .8] : [.5, 1.14, 1.8];
  }
  if (style === 'gold') {
    if (!hero) return [.75, 1.05, 1.8];
    const text = customGoldText('hero') ? goldTextPreviewTime(sharedGold.text) : 2.8;
    return [text - .25, text, text + .35];
  }
  if (style === 'spark') return hero ? [1.05, 1.7, 2.05] : [.75, 1.4, 1.65];
  if (style === 'celebration' && hero) return [1.45, 1.9, 2.9];

  // Procedural variants peak at different times. Reuse their thumbnail frames.
  const params = particleSettings(area);
  if (params) {
    const spec = particles.specFor(style, area);
    const index = spec.cards.findIndex(([id]) => id === params.variant);
    const still = spec.poster[area][index];
    const margin = style === 'fireworks' ? .18 : style === 'confetti' ? .32 : .45;
    return [still - margin, still, still + margin];
  }
  if (style === 'confetti') return hero ? [.2, .55, .95] : [.2, .58, 1.35];
  if (style === 'fireworks') return hero ? [2.45, 2.95, 3.26] : [1.57, 1.9, 2.1];
  // Both celebration themes use fireworks in the lower region.
  return hero ? [1.5, 1.95, 2.7] : [1, 1.5, 2.25];
}

function previewMotionColor(scope, paper) {
  const target = scope || mode;
  if (previewPanelHidden()) return switchPreview(target);
  const plan = playbackPlan();
  const active = mode === 'page' ? (position < plan.start ? 'link' : 'hero') : mode;
  const area = scope || active;
  const localTime = position - (mode === 'page' && active === 'hero' ? plan.start : 0);
  const speed = zones[area].style === 'snow' ? 1 : themeAppearance(area).speed;
  const [from, still, to] = colorPreviewWindow(area, paper);
  const sourceTime = localTime * speed;
  if (area === active && sourceTime >= from && sourceTime <= to && localTime < plan[area] - 1 / 60) {
    if (scope && mode === 'page') return previewStill(scope, localTime);
    if (playing) setPlaying(false);
    else paint();
    return;
  }
  previewStill(target, still / speed + (target === 'page' && area === 'hero' ? plan.start : 0));
}

// Keep the shared color field as the source of truth for playback and material checks.
function bindFestivalColor(field) {
  const swatch = field.element.querySelector('.workbench-color-swatch');
  const input = swatch.querySelector('input');
  input.setAttribute('aria-haspopup', 'dialog');
  const open = event => {
    event.preventDefault();
    input.focus({ preventScroll: true });
    showFestivalColor(input);
  };
  swatch.addEventListener('click', open);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') open(event);
  });
}

function showFestivalColor(input) {
  const panel = el('div', 'festival-picker');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', input.getAttribute('aria-label'));
  const plane = el('div', 'picker-plane');
  const marker = el('span');
  plane.append(marker);
  const spectrum = el('div', 'picker-spectrum');
  const sample = el('button', 'picker-sample');
  sample.type = 'button';
  sample.title = window.EyeDropper ? '吸取屏幕颜色' : '打开系统选色器';
  sample.setAttribute('aria-label', sample.title);
  const hue = el('input', 'picker-hue');
  hue.type = 'range';
  hue.max = '360';
  hue.setAttribute('aria-label', '色相');
  spectrum.append(sample, hue);
  const modes = el('div', 'picker-modes');
  const channels = el('div', 'picker-channels');
  const hexLine = el('label', 'picker-hex', 'HEX');
  const hex = el('input');
  hex.maxLength = 7;
  hex.spellcheck = false;
  hex.setAttribute('aria-label', 'HEX');
  hexLine.append(hex);
  panel.append(plane, spectrum, modes, channels, hexLine);
  let h = 0, s = 0, v = 0, mode = 'RGB';
  const clamp = (x, max = 1) => Math.max(0, Math.min(x, max));
  function readRGB([r, g, b]) {
    const high = Math.max(r, g, b);
    const delta = high - Math.min(r, g, b);
    v = high / 255;
    s = high ? delta / high : 0;
    if (delta) {
      const sector = high === r ? (g-b)/delta : high === g ? 2+(b-r)/delta : 4+(r-g)/delta;
      h = (sector * 60 + 360) % 360;
    }
  }
  function rgb() {
    return [5, 3, 1].map(offset => {
      const k = (offset + h / 60) % 6;
      return Math.round(255 * v * (1 - s * clamp(Math.min(k, 4 - k))));
    });
  }
  function draw(commit = true) {
    const values = rgb();
    const code = '#' + values.map(n => n.toString(16).padStart(2, '0')).join('');
    if (commit && code !== input.value) {
      input.value = code;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    hex.value = code.toUpperCase();
    sample.style.backgroundColor = code;
    hue.value = String(h);
    plane.style.backgroundColor = 'hsl(' + h + ' 100% 50%)';
    marker.style.left = s * 100 + '%';
    marker.style.top = (1 - v) * 100 + '%';
    const parts = mode === 'RGB' ? values : [Math.round(h), (100*s).toFixed(1), (100*v).toFixed(1)];
    channels.querySelectorAll('input').forEach((box, index) => { box.value = parts[index]; });
  }
  function readHex(value) {
    if (/^#?[0-9a-f]{6}$/i.test(value.trim())) readRGB(value.trim().replace('#','').match(/../g).map(pair => parseInt(pair, 16)));
    draw();
  }
  function edit(box, apply) {
    box.addEventListener('focus', () => { box.dataset.original = box.value; });
    box.addEventListener('blur', () => {
      if (box.value !== box.dataset.original) apply(box.value);
    });
    box.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.isComposing) box.blur();
    });
  }
  edit(hex, readHex);
  function switchMode(next) {
    mode = next;
    for (const tab of modes.children) tab.setAttribute('aria-pressed', String(tab.textContent === mode));
    channels.replaceChildren();
    [...mode].forEach((channel, i) => {
      const label = el('label', '', channel);
      const box = el('input');
      box.inputMode = mode === 'RGB' ? 'numeric' : 'decimal';
      box.setAttribute('aria-label', channel);
      if (mode === 'HSB') label.dataset.unit = i ? '%' : '°';
      edit(box, value => {
        const n = Number(value);
        if (value.trim() && Number.isFinite(n)) {
          if (mode === 'RGB') {
            const parts = rgb();
            parts[i] = clamp(Math.round(n), 255);
            readRGB(parts);
          } else if (i === 0) h = clamp(n, 360);
          else if (i === 1) s = clamp(n / 100);
          else v = clamp(n / 100);
        }
        draw();
      });
      label.append(box);
      channels.append(label);
    });
    draw(false);
  }
  for (const name of ['RGB', 'HSB']) {
    const tab = el('button', '', name);
    tab.type = 'button';
    tab.addEventListener('click', () => switchMode(name));
    modes.append(tab);
  }
  function selectPoint(event) {
    const rect = plane.getBoundingClientRect();
    s = clamp((event.clientX - rect.left) / rect.width);
    v = 1 - clamp((event.clientY - rect.top) / rect.height);
    draw();
  }
  plane.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    plane.setPointerCapture(e.pointerId);
    selectPoint(e);
  });
  plane.addEventListener('pointermove', e => {
    if (plane.hasPointerCapture(e.pointerId)) selectPoint(e);
  });
  hue.addEventListener('input', () => { h = Number(hue.value); draw(); });
  const sync = () => readHex(input.value);
  sync();
  switchMode(mode);
  window.brandgoWorkbenchControls.connectColorSwatch(sample, input);
  const listeners = new AbortController();
  const watch = { capture: true, signal: listeners.signal };
  function close() {
    if (!panel.isConnected) return;
    listeners.abort();
    if (panel.contains(document.activeElement)) document.activeElement.blur();
    input.setAttribute('aria-expanded', 'false');
    panel.remove();
  }
  input.addEventListener('change', sync, watch);
  document.addEventListener('pointerdown', e => { if (!panel.contains(e.target)) close(); }, watch);
  document.addEventListener('focusin', e => { if (!panel.contains(e.target) && e.target !== input) close(); }, watch);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    draw(false);
    close();
    input.focus({ preventScroll: true });
  }, watch);
  window.addEventListener('resize', place, watch);
  document.addEventListener('scroll', e => {
    if (e.target.contains?.(input) && Math.abs(input.getBoundingClientRect().top - rect.top) > 2) close();
  }, watch);
  document.body.append(panel);
  input.setAttribute('aria-expanded', 'true');
  let rect;
  function place() {
    rect = input.getBoundingClientRect();
    if (!input.isConnected) return close();
    const left = rect.right + 8 + panel.offsetWidth <= innerWidth - 8
      ? rect.right + 8 : rect.left - panel.offsetWidth - 8;
    panel.style.left = Math.max(8, left) + 'px';
    panel.style.top = Math.max(8, Math.min(rect.top, innerHeight - panel.offsetHeight - 8)) + 'px';
  }
  place();
  hue.focus({ preventScroll: true });
}

function renderMotionColor(parent, label, customColor, original, onChange, { area } = {}) {
  const group = el('section', 'motion-color');
  group.setAttribute('aria-label', label);
  const freeze = () => previewMotionColor(area, label === '福纸颜色');
  group.addEventListener('pointerdown', event => {
    if (event.button === 0 && event.target.closest('.workbench-color-field')) freeze();
  });
  group.addEventListener('focusin', freeze);
  const field = window.brandgoWorkbenchControls.createColorField({
    label: area ? areaNames[area] + '的' + label : label,
    onInvalid() {
      showOriginal();
      onChange(null);
      freeze();
      syncResets();
    },
    onChange(value) {
      onChange(value);
      freeze();
      syncResets();
    },
  });
  const hex = field.element.querySelector('.workbench-hex-input');
  const hexField = el('label', 'material-hex-field motion-hex-field');
  hex.before(hexField);
  hexField.append(hex);
  function showOriginal() {
    field.setValue(typeof original === 'function' ? original() : original);
  }
  if (customColor === null) showOriginal();
  else field.setValue(customColor);
  bindFestivalColor(field);
  resetField.set(hex, showOriginal);
  group.append(el('h3', '', label), field.element);
  parent.append(group);
}

let syncSpeedLimit = () => {};
let syncSnowLimit = () => {};
function renderSpeedControl(parent, theme, area = 'page') {
  const settings = speedSettings(theme);
  const bounds = motionRange(parent, '播放速度', minimumSpeed(), 2, .1, settings.speed, 1, '×', value => {
    settings.speed = value;
    updateChecks();
    switchPreview(area);
  });
  syncSpeedLimit = () => {
    const min = minimumSpeed();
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

function celebrationText(text) {
  return celebrationPresets.find(p => p.text === text)
    ?? {text, custom:true, video:celebrationPresets[0].video};
}

function renderHeroTextControl(parent, theme) {
  const gold = theme === 'gold';
  const choices = gold ? goldTextPresets : celebrationPresets.map(p => p.text);
  const applied = () => gold ? sharedGold.text : celebrationPreset.text;
  const presets = el('fieldset');
  presets.append(el('legend', '', '动效样式'));
  const grid = el('div', 'snow-presets');
  const presetButtons = new Map();
  const field = el('div', 'motion-choice-row gold-text-field celebration-prompt');
  const label = el('label', 'motion-choice-label', '自定义文字');
  label.htmlFor = gold ? 'gold-text-input' : 'celebration-prompt';
  const editor = el('div', 'gold-text-editor celebration-prompt-editor');
  const input = el('input', 'workbench-card-copy');
  input.id = label.htmlFor;
  const generate = el('button', 'button', '生成');
  generate.type = 'button';
  generate.setAttribute('aria-live', 'polite');
  let composing = false;
  let task;
  const feedback = el('span', 'gold-text-feedback');
  feedback.id = theme + '-text-feedback';
  feedback.setAttribute('aria-live', 'polite');
  input.type = 'text';
  input.setAttribute('aria-describedby', feedback.id);
  input.placeholder = gold ? '输入 1 个汉字或 1–4 位数字' : '如「好运连连」';
  const appliedInput = () => choices.includes(applied()) ? '' : applied();
  input.value = invalidHeroText ?? pendingHeroText ?? appliedInput();

  function cancelGeneration() {
    clearTimeout(task);
    task = undefined;
    generate.removeAttribute('aria-busy');
    generate.textContent = '生成';
  }

  function applyText(text) {
    if (gold) sharedGold.text = text;
    else {
      celebrationPreset = celebrationText(text);
      applyMotionAppearance('hero');
    }
    for (const [value, button] of presetButtons) {
      button.setAttribute('aria-pressed', String(text === value));
    }
    updateChecks();
  }

  if (!gold) grid.classList.add('celebration-text-presets');
  for (const text of choices) {
    const button = createPresetButton();
    if (!gold) button.dataset.celebrationPreset = text;
    button.setAttribute('aria-pressed', String(text === applied()));
    button.addEventListener('click', () => {
      cancelThumbnailPreviews();
      if (text === applied()) return playStyle('hero');
      applyText(text);
      input.value = '';
      update();
      playStyle('hero');
    });
    presetButtons.set(text, button);
    grid.append(gold ? makeGoldTextThumbnail(button, text)
      : makeMotionThumbnail(button, celebrationText(text), text, 'snow-preset-art', 1));
  }
  presets.append(grid);

  function update() {
    cancelGeneration();
    // Validate the complete input before limiting its length, including pasted text.
    const raw = gold ? input.value.replace(/[０-９]/g, digit => String.fromCharCode(digit.charCodeAt(0) - 0xFEE0)) : input.value;
    const han = /^[\p{Unified_Ideograph}〇]+$/u.test(raw);
    const valid = gold ? han || /^[0-9]*$/.test(raw) : [...raw].length <= 4096;
    const limit = han ? 1 : goldDigitLimit;
    const draft = gold && valid ? [...raw].slice(0, limit).join('') : raw;
    if (draft !== input.value) {
      const caret = input.selectionStart;
      input.value = draft;
      input.setSelectionRange(caret, caret);
    }
    const matches = valid && draft.trim() && draft.trim() === applied();
    pendingHeroText = valid && draft.trim() && !matches ? draft : null;
    generate.textContent = matches ? '已生成' : '生成';
    generate.disabled = !pendingHeroText || composing;
    if (feedback.dataset.valid !== String(valid)) {
      feedback.dataset.valid = String(valid);
      const hint = gold ? '仅支持 1 个汉字或 1–4 位数字' : '文字过长，请精简后重试';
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
    invalidHeroText = valid ? null : draft;
    if (!valid) {
      input.setAttribute('aria-invalid', 'true');
      syncOutputActions();
      // Keep the message above the editor’s scroll fade when typing near the edge.
      if (document.activeElement === input) field.scrollIntoView({block: 'nearest', inline: 'nearest'});
      return;
    }
    input.removeAttribute('aria-invalid');
    syncOutputActions();
  }

  // Clearing a draft must not change the applied effect. Let users empty
  // the field to type a replacement, then show the applied text on blur.
  input.addEventListener('blur', () => {
    if (!composing && !input.value.trim() && appliedInput()) {
      input.value = appliedInput();
      update();
    }
  });
  input.addEventListener('compositionstart', () => {
    composing = true;
    cancelGeneration();
    generate.disabled = true;
    generate.setAttribute('aria-busy','true');
    syncResets();
  });
  input.addEventListener('compositionend', () => {
    composing = false;
    update();
  });
  input.addEventListener('input', event => {
    if (!composing && !event.isComposing) update();
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || composing || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    generate.click();
  });
  generate.onclick = () => {
    if (generate.disabled || composing) return;
    const text = input.value.trim();
    cancelThumbnailPreviews();
    setPlaying(false);
    if (generate.textContent === '重试') feedback.hidden = true;
    generate.disabled = true;
    generate.setAttribute('aria-busy', 'true');
    generate.textContent = '生成中…';
    syncResets();
    // Prepare a representative frame before replacing the current preview.
    task = setTimeout(() => {
      if (!field.isConnected || field.closest('.motion-exit') || zones.hero.style !== theme) return;
      try {
        if (!choices.includes(text)) {
          const canvas = el('canvas');
          canvas.width = 786;
          canvas.height = 360;
          if (gold) window.drawFestivalGoldText(canvas, text, goldTextPreviewTime(text));
          else particles.draw(canvas, theme, 'hero', 1.9, {caption:text});
        }
      } catch {
        cancelGeneration();
        generate.textContent = '重试';
        generate.disabled = false;
        feedback.removeAttribute('data-valid');
        feedback.textContent = '生成失败，请重试';
        syncResets();
        feedback.hidden = false;
        return;
      }
      input.value = text;
      applyText(text);
      update();
      syncResets();
      if (!motionConfiguration.hidden && !themeLibrary.open && !byId('motion-confirm').open) {
        playStyle('hero');
      }
    }, 350);
  };
  editor.append(input, generate);
  field.append(label, editor, feedback);
  resetField.set(input, () => {
    input.value = appliedInput();
    for (const [text, button] of presetButtons) button.setAttribute('aria-pressed', text === applied());
    update();
  });
  parent.append(presets, field);
  update();
}

function renderGoldSizeControl(parent, area) {
  const zone = zones[area];
  const limit = area === 'link' ? 104 : 108;
  motionRange(parent, '动效大小', 50, limit, 1, Math.round(zone.goldScale*100), 100, '%', value => {
    zone.goldScale = value / 100;
    applyMotionAppearance(area);
    switchPreview(area);
  });
}

// Order the actual rows so keyboard navigation follows the visual order in both layouts.
// Keep related fields (for example, duration and density) together within their fieldset.
const motionRowOrder = [
  'fieldset:has(> .snow-presets)',
  '.gold-text-field',
  '.motion-color',
  '.motion-choice-row:has(> .workbench-segmented)',
  '.snow-range-row',
  // Keep the main effect's density outside the secondary snowfall group.
  '.snowfall-controls',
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
  const sharedColor = together && (theme === 'snow' || theme === 'spark');
  function colorField(parent, area) {
    const style = zones[area].style;
    const settings = regionalSettings[style]?.[area] ?? themeSettings[style];
    const original = style === 'confetti'
      ? () => particles.specs.confetti.colors[settings.variant]
      : style === 'snow' ? '#FFFFFF' : themes[style].originalColor ?? goldOriginalColors[area];
    const label = style === 'confetti' ? '彩带颜色' : '动效颜色';
    renderMotionColor(parent, label, settings.color, original, value => {
      settings.color = value;
      if (sharedColor) areas.forEach(applyMotionAppearance);
      else applyMotionAppearance(area);
    }, { area: sharedColor ? null : area });
  }
  if (together && theme === 'koi') renderKoiControls(shared,'page');
  if (sharedColor) colorField(shared, 'hero');
  if (together && theme === 'snow') renderSnowAppearanceControls(shared, 'page');
  if (bothVideo()) renderSpeedControl(shared,theme);
  const hasKoi = areas.some(a => zones[a].style === 'koi');
  if (!hasKoi) renderStrongStyle(shared, appearance);
  byId('shared-theme-settings').hidden = !shared.childElementCount;
  shared.closest('.overall-motion-card').hidden = !shared.childElementCount && pageThemePicker.hidden;
  orderMotionRows(shared);
  for (const area of areas) {
    const style = zones[area].style;
    const container = preview[area].controls;
    container.replaceChildren();
    if (area === 'hero' && (style === 'gold' || style === 'celebration')) renderHeroTextControl(container, style);
    if (style === 'snow') renderSnowControls(container, area);
    if (style === 'spark') renderSparkControls(container,area);
    const particleSpec = particles.specFor(style, area);
    if (particleSpec) renderParticleStyle(container,style,area);
    if (style === 'koi' && (!together || area === 'hero')) renderKoiControls(container,area);
    if (!sharedColor && style !== 'koi' && style !== 'upload') colorField(container, area);
    if (!bothVideo() && style !== 'snow') renderSpeedControl(container,style,area);
    if (style === 'gold') renderGoldSizeControl(container,area);
    if (particleSpec) renderParticleControls(container,style,area);
    if (hasKoi && style !== 'koi') renderStrongStyle(container, mixedAppearance, area);
    orderMotionRows(container);
  }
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
function playFullPreview() {
  // Stop any in-progress section scroll without moving the editor.
  configurationContent.scrollTo({top: configurationContent.scrollTop, behavior: 'instant'});
  switchPreview('page');
}

for (const button of previewButtons) {
  button.addEventListener('click', () => {
    const target = button.dataset.preview;
    if (target === 'page') return playFullPreview();
    if (target === mode) togglePlayback();
    else switchPreview(target);
    if (playing) revealZone(target);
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
  editFrame = null;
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
      const blendMode = motionBlendMode(zone.style, area, strongStyle);
      return {
        area,
        theme: zone.style,
        color,
        duration: durationFor(area),
        strongStyle,
        blendMode,
        foreground: foregroundHero(zone.style, area),
        snow: { values: zone.style === 'snow' ? { ...zone.snow.values } : {}, appearance: snowAppearance(area) },
        videoSource: zone.style === 'snow' || !preview[area].source ? null : new URL(preview[area].source, location.href).href,
        buffer: preview[area].buffer,
        goldScale: zone.style === 'gold' ? zone.goldScale : 1,
        goldText: customGoldText(area),
        koi: customKoi(area),
        particles: particleSettings(area),
        speed,
      };
    });
}

function invalidMotionInput() {
  return motionConfiguration.querySelector('input[aria-invalid="true"]:not(.motion-exit *)');
}

// The exporter captures the idle button label when it binds its handlers.
const syncDownloads = window.bindFestivalMotionExport({
  invalid: () => workspace.hasAttribute('data-motion-empty') || awaitingGeneration() || Boolean(invalidMotionInput()),
  scene,
  artwork: image,
  tracks: preview,
  snapshot: motionSnapshot,
});
seek.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  if (playing) setPlaying(false);
});
seek.addEventListener('input', () => {
  editFrame = null;
  position = Number(seek.value);
  setPlaying(false);
});
function bindImageUpload({ zone, input, thumbnail, label, status, image, replacementLabel, onApply }) {
  let currentUrl;
  let revision = 0;

  function apply(url, decoded) {
    if (currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl = url;
    image.src = url;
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
  let editorPreview;
  function showSidePanel(materialsActive, animate = true) {
    festivalSurface.dataset.configuration = materialsActive ? 'materials' : 'motion';
    // Materials share the transport, but always preview the full sequence.
    byId('festival-playback').inert = materialsActive;
    byId('festival-downloads').hidden = false;
    checksPanel.hidden = !materialsActive;
    clearPreviewHighlight(true);
    if (materialsActive) {
      editorPreview = { mode, position, pendingMotionPreview };
      switchPreview('page', false);
    } else if (editorPreview) {
      pendingMotionPreview = editorPreview.pendingMotionPreview;
      mode = editorPreview.mode;
      position = editorPreview.position;
      updateHandoffMarker(playbackPlan());
      setPlaying(false);
      editorPreview = undefined;
    }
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

  for (const [index, card] of scene.querySelectorAll('.festival-showcase-card').entries()) {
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
    const text = card.querySelector('span').lastChild;
    const original = text.textContent;
    title.addEventListener('input', () => { text.textContent = title.value.trim() || original; });
    const status = el('p', 'form-message');
    status.setAttribute('role', 'status');
    const productCopy = el('label', 'product-copy');
    const tag = el('span', 'combo-tag', '文案');
    tag.setAttribute('aria-hidden', 'true');
    productCopy.append(title, tag);
    section.append(zone, productCopy, status);
    byId('product-materials').append(section);
    const image = card.querySelector('img');
    bindImageUpload({ zone, input, thumbnail, label, status, image,
      replacementLabel: '更换商品图片', onApply: (url) => materialChecks.setCard(index, url) });
  }

  byId('material-colors').addEventListener('focusin', () => {
    if (playing) setPlaying(false);
  });
  const materialColors = [
    { label: '顶部渐变色', property: '--festival-header-color' },
    { label: '底部渐变色', property: '--festival-brand-background' },
  ];
  for (const { label, property } of materialColors) {
    const defaultColor = getComputedStyle(scene).getPropertyValue(property).trim();
    const field = window.brandgoWorkbenchControls.createColorField({
      label,
      onInvalid() {
        scene.style.removeProperty(property);
        field.setValue(defaultColor);
        materialChecks.refreshColors();
      },
      onChange: (value) => {
        scene.style.setProperty(property, value);
        materialChecks.refreshColors();
      },
    });
    field.setValue(defaultColor);
    const hex = field.element.querySelector('.workbench-hex-input');
    const caption = el('span', '', label + '：');
    caption.setAttribute('aria-hidden', 'true');
    const hexField = el('label', 'material-hex-field');
    hex.before(hexField);
    hexField.append(caption, hex);
    bindFestivalColor(field);
    byId('material-colors').append(field.element);
  }

  const materialTextLink = byId('material-text-link');
  const linkTitle = scene.querySelector('.festival-topic-link-title');
  const defaultLinkTitle = linkTitle.textContent;
  materialTextLink.addEventListener('input', () => {
    linkTitle.textContent = materialTextLink.value.trim() || defaultLinkTitle;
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
if (window !== window.top && workbenchParams.get('embed') === '1') {
  window.addEventListener('festival-hide', () => {
    // Keep the editor state, but never reopen a stale dialog on re-entry.
    for (const dialog of [...document.querySelectorAll('dialog[open]')].reverse()) {
      dialog.close('leave');
    }
    setPlaying(false);
    cancelThumbnailPreviews();
    clearPreviewHighlight(true);
    document.querySelectorAll('video').forEach(video => video.pause());
  });
}
// Capture the platform defaults before applying any example or user selection.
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
  if (motionLibrary.reset(scope)) return;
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
    if (theme === 'koi') for (const [key,initial] of Object.entries(fishDefaults)) check(koiSettings,key,initial);
  }
  if (!global && theme === 'spark') check(sparkSelection,area,'original');
  if (!global && regionalSettings[theme]) {
    for (const [key, initial] of Object.entries(regionalDefaults[theme])) {
      check(regionalSettings[theme][area],key,initial);
    }
    if (theme === 'gold') check(zone,'goldScale',1);
  }
  if (!global && area === 'hero' && theme === 'koi') {
    for (const [key,initial] of Object.entries(paperDefaults)) check(koiSettings,key,initial);
  }
  if (!global && theme === 'snow') {
    check(zone.snow,'fallDensity',1);
    for (const key of Object.keys(zone.snow.values)) check(zone.snow.values,key,snow.parameters[key]?.initial);
  }
  if (!global && area === 'hero') {
    if (theme === 'gold') check(sharedGold,'text',defaultGoldText);
    if (theme === 'gold' || theme === 'celebration') {
      if (invalidHeroText !== null || pendingHeroText !== null) {
        changed = true;
        if (reset) invalidHeroText = pendingHeroText = null;
      }
    }
    if (theme === 'celebration' && celebrationPreset !== celebrationPresets[0]) {
      changed = true;
      if (reset) celebrationPreset = celebrationPresets[0];
    }
  }
  return changed;
}
let notifyDraftChange, lastDraftStatus;
function syncResets() {
  motionLibrary.sync();
  syncOutputActions();
  notifyDraftChange?.();
  if (lastDraftStatus?.connected && lastDraftStatus.invalid !== Boolean(invalidMotionInput())) {
    showDraftStatus(lastDraftStatus.message, true);
  }
}
for (const scope of ['shared-theme', ...areas]) {
  const title = byId(scope + '-settings').querySelector('h2');
  const button = el('button','text-button motion-color-reset zone-reset');
  const tip = el('span', 'zone-reset-tip', '恢复默认');
  tip.setAttribute('role', 'tooltip');
  button.append(tip);
  button.addEventListener('pointerenter', placeMotionTips);
  button.addEventListener('focus', placeMotionTips);
  button.type = 'button';
  button.setAttribute('aria-label',title.textContent + '恢复默认');
  button.hidden = true;
  const headingEnd = byId(scope + '-theme-name') ?? title;
  headingEnd.after(button);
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

const motionLibrary = createMotionLibrary();
initializeLayout(workbenchParams.get('layout') === 'two' ? 'two' : 'one');
initializeMotionUpload();
// Optional links to a specific example.
const exampleTheme = workbenchParams.get('theme');
const exampleVariant = workbenchParams.get('variant');
if (exampleTheme === 'spark') {
  for (const area of areas) {
    const path = workbenchParams.get(area);
    if (sparkPaths.some(([id]) => id === path)) sparkSelection[area] = path;
  }
  setTheme('spark');
} else if (exampleTheme === 'celebration' || Object.hasOwn(particles.specs, exampleTheme)) {
  for (const area of areas) {
    const variant = workbenchParams.get(area) ?? exampleVariant;
    if (particles.specFor(exampleTheme, area)?.cards.some(([id]) => id === variant)) {
      regionalSettings[exampleTheme][area].variant = variant;
    }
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

// Persist only validated rendering inputs. Drafts never contain preview URLs,
// uploaded artwork, an invalid gold input, or information about the account.
function captureMotionDraft() {
  const preset = area => snow.presets[area].find(option =>
    Object.entries(option.values).every(([key, value]) =>
      Math.abs(currentSnowValue(area, key) - value) < 1e-8))?.id ?? area + '-classic';
  // Only device-local drafts contain upload references. Keep the server v1 schema intact.
  const {upload,...official} = themeSettings;
  const media = Object.fromEntries(areas.filter(a => zones[a].style === 'upload').map(a => [a,zones[a].media]));
  return JSON.stringify({
    version: 1,
    ...(Object.keys(media).length ? {media} : {}),
    selection: { hero: zones.hero.style, link: zones.link.style },
    settings: Object.keys(media).length ? themeSettings : official, regional: regionalSettings,
    spark: sparkSelection, koi: koiSettings,
    goldScale: { hero: zones.hero.goldScale, link: zones.link.goldScale },
    snow: {
      hero: preset('hero'), link: preset('link'), fallDensity: zones.hero.snow.fallDensity,
      heroSnowTime: currentSnowValue('hero', 'heroSnowTime'),
      linkSnowEnabled: currentSnowValue('link', 'linkSnowEnabled'),
    },
    celebration: celebrationPreset.custom ? {preset:'custom', prompt:celebrationPreset.text} : {preset:celebrationPreset.text, prompt:''},
    mixed: { ...mixedAppearance, ...mixedPlayback }, looks: {hero:{},link:{}},
  });
}

function restoreMotionDraft(draft,part='page',play=false) {
  if (draft.version !== 1) throw Error('Unsupported motion draft');
  for (const theme of Object.keys(themeSettings)) Object.assign(themeSettings[theme], draft.settings[theme]);
  for (const theme of Object.keys(regionalSettings)) {
    for (const area of areas) Object.assign(regionalSettings[theme][area], draft.regional[theme][area]);
  }
  Object.assign(koiSettings, draft.koi);
  Object.assign(sparkSelection, draft.spark);
  mixedAppearance.strongStyle = draft.mixed.strongStyle;
  mixedPlayback.speed = draft.mixed.speed;
  const {preset, prompt} = draft.celebration;
  celebrationPreset = celebrationText(preset === 'custom' ? prompt : preset);
  // Old drafts kept input even when the preview was still a preset.
  if (draft.selection.hero === 'celebration' && preset !== 'custom' && prompt && !pendingHeroText) pendingHeroText = prompt;
  for (const area of areas) {
    const zone = zones[area];
    zone.style = draft.selection[area];
    zone.media = zone.style === 'upload' ? draft.media[area] : null;
    zone.goldScale = draft.goldScale[area];
    const preset = snow.presets[area].find(p => p.id === draft.snow[area]);
    zone.snow.values = { ...preset.values };
  }
  zones.hero.snow.fallDensity = draft.snow.fallDensity;
  zones.hero.snow.values.heroSnowTime = draft.snow.heroSnowTime;
  zones.link.snow.values.linkSnowEnabled = draft.snow.linkSnowEnabled;
  snow.update({ ...zones.hero.snow.values, ...zones.link.snow.values });
  areas.forEach(refreshSnowAppearance);
  if (themeLibrary.open) themeLibrary.close();
  showThemeState();
  renderControls();
  updateChecks();
  switchPreview(part,play,0);
}

function showDraftStatus(message, connected) {
  const invalid = Boolean(invalidMotionInput());
  lastDraftStatus = { message, connected, invalid };
  if (connected && invalid) message = '无效文字未保存';
  const label = byId('motion-draft-status');
  label.textContent = message;
  label.hidden = !message;
}

motionLibrary.connect();
