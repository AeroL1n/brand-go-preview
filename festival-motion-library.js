'use strict';
// One personal motion = two currently visible tracks. No URLs, artwork or
// per-theme history. Keep the account draft wire format compatible with v1.
function createMotionLibrary() {
  const board = workbenchParams.get('layout') === 'two' ? 'ai' : 'search';
  const initial = JSON.parse(captureMotionDraft());
  const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  const other = area => area === 'hero' ? 'link' : 'hero';
  let active = null, detached = false, tab = 'official', scope = 'page';
  // Preserve the starting template independently of subsequent region changes.
  let sourceTheme = initial.selection.hero, empty = false;
  const available = key => key !== 'upload' && Object.hasOwn(themes,key) && canApplyTheme(themes[key],'page');
  function fallbackTheme(record) {
    // Equal regions collapse naturally. Unknown, retired and upload keys are skipped.
    return [record.sourceTheme,record.pair.hero.theme,record.pair.link.theme,'snow'].find(available)
      ?? themesForScope('page').find(([key]) => available(key))?.[0] ?? null;
  }
  function setEmpty(value) {
    empty = value;
    workspace.toggleAttribute('data-motion-empty',value);
    byId('motion-empty-state').hidden = !value;
    for (const button of previewButtons) button.disabled = value;
  }
  // The whole-set save target and the two picker selections are independent.
  // null means official, false means the previously selected source is gone.
  const sources = {hero:null,link:null};
  function selectSource(part,record) {
    for (const area of part === 'page' ? areas : [part]) sources[area] = record?.id ?? null;
  }
  function checkSources() {
    for (const area of areas) {
      if (sources[area] && !records.some(r => r.id === sources[area])) sources[area] = false;
    }
  }
  let records = [], prefix = 'brandgo:personal:v1:guest:';
  const save = byId('save-motion'), saveAs = byId('save-motion-as');
  const modal = byId('motion-confirm');
  const nameInput = byId('motion-name'), error = byId('motion-error');
  const accept = byId('motion-accept'), decline = byId('motion-decline');
  const expand = board === 'ai';

  // Video blobs stay in IndexedDB. Local drafts and named motions share immutable IDs.
  const assets = new Map();
  let database;
  function mediaStore(mode,operate) {
    database ??= new Promise((resolve,reject) => {
      const request = indexedDB.open('brandgo-motion-media',1);
      request.onupgradeneeded = () => request.result.createObjectStore('clips');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    }).catch(reason => { database = null; throw reason; });
    return database.then(db => new Promise((resolve,reject) => {
      const tx = db.transaction('clips',mode);
      tx.onabort = () => reject(tx.error);
      const request = operate(tx.objectStore('clips'));
      tx.oncomplete = () => resolve(request?.result);
    }));
  }
  // Version the derived still on the immutable clip, not on the named motion.
  const posterVersion = 3;
  const covers = new Map();
  let nextCover = Promise.resolve();

  // Sample alpha-weighted light and occupied cells. Small bright subjects count,
  // while black holds, compression noise and full-frame flashes do not.
  function inspectFrame(context) {
    const {width, height} = context.canvas;
    const pixels = context.getImageData(0,0,width,height).data;
    const grid = new Uint8Array(60);
    let left=width, right=0, top=height, bottom=0;
    let count=0, energy=0, peak=0, white=0, sum=0, square=0;
    for (let i=0, p=0; i<pixels.length; i+=4,p++) {
      const r=pixels[i], g=pixels[i+1], b=pixels[i+2];
      const light=(.6*Math.max(r,g,b)+.4*(.21*r+.72*g+.07*b))*pixels[i+3]/255;
      sum+=light;
      square+=light*light;
      if (light<26) continue;
      const x=p%width, y=Math.floor(p/width);
      left=Math.min(left,x); right=Math.max(right,x);
      top=Math.min(top,y); bottom=Math.max(bottom,y);
      const cell=Math.floor(y*6/height)*10+Math.floor(x*10/width);
      if (grid[cell]<2) grid[cell]++;
      if (light>238) white++;
      peak=Math.max(peak,light);
      energy+=(light-25)/230;
      count++;
    }
    const size=width*height;
    const contrast=Math.sqrt(Math.max(0,square/size-(sum/size)**2));
    if (count<3 || white/size>.68 || contrast<.45 || peak<38) return null;
    const spread=grid.reduce((n,v)=>n+v,0)/120;
    const score=(Math.log1p(1200*energy/size)+1.6*spread+Math.min(1,contrast/24)+.6*peak/255)
      * (1-Math.min(.95,1.6*white/size))*Math.min(1,contrast/4);
    return {score,weak:peak<85 || energy/size<.0005 || spread<.045,
      x:left/width, y:top/height, width:(right-left+1)/width, height:(bottom-top+1)/height};
  }

  function waitForVideo(video,event,action) {
    return new Promise((resolve,reject) => {
      const ready=()=>finish(true), fail=()=>finish(false);
      const timer=setTimeout(fail,5000);
      function finish(ok) {
        clearTimeout(timer);
        video.removeEventListener(event,ready);
        video.removeEventListener('error',fail);
        if (ok) resolve(); else reject(Error('封面取帧失败'));
      }
      video.addEventListener(event,ready);
      video.addEventListener('error',fail);
      try { action(); } catch { fail(); }
    });
  }
  async function selectCover(blob) {
    // The uploader and the phone must never be seeked by background work.
    const video=el('video');
    video.muted=true;
    video.playsInline=true;
    video.preload='auto';
    const url=URL.createObjectURL(blob);
    try {
      await waitForVideo(video,'loadeddata',()=>{video.src=url;});
      const {duration, videoWidth:w, videoHeight:h}=video;
      if (!w || !h || !(duration>0 && Number.isFinite(duration))) throw Error('无法读取视频时长');
      const sample=el('canvas');
      sample.width=256;
      sample.height=Math.max(48,Math.min(192,Math.round(256*h/w)));
      const ctx=sample.getContext('2d',{willReadFrequently:true});
      let best;
      async function seek(time) {
        if (Math.abs(video.currentTime-time)<.00001 && !video.seeking) return;
        await waitForVideo(video,'seeked',()=>{video.currentTime=time;});
      }
      async function consider(time) {
        await seek(time);
        ctx.clearRect(0,0,sample.width,sample.height);
        ctx.drawImage(video,0,0,sample.width,sample.height);
        const frame=inspectFrame(ctx);
        if (frame && (!best || (best.weak !== frame.weak ? best.weak : frame.score>best.score))) best={...frame,time};
      }
      for (let i=0; i<20; i++) await consider(duration*(.05+.9*i/19));
      if (!best || best.weak) {
        const steps=Math.min(180,Math.max(48,Math.ceil(duration*30)));
        for (let i=0; i<steps; i++) await consider(duration*(i+.5)/steps);
      }
      if (!best || (best.weak && best.score<.35)) return null;
      await seek(best.time);
      // Trim only unused margins and keep at least half of each source dimension.
      // Both whole-pair and region cards use object-fit:contain on this same still.
      const cw=Math.min(1,Math.max(.5,best.width*1.12));
      const ch=Math.min(1,Math.max(.5,best.height*1.20));
      const x=best.x+(best.width-cw)/2;
      const y=best.y+(best.height-ch)/2;
      const canvas=el('canvas');
      const scale=Math.min(1,720/(w*cw),480/(h*ch));
      canvas.width=Math.max(1,Math.round(w*cw*scale));
      canvas.height=Math.max(1,Math.round(h*ch*scale));
      const output=canvas.getContext('2d');
      output.fillStyle='#0c0d14';
      output.fillRect(0,0,canvas.width,canvas.height);
      output.globalCompositeOperation='lighten';
      output.drawImage(video,x*w,y*h,cw*w,ch*h,0,0,canvas.width,canvas.height);
      return {poster:canvas.toDataURL('image/webp',.94),posterTime:best.time};
    } finally {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
    }
  }

  // Older uploads stored the preview's current frame. Keep clear artwork byte-for-byte.
  async function usablePoster(src) {
    if (!src?.startsWith('data:image/')) return false;
    const image = new Image();
    image.src = src;
    try {
      await image.decode();
      const sample = el('canvas');
      sample.width = 256;
      sample.height = Math.max(48,Math.min(192,Math.round(256*image.naturalHeight/image.naturalWidth)));
      const ctx = sample.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(image,0,0,sample.width,sample.height);
      return inspectFrame(ctx)?.weak === false;
    } catch { return false; }
  }

  // A copy shares the immutable clip ID. Queue only scans, never cached reads.
  function ensureCover(key) {
    if (covers.has(key)) return covers.get(key);
    const job = mediaStore('readonly',store=>store.get(key)).then(async data => {
      if (!data) return undefined;
      if (data.posterVersion >= posterVersion) return data.posterEmpty ? null : data.poster;
      if (await usablePoster(data.poster)) return data.poster;
      const scan = nextCover.then(()=>selectCover(data.video));
      nextCover = scan.catch(()=>{});
      const frame = await scan;
      // Record an empty scan separately. A decode error instead retries on the next visit.
      const result = frame ?? {posterEmpty:true};
      await mediaStore('readwrite',store=>{
        const request=store.get(key);
        request.onsuccess=()=>{
          const clip=request.result;
          if (clip && !(clip.posterVersion>=posterVersion)) store.put({...clip,...result,posterVersion},key);
        };
      }).catch(()=>{ covers.delete(key); }); // A full disk should not hide a usable frame.
      return frame?.poster ?? null;
    }).catch(()=>{ covers.delete(key); return undefined; });
    covers.set(key,job);
    return job;
  }
  function posterFor(id) {
    return ensureCover(prefix+id);
  }
  function restoreCovers() {
    for (const record of records) {
      for (const area of areas) {
        const item=record.pair[area];
        if (item.theme==='upload') posterFor(item.media.id);
      }
    }
  }
  function asset(id) {
    const key = prefix + id;
    if (!assets.has(key)) {
      assets.set(key,mediaStore('readonly',store => store.get(key)).then(data => {
        if (!data) throw Error('本地动效文件已失效，请重新上传');
        return {url:URL.createObjectURL(data.video)};
      }).catch(reason => { assets.delete(key); throw reason; }));
    }
    return assets.get(key);
  }
  async function importPair(value,slots) {
    reload();
    const name = motionName(importedMotionName(value));
    const reason = nameError(name);
    if (reason) throw Error(reason);
    const owner = prefix;
    const pair = {}, files = [];
    for (const area of areas) {
      const {file,video} = slots[area];
      if (!file || !video.videoWidth || !(video.duration > 0 && video.duration <= regionLimit)) {
        throw Error('请上传有效的顶部和底部动效。');
      }
      const id = crypto.randomUUID();
      pair[area] = {theme:'upload',media:{id,name:file.name,duration:video.duration},speed:1,strongStyle:false};
      files.push({key:owner+id, video:file.slice(0,file.size,file.type)});
    }
    try {
      await mediaStore('readwrite',store => {
        for (const {key,video} of files) store.add({video},key);
      });
    } catch {
      throw Error('视频保存失败，请检查浏览器存储权限和剩余空间。');
    }
    const result = owner === prefix ? writeRecord(null,name,pair,'upload') : '账号已切换，请重新保存。';
    if (typeof result === 'string') {
      await mediaStore('readwrite',store => { for (const file of files) store.delete(file.key); });
      throw Error(result);
    }
    for (const {key} of files) ensureCover(key);
    return result;
  }
  function showImported(record) {
    changeCards(() => applyUpload(record));
  }
  function applyUpload(record) {
    if (expand) renderSidebar();
    const applyImported = () => {
      reload();
      const saved = records.find(r => r.id === record.id);
      if (saved) choose(null,'page',saved);
      else toast('该动效已删除');
    };
    if (!dirty(current()) && !awaitingGeneration()) {
      applyImported();
      toast('已保存并应用「'+record.name+'」');
    } else {
      if (expand) revealPersonal(record.id);
      else openThemeLibrary('page','personal');
      toast('已保存到个人动效',applyImported);
    }
  }

  function tracks(d) {
    const same = d.selection.hero === d.selection.link;
    const twoVideos = areas.every(a => d.selection[a] !== 'snow');
    return Object.fromEntries(areas.map(area => {
      const theme = d.selection[area], settings = d.settings[theme], hero = area === 'hero';
      const item = {theme};
      if (theme === 'upload') {
        const media = d.media[area];
        if (!media?.id || !(media.duration > 0 && media.duration <= regionLimit)) throw Error('无效动效');
        item.media = media;
      }
      if (theme !== 'snow') item.speed = (!same && twoVideos ? d.mixed : settings).speed;
      if (theme !== 'koi') item.strongStyle = (same ? settings : d.mixed).strongStyle;
      if (d.regional[theme]) item.region = {...d.regional[theme][area]};
      if (theme === 'snow') {
        item.flakes = {color:settings.color, intensity:settings.intensity};
        item.path = d.snow[area];
        if (hero) item.rain = {heroSnowTime:d.snow.heroSnowTime,fallDensity:d.snow.fallDensity};
        else item.bank = d.snow.linkSnowEnabled;
      }
      if (theme === 'gold') {
        item.scale = d.goldScale[area];
        if (hero) item.text = settings.text;
      }
      if (theme === 'spark') { item.color = settings.color; item.path = d.spark[area]; }
      if (theme === 'koi') {
        const {fishShape,fishColor,left,right,paperColor} = d.koi;
        item.fish = {fishShape,fishColor};
        if (hero) item.paper = {left,right,paperColor};
      }
      if (hero && theme === 'celebration') item.caption = {...d.celebration};
      return [area,item];
    }));
  }

  function draft(pair) {
    const d = structuredClone(initial);
    for (const area of areas) {
      if (pair[area].theme !== 'upload') continue;
      d.settings.upload ??= {speed:1,strongStyle:false};
      d.media ??= {};
      d.media[area] = pair[area].media;
    }
    const same = pair.hero.theme === pair.link.theme;
    const twoVideos = areas.every(a => pair[a].theme !== 'snow');
    for (const area of areas) {
      const item = pair[area], theme = item.theme, settings = d.settings[theme];
      d.selection[area] = theme;
      if (theme !== 'snow') (!same && twoVideos ? d.mixed : settings).speed = item.speed;
      if (theme !== 'koi') (same ? settings : d.mixed).strongStyle = item.strongStyle;
      if (item.region) d.regional[theme][area] = {...item.region};
      if (theme === 'snow') {
        Object.assign(settings,item.flakes);
        d.snow[area] = item.path;
        if (area === 'hero') Object.assign(d.snow,item.rain);
        else d.snow.linkSnowEnabled = item.bank;
      }
      if (theme === 'gold') {
        d.goldScale[area] = item.scale;
        if (area === 'hero') settings.text = item.text;
      }
      if (theme === 'spark') { settings.color = item.color; d.spark[area] = item.path; }
      if (theme === 'koi') Object.assign(d.koi,item.fish,item.paper);
      if (item.caption) d.celebration = {...item.caption};
    }
    return d;
  }
  function sameTracks(a,b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length &&
      keys.every(key => Object.hasOwn(b,key) && sameTracks(a[key],b[key]));
  }
  const current = () => tracks(JSON.parse(captureMotionDraft()));
  const defaultsFor = (hero,link=hero) => {
    const d = {...initial,selection:{hero,link}};
    if (hero === 'upload' || link === 'upload') {
      d.settings = {...initial.settings,upload:{speed:1,strongStyle:false}};
      d.media = {hero:zones.hero.media,link:zones.link.media};
    }
    return tracks(d);
  };
  const baseline = pair => active?.pair ?? defaultsFor(pair.hero.theme,pair.link.theme);
  const shared = (pair,key) => ['speed','strongStyle','flakes','fish','color'].includes(key)
    && areas.every(area => Object.hasOwn(pair[area],key));

  // Shared values migrate when regions join or separate. Preserve the untouched
  // track, including speed, fish shape, colour and density, when joining.
  function replace(pair,area,next) {
    const result = {...pair,[area]:{...next}};
    for (const key of Object.keys(next)) {
      if (shared(result,key)) result[area][key] = result[other(area)][key];
    }
    return result;
  }
  function resetTarget(pair,part) {
    const base = baseline(pair);
    if (part !== 'shared-theme') return replace(pair,part,base[part]);
    const result = structuredClone(pair);
    for (const key of Object.keys(pair.hero)) {
      if (!shared(pair,key)) continue;
      const value = base.hero[key] ?? base.link[key] ?? defaultsFor(pair.hero.theme).hero[key];
      for (const area of areas) result[area][key] = value;
    }
    return result;
  }
  // The same theme can come from two different records. Never infer a save
  // target from visual similarity or attach a deleted record to an official card.
  function officialSource() {
    return !empty && !active && !detached && areas.every(area => sources[area] === null && zones[area].style !== 'upload');
  }
  function customPair(pair) {
    return !active && (!officialSource() || pair.hero.theme !== pair.link.theme);
  }
  function dirty(pair) {
    if (empty) return false;
    return customPair(pair) || invalidMotionInput()
      || !equal(pair,baseline(pair));
  }
  // Only whole-set cards represent a save target. Keep the saved artwork intact.
  const editingLabel = '编辑中';
  // The marker belongs to one saved revision and lasts until acknowledged.
  let recentSave, savedTag;
  function clearRecent() {
    savedTag?.remove();
    savedTag = recentSave = null;
  }
  function checkRecent() {
    if (!recentSave) return;
    if (!records.some(r => r.id === recentSave.id && r.updated === recentSave.updated)
      || records.some(r => r.updated > recentSave.updated)) clearRecent();
  }
  function findPersonalCard(container,id) {
    return [...container.querySelectorAll('[data-personal]')].find(b => b.dataset.personal === id);
  }
  function syncRecent(container,editing) {
    if (!recentSave) return;
    if (editing && active?.id === recentSave.id) return clearRecent();
    if (container !== (expand ? festivalLibrary : themeGallery)) return;
    if (savedTag && container.contains(savedTag)) return;
    const card = findPersonalCard(container,recentSave.id);
    if (!card) return;
    savedTag?.remove();
    savedTag = el('span','motion-saved-tag','刚保存');
    card.querySelector('.theme-gallery-art').append(savedTag);
  }
  function markSaved({id,updated}) {
    recentSave = {id,updated};
    if (expand || (themeLibrary.open && scope === 'page'))
      syncRecent(expand ? festivalLibrary : themeGallery,dirty(current()) || awaitingGeneration());
  }
  function viewSaved(record) {
    const target = records.find(r => r.id === record.id);
    if (!target) return toast('该动效已删除');
    // Viewing never selects a card or reapplies settings over the current edit.
    if (expand) {
      if (!festivalLibrary.clientHeight) selectMobilePanel(mobilePanelButtons.find(button => button.dataset.mobilePanelTarget === 'library'));
      revealPersonal(target.id,true);
    } else {
      openThemeLibrary('page','personal');
      positionPicker(target.id);
    }
  }
  function syncEditingTag(container,editing) {
    syncRecent(container,editing);
    const previous = container.querySelector('.motion-editing-tag');
    const card = editing && container.querySelector('.theme-gallery-card[aria-pressed="true"]');
    if (previous) {
      const owner = previous.closest('button');
      if (owner === card) return;
      owner.removeAttribute('aria-description');
      previous.remove();
    }
    if (!card) return;
    const tag = el('span','motion-editing-tag',editingLabel);
    tag.setAttribute('aria-hidden','true');
    card.setAttribute('aria-description',editingLabel);
    card.querySelector('.theme-gallery-art').append(tag);
  }
  function sync() {
    const pair = current(), changed = !!dirty(pair);
    const blocked = awaitingGeneration() || !!invalidMotionInput();
    save.textContent = active ? (changed || blocked ? '保存改动' : '已保存') : '保存动效';
    save.disabled = !changed || blocked;
    save.title = invalidMotionInput() ? '请先修正顶部文字' : blocked ? '请先生成自定义文字' : '';
    const editing = changed || blocked;
    syncEditingTag(expand ? festivalLibrary : pageThemeCurrent,editing);
    if (themeLibrary.open && scope === 'page') syncEditingTag(themeGallery,editing);
    saveAs.hidden = !active || !changed;
    saveAs.disabled = save.disabled;
    for (const [part,button] of resetButtons) {
      const tip = active ? '恢复至上次保存' : '恢复默认';
      button.hidden = active ? equal(pair,resetTarget(pair,part)) && !(part === 'hero' && (invalidHeroText !== null || pendingHeroText !== null))
        : !sectionChanges(part);
      button.querySelector('.zone-reset-tip').textContent = tip;
      button.setAttribute('aria-label',(areaNames[part] || '整体效果')+tip);
    }
  }
  function apply(pair,part='page',play=true) {
    const top = configurationContent.scrollTop;
    const finish = beforeThemeChange();
    const anchor = part === 'page' ? null : themeAnchor ?? pinHeading(part);
    if (!anchor) clearHeadingSpace();
    if (part === 'hero' || part === 'page') invalidHeroText = pendingHeroText = null;
    restoreMotionDraft(draft(pair),part === 'shared-theme' ? mode : part,play);
    if (anchor) anchor(); else alignEditor(top);
    finish();
    if (expand && part === 'page' && mobileConfigurationButton.getClientRects().length)
      selectMobilePanel(mobileConfigurationButton);
  }
  function reset(part) {
    if (!active) return false;
    themeAnchor = null;
    const target = resetTarget(current(),part);
    if (part !== 'shared-theme') selectSource(part,active);
    apply(target,part);
    return true;
  }
  // One entry per named motion. A draft never calls writeRecord.
  // Keep revisions independent from placement. A copy gets a key between its
  // neighbours without rewriting any other records or their draft references.
  const orderKey = row => row.order ?? String(row.updated).padStart(16,'0');
  function copyOrder(index) {
    const base = orderKey(records[index]);
    const upper = index ? orderKey(records[index-1]) : '';
    const zeros = upper.startsWith(base) ? upper.length-base.length : 0;
    return base+'0'.repeat(zeros)+'1';
  }
  function list() {
    const result = [];
    for (let i=0; i<localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      try {
        const record = JSON.parse(localStorage.getItem(key));
        if (key === prefix + record.id && typeof record.name === 'string' &&
            areas.every(a => Object.hasOwn(themes,record.pair[a].theme)) &&
            sameTracks(tracks(draft(record.pair)),record.pair)) result.push(record);
      } catch { /* Leave an incompatible entry untouched. */ }
    }
    return result.sort((a,b) => {
      const x = orderKey(a), y = orderKey(b);
      return x === y ? b.updated-a.updated : x > y ? -1 : 1;
    });
  }
  function reload() {
    try { records = list(); } catch { records = []; }
    checkRecent();
    restoreCovers();
  }
  // Limit committed names only. Leave composing text and pasted input intact.
  const nameSegments = Intl.Segmenter && new Intl.Segmenter('zh', {granularity:'grapheme'});
  function motionName(value,suffix='') {
    const text = value.trim();
    let name = '', remaining = 20 - suffix.length;
    for (const part of nameSegments ? nameSegments.segment(text) : text) {
      if (remaining-- <= 0) break;
      name += part.segment ?? part;
    }
    return name.trimEnd() + suffix;
  }
  function nameError(name,id) {
    if (!name) return '请输入动效名称';
    return records.some(r => r.id !== id && r.name === name) ? '名称已存在，请换个名称' : '';
  }
  function copyName(label) {
    // Collapse legacy chains too, including a separator left by the old 20-character cut.
    const base = label.replace(/(?:(?:\s+[-–—])+\s+副本(?: \d+)?)+$/u,'');
    return suggest(base || label,' - 副本');
  }
  function suggest(label,suffix='') {
    let n=1, candidate;
    do {
      const end = suffix ? suffix + (n === 1 ? '' : ' ' + n) : ' ' + String(n).padStart(2,'0');
      candidate = motionName(label,end);
      n++;
    } while (nameError(candidate));
    return candidate;
  }
  const conflict = Symbol('motion-conflict');
  function writeRecord(old,name,pair,action='save',copyFrom=null) {
    const id = old?.id ?? crypto.randomUUID();
    let next;
    try {
      records = list();
      const stored = records.find(r => r.id === id);
      if (old && !equal(old,stored)) {
        if (action === 'save' && pair) return conflict;
        return '该动效已在其他页面更改，请重新选择';
      }
      if (pair) {
        const reason = nameError(name,id);
        if (reason) return reason;
        // Draft references and list order use the content timestamp. A rename changes neither.
        const rename = action === 'rename';
        const index = copyFrom ? records.findIndex(row => row.id === copyFrom) : 0;
        if (index < 0) return '该动效已删除，请重新选择';
        const latest = records.reduce((time,row) => Math.max(time,row.updated),0);
        next = {id,name,pair,updated:rename ? stored.updated : Math.max(Date.now(),latest+1)};
        const origin = copyFrom ? records[index].sourceTheme : old ? stored.sourceTheme
          : action === 'upload' ? null : sourceTheme;
        if (origin) next.sourceTheme = origin;
        if (rename && stored.order) next.order = stored.order;
        if (copyFrom) next.order = copyOrder(index);
        localStorage.setItem(prefix+id,JSON.stringify(next));
        if (rename) {
          records[records.indexOf(stored)] = next;
          old.name = name;
          if (active?.id === id) active.name = name;
          return next;
        }
        records.splice(index,0,next);
      } else localStorage.removeItem(prefix+id);
      records = records.filter(r => r === next || r.id !== id);
    } catch { return '无法写入浏览器存储，请检查剩余空间和存储权限'; }
    // A failed save, canceled confirmation or rename leaves the badge alone.
    if (recentSave && ((next && action !== 'rename') || (!next && recentSave.id === id))) clearRecent();
    if (old && old.id === active?.id) { active = next ?? null; detached = !next; }
    return next ?? true;
  }

  let toastTimer;
  function toast(message,action,info=false,{label='立即应用',duration=action ? 6000 : 2000}={}) {
    const notice = byId('motion-toast');
    (themeLibrary.open ? themeLibrary : document.body).append(notice);
    notice.children[1].textContent = message;
    notice.toggleAttribute('data-info',info);
    notice.querySelector('button')?.remove();
    notice.toggleAttribute('data-action',!!action);
    if (action) {
      const button = el('button','text-button workbench-text-action',label);
      button.type = 'button';
      button.onclick = () => {
        notice.hidden = true;
        action();
      };
      notice.append(button);
    }
    notice.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { notice.hidden = true; },duration);
  }
  themeLibrary.addEventListener('close',() => {
    const notice = byId('motion-toast');
    if (themeLibrary.contains(notice)) notice.hidden = true;
  });
  function refresh() {
    cancelThumbnailPreviews();
    if (expand) renderLibrary();
    if (themeLibrary.open) renderPicker();
    showThemeState();
    syncResets();
  }
  function commit(name,old,continuation) {
    if (awaitingGeneration()) return '请先生成自定义文字';
    if (invalidMotionInput()) return '请先修正动效中的输入内容';
    const result = writeRecord(old,name,current());
    if (result === conflict) {
      requestSave(true,continuation,'原动效已在其他页面更新。另存副本可保留两个版本。',true);
      return;
    }
    if (typeof result === 'string') return result;
    switchOrigin = null;
    active = result;
    sourceTheme = result.sourceTheme ?? null;
    selectSource('page',result);
    detached = false;
    tab = 'personal';
    if (modal.open) modal.close();
    changeCards(() => {
      refresh();
      if (expand && !continuation) revealPersonal(result.id,true);
    });
    continuation?.(result);
    markSaved(result);
    toast('「'+result.name+'」已保存到个人动效',() => viewSaved(result),false,{label:'查看',duration:5000});
  }
  function confirmAction({title,description='',label,secondary='取消',name,submit,skip,danger=false}) {
    byId('motion-confirm-title').textContent = title;
    const desc = byId('motion-description');
    desc.textContent = description;
    desc.hidden = !description;
    nameInput.hidden = nameInput.disabled = name === undefined;
    nameInput.value = name ?? '';
    error.textContent = '';
    nameInput.removeAttribute('aria-invalid');
    nameInput.oninput = () => {
      error.textContent = '';
      nameInput.removeAttribute('aria-invalid');
    };
    accept.toggleAttribute('data-danger',danger);
    accept.textContent = label;
    accept.disabled = false;
    decline.textContent = secondary;
    decline.onclick = () => { modal.close(); skip?.(); };
    byId('motion-confirm-form').onsubmit = event => {
      event.preventDefault();
      if (accept.disabled) return;
      nameInput.value = motionName(nameInput.value);
      const reason = submit(nameInput.value);
      if (reason) {
        error.textContent = reason;
        if (!nameInput.hidden) {
          nameInput.setAttribute('aria-invalid','true');
          nameInput.focus();
        }
      }
    };
    if (!modal.open) modal.showModal();
    if (!nameInput.hidden) { nameInput.focus(); nameInput.select(); }
    else if (!skip) decline.focus();
  }
  function requestSave(asCopy=false,go,description,conflicted=false,part='page') {
    const invalid = invalidMotionInput();
    if (invalid || awaitingGeneration()) {
      if (!go) return focusMotionText();
      const text = invalid ? '输入的文字' : '未生成的文字';
      return confirmAction({
        title:invalid ? '请先修改顶部文字' : '自定义文字尚未生成',
        description:part === 'link'
          ? '切换将丢失底部动效的修改，顶部文字会保留。'
          : '切换将丢失'+text+'和'+(part === 'hero' ? '顶部动效的修改。' : '未保存的修改。'),
        label:'继续编辑', secondary:'放弃并切换', skip:go,
        submit() {
          modal.close();
          if (themeLibrary.open) themeLibrary.close();
          focusMotionText();
        },
      });
    }
    // Keep the exact revision being edited, even if the picker is showing official cards.
    if (active && !asCopy) {
      const original = active;
      const update = () => commit(original.name,original,go);
      if (go) {
        confirmAction({
          title:'保存对「'+original.name+'」的修改？',description,
          label:'保存并切换',secondary:'直接切换',skip:go,submit:update,
        });
      } else {
        const reason = update();
        if (reason) report(reason);
      }
      return;
    }
    reload();
    const {hero,link} = current();
    const label = themes[hero.theme].label + (hero.theme === link.theme ? '' : ' + '+themes[link.theme].label);
    let title = go ? '新建个人动效？' : '新建个人动效';
    let action = go ? '新建并切换' : '新建';
    if (conflicted) {
      title = '另存到个人动效？';
      action = go ? '另存并切换' : saveAs.textContent;
    } else if (asCopy && active) {
      title = '将「'+active.name+'」另存为副本';
      action = '保存副本';
    }
    confirmAction({
      title, description, label:action,
      name:active ? copyName(active.name) : suggest(label),
      secondary:go ? '直接切换' : '取消',
      skip:go, submit:name => commit(name,null,go),
    });
  }
  function report(message) {
    const target = byId('motion-library-error');
    (themeLibrary.open ? themeLibrary.querySelector('.theme-library-results') : save.parentElement).prepend(target);
    target.textContent = message;
    clearTimeout(target.timer);
    target.timer = setTimeout(() => { target.textContent = ''; },4500);
  }
  save.onclick = () => requestSave();
  saveAs.onclick = () => requestSave(true);
  byId('motion-confirm-close').onclick = () => modal.close();
  // A one-area switch after saving starts a separate working copy. Allow a
  // direct return to that exact revision only while the new pair is untouched.
  let switchOrigin;
  // The save target is the whole motion. For browsing one region compare
  // with the source actually picked there, including a personal preset.
  function losesRegionEdits(pair,part,next) {
    if (part === 'hero' && (invalidHeroText !== null || awaitingGeneration())) return true;
    const source = sources[part];
    const original = source === null ? defaultsFor(pair[part].theme)[part]
      : (active?.id === source ? active : records.find(r => r.id === source))?.pair[part];
    if (!original) return true;
    return Object.keys(pair[part]).some(key => !sameTracks(pair[part][key],original[key])
      && !(shared(pair,key) && sameTracks(pair[other(part)][key],next[other(part)][key])));
  }
  function choose(theme,part,record=null) {
    const pair = current(), whole = part === 'page';
    if (empty && !whole) return;
    if (whole && !record && !available(theme)) return;
    const region = whole ? null : replace(pair,part,record ? record.pair[part] : defaultsFor(theme)[part]);
    const unchanged = !whole && sameTracks(region[part],pair[part]);
    const repeat = whole ? (record ? active?.id === record.id && equal(record,active)
      : !active && !detached && areas.every(a => sources[a] === null && pair[a].theme === theme))
      : unchanged || (record ? sources[part] === record.id && pair[part].theme === record.pair[part].theme
        : sources[part] === null && pair[part].theme === theme);
    if (!empty && repeat) {
      if (whole && recentSave && record?.id === recentSave.id) clearRecent();
      // Identical frames can belong to different motions. Keep edits and persist the pick.
      if (!whole && sources[part] !== (record?.id ?? null)) {
        selectSource(part,record);
        showThemeState();
        syncResets();
      }
      if (themeLibrary.open) themeLibrary.close();
      switchPreview(part);
      if (expand && mobileConfigurationButton.getClientRects().length) selectMobilePanel(mobileConfigurationButton);
      return;
    }
    const next = whole ? record?.pair ?? defaultsFor(theme)
      : region;
    function go(saved) {
      // A direct save leaves the saved card active. Save-and-switch marks it
      // after navigation, so browsing other themes keeps the marker intact.
      if (whole && recentSave && (active?.id === recentSave.id || record?.id === recentSave.id)) clearRecent();
      switchOrigin = null;
      selectSource(part,record);
      if (whole) {
        if (empty) setEmpty(false);
        sourceTheme = record ? record.sourceTheme ?? null : theme;
      }
      if (whole || saved) {
        active = whole ? record : null;
        detached = false;
        tab = active ? 'personal' : 'official';
      }
      if (themeLibrary.open) themeLibrary.close();
      apply(next,part);
      if (!whole && saved) switchOrigin = {id:saved.id,updated:saved.updated,pair:current()};
      if (whole && expand && record) revealPersonal(record.id);
    }
    // Editing the other half is safe. Ask only if the replaced area loses edits.
    const loss = whole ? dirty(pair) || awaitingGeneration() : losesRegionEdits(pair,part,next);
    const returning = whole && record && !active && switchOrigin?.id === record.id
      && switchOrigin.updated === record.updated && sameTracks(pair,switchOrigin.pair)
      && !invalidMotionInput() && !awaitingGeneration();
    if (empty || !loss || returning) return go();
    const detail = whole ? '直接切换将丢失本次修改。'
      : '直接切换将丢失对'+areaNames[part]+'的修改。';
    requestSave(false,go,detail,false,part);
  }
  function returnToOfficial(record,play=true) {
    const theme = fallbackTheme(record);
    active = switchOrigin = pendingCard = null;
    detached = false;
    sourceTheme = theme;
    selectSource('page',null);
    tab = 'official';
    setEmpty(!theme);
    // Clear the deleted tracks even when there is no playable replacement.
    apply(theme ? defaultsFor(theme) : tracks(initial),'page',!!theme && play);
    refresh();
    if (expand && theme) {
      pendingCard = {theme,smooth:play};
      revealPending();
    }
  }
  function remove(record) {
    const selected = active?.id === record.id;
    const unsaved = selected && (dirty(current()) || awaitingGeneration() || pendingHeroText !== null);
    confirmAction({title:'删除该动效？',
      description:'删除后将无法恢复「'+record.name+'」。'+(unsaved ? '当前未保存的修改也会丢失。' : ''),
      label:'删除',danger:true,submit() {
        const wasActive = active?.id === record.id;
        const result = writeRecord(record);
        if (typeof result === 'string') return result;
        checkSources();
        modal.close();
        if (wasActive) returnToOfficial(record);
        else changeCards(refresh);
        toast('已删除');
      }});
  }

  function renameField(tile,record) {
    const field = el('input','workbench-card-copy');
    field.type = 'text';
    field.setAttribute('aria-label','重命名个人动效');
    field.title = '单击重命名';
    field.readOnly = true;
    field.value = record.name;
    const hint = el('span','form-message');
    hint.dataset.error = '';
    hint.setAttribute('role','alert');
    let clearTimer;
    function feedback(message='') {
      clearTimeout(clearTimer);
      hint.textContent = message;
      if (message) field.setAttribute('aria-invalid','true');
      else field.removeAttribute('aria-invalid');
    }
    function edit() {
      feedback();
      cancelThumbnailPreviews();
      field.readOnly = false;
      field.focus({preventScroll:true});
      field.select();
    }
    function end(cancel=false,blur=false) {
      if (field.readOnly) return;
      const previousName = record.name;
      const name = motionName(field.value);
      let message = '';
      if (!cancel && name && name !== record.name) {
        const result = writeRecord(record,name,record.pair,'rename');
        if (typeof result === 'string') {
          message = result;
          if (!blur) {
            field.value = name;
            feedback(message);
            return;
          }
        } else {
          if (active?.id === record.id) sync();
          // Replacing the gallery during blur removes the target of the pending click.
          for (const card of document.querySelectorAll('[data-personal]')) {
            if (card.dataset.personal !== result.id) continue;
            card.setAttribute('aria-label','应用个人动效「'+name+'」');
            card.querySelector('.workbench-option-caption').textContent = name;
            card.parentElement.querySelector('.motion-more')?.setAttribute('aria-label',name+'，更多操作');
          }
        }
      }
      const renamed = previousName !== record.name;
      field.value = record.name;
      field.readOnly = true;
      if (renamed && !cancel && !message && !reducedMotion.matches && field.animate) {
        field.animate({opacity:[.68,1]},{duration:140,easing:'ease-out'});
      }
      feedback(message);
      retryLibrary();
      if (message) clearTimer = setTimeout(() => feedback(),3000);
    }
    field.onclick = () => {
      if (field.readOnly) edit();
    };
    field.onblur = () => end(false,true);
    field.oninput = event => {
      const name = field.value.trim();
      const reason = !name || event.isComposing ? '' : nameError(name,record.id);
      feedback(reason);
    };
    field.onkeydown = event => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Enter' || event.key === 'F2') {
        event.preventDefault();
        if (field.readOnly) edit(); else end();
      } else if (event.key === 'Escape' && !field.readOnly) {
        event.preventDefault(); event.stopPropagation(); end(true);
      }
    };
    const wrap = el('div','personal-caption');
    wrap.append(field,hint);
    tile.append(wrap);
    return edit;
  }
  const menu = byId('motion-menu');
  let menuTrigger, closeTimer;
  function keepMenu() {
    clearTimeout(closeTimer);
  }
  function closeMenu() {
    keepMenu();
    if (menu.matches(':popover-open')) menu.hidePopover();
  }
  function leaveMenu(event) {
    if (event.pointerType === 'touch') return;
    keepMenu();
    closeTimer = setTimeout(closeMenu,150);
  }
  menu.addEventListener('beforetoggle',event => {
    if (event.newState !== 'closed') return;
    keepMenu();
    menuTrigger?.setAttribute('aria-expanded','false');
    menuTrigger = null;
  });
  menu.addEventListener('pointerenter',keepMenu);
  menu.addEventListener('pointerleave',leaveMenu);
  menu.addEventListener('keydown',keepMenu);
  document.addEventListener('pointerover',event => {
    if (!menuTrigger || event.pointerType === 'touch') return;
    const tile = event.target.closest('.theme-preview-tile');
    if (tile && tile !== menu.parentElement) closeMenu();
  });
  function more(tile,record,edit) {
    const button = el('button','text-button motion-more');
    const icon = el('img');
    icon.src = './brandgo-assets/more_b.svg?v=personal-1228-9';
    icon.alt = '';
    icon.draggable = false;
    button.append(icon);
    button.type = 'button';
    button.setAttribute('aria-label',record.name+'，更多操作');
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-controls',menu.id);
    // Declare the invoker so native light-dismiss won't close and re-open on a second click.
    button.popoverTargetElement = menu;
    button.onpointerenter = keepMenu;
    button.onpointerleave = event => { if (menuTrigger === button) leaveMenu(event); };
    button.onclick = event => {
      event.preventDefault();
      const toggleOff = menuTrigger === button && menu.matches(':popover-open');
      closeMenu();
      if (toggleOff) return;
      cancelThumbnailPreviews();
      tile.append(menu);
      menuTrigger = button;
      menu.showPopover({source:button});
      button.setAttribute('aria-expanded','true');
      const rect = button.getBoundingClientRect();
      menu.style.left = Math.max(0,rect.right-menu.offsetWidth)+'px';
      menu.style.top = (rect.bottom+menu.offsetHeight+4 > innerHeight ? rect.top-menu.offsetHeight-4 : rect.bottom+4)+'px';
      menu.onclick = event => {
        const action = event.target.closest('button')?.value;
        if (!action) return;
        closeMenu();
        if (action === 'rename') return edit();
        if (action === 'delete') return remove(record);
        reload();
        const result = writeRecord(null,copyName(record.name),structuredClone(record.pair),'copy',record.id);
        if (typeof result === 'string') return report(result);
        changeCards(() => {
          // A menu copy only changes the list. Keep the editor and quick slot intact.
          cancelThumbnailPreviews();
          for (const canvas of tile.querySelectorAll('canvas')) {
            const key = posterKeys.get(canvas);
            if (key) sharePoster(key,canvas);
          }
          if (expand) renderSidebar();
          else renderPicker();
        },record.id);
        const list = expand ? personalGrid : themeGallery;
        const copy = [...list.querySelectorAll('[data-personal]')].find(card => card.dataset.personal === result.id);
        // Keyboard activation and reduced motion can also start at the viewport edge.
        if (copy && !moving.has(copy.parentElement)) {
          const pane = expand ? festivalLibrary : themeLibraryResults;
          const box = copy.getBoundingClientRect(), view = pane.getBoundingClientRect();
          if (box.top < view.top) pane.scrollTop += box.top-view.top-4;
          else if (box.bottom > view.bottom) pane.scrollTop += box.bottom-view.bottom+4;
        }
        copy?.parentElement.querySelector('.personal-caption input')?.click();
        toast('已创建副本');
      };
      menu.querySelector('button').focus({preventScroll:true});
    };
    tile.append(button);
  }
  for (const pane of [festivalLibrary,themeLibraryResults,window]) {
    pane.addEventListener('scroll',closeMenu,{passive:true});
  }
  // Keep untouched canvases, decoded posters and input nodes alive across list edits.
  const cardRecords = new WeakMap();
  function personalTiles(grid,part='page',items=records,quick=false) {
    const existing = new Map();
    for (const tile of grid.children) {
      const info = cardRecords.get(tile);
      if (info?.part === part) existing.set(info.record.id,tile);
    }
    return items.map(record => {
      const tile = existing.get(record.id);
      const previous = tile && cardRecords.get(tile).record;
      if (!previous || previous.updated !== record.updated || !sameTracks(previous.pair,record.pair)) {
        return personalCard(record,quick,part);
      }
      const caption = tile.querySelector('.workbench-option-caption');
      if (caption.textContent !== record.name) {
        previous.name = record.name;
        caption.textContent = record.name;
        tile.firstElementChild.setAttribute('aria-label','应用个人动效「'+record.name+'」'+(part === 'page' ? '' : '的'+areaNames[part]));
        const field = tile.querySelector('.personal-caption input');
        if (field) field.value = record.name;
        tile.querySelector('.motion-more')?.setAttribute('aria-label',record.name+'，更多操作');
      }
      const selected = part === 'page' ? active?.id : sources[part];
      const pressed = String(record.id === selected);
      if (tile.firstElementChild.getAttribute('aria-pressed') !== pressed) tile.firstElementChild.setAttribute('aria-pressed',pressed);
      return tile;
    });
  }
  function placeTiles(grid,tiles) {
    const keep = new Set(tiles);
    for (const child of [...grid.children]) if (!keep.has(child)) child.remove();
    tiles.forEach((tile,i) => {
      if (tile !== grid.children[i]) grid.insertBefore(tile,grid.children[i] ?? null);
    });
  }

  // Read visual positions before interrupting an in-flight move, then animate only
  // visible changes. No grid dimensions or scroll offsets are animated per frame.
  const moving = new Map();
  const settle = 'cubic-bezier(.32,.04,.18,1)';
  function stopMoves(grid) {
    for (const [node,move] of moving) if (!grid || move.grid === grid) move.stop();
  }
  function playMove(grid,node,frames,duration,delay=0,overlay=null,easing=settle) {
    node.dataset.cardMoving = '';
    const animation = node.animate(frames,{duration,delay,fill:overlay ? 'both' : 'backwards',easing});
    function finish() {
      if (moving.get(node)?.animation !== animation) return;
      moving.delete(node);
      delete node.dataset.cardMoving;
      overlay?.remove();
    }
    moving.set(node,{grid,animation,stop(){ animation.cancel(); finish(); }});
    animation.oncancel = animation.onfinish = finish;
  }
  reducedMotion.addEventListener('change',event => { if (event.matches) stopMoves(); });
  window.addEventListener('festival-hide',() => stopMoves());
  function positions(grid) {
    const result = new Map();
    for (const tile of grid.children) {
      const info = cardRecords.get(tile);
      if (info) result.set(info.record.id,{tile,rect:tile.getBoundingClientRect(),
        clip:moving.has(tile) ? getComputedStyle(tile).clipPath : null,
        opacity:moving.has(tile) ? Number(getComputedStyle(tile).opacity) : 1});
    }
    return result;
  }
  function foldedCard(grid,fraction) {
    if (grid === themeGallery) return 'inset(0 100% 0 0 round 12px)';
    const anchor = 100*fraction;
    return 'inset('+anchor+'% 0 '+(100-anchor)+'% 0 round 16px)';
  }
  function depart(grid,pane,viewport,{tile,rect,opacity,clip},fold,duration,windowSize,easing) {
    // Reuse the actual frame, since cloning a canvas would give a blank image.
    const layer = el('div',grid.className+' motion-departure');
    if (grid === personalGrid) layer.dataset.motionCardStyle = 'b';
    layer.inert = true;
    layer.setAttribute('aria-hidden','true');
    layer.style.top = pane.scrollTop+'px';
    tile.firstElementChild.removeAttribute('data-personal');
    tile.firstElementChild.removeAttribute('data-region-source');
    if (tile.contains(menu)) document.body.append(menu);
    Object.assign(tile.style,{position:'absolute',left:rect.left-viewport.left+'px',
      top:rect.top-viewport.top+'px',width:rect.width+'px',height:rect.height+'px'});
    layer.append(tile);
    pane.append(layer);
    // The outgoing surface stays in the original screen-space slot. Only
    // its mask and scale change, even if the scroll container was clamped.
    const transformOrigin = '50% '+fold*100+'%';
    const end = {opacity:0,transformOrigin,transform:'scale(.94)',clipPath:foldedCard(grid,fold)};
    const frames = [{opacity,transformOrigin,transform:'scale(1)',clipPath:clip && clip !== 'none' ? clip : 'inset(0 round 12px)'}];
    if (windowSize < 1) frames.push({...end,offset:windowSize});
    frames.push(end);
    playMove(grid,tile,frames,duration,0,layer,easing);
  }
  function cardStill(tile) {
    const still = tile.cloneNode(true);
    still.querySelectorAll('svg,video,.motion-more,#motion-menu').forEach(node => node.remove());
    still.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    still.firstElementChild.removeAttribute('data-personal');
    still.firstElementChild.removeAttribute('data-region-source');
    if (still.firstElementChild.getAttribute('aria-pressed') === 'true') {
      still.firstElementChild.style.borderColor = 'var(--festival-active-color)';
      still.firstElementChild.style.background = 'var(--option-card-selected-surface)';
    }
    still.firstElementChild.removeAttribute('aria-pressed');
    const originals = tile.querySelectorAll('canvas');
    still.querySelectorAll('canvas').forEach((canvas,i) => {
      if (canvas.previousElementSibling?.hidden) canvas.getContext('2d').drawImage(originals[i],0,0);
    });
    still.inert = true;
    still.setAttribute('aria-hidden','true');
    return still;
  }
  // Cross-fade the previous slot over its final content. Only the deleted
  // surface scales. No row travel, including at a wrap or a scroll limit.
  function fadeDeletedSlots(before,after,pane,viewport) {
    const duration = 180;
    const layer = el('div',themeGallery.className+' motion-departure');
    layer.inert = true;
    layer.setAttribute('aria-hidden','true');
    layer.style.top = pane.scrollTop+'px';
    const visible = rect => rect.bottom > viewport.top && rect.top < viewport.bottom;
    const stationary = (a,b) => a && b && Math.abs(a.left-b.left)+Math.abs(a.top-b.top) < .5;
    for (const [id,{tile,rect,opacity}] of before) {
      const next = after.get(id);
      if (!visible(rect) || stationary(rect,next?.rect)) continue;
      // Reuse the deleted card (including its live canvas and SVG filters).
      // Survivors are already in their final slots under the old surface.
      const still = next ? cardStill(tile) : tile;
      if (!next) {
        still.firstElementChild.removeAttribute('data-personal');
        still.firstElementChild.removeAttribute('data-region-source');
        if (still.contains(menu)) document.body.append(menu);
      }
      Object.assign(still.style,{position:'absolute',left:rect.left-viewport.left+'px',
        top:rect.top-viewport.top+'px',width:rect.width+'px',height:rect.height+'px',
        opacity:String(opacity),transformOrigin:'center'});
      layer.append(still);
    }
    if (layer.childElementCount) {
      pane.append(layer);
      for (const node of layer.children) {
        if (cardRecords.has(node)) playMove(themeGallery,node,
          [{transform:'scale(1)'},{transform:'scale(.96)'}],duration,0,node,'ease-in');
        const caption = node.querySelector('.personal-caption');
        if (caption) {
          caption.style.opacity = '0';
          playMove(themeGallery,caption,[{opacity:1},{opacity:0}],80);
        }
      }
      playMove(themeGallery,layer,[{opacity:1},{opacity:0}],duration,0,layer,'ease-in-out');
    }
    // Prevent two titles from being readable at once. The new opaque
    // card under the fading surface keeps similar covers from flashing.
    for (const [id,{tile,rect}] of after) {
      if (!visible(rect) || stationary(before.get(id)?.rect,rect)) continue;
      const label = tile.querySelector('.personal-caption');
      if (label) playMove(themeGallery,label,[{opacity:0},{opacity:1}],100,80);
    }
    const empty = themeGallery.querySelector('.motion-empty');
    if (empty) playMove(themeGallery,empty,[{opacity:0},{opacity:1}],110,70);
  }
  // At a line break, carry the outgoing still to the edge of the row as the
  // live card enters the next row. Both follow the same curve as their peers.
  function leaveRow(grid,tile,rect,dx,dy,step,duration) {
    const still = cardStill(tile);
    still.classList.add('motion-row-edge');
    Object.assign(still.style,{position:'absolute',left:rect.left+dx+'px',top:rect.top+dy+'px',
      width:rect.width+'px',height:rect.height+'px'});
    grid.append(still);
    playMove(grid,still,[{transform:'translateX(0)'},{transform:'translateX('+step+'px)'}],duration,0,still);
  }
  // A copy near the top may have less than half a slot available above it.
  // Undo that exact adjustment only if the same gap is closed without scrolling.
  let copyAnchor;
  function anchorSidebar(before,start,view,copyFrom) {
    const previous = copyAnchor;
    copyAnchor = null;
    const ids = new Set(records.map(row => row.id));
    const change = ids.size-before.size;
    if (Math.abs(change) !== 1) return;
    const adding = change > 0;
    const rows = [...before.keys()];
    const index = adding ? [...ids].findIndex(id => !before.has(id)) : rows.findIndex(id => !ids.has(id));
    // A new first item may already be scrolling into view after Save.
    if (index < 0 || index >= rows.length || !ids.size || (adding && index === 0 && !copyFrom)) return;
    const box = before.get(rows[index]).rect;
    const gap = parseFloat(getComputedStyle(personalGrid).rowGap) || 0;
    const stride = personalGrid.firstElementChild.getBoundingClientRect().height + gap;
    const fraction = index === 0 ? 0 : !adding && index === rows.length-1 ? 1 : .5;
    let target = start + change*stride*fraction;
    if (adding && copyFrom) {
      // Keep the name visible for local edits without following another tab's focus.
      target = Math.min(target,start+box.top-view.top-4);
    } else if (!adding && previous?.tile === before.get(rows[index]).tile &&
               Math.abs(previous.end-start) < 1 && Math.abs(previous.stride-stride) < 1) {
      target = previous.start;
    } else if (box.bottom <= view.top) {
      target = start + change*stride;
    } else if (box.top >= view.bottom) {
      target = start;
    }
    // Let the browser clamp to the real list height. Never extend the list
    // to accommodate an animation, even for a single frame.
    festivalLibrary.scrollTop = target;
    if (adding && copyFrom && target < start + stride*fraction) {
      copyAnchor = {tile:personalGrid.children[index],start,end:festivalLibrary.scrollTop,stride};
    }
  }
  // A card's position in the list determines the fold. Viewport constraints
  // affect the timing of the neighbours, never the origin of the mask.
  function foldAt(slots,id) {
    if (slots.keys().next().value === id) return 0;
    return [...slots.keys()].at(-1) === id ? 1 : .5;
  }
  function changeCards(update,copyFrom) {
    if (document.hidden || reducedMotion.matches || !Element.prototype.animate) return update();
    const grid = themeLibrary.open && tab === 'personal' ? themeGallery : expand ? personalGrid : pageThemeCurrent;
    const quick = grid === pageThemeCurrent;
    const pane = grid === themeGallery ? themeLibraryResults : quick ? pageThemeCurrent : festivalLibrary;
    // During the dialog's own fade-in the previous grid is not yet visible.
    // Let that transition reveal the updated layout without a second entrance.
    if (!pane.clientHeight || (grid === themeGallery && Number(getComputedStyle(themeLibrary).opacity) < .65)) {
      return update();
    }
    const before = positions(grid);
    const startScroll = pane.scrollTop;
    const lastHeading = grid === personalGrid && before.size === 1 && !records.length
      ? personalGroup.firstElementChild.getBoundingClientRect() : null;
    const group = grid === personalGrid ? personalGroup : grid;
    const offset = moving.has(group) ? new DOMMatrixReadOnly(getComputedStyle(group).transform).m42 : 0;
    stopMoves(grid);
    update();
    if (!pane.clientHeight || (grid === themeGallery && !themeLibrary.open)) return;
    const viewport = pane.getBoundingClientRect();
    if (grid === personalGrid) anchorSidebar(before,startScroll,viewport,copyFrom);
    const after = positions(grid);
    // Reconcile the pane's own scroll separately from card reordering. The
    // scroll target is final immediately, so focusing a copy cannot scroll twice.
    const bounds = grid === themeGallery ? grid.getBoundingClientRect() : null;
    const gap = bounds ? parseFloat(getComputedStyle(grid).columnGap) || 0 : 0;
    const scroll = pane.scrollTop - startScroll + offset;
    const scrolling = Math.abs(scroll) > 1;
    const removed = [...before.keys()].filter(id => !after.has(id));
    if (grid === themeGallery && removed.length) {
      fadeDeletedSlots(before,after,pane,viewport);
      return;
    }
    const duration = removed.length && !quick ? 320 : 380;
    const sidebar = grid === personalGrid;
    const deleting = removed.length > 0;
    const changed = deleting ? removed[0] : [...after.keys()].find(id => !before.has(id));
    let windowSize = 1, delay = 0, easing = settle;
    if (sidebar && changed && Math.abs(after.size-before.size) === 1) {
      const slots = deleting ? before : after;
      const fold = foldAt(slots,changed);
      const step = slots.get(changed).rect.height + (parseFloat(getComputedStyle(grid).rowGap) || 0);
      const travel = Math.abs(scroll);
      if (fold === .5) {
        // The farther neighbour may travel a full slot at a scroll limit.
        // Close before it crosses the fixed centre, or reveal only once it
        // has cleared that centre. Offsets use the same eased layout progress.
        const far = Math.max(travel,Math.abs(step-travel));
        if (far > step/2 + 1) {
          windowSize = step/(2*far);
          easing = deleting ? 'cubic-bezier(.52,0,.53,1)' : 'cubic-bezier(.47,0,.48,1)';
        }
      } else if (deleting && fold === 0 && travel > 1) {
        // The heading above a closing first row needs time to clear the mask.
        delay = duration*.4;
      }
    }
    const move = (node,frames) => playMove(grid,node,frames,duration-delay,delay,null,easing);
    if (scrolling) {
      const frames = [{transform:'translateY('+scroll+'px)'},{transform:'translateY(0)'}];
      move(group,frames);
      if (sidebar) move(festivalLibrary.firstElementChild,frames);
    }
    const seen = r => r.height && r.bottom > viewport.top && r.top < viewport.bottom;
    if (!quick) for (const id of removed) {
      const old = before.get(id);
      if (seen(old.rect)) depart(grid,pane,viewport,old,sidebar ? foldAt(before,id) : .5,
        delay ? duration*.46 : duration,windowSize,easing);
    }
    // Removing the last card hides its whole section. Fade the heading in
    // its old slot while the official list settles instead of popping it off.
    if (lastHeading && seen(lastHeading)) {
      const heading = personalGroup.firstElementChild;
      const ghost = el('span','',heading.textContent);
      const style = getComputedStyle(heading);
      ghost.setAttribute('aria-hidden','true');
      Object.assign(ghost.style,{position:'absolute',pointerEvents:'none',font:style.font,color:style.color,
        left:lastHeading.left-viewport.left+'px',top:lastHeading.top-viewport.top+pane.scrollTop+'px'});
      pane.append(ghost);
      playMove(grid,ghost,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY('+(-scroll/3)+'px)'}],
        duration/2,0,ghost);
    }
    if (!after.size && removed.length) {
      const empty = grid.querySelector('.motion-empty');
      if (empty) playMove(grid,empty,[{opacity:0},{opacity:1}],160,90);
    }
    const pathTop = viewport.top - Math.max(0,scroll);
    const pathBottom = viewport.bottom - Math.min(0,scroll);
    for (const [id,{tile,rect}] of after) {
      const old = before.get(id)?.rect;
      const offscreen = rect.bottom <= pathTop || rect.top >= pathBottom;
      // A newly saved first item can enter the sidebar during its native smooth scroll.
      const arriving = !old && grid === personalGrid && tile === grid.firstElementChild && active?.id === id;
      if (offscreen && !arriving && !(old && seen(old))) continue;
      if (!old) {
        // Cancel the group's travel so the new card opens in its final slot.
        const source = before.get(copyFrom)?.rect;
        const x = source && !sidebar ? Math.sign(source.left-rect.left)*8 : 0;
        const y = grid === personalGrid ? -scroll : 0;
        const fold = sidebar ? foldAt(after,id) : .5;
        const transformOrigin = '50% '+fold*100+'%';
        const clipPath = quick ? 'none' : foldedCard(grid,fold);
        const frames = [{opacity:quick ? .96 : 0,transformOrigin,clipPath,transform:'translate('+x+'px,'+y+'px) scale('+(quick ? .98 : .94)+')'}];
        // Omit transform on the intermediate key so the parent translation
        // is cancelled throughout the entire reveal, including the lead-in.
        if (windowSize < 1) frames.push({offset:1-windowSize,opacity:0,clipPath});
        frames.push({opacity:1,transformOrigin,clipPath:quick ? 'none' : 'inset(-4px round 16px)',transform:'translate(0,0) scale(1)'});
        move(tile,frames);
        continue;
      }
      const dx = old.left-rect.left, dy = old.top-rect.top-scroll;
      if (Math.abs(dx)+Math.abs(dy) < .5) continue;
      const from = 'translate('+dx+'px,'+dy+'px)';
      const opacity = before.get(id).opacity;
      if (bounds && Math.abs(dx) > rect.width*.8 && Math.abs(dy) > rect.height*.8) {
        const step = Math.sign(dx)*(rect.width+gap);
        leaveRow(grid,tile,{left:rect.left-bounds.left,top:rect.top-bounds.top,width:rect.width,height:rect.height},dx,dy,step,duration);
        playMove(grid,tile,[{transform:'translateX('+(-step)+'px)'},{transform:'translateX(0)'}],duration);
      } else if (Math.abs(dy) <= rect.height*1.6 && Math.abs(dx) <= rect.width*1.6) {
        move(tile,[{transform:from,opacity,zIndex:1},{transform:'translate(0,0)',opacity:1,zIndex:1}]);
      }
    }
  }

  function personalCard(record,quick=false,part='page') {
    const tile = el('div','theme-preview-tile personal-motion');
    cardRecords.set(tile,{record,part});
    const button = el('button','theme-gallery-card workbench-option-card');
    button.type = 'button';
    const whole = part === 'page';
    if (whole) button.dataset.personal = record.id;
    else button.dataset.regionSource = record.id;
    const selected = (whole ? active?.id : sources[part]) === record.id;
    button.setAttribute('aria-pressed',String(selected));
    button.setAttribute('aria-label','应用个人动效「'+record.name+'」'+(whole ? '' : '的'+areaNames[part]));
    button.onclick = () => {
      // A rename can defer an update from the other workbench until this click.
      if (!pendingLibrary) return choose(null,part,record);
      reload();
      const latest = records.find(item => item.id === record.id);
      if (latest) choose(null,part,latest);
      else reconcileLibrary();
    };
    const art = el('span','theme-gallery-art');
    const caption = el('span','workbench-option-caption',record.name);
    button.append(art,caption);
    tile.append(button);
    personalPreview(tile,button,art,record.pair,part);
    if (whole && !quick) more(tile,record,renameField(tile,record));
    return tile;
  }
  // The AI sidebar is one scrolling list. Only the picker uses source tabs.
  const personalGroup = byId('personal-library');
  const personalGrid = byId('personal-library-grid');
  let pendingCard;
  function revealPersonal(id,smooth=false) {
    pendingCard = {id,smooth};
    revealPending();
  }
  function revealPending() {
    if (!pendingCard || !festivalLibrary.clientHeight) return;
    const {id,theme,smooth} = pendingCard;
    const card = theme ? libraryGrid.querySelector('[data-theme="'+theme+'"]') : findPersonalCard(personalGrid,id);
    pendingCard = null;
    if (!card) return;
    const bounds = festivalLibrary.getBoundingClientRect();
    const rect = card.getBoundingClientRect();
    if (rect.top >= bounds.top + 3 && rect.bottom <= bounds.bottom - 3) return;
    const target = card === personalGrid.querySelector('[data-personal]') ? personalGroup : card;
    // Move just the sidebar, leaving the editor and phone in place.
    const top = festivalLibrary.scrollTop + target.getBoundingClientRect().top - bounds.top - 20;
    if (smooth && !reducedMotion.matches && !document.hidden) {
      festivalLibrary.scrollTo({top,behavior:'smooth'});
    } else {
      festivalLibrary.scrollTop = top;
    }
  }
  function renderSidebar() {
    const official = themesForScope('page');
    if (libraryGrid.childElementCount !== official.length || official.some(([key],i) => {
      const card = libraryGrid.children[i]?.querySelector('[data-theme]');
      return card?.dataset.theme !== key || card.disabled === available(key);
    })) {
      libraryGrid.replaceChildren(...official.map(([key,detail]) => makeThemeCard(key,detail,'page')));
    }
    closeMenu();
    personalGroup.hidden = !records.length;
    placeTiles(personalGrid,personalTiles(personalGrid));
    syncEditingTag(festivalLibrary,dirty(current()) || awaitingGeneration());
  }

  const tabs = themeLibrary.querySelector('.source-toggle');
  // Keep at most two sets of cards for the current picker and selection.
  const pages = new Map();
  let turn = 0, blend;
  function endBlend() {
    if (!blend) return;
    blend.animation.cancel();
    blend.previous.remove();
    blend = null;
  }
  // Only move the dialog's list. Preserve the editor, preview and sidebar positions.
  function positionPicker(id) {
    themeLibraryResults.scrollTop = 0;
    const selected = id ? findPersonalCard(themeGallery,id) : themeGallery.querySelector('[aria-pressed="true"]');
    if (!selected) return;
    const viewport = themeLibraryResults.getBoundingClientRect();
    const card = selected.getBoundingClientRect();
    if (card.bottom > viewport.bottom + 1) {
      themeLibraryResults.scrollTop = Math.min(card.top - viewport.top, card.bottom - viewport.bottom + 20);
    }
  }
  function blendCards(cards,reverse) {
    // Keep the outgoing page opaque underneath. Blend the complete surfaces
    // without exposing the dialog background, even if the user reverses mid-turn.
    const fraction = reverse ? blend.animation.effect.getComputedTiming().progress ?? 0 : 1;
    const targetScroll = reverse ? blend.previous.scrollTop : 0;
    const oldScroll = themeLibraryResults.scrollTop;
    endBlend();
    const previous = el('div',themeLibraryResults.className);
    const grid = el('div',themeGallery.className);
    previous.inert = true;
    previous.setAttribute('aria-hidden','true');
    previous.append(grid);
    themeLibraryResults.after(previous);
    grid.append(...themeGallery.children);
    themeGallery.replaceChildren(...cards);
    previous.scrollTop = oldScroll;
    if (reverse) themeLibraryResults.scrollTop = targetScroll;
    else positionPicker();

    const animation = themeLibraryResults.animate(
      [{opacity:1-fraction},{opacity:1}],
      {duration:140*fraction, easing:'cubic-bezier(.3,0,.25,1)'}
    );
    blend = {previous,grid,animation};
    animation.onfinish = () => { if (blend?.animation === animation) endBlend(); };
  }
  themeLibrary.addEventListener('close',() => {
    if (themeLibrary.open) return;
    stopMoves(themeGallery);
    turn++;
    endBlend();
    themeGallery.inert = false;
    pages.clear();
  });
  themeGallery.addEventListener('focusin',endBlend);
  function pickerCards(part) {
    if (tab === 'official') return themesForScope(part).map(([key,detail]) => makeThemeCard(key,detail,part));
    if (records.length) return themeLibrary.open ? personalTiles(themeGallery,part) : records.map(record => personalCard(record,false,part));
    const empty = el('div','motion-empty');
    empty.append(el('h3','','暂无个人动效'),el('p','subtle','自定义动效并保存后，可在这里查看和使用。'));
    return [empty];
  }
  async function renderPicker(switching=false) {
    closeMenu();
    cancelThumbnailPreviews();
    if (switching) stopMoves(themeGallery);
    const request = ++turn;
    themeGallery.inert = false;
    if (!switching) {
      endBlend();
      pages.clear();
    }
    for (const button of tabs.children) {
      button.classList.toggle('active',button.value === tab);
      button.setAttribute('aria-selected',String(button.value === tab));
      button.tabIndex = button.value === tab ? 0 : -1;
    }
    let cards = pages.get(tab);
    if (!cards) {
      cards = pickerCards(scope);
      pages.set(tab,cards);
    }
    // Hidden workbenches and reduced motion use an immediate swap.
    const animate = switching && !reducedMotion.matches && themeGallery.getClientRects().length;
    const reverse = blend?.grid.firstElementChild === cards[0];
    if (animate && themeGallery.firstElementChild === cards[0]) return;
    if (animate && !reverse) {
      // Decode the first screen before swapping. Never wait for a slow clip scan.
      const images = cards.slice(0,9).flatMap(card => [...card.querySelectorAll('img:not([hidden])')]);
      if (images.length && typeof images[0].decode === 'function') {
        themeGallery.inert = true;
        const ready = images.map(async image => {
          image.loading = 'eager';
          const pending = coverLoads.get(image);
          if (pending) await pending;
          if (image.src) await image.decode();
        });
        await Promise.race([Promise.allSettled(ready),new Promise(done=>setTimeout(done,150))]);
        if (request !== turn || !themeLibrary.open) return;
        themeGallery.inert = false;
      }
    }
    if (animate) {
      blendCards(cards,reverse);
    } else {
      endBlend();
      placeTiles(themeGallery,cards);
      if (switching) positionPicker();
    }
    if (scope === 'page') syncEditingTag(themeGallery,dirty(current()) || awaitingGeneration());
  }
  for (const button of tabs.children) {
    button.onclick = () => {
      if (tab === button.value) return;
      tab = button.value;
      tabs.classList.add('is-switching');
      const previous = records;
      reload();
      if (!equal(previous,records)) pages.delete('personal');
      renderPicker(true);
    };
    button.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const next = button.nextElementSibling || button.previousElementSibling;
      next.click(); next.focus();
    };
  }
  function open(part,source) {
    tabs.classList.remove('is-switching');
    scope = part;
    reload();
    checkSources();
    tab = part === 'page' ? source ?? (active ? 'personal' : 'official')
      : sources[part] || zones[part].style === 'upload' ? 'personal' : 'official';
    themeLibrary.setAttribute('aria-label',part === 'page' ? '动效库' : '更换'+areaNames[part]);
    renderPicker();
    themeLibrary.showModal();
    positionPicker();
  }
  function shortcuts() {
    if (empty) { pageThemeCurrent.replaceChildren(); return true; }
    if (!active) return false;
    const key = themesForScope('page').find(([id]) => available(id))?.[0];
    const first = key && (pageThemeCurrent.querySelector('[data-theme="'+key+'"]')?.parentElement ?? makeThemeCard(key,themes[key],'page'));
    if (first) first.firstElementChild.setAttribute('aria-pressed','false');
    placeTiles(pageThemeCurrent,[...(first ? [first] : []),...personalTiles(pageThemeCurrent,'page',[active],true)]);
    return true;
  }
  // Both boards read the same saved motions. Local drafts and selections stay independent.
  let pendingLibrary = false, pressingCard = false;
  // Don't replace the pressed card between a name field losing focus and its click.
  document.addEventListener('pointerdown',event => {
    pressingCard = !!event.target.closest('.theme-gallery-card');
  },true);
  function releaseCard() {
    if (!pressingCard) return;
    pressingCard = false;
    retryLibrary();
  }
  document.addEventListener('pointerup',releaseCard,true);
  document.addEventListener('pointercancel',releaseCard,true);
  window.addEventListener('blur',releaseCard);
  function reconcileLibrary() {
    let latest;
    try { latest = list(); } catch { return; }
    if (!pendingLibrary && equal(latest,records) && (!active || latest.some(r => equal(r,active)))) return;
    if (pressingCard || modal.open || document.querySelector('.personal-caption input:not([readonly])')) {
      pendingLibrary = true;
      return;
    }
    pendingLibrary = false;
    records = latest;
    checkRecent();
    checkSources();
    restoreCovers();
    if (active) {
      const stored = records.find(r => r.id === active.id);
      if (!stored) {
        // Another tab can remove a saved card, but may never discard this tab's edits.
        if (!dirty(current()) && pendingHeroText === null && !awaitingGeneration()) return returnToOfficial(active,false);
        active = null;
        detached = true;
      } else {
        active.name = stored.name;
        // Never replace a work in progress. Its original revision guards the next save.
        if (stored.updated !== active.updated && !dirty(current()) && pendingHeroText === null) {
          if (themeLibrary.open || motionConfiguration.contains(document.activeElement) &&
              document.activeElement.matches('input:focus,textarea:focus')) {
            pendingLibrary = true;
          } else {
            active = stored;
            selectSource('page',stored);
            restoreMotionDraft(draft(stored.pair),mode,false);
          }
        }
      }
    }
    changeCards(refresh);
  }
  function retryLibrary() {
    if (pendingLibrary && !pressingCard) setTimeout(() => { if (pendingLibrary) reconcileLibrary(); },0);
  }
  for (const dialog of [modal,themeLibrary]) dialog.addEventListener('close',retryLibrary);
  motionConfiguration.addEventListener('focusout',retryLibrary);
  window.addEventListener('storage',event => {
    if (!event.key || event.key.startsWith(prefix)) reconcileLibrary();
  });
  // Cached workbench frames can miss events while hidden or in the back/forward cache.
  window.addEventListener('festival-show',reconcileLibrary);
  window.addEventListener('pageshow',() => {
    reconcileLibrary();
    if (expand && active) revealPersonal(active.id);
  });
  document.addEventListener('visibilitychange',() => { if (!document.hidden) reconcileLibrary(); });
  reload();
  function capture() {
    return JSON.stringify(draft(current()));
  }
  // Guest previews and the static demo use a single local draft per board.
  // Signed-in drafts use the existing revision-checked service instead.
  function connect() {
    if (workbenchParams.has('theme')) return;
    const starting = capture();
    function namespace(id) {
      prefix = 'brandgo:personal:v1:'+id+':';
      reload();
      // This runs before restore(). A full refresh would save the initial empty
      // selection over the account's local draft reference via syncResets().
      if (expand) renderLibrary();
      if (themeLibrary.open) renderPicker();
      if (!active && pendingHeroText === null && capture() === starting) {
        try {
          const saved = JSON.parse(localStorage.getItem(draftKey()));
          const payload = saved && JSON.parse(saved.motion);
          if (payload?.media || saved?.reference?.empty) resume(payload,saved.reference,saved.pendingHeroText);
        } catch { showDraftStatus('草稿读取失败'); }
      }
    }
    const draftKey = () => prefix.replace(':personal:',':draft:')+board;
    // Keep ungenerated input local to the board and identity. Only applied
    // rendering parameters belong in the v1 draft API and saved cards.
    const localState = () => JSON.stringify({
      motion:capture(),reference:reference(),pendingHeroText:pendingHeroText ?? undefined,
    });
    function resume(payload,reference,pending) {
      const pair = tracks(payload);
      if (typeof pending === 'string' && (pair.hero.theme === 'gold' || pair.hero.theme === 'celebration')) {
        pendingHeroText = pending;
      }
      const stored = records.find(r => r.id === reference?.id);
      // Only a draft known to be clean may follow a newer revision after reopening.
      active = stored && (stored.updated === reference.updated || reference.clean) ? stored : null;
      if ((!stored && reference?.id && reference.clean && pending == null) || reference?.empty) {
        return returnToOfficial({sourceTheme:reference.sourceTheme,pair},false);
      }
      sourceTheme = active ? active.sourceTheme ?? null : reference && Object.hasOwn(reference,'sourceTheme')
        ? reference.sourceTheme : pair.hero.theme === pair.link.theme && pair.hero.theme !== 'upload' ? pair.hero.theme : null;
      detached = !!reference && !active && (reference.detached ?? true);
      // Legacy drafts only know the whole-set ID. Never guess among matching copies.
      const followRevision = active && active.updated !== reference.updated;
      for (const area of areas) {
        const saved = reference?.sources?.[area];
        if (followRevision) sources[area] = active.id;
        else if (saved !== undefined) sources[area] = saved;
        else if (active?.pair[area].theme === pair[area].theme) sources[area] = active.id;
        else sources[area] = detached || pair[area].theme === 'upload' ? false : null;
      }
      checkSources();
      tab = active ? 'personal' : 'official';
      if (expand) renderLibrary();
      restoreMotionDraft(draft(active && reference.clean ? active.pair : pair),'page',false);
      if (expand && active) {
        const selected = active.id;
        // Allow the sidebar and its scroll restoration to settle after navigation.
        requestAnimationFrame(() => { if (active?.id === selected) revealPersonal(selected); });
      }
    }
    function reference() {
      if (empty) return {empty:true};
      if (active) return {id:active.id,updated:active.updated,clean:pendingHeroText === null && equal(current(),active.pair),sources,sourceTheme};
      return detached || areas.some(a => sources[a] !== null) || zones.hero.style !== zones.link.style || sourceTheme !== zones.hero.style
        ? {id:null,detached,sources,sourceTheme} : null;
    }
    function guest() {
      let timer, last, saved;
      const key = draftKey();
      const state = localState;
      saved = last = capture() !== starting || active || pendingHeroText !== null ? '' : state();
      try {
        const cached = JSON.parse(localStorage.getItem(key));
        if (cached && last && !invalidMotionInput()) {
          resume(JSON.parse(cached.motion),cached.reference,cached.pendingHeroText);
          saved = last = state();
        }
      } catch { showDraftStatus('草稿读取失败'); }
      function flush() {
        clearTimeout(timer);
        if (last === saved) return;
        try {
          localStorage.setItem(key,last);
          saved = last;
          showDraftStatus('');
        } catch { showDraftStatus('草稿未保存，请检查浏览器存储'); }
      }
      function changed() {
        const value = state();
        if (value === last) return;
        last = value;
        clearTimeout(timer);
        showDraftStatus('');
        if (last !== saved) timer = setTimeout(flush,1000);
      }
      window.addEventListener('pagehide',flush);
      window.addEventListener('festival-hide',flush);
      document.addEventListener('visibilitychange',() => { if (document.hidden) flush(); });
      notifyDraftChange = changed;
      if (!saved) changed();
    }
    if (!window.connectFestivalDraft) return guest();
    notifyDraftChange = window.connectFestivalDraft({
      board,capture,status:showDraftStatus,guest,
      account(id) { if (id) namespace(id); },
      restore(payload) {
        if (empty || areas.some(area => zones[area].style === 'upload')) return;
        if (invalidMotionInput() || pendingHeroText !== null || active) throw Error('Already editing');
        let ref;
        try { ref = JSON.parse(localStorage.getItem(draftKey())); } catch {}
        // Server JSON may reorder nested keys. Compare only the two rendered tracks,
        // never infer the owner from a name or from similar-looking library cards.
        let matching;
        if (ref?.motion) {
          try {
            const local = tracks(JSON.parse(ref.motion));
            if (sameTracks(local,tracks(payload))) matching = ref;
          } catch { /* An unreadable local link must not block the server draft. */ }
        }
        resume(payload,matching?.reference,matching?.pendingHeroText);
      },
    });
    const changed = notifyDraftChange;
    notifyDraftChange = () => {
      // User videos are local to this browser. Never submit device-only media IDs to the draft API.
      if (!empty && !areas.some(area => zones[area].style === 'upload')) changed();
      if (!prefix.endsWith(':guest:')) {
        try {
          const key = draftKey();
          const value = localState();
          if (localStorage.getItem(key) !== value) localStorage.setItem(key,value);
        } catch { /* Optional device-local association; account draft is authoritative. */ }
      }
    };
  }

  return {get empty(){return empty;},toast,asset,posterFor,importPair,showImported,suggest,isOfficialArea:area => sources[area] === null,get active(){return active;},get official(){return officialSource();},sync,reset,choose,shortcuts,open,renderSidebar,revealPending,connect};
}

// Cards have their own renderer and colour filters. Browsing never changes
// the workbench, playback position, or the snapshot used for export.
const coverLoads = new WeakMap();
let cardSnow, filterSerial = 0;
// Copies in one render pass can share a still. Drop the references before
// the next interaction so each card can play and restore its own preview.
const posterBatch = new Map();
const posterKeys = new WeakMap();
function sharePoster(key,canvas) {
  if (!posterBatch.size) queueMicrotask(() => posterBatch.clear());
  posterBatch.set(key,canvas);
}
function previewSnow(area,item) {
  if (!cardSnow) {
    const canvases = areas.map(a => {
      const canvas = el('canvas');
      canvas.width = 786;
      canvas.height = a === 'hero' ? 360 : 276;
      return canvas;
    });
    cardSnow = {canvases,renderer:window.createFestivalSnowRenderer(...canvases)};
  }
  const {renderer,canvases} = cardSnow;
  const preset = renderer.presets[area].find(p => p.id === item.path);
  renderer.update({...preset.values,...(item.rain ? {heroSnowTime:item.rain.heroSnowTime} : {linkSnowEnabled:item.bank})});
  renderer.setAppearance(area,{...item.flakes,flakeSize:1,fallDensity:item.rain?.fallDensity});
  return {renderer,canvas:canvases[areas.indexOf(area)]};
}
function personalPreview(tile,button,art,pair,part='page') {
  const layers = {};
  const visible = part === 'page' ? areas : [part];
  for (const area of visible) {
    const item = pair[area], theme = item.theme, hero = area === 'hero';
    const holder = el('span','personal-track');
    holder.dataset.area = area;
    const canvas = el('canvas');
    canvas.width = 786; canvas.height = hero ? 360 : 250;
    const image = el('img');
    image.alt = '';
    const caption = item.caption && celebrationText(item.caption.preset === 'custom' ? item.caption.prompt : item.caption.preset);
    const path = theme === 'spark' && item.path !== 'original' ? '-'+item.path : '';
    const source = caption?.video ?? theme+'-'+area+path+'.webm';
    if (theme === 'upload') {
      holder.dataset.coverStatus = '正在选帧…';
      const pending = motionLibrary.posterFor(item.media.id).then(src => {
        if (!src) {
          holder.dataset.coverStatus = src === null ? '无可用画面' : '视频不可用';
          return;
        }
        image.onload = () => { delete holder.dataset.coverStatus; };
        image.onerror = () => { holder.dataset.coverStatus = '封面不可用'; };
        image.src = src;
      });
      coverLoads.set(image,pending);
    } else image.src = effectsPath+(theme === 'spark' ? 'covers-v2/spark-'+area+'-'+item.path+'.webp'
      : caption?.poster ?? themes[theme].thumbnails[area].poster);
    const color = item.region?.color ?? item.flakes?.color ?? item.color;
    if (color || item.strongStyle) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      const defs = document.createElementNS(svg.namespaceURI,'defs');
      svg.setAttribute('width','0'); svg.setAttribute('height','0');
      svg.append(defs); art.append(svg);
      holder.style.filter = window.createFestivalMotionFilter(defs,'card-filter-'+(++filterSerial))(color,theme,area,item.strongStyle);
    }
    holder.append(image,canvas);
    art.append(holder);
    const params = particles.settings(theme,item.region,area,caption);
    const glyph = item.text && item.text !== defaultGoldText;
    const speed = item.speed ?? 1;
    let clip, still, snowTrack;
    function draw(t) {
      if (theme === 'snow') {
        snowTrack.renderer.draw(area,t,137);
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(snowTrack.canvas,0,0,canvas.width,canvas.height);
      } else if (params) {
        particles.draw(canvas,theme,area,t,{...params,tinted:!!item.region.color});
        if (clip) clip.style.opacity = particles.leadOpacity(area,t,params);
      } else if (theme === 'koi' && window.festivalKoi.ready) {
        window.festivalKoi.draw(canvas,area,t,{...item.fish,...item.paper});
      } else if (glyph) window.drawFestivalGoldText(canvas,item.text,t,item.scale);
      else return;
      image.hidden = true;
    }
    function release() {
      if (clip) {
        clip.pause(); clip.removeAttribute('src'); clip.load(); clip.remove(); clip = null;
      }
    }
    function poster() {
      release();
      holder.hidden = false;
      image.hidden = false;
      if (theme === 'snow') {
        snowTrack = previewSnow(area,item);
        still = hero ? snowTrack.renderer.inspectionFrame('heroTurnX').time : snowTrack.renderer.duration(area)*.45;
      } else if (params?.caption) still = 1.9;
      else if (params) {
        const spec = particles.specFor(theme,area);
        still = spec.poster[area][spec.cards.findIndex(([key]) => key === params.variant)];
      } else if (theme === 'koi') still = hero ? .65 : 1.14;
      else if (glyph) still = goldTextPreviewTime(item.text);
      else image.style.transform = 'scale('+(item.scale || 1)+')';
      const key = still === undefined ? null : JSON.stringify([area,item,still]);
      const saved = key && posterBatch.get(key);
      if (saved && saved !== canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(saved,0,0);
        image.hidden = true;
      } else {
        draw(still);
        if (key && image.hidden) sharePoster(key,canvas);
      }
      if (key && image.hidden) posterKeys.set(canvas,key);
    }
    function start(stop) {
      posterKeys.delete(canvas);
      holder.hidden = false;
      if (theme === 'snow') { snowTrack = previewSnow(area,item); return snowTrack.renderer.duration(area); }
      if (!glyph && !(theme === 'koi' && window.festivalKoi.ready) && (!params || theme === 'fireworks')) {
        const video = clip = el('video');
        video.muted = true; video.playsInline = true; video.playbackRate = speed;
        if (theme !== 'upload') video.src = effectsPath+source;
        video.style.transform = image.style.transform;
        video.onplaying = () => { if (clip === video) image.hidden = true; };
        holder.insertBefore(video,canvas);
        video.onerror = () => { if (clip === video) stop(); };
        if (theme === 'upload') {
          motionLibrary.asset(item.media.id).then(data => {
            if (clip !== video) return;
            video.src = data.url;
            return video.play();
          }).catch(() => { if (clip === video) stop(); });
          return item.media.duration / speed;
        }
        video.play().catch(() => { if (clip === video) stop(); });
      }
      return timedClipDuration(theme,area,speed,item.region?.variant);
    }
    if (theme === 'koi') window.festivalKoi.load().then(() => { if (!frame) poster(); }).catch(()=>{});
    poster();
    layers[area] = {
      start, poster,
      hide() { holder.hidden = true; release(); },
      ready() { return !clip || clip.readyState >= 2; },
      paint(time) { draw(time*speed); },
    };
  }
  // The poster shows the pair. Play just one region at a time, bottom first.
  let frame;
  bindThumbnailPreview(tile,button,stop => {
    if (part === 'page') layers.hero.hide();
    function playRegion(area) {
      const layer = layers[area];
      const duration = layer.start(stop);
      let previous, elapsed = 0;
      function tick(now) {
        if (!tile.isConnected) return stop();
        if (layer.ready()) {
          if (previous !== undefined) elapsed += Math.min(.1,(now-previous)/1000);
          previous = now;
          if (elapsed >= duration) {
            if (part !== 'page' || area === 'hero') return stop();
            layer.hide();
            return playRegion('hero');
          }
          layer.paint(elapsed);
        } else previous = undefined;
        frame = requestAnimationFrame(tick);
      }
      tick(performance.now());
    }
    playRegion(part === 'page' ? 'link' : part);
  },() => {
    cancelAnimationFrame(frame);
    frame = null;
    for (const area of visible) layers[area].poster();
  });
}
