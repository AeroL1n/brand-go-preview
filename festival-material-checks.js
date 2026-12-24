(() => {
  const panelLayout = `
    html, body {
      width: 100%; height: 100%; min-height: 0 !important;
      overflow: hidden; background: #fff !important;
    }
    /* Restrict the shared source page to its checklist, including compact layouts. */
    #brandgo-preview-document body > :not(main),
    #brandgo-preview-document main.brand-shell-page > :not(.business-page-grid),
    #brandgo-preview-document .business-page-grid > :not(.check-surface) { display: none !important; }
    #brandgo-preview-document main.brand-shell-page,
    #brandgo-preview-document .brand-shell-page .business-page-grid {
      position: static !important; translate: none !important;
      display: block !important; width: 100% !important; max-width: none !important;
      height: 100% !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important;
      background: #fff !important; transform: none !important;
    }
    main.brand-shell-page::before, main.brand-shell-page::after { content: none !important; }
    #brandgo-preview-document .brand-shell-page .check-surface {
      --check-safety-columns: minmax(0, 1fr) auto;
      --check-safety-state-column: 2;
      display: flex !important; flex-direction: column; width: 100% !important;
      height: 100% !important; min-height: 0 !important; margin: 0 !important;
      padding: 0 !important; border: 0 !important; background: #fff !important;
      transform: none !important;
    }
    .brand-shell-page .check-surface-head { display: none !important; }
    .brand-shell-page .check-scroll-frame, .brand-shell-page #brandCheckMount {
      flex: none !important; min-height: 0 !important; height: auto !important;
      max-height: none !important; overflow: visible !important; padding-block: 0 !important;
    }
    .brand-shell-page #brandCheckMount .preview-export-card { display: none !important; }
    .brand-shell-page #brandCheckMount :is(#safetyStatusCard, #logoSizeCard, #duplicateCard, #recommendCard, .color-check-pending-card) {
      width: 100% !important;
      transform: none !important;
    }
    #brandCheckMount :is(#safetyStatusCard, #logoSizeCard, #duplicateCard):has(> .figma-check-state)
      > :is(#safetyStatusText, #safetyStatusDesc, #logoSizeTitle, #logoSizeDesc, #duplicateTitle, #duplicateDetail, #duplicateDesc) {
      display: none !important;
    }
    #brandCheckMount .figma-check-state { line-height: 14px !important; }
    #brandCheckMount .festival-safety-heading {
      grid-area: 1 / 1;
      display: flex;
      align-items: center;
      gap: 4px;
      min-width: 0;
    }
    #brandCheckMount #safetyMaskToggle::before {
      display: block !important;
      content: "" !important;
      position: absolute !important;
      inset: 1px auto auto 1px !important;
      width: 16px !important;
      height: 16px !important;
      transform: none !important;
    }
    #brandCheckMount #safetyMaskToggle[aria-checked="true"]::before {
      transform: translateX(14px) !important;
    }
    #brandCheckMount #safetyMaskToggle::after { content: none !important; }
    @media (prefers-reduced-motion:no-preference) {
      #brandCheckMount #safetyMaskToggle::before { transition: transform 180ms ease-out; }
      #brandCheckMount #safetyMaskToggle { transition: background-color 180ms; }
      #brandCheckMount .figma-check-state { transition: color 150ms, background-color 150ms; }
    }
    #brandCheckMount :is(.safety-status-label, .logo-size-label, .duplicate-label, .figma-check-copy) {
      min-width: 0;
    }
  `;

  function measureSafetyBands(scene, image) {
    const style = getComputedStyle(scene);
    const value = (name) => parseFloat(style.getPropertyValue(name));
    const artworkTop = value('--festival-artwork-top');
    const height = value('--festival-artwork-height');
    const width = parseFloat(style.width);
    const canvas = document.createElement('canvas');
    canvas.width = 1126;
    canvas.height = 510;
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const cropWidth = width / scale;
    const cropHeight = height / scale;
    canvas.getContext('2d').drawImage(image,
      (image.naturalWidth - cropWidth) / 2, (image.naturalHeight - cropHeight) / 2,
      cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
    return {
      artwork: canvas,
      top: Math.round((value('--festival-search-cover-bottom') - artworkTop) * canvas.height / height),
      bottom: Math.round((artworkTop + height - value('--festival-account-top')) * canvas.height / height),
    };
  }

  window.createFestivalMaterialChecks = (scene, onRun) => {
    const panel = document.getElementById('festival-checks');
    const frame = document.getElementById('festival-checks-frame');
    const feedback = document.getElementById('festival-checks-feedback');
    const button = document.getElementById('festival-run-checks');
    const mask = document.getElementById('festival-safety-mask');
    const cardUrls = [null, null, null];
    let active = false;
    let loading;
    let engine;
    let artworkUrl;
    let artworkImage;
    let artworkReady = false;
    let toggle;

    function showFeedback(message) {
      feedback.textContent = message;
      feedback.hidden = !message;
    }

    function updateControls() {
      button.disabled = !active || !artworkReady;
      mask.hidden = !active || !artworkImage || toggle?.getAttribute('aria-checked') !== 'true';
    }

    function refreshColors() {
      if (!engine) return;
      const style = getComputedStyle(scene);
      const top = engine.document.getElementById('manualHexInput');
      const bottom = engine.document.getElementById('manualBottomHexInput');
      top.value = artworkImage ? style.getPropertyValue('--festival-header-color').trim() : '';
      bottom.value = artworkImage ? style.getPropertyValue('--festival-brand-background').trim() : '';
      top.dispatchEvent(new engine.Event('input', { bubbles: true }));
    }

    function invalidateReports() {
      engine.resetAiCheckRequest('manual');
      engine.renderSafetyReport('manual');
      engine.renderLogoSizeReport('manual');
      engine.renderDuplicateReport('manual');
    }

    function refreshArtwork() {
      if (!engine) return;
      artworkReady = false;
      try {
        engine.switchSource(artworkImage ? 'manual' : 'upload');
        invalidateReports();
        if (artworkImage) {
          const colors = engine.extractSplitRegionColors(artworkImage);
          engine.syncSharedHeroMaterial(artworkUrl, artworkImage, colors, 'manual', measureSafetyBands(scene, artworkImage));
        } else {
          engine.clearSharedHeroMaterial();
          void engine.analyzeMaterialDuplicates('manual');
        }
        refreshColors();
        artworkReady = Boolean(artworkImage);
        showFeedback('');
      } catch {
        showFeedback('暂时无法分析品牌主图，请更换图片后重试。');
      }
      updateControls();
    }

    async function loadPanel() {
      showFeedback('正在加载检查面板…');
      const response = await fetch('./checks.html');
      if (!response.ok) throw new Error('Material checks are unavailable');
      const source = await response.text();
      const loaded = new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
      frame.srcdoc = source
        .replace(/<base\b[^>]*>/i, '<base href="./"><link rel="stylesheet" href="./brandgo-assets/smart-check.css">')
        .replace('</body>', '<script defer data-color-workflow-script src="./brandgo-assets/color-workflow.js"></script></body>');
      await loaded;
      const view = frame.contentWindow;
      if (!view?.syncSharedHeroMaterial || !view.document.getElementById('brandCheckMount')) {
        throw new Error('Material checks did not initialize');
      }
      const style = view.document.createElement('style');
      view.document.documentElement.id = 'brandgo-preview-document';
      style.textContent = panelLayout;
      view.document.head.append(style);
      const checkSurface = view.document.querySelector('.check-surface');
      // The source page also injects compact-screen styles at runtime.
      // Retain the controls used by its checks, but exclude their layout.
      const grid = checkSurface.parentElement;
      for (const child of grid.children) {
        if (child !== checkSurface) child.style.setProperty('display', 'none', 'important');
      }
      grid.style.setProperty('padding', '0', 'important');
      grid.style.setProperty('height', '100%', 'important');
      grid.style.setProperty('min-height', '0', 'important');
      checkSurface.style.setProperty('width', '100%', 'important');
      checkSurface.style.setProperty('min-width', '0', 'important');
      checkSurface.style.setProperty('max-width', 'none', 'important');
      // The outer heading supplies the spacing above the embedded checklist.
      checkSurface.style.setProperty('padding', '0', 'important');
      checkSurface.style.setProperty('border', '0', 'important');
      checkSurface.style.setProperty('border-radius', '0', 'important');
      const logoCard = view.document.getElementById('logoSizeCard');
      const syncLogoVisibility = () => {
        if (logoCard.classList.contains('hidden')) logoCard.style.setProperty('display', 'none', 'important');
        else logoCard.style.removeProperty('display');
      };
      new MutationObserver(syncLogoVisibility).observe(logoCard, { attributeFilter: ['class'] });
      syncLogoVisibility();
      view.getCardImageList('manual').splice(0, cardUrls.length, ...cardUrls);
      engine = view;
      toggle = view.document.getElementById('safetyMaskToggle');
      const safetyLabel = view.document.querySelector('#safetyStatusCard > .safety-status-label');
      const safetyHeading = view.document.createElement('div');
      safetyHeading.className = 'festival-safety-heading';
      safetyLabel.before(safetyHeading);
      safetyHeading.append(safetyLabel, toggle);
      new MutationObserver(updateControls).observe(toggle, { attributeFilter: ['aria-checked'] });
      // Size to the checklist, not to the iframe viewport. Only the outer sidebar scrolls.
      const list = view.document.getElementById('brandCheckMount');
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const updated = new MutationObserver(records => {
          const states = new Set();
          for (const record of records) {
            const node = record.target.nodeType === 1 ? record.target : record.target.parentElement;
            const state = node?.closest('.figma-check-state') || node?.querySelector('.figma-check-state');
            if (state?.isConnected) states.add(state);
          }
          for (const state of states) {
            state.animate({opacity:[.3,1],translate:['0 3px','0 0']},{duration:180,easing:'ease-out'});
          }
        });
        updated.observe(list,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-expanded']});
      }
      const fitChecklist = () => {
        const height = Math.ceil(list.getBoundingClientRect().height);
        if (height && frame.height !== String(height)) frame.height = String(height);
      };
      new ResizeObserver(fitChecklist).observe(list);
      frame.hidden = false;
      fitChecklist();
      refreshArtwork();
    }

    button.addEventListener('click', () => {
      if (button.disabled) return;
      refreshColors();
      const nativeButton = engine.document.getElementById('configCheckBtn');
      nativeButton.click();
      onRun?.();
    });

    return {
      setActive(nextActive) {
        active = nextActive;
        panel.dataset.active = String(active);
        frame.inert = !active;
        updateControls();
        if (active && !engine && !loading) {
          loading = loadPanel().catch(() => {
            showFeedback('检查面板加载失败，切换配置 Tab 可重试。');
          }).finally(() => { loading = undefined; });
        }
      },
      setArtwork(url, image) {
        artworkUrl = url;
        artworkImage = image;
        artworkReady = false;
        updateControls();
        refreshArtwork();
      },
      setCard(index, url) {
        cardUrls[index] = url || null;
        if (!engine) return;
        engine.getCardImageList('manual')[index] = cardUrls[index];
        invalidateReports();
        void engine.analyzeMaterialDuplicates('manual');
      },
      refreshColors,
    };
  };
})();
