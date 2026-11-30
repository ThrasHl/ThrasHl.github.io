(() => {
  const root = document.documentElement;
  const siteRoot = new URL('.', document.currentScript.src);
  const frame = document.querySelector('.curtain-frame');
  if (!frame) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const panel = frame.querySelector('.curtain-left');
  const lockedElements = new Map();
  let navigating = false;
  let exitTimer;
  let entryTimer;
  let finishExit;

  function unlock() {
    for (const [element, previous] of lockedElements) element.inert = previous;
    lockedElements.clear();
    root.removeAttribute('aria-busy');
  }
  function reveal() {
    clearTimeout(exitTimer);
    clearTimeout(entryTimer);
    if (finishExit) panel.removeEventListener('transitionend', finishExit);
    finishExit = null;
    navigating = false;
    unlock();
    root.classList.remove('page-leaving');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.classList.remove('page-entering');
      entryTimer = setTimeout(() => {
        root.classList.remove('page-opening');
        document.dispatchEvent(new Event('curtain:ready'));
      }, motion.matches ? 0 : 1400);
    }));
  }
  document.addEventListener('click', event => {
    if (navigating) { event.preventDefault(); event.stopImmediatePropagation(); return; }
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || destination.protocol !== location.protocol ||
        !destination.pathname.startsWith(siteRoot.pathname) ||
        !(destination.pathname.endsWith('.html') || destination.pathname.endsWith('/')) ||
        (destination.pathname === location.pathname && destination.search === location.search)) return;
    if (motion.matches) return;
    event.preventDefault();
    navigating = true;
    clearTimeout(entryTimer);
    root.setAttribute('aria-busy', 'true');
    for (const element of document.querySelectorAll('.stage-content, .site-header, main.page, main.reading-page')) {
      lockedElements.set(element, element.inert);
      element.inert = true;
    }
    finishExit = transition => {
      if (transition && (transition.target !== panel || transition.propertyName !== 'transform')) return;
      if (!navigating) return;
      clearTimeout(exitTimer);
      panel.removeEventListener('transitionend', finishExit);
      finishExit = null;
      location.assign(destination.href);
    };
    panel.addEventListener('transitionend', finishExit);
    root.classList.remove('page-entering', 'page-opening');
    root.classList.add('page-leaving');
    exitTimer = setTimeout(() => { if (finishExit) finishExit(); }, 1600);
  }, true);
  for (const type of ['wheel', 'touchmove']) {
    document.addEventListener(type, event => { if (navigating) event.preventDefault(); }, { passive: false });
  }
  document.addEventListener('keydown', event => {
    if (navigating && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener('pageshow', event => { if (event.persisted) { root.classList.add('page-opening'); reveal(); } });
  motion.addEventListener('change', () => { if (motion.matches && finishExit) finishExit(); });
  reveal();
})();
