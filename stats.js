(() => {
  if (location.origin !== 'https://thrashl.github.io' || window.top !== window) return;

  const api = 'https://countapi.mileshilliard.com/api/v1/';
  const visitorsKey = 'thrashl_github_io_site_visitors';
  const viewsKey = 'thrashl_github_io_site_views';
  const resumeKey = 'thrashl_github_io_resume_views';
  const totals = document.querySelector('.site-stats');
  const article = document.querySelector('.article-page .post-header time');
  const numbers = new Intl.NumberFormat('en-US');

  function articleKey(url) {
    const filename = new URL(url).pathname.split('/').pop();
    return 'thrashl_github_io_post_' + filename.replace(/\.html$/, '').replaceAll('-', '_');
  }

  async function count(key, increment) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(api + (increment ? 'hit/' : 'get/') + encodeURIComponent(key), {
        cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal
      });
      if (!response.ok && (increment || response.status !== 404)) return null;
      const result = await response.json();
      if (response.status === 404 && result.error === 'Key not found') return 0;
      if (result.key !== key || !/^\d+$/.test(result.value)) return null;
      const value = Number(result.value);
      return Number.isSafeInteger(value) ? value : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  function display(element, value, label) {
    if (!element || value === null) return;
    element.textContent = numbers.format(value) + ' ' + label + (value === 1 ? '' : 's');
    element.hidden = false;
    if (totals) totals.hidden = false;
  }

  async function countVisitor() {
    try {
      if (!localStorage.getItem(visitorsKey)) {
        const visitors = await count(visitorsKey, true);
        if (visitors !== null) localStorage.setItem(visitorsKey, '1');
        return visitors;
      }
    } catch {
      // Without persistent storage, don't count every page as a new visitor.
    }
    return totals ? count(visitorsKey, false) : null;
  }

  function viewLabel(element, className = 'post-views') {
    const label = document.createElement('span');
    label.className = className;
    label.lang = 'en';
    label.hidden = true;
    element.after(label);
    return label;
  }

  const resumeViews = Array.from(document.querySelectorAll('a[data-resume]'), link => {
    link.addEventListener('click', event => {
      if (!event.defaultPrevented && event.button === 0) updateResume(true);
    });
    link.addEventListener('auxclick', event => {
      if (!event.defaultPrevented && event.button === 1) updateResume(true);
    });
    return viewLabel(link, 'resume-views');
  });
  let lastResumeCount = 0;
  async function updateResume(increment) {
    const value = await count(resumeKey, increment);
    // A slow initial read can arrive after the user opens the PDF.
    if (value === null || value < lastResumeCount) return;
    lastResumeCount = value;
    for (const label of resumeViews) display(label, value, 'view');
  }

  const articleViews = article && viewLabel(article);
  function updatePage(increment) {
    if (resumeViews.length) updateResume(false);
    if (increment || totals) {
      count(viewsKey, increment).then(value => display(document.getElementById('site-views'), value, 'View'));
    }
    if (increment) {
      const visitors = navigator.locks ? navigator.locks.request(visitorsKey, countVisitor) : countVisitor();
      visitors.then(value => display(document.getElementById('site-visitors'), value, 'Visitor')).catch(() => {});
    } else if (totals) {
      count(visitorsKey, false).then(value => display(document.getElementById('site-visitors'), value, 'Visitor'));
    }
    if (articleViews) {
      count(articleKey(location.href), increment).then(value => display(articleViews, value, 'view'));
    }
  }

  // Lazy previews and view sorting share one read per article, including in-flight requests.
  const previewReads = new Map();
  function readPreview(header) {
    if (previewReads.has(header)) return previewReads.get(header);
    const key = articleKey(header.querySelector('a').href);
    const label = header.querySelector('.post-views') || viewLabel(header.querySelector('time'));
    const read = count(key, false).then(value => {
      if (previewReads.get(header) === read) {
        if (value === null) {
          label.hidden = true;
          previewReads.delete(header);
        } else display(label, value, 'view');
      }
      return value;
    });
    previewReads.set(header, read);
    return read;
  }
  window.readPostViews = readPreview;
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      readPreview(entry.target);
    }
  }, { rootMargin: '240px' });

  function refreshPreviews() {
    for (const header of document.querySelectorAll('.post-preview .post-header')) {
      if (observer) observer.observe(header);
      else readPreview(header);
    }
  }
  document.addEventListener('feed:ready', refreshPreviews);

  function firstView() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', firstView);
    updatePage(true);
  }
  document.addEventListener('visibilitychange', firstView);
  firstView();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    updatePage(false);
    previewReads.clear();
    refreshPreviews();
  });
})();
