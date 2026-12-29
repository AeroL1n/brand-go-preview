(() => {
  function normalizeHex(value) {
    const hex = value.trim();
    return /^#?[\da-f]{6}$/i.test(hex) ? '#' + hex.replace(/^#/, '').toUpperCase() : null;
  }

  async function pickColor(picker, prepare = () => {}, afterSampling = () => {}) {
    const view = picker.ownerDocument.defaultView;
    if (view.EyeDropper) {
      try {
        const result = await new view.EyeDropper().open();
        prepare();
        picker.value = result.sRGBHex;
        for (const type of ['input', 'change']) picker.dispatchEvent(new view.Event(type, { bubbles: true }));
        afterSampling();
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    prepare();
    try { picker.showPicker(); } catch { picker.click(); }
  }

  function connectColorSwatch(button, picker, prepare, afterSampling) {
    const activate = (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      void pickColor(picker, prepare, afterSampling);
    };
    button.addEventListener('click', activate, true);
    if (button.tagName !== 'BUTTON') {
      button.addEventListener('keydown', (event) => {
        if (['Enter', ' '].includes(event.key)) activate(event);
      }, true);
    }
  }

  function createColorField({ label, onChange, onInvalid, defaultLabel }) {
    const element = document.createElement('div');
    element.className = 'workbench-color-field';
    const swatch = document.createElement('label');
    swatch.className = 'workbench-color-swatch';
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.setAttribute('aria-label', label + '取色器');
    const hex = document.createElement('input');
    hex.type = 'text';
    hex.maxLength = 7;
    hex.spellcheck = false;
    hex.className = 'workbench-hex-input';
    hex.setAttribute('aria-label', label + ' HEX');
    if (defaultLabel) hex.placeholder = defaultLabel;

    function setValue(value, updateText = true) {
      picker.value = value;
      swatch.style.backgroundColor = value;
      if (updateText) hex.value = value.toUpperCase();
    }

    let appliedColor;
    let isDefault = false;
    function commit(value, updateText) {
      isDefault = false;
      setValue(value, updateText);
      if (value === appliedColor) return;
      appliedColor = value;
      onChange(value);
    }
    for (const event of ['input', 'change']) {
      picker.addEventListener(event, () => commit(normalizeHex(picker.value), true));
    }
    hex.addEventListener('input', () => {
      const value = normalizeHex(hex.value);
      if (value) commit(value, false);
    });
    hex.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      hex.blur();
    });
    hex.addEventListener('blur', () => {
      if (isDefault && !hex.value.trim()) return;
      const value = normalizeHex(hex.value);
      if (value) setValue(value);
      else if (onInvalid) onInvalid();
      else setValue(picker.value);
    });
    swatch.append(picker);
    element.append(swatch, hex);
    return {
      element,
      setValue(value, showDefault = false) {
        isDefault = Boolean(defaultLabel && showDefault);
        setValue(value);
        if (isDefault) hex.value = '';
        appliedColor = undefined;
      },
    };
  }

  function bindScrollFades(root, panes, { alignToContent = false, alignToViewport = false, resizeTargets = [] } = {}) {
    const doc = root.ownerDocument;
    const view = doc.defaultView;
    const [topFade, bottomFade] = ['top', 'bottom'].map((edge) => {
      const fade = doc.createElement('div');
      fade.className = 'workbench-scroll-fade workbench-scroll-fade-' + edge;
      fade.setAttribute('aria-hidden', 'true');
      for (const strength of ['light', 'medium', 'strong']) {
        const layer = doc.createElement('span');
        layer.className = 'workbench-scroll-blur-' + strength;
        fade.append(layer);
      }
      root.append(fade);
      return fade;
    });

    function update() {
      const pane = panes.find((candidate) => candidate.clientHeight > 0);
      if (!pane) {
        topFade.style.opacity = '0';
        bottomFade.style.opacity = '0';
        return;
      }
      const rootBounds = root.getBoundingClientRect();
      const paneBounds = pane.getBoundingClientRect();
      const top = paneBounds.top - rootBounds.top - root.clientTop;
      topFade.style.top = top + 'px';
      bottomFade.style.bottom = root.clientHeight - top - paneBounds.height - 1 + 'px';
      if (alignToContent || alignToViewport) {
        const { paddingLeft, paddingRight } = view.getComputedStyle(pane);
        const leftPadding = alignToContent ? parseFloat(paddingLeft) : 0;
        const rightPadding = alignToContent ? parseFloat(paddingRight) : 0;
        const left = paneBounds.left - rootBounds.left - root.clientLeft + pane.clientLeft + leftPadding;
        const width = pane.clientWidth - leftPadding - rightPadding;
        for (const fade of [topFade, bottomFade]) {
          fade.style.left = left + 'px';
          fade.style.width = Math.max(0, width) + 'px';
        }
      }
      topFade.style.opacity = pane.scrollTop > 1 ? '1' : '0';
      bottomFade.style.opacity = pane.scrollHeight - pane.clientHeight - pane.scrollTop > 1 ? '1' : '0';
    }

    for (const pane of panes) pane.addEventListener('scroll', update, { passive: true });
    const resizeObserver = new view.ResizeObserver(update);
    for (const target of [root, ...panes, ...resizeTargets]) resizeObserver.observe(target);
    new view.MutationObserver(() => view.requestAnimationFrame(update)).observe(root, { childList: true, subtree: true });
    update();
    return update;
  }

  window.brandgoWorkbenchControls = { connectColorSwatch, createColorField, bindScrollFades };
})();
