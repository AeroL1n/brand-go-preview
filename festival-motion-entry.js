(() => {
  const app = document.getElementById('app');
  if (!app) return;
  const workbenchUrl = new URL('../festival-motion-workbench.html', document.currentScript.src);
  const routes = {
    search: { hash: '#brand-zone', layout: 'one', title: '节日氛围品专' },
    ai: { hash: '#ai-tools', layout: 'two', title: '节日动效制作' },
  };
  const styles = new Map([
    ['#brand-zone', 'showcase'],
    ['#customer-lead', 'lead'],
    ['#ecom-preview', 'ecom'],
  ]);
  const connectedLinks = new WeakSet();

  function routeUrl(key) {
    const url = new URL(location.href);
    url.searchParams.delete('figma-view');
    url.searchParams.set('festival', key);
    url.hash = routes[key].hash;
    return url;
  }

  function isPlainClick(event) {
    return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  }

  function leaveForStyle(event) {
    const link = event.target.closest('.directory a');
    if (!link || !isPlainClick(event) || !styles.has(link.hash)) return;
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.delete('festival');
    url.hash = 'brand-zone';
    const style = styles.get(link.hash);
    history.pushState({ ...history.state, brandStyle: style }, '', url);
    showRoute();
    window.dispatchEvent(new CustomEvent('brand-go:select-brand-style', { detail: { style } }));
  }

  // Use the dialog's own backdrop across the whole viewport. Only the
  // currently displayed frame can take precedence over the host navigation.
  let lockedNav = null;
  function syncModalLayer() {
    const stage = app.querySelector('.domain-stage');
    const frame = stage?.querySelector('iframe[data-festival-panel]:not([hidden])');
    const open = !!frame?.contentDocument?.querySelector('dialog[open]');
    stage?.toggleAttribute('data-festival-modal', open);
    const nav = open ? app.querySelector('.brand-navbar') : null;
    if (lockedNav && lockedNav !== nav) {
      lockedNav.inert = false;
      lockedNav = null;
    }
    if (nav && !nav.inert) {
      nav.inert = true;
      lockedNav = nav;
    }
  }

  // Keep one workbench per layout beside the other cached domain views.
  function getPanel(key) {
    const stage = app.querySelector('.domain-stage');
    if (!stage) return null;
    const existing = stage.querySelector('iframe[data-festival-panel="' + key + '"]');
    if (existing) return existing;
    const panel = document.createElement('iframe');
    panel.dataset.festivalPanel = key;
    panel.title = routes[key].title;
    panel.hidden = true;
    const url = new URL(workbenchUrl);
    url.searchParams.set('v', 'sync-20261224-10');
    url.searchParams.set('layout', routes[key].layout);
    url.searchParams.set('embed', '1');
    panel.src = url.href;
    // Install delegation before the sidebar is parsed, not after all media load.
    const modalObserver = new MutationObserver(records => {
      // Let the same backdrop finish fading over both the header and the content.
      // Recheck the current route on completion in case another dialog opened.
      const closing = records.find(({ target }) => target.matches('dialog:not([open])'));
      if (closing && !panel.hidden && !panel.contentDocument.querySelector('dialog[open]')) {
        const transitions = closing.target.getAnimations().filter(a => a.transitionProperty);
        if (transitions.length) {
          Promise.allSettled(transitions.map(a => a.finished)).then(syncModalLayer);
          return;
        }
      }
      syncModalLayer();
    });
    const bindDocument = () => {
      modalObserver.disconnect();
      const doc = panel.contentDocument;
      if (doc) {
        doc.addEventListener('click', leaveForStyle);
        modalObserver.observe(doc, { subtree: true, attributeFilter: ['open'] });
      }
      syncModalLayer();
    };
    panel.addEventListener('festival-document-ready', bindDocument);
    panel.addEventListener('load', bindDocument);
    stage.append(panel);
    return panel;
  }

  function showRoute() {
    const url = new URL(location.href);
    const key = url.searchParams.get('festival');
    const active = Object.hasOwn(routes, key) && routes[key].hash === url.hash;
    const panel = active ? getPanel(key) : null;
    const stage = app.querySelector('.domain-stage');
    if (!stage) return;
    for (const frame of stage.querySelectorAll('iframe[data-festival-panel]')) {
      if (frame !== panel && !frame.hidden) {
        frame.contentWindow.dispatchEvent(new Event('festival-hide'));
      }
      frame.hidden = frame !== panel;
    }
    stage.toggleAttribute('data-festival-active', !!panel);
    syncModalLayer();
    if (panel) stage.scrollTop = 0;
  }

  function openWorkbench(key) {
    const state = { ...history.state };
    if (key === 'search') {
      state.brandStyle = document.documentElement.dataset.brandGoStyle;
      history.replaceState(state, '', location.href);
    }
    history.pushState(state, '', routeUrl(key));
    showRoute();
  }

  // The host switches tabs with pushState, including clicks on the selected tab.
  app.addEventListener('click', event => {
    if (!event.target.closest('button.brand-nav-link')) return;
    const url = new URL(location.href);
    if (!url.searchParams.has('festival')) return;
    url.searchParams.delete('festival');
    history.replaceState(history.state, '', url);
    showRoute();
  });
  window.addEventListener('popstate', event => {
    if (location.hash === '#brand-zone' && event.state?.brandStyle) {
      window.dispatchEvent(new CustomEvent('brand-go:select-brand-style', {
        detail: { style: event.state.brandStyle },
      }));
    }
    showRoute();
  });
  window.addEventListener('hashchange', showRoute);

  function warmPanel(entry, key) {
    const warm = () => getPanel(key);
    entry.addEventListener('pointerenter', warm, { once: true });
    entry.addEventListener('focus', warm, { once: true });
  }

  const observedDocuments = new WeakSet();

  function connectPreviewCard() {
    for (const card of app.querySelectorAll('.ai-tools-grid .ai-tool-card.is-coming')) {
      const title = card.querySelector('h2');
      if (title?.textContent.trim() !== '氛围粒子动画 AI 生成') continue;

      const status = card.querySelector('.ai-tool-card__flag');
      if (!status) continue;

      const link = document.createElement('a');
      for (const { name, value } of status.attributes) link.setAttribute(name, value);
      link.style.textDecoration = 'none';
      link.href = routeUrl('ai').href;
      link.textContent = '开始制作';
      link.setAttribute('aria-label', '开始制作节日动效');
      title.textContent = '节日动效制作';
      card.querySelector('.ai-tool-card__body > p').textContent = '选择节日主题，调整动效并预览导出。';
      card.querySelector('.ai-tool-card__tags > span').textContent = '动效模板';
      status.replaceWith(link);
      card.classList.remove('is-coming');
      warmPanel(card, 'ai');
      card.addEventListener('click', (event) => {
        event.stopImmediatePropagation();
        if (!isPlainClick(event)) return;
        event.preventDefault();
        openWorkbench('ai');
      }, { capture: true });
    }
  }

  function connectBrandEntry(doc) {
    for (const link of doc.querySelectorAll('a.style-option')) {
      if (link.querySelector('span')?.textContent.trim() !== '节日氛围品专') continue;
      if (connectedLinks.has(link)) continue;
      connectedLinks.add(link);
      link.dataset.festivalEntry = '';
      link.href = routeUrl('search').href;
      warmPanel(link, 'search');
      link.target = '_top';
      link.classList.remove('style-option--coming');
      link.removeAttribute('aria-disabled');
      link.querySelector('small')?.remove();
      link.addEventListener('click', (event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        openWorkbench('search');
      }, { capture: true });
    }
  }

  function connectFrame(frame) {
    if (frame.hasAttribute('data-festival-panel')) return;
    const doc = frame.contentDocument;
    if (!doc?.documentElement || observedDocuments.has(doc)) return;
    observedDocuments.add(doc);
    connectBrandEntry(doc);
    new MutationObserver(() => connectBrandEntry(doc)).observe(doc.documentElement, { childList: true, subtree: true });
  }

  function connectEntries() {
    // Keep the homepage and logo reachable when a bare visit opens the editor.
    for (const home of app.querySelectorAll('.brand-navbar a.brand-wordmark, .brand-navbar a.brand-nav-link')) {
      if (home.href === new URL('./', document.baseURI).href) home.href = './?view=home#top';
    }
    if (location.search.includes('festival=') && !app.querySelector('[data-festival-active]')) showRoute();
    connectPreviewCard();
    connectBrandEntry(document);
    for (const frame of app.querySelectorAll('iframe')) connectFrame(frame);
  }

  app.addEventListener('load', (event) => {
    if (event.target instanceof HTMLIFrameElement) connectFrame(event.target);
  }, true);
  new MutationObserver(connectEntries).observe(app, { childList: true, subtree: true });
  connectEntries();
  showRoute();
})();
