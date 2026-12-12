(() => {
  const root = document.documentElement;
  const script = document.currentScript;
  const siteRoot = new URL('.', script.src);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const staticHome = script.hasAttribute('data-home') &&
    matchMedia('(max-width: 700px), (hover: none), (pointer: coarse)').matches;
  const arrivalKey = 'curtain:destination';
  let fromSite = document.referrer.startsWith(siteRoot.href) ||
    performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  try {
    if (sessionStorage.getItem(arrivalKey) === location.pathname) fromSite = true;
    sessionStorage.removeItem(arrivalKey);
  } catch {
    // Private browsing can disable storage. Referrer and history still work.
  }

  if (!motion.matches && (!staticHome || fromSite)) root.classList.add('page-entering');

  let panel;
  const lockedElements = new Map();
  let navigating = false;
  let exitTimer;
  let entryTimer;
  let finishExit;

  function lock() {
    root.setAttribute('aria-busy', 'true');
    for (const element of document.querySelectorAll('.stage-content, .site-header, main.page, main.reading-page')) {
      lockedElements.set(element, element.inert);
      element.inert = true;
    }
  }
  function unlock() {
    for (const [element, previous] of lockedElements) element.inert = previous;
    lockedElements.clear();
    root.removeAttribute('aria-busy');
  }
  function finishOpening() {
    clearTimeout(entryTimer);
    root.classList.remove('page-entering', 'page-opening');
    unlock();
    document.dispatchEvent(new Event('curtain:ready'));
  }
  function reveal() {
    if (!panel || !root.classList.contains('page-entering') || document.hidden) return;
    if (motion.matches) return finishOpening();
    lock();
    root.classList.replace('page-entering', 'page-opening');
    entryTimer = setTimeout(finishOpening, 3500);
  }
  function restore() {
    clearTimeout(exitTimer);
    clearTimeout(entryTimer);
    if (finishExit) panel.removeEventListener('transitionend', finishExit);
    finishExit = null;
    navigating = false;
    unlock();
    root.classList.remove('page-leaving', 'page-opening');
    root.classList.add('page-entering');
    // Discard an in-progress animation frozen in the history snapshot.
    panel.getAnimations?.().forEach(animation => animation.cancel());
    reveal();
  }
  document.addEventListener('click', event => {
    if (navigating || root.matches('.page-entering, .page-opening')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || destination.protocol !== location.protocol ||
        !destination.pathname.startsWith(siteRoot.pathname) ||
        !(destination.pathname.endsWith('.html') || destination.pathname.endsWith('/')) ||
        (destination.pathname === location.pathname && destination.search === location.search)) return;
    if (motion.matches || !panel) return;
    event.preventDefault();
    navigating = true;
    lock();
    finishExit = transition => {
      if (transition && (transition.target !== panel || transition.propertyName !== 'transform')) return;
      if (!navigating) return;
      clearTimeout(exitTimer);
      panel.removeEventListener('transitionend', finishExit);
      finishExit = null;
      try {
        sessionStorage.setItem(arrivalKey, destination.pathname);
      } catch {
        // Navigation must not depend on storage access.
      }
      location.assign(destination.href);
    };
    panel.addEventListener('transitionend', finishExit);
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
  document.addEventListener('DOMContentLoaded', () => {
    panel = document.querySelector('.curtain-frame .curtain-left');
    if (!panel) return finishOpening();
    panel.addEventListener('animationend', event => {
      if (event.target === panel && event.animationName === 'curtain-open' &&
          root.classList.contains('page-opening')) finishOpening();
    });
    if (root.classList.contains('page-entering')) reveal();
    else finishOpening();
  });
  document.addEventListener('visibilitychange', reveal);
  window.addEventListener('pageshow', event => { if (event.persisted && panel) restore(); });
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    if (finishExit) finishExit();
    else if (root.matches('.page-entering, .page-opening')) finishOpening();
  });
})();
