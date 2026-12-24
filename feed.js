/* Posts are authored locally; paths in each index are relative to its feed page. */
function attachCategoryHelp(options, filter, help) {
  const group = document.createElement('span');
  group.className = 'category-group';
  filter.replaceWith(group);
  group.append(filter, help);
  help.hidden = false;

  const trigger = help.querySelector('button');
  const note = help.querySelector('[role="tooltip"]');
  function show() {
    note.hidden = false;
    // Keep the note inside the filter panel, including after the tags wrap.
    const left = help.offsetLeft + (help.offsetWidth - note.offsetWidth) / 2;
    note.style.left = Math.max(0, Math.min(left, options.clientWidth - note.offsetWidth)) + 'px';
    const above = help.getBoundingClientRect().top > window.innerHeight / 2;
    note.style.top = help.offsetTop + (above ? -note.offsetHeight : help.offsetHeight) + 'px';
  }
  function hide() { note.hidden = true; }
  help.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') show(); });
  help.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') hide(); });
  trigger.addEventListener('focus', () => { if (trigger.matches(':focus-visible')) show(); });
  trigger.addEventListener('click', show);
  trigger.addEventListener('blur', hide);
  document.addEventListener('pointerdown', event => { if (!help.contains(event.target)) hide(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
  window.addEventListener('resize', hide);
  window.addEventListener('popstate', hide);
}

async function loadFeed() {
  const feed = document.getElementById('post-feed');
  const status = document.getElementById('feed-status');
  const filters = document.getElementById('category-filter');
  const options = document.getElementById('category-options');
  const filterStatus = document.getElementById('filter-status');
  const sort = document.getElementById('feed-sort');
  if (!feed || !status || !filters || !options || !filterStatus || !sort) return;

  try {
    const [posts, categories] = await Promise.all([feed.dataset.index, feed.dataset.categories].map(async path => {
      const response = await fetch(path);
      if (!response.ok) throw new Error('Unable to load ' + path + '.');
      return response.json();
    }));
    if (!Array.isArray(posts)) throw new Error('Post index must be an array.');
    if (!Array.isArray(categories)) throw new Error('Category catalog must be an array.');
    const categoryNames = new Map();
    for (const category of categories) {
      if (!category || typeof category.id !== 'string' || !category.id.trim() || category.id !== category.id.trim() ||
          typeof category.name !== 'string' || !category.name.trim() || categoryNames.has(category.id)) {
        throw new Error('Category IDs must be nonempty and unique, and each category needs a name.');
      }
      categoryNames.set(category.id, category.name);
    }
    for (const post of posts) {
      if (!post || typeof post.title !== 'string' || !post.title.trim() ||
          typeof post.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(post.date) ||
          !Number.isFinite(Date.parse(post.date)) ||
          new Date(post.date).toISOString().slice(0, 10) !== post.date ||
          typeof post.url !== 'string') {
        throw new Error('Invalid post metadata.');
      }
      const url = new URL(post.url, document.baseURI);
      if (url.origin !== location.origin || !url.pathname.endsWith('.html')) {
        throw new Error('Post URLs must reference local HTML files.');
      }
      if (!Array.isArray(post.categories) || new Set(post.categories).size !== post.categories.length ||
          post.categories.some(id => typeof id !== 'string' || !categoryNames.has(id))) {
        throw new Error('Invalid categories for "' + post.title + '". Use IDs from this section\'s category catalog.');
      }
    }
    posts.sort((a, b) => b.date.localeCompare(a.date) || a.url.localeCompare(b.url, 'en', { numeric: true }));
    const rows = posts.map(post => {
      const article = document.createElement('article');
      article.className = 'post post-preview';
      if (typeof post.lang === 'string') article.lang = post.lang;
      const header = document.createElement('header');
      header.className = 'post-header';
      const time = document.createElement('time');
      time.dateTime = post.date;
      time.textContent = post.date;
      const heading = document.createElement('h2');
      const link = document.createElement('a');
      link.href = post.url;
      link.textContent = post.title;
      heading.append(link);
      header.append(time, heading);
      if (post.categories.length) {
        const labels = document.createElement('p');
        labels.className = 'post-categories';
        labels.textContent = post.categories.map(id => categoryNames.get(id)).join(' / ');
        header.append(labels);
      }
      article.append(header);
      feed.append(article);
      return { post, article, header };
    });
    // This page's catalog and index are the only source of filter data.
    // Selection lives in this page's URL, so identically named categories in
    // Blogs and Ramblings never share state or article membership.
    const buttons = new Map();
    function setParam(key, value) {
      const url = new URL(location.href);
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
      if (url.href !== location.href) history.pushState(null, '', url);
      applyFilter();
    }
    function addFilter(id, label, count) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label + ' (' + count + ')';
      button.setAttribute('aria-controls', 'post-feed');
      button.addEventListener('click', () => setParam('category', id));
      buttons.set(id, button);
      options.append(button);
    }
    let revision = 0;
    async function applyFilter() {
      const current = ++revision;
      const params = new URL(location.href).searchParams;
      const requested = params.get('category');
      const unknown = requested !== null && !categoryNames.has(requested);
      const selected = unknown ? null : requested;
      sort.value = params.get('sort') || 'date-desc';
      if (!sort.value) sort.value = 'date-desc';
      const visible = rows.filter(({ post, article }) => {
        article.hidden = selected !== null && !post.categories.includes(selected);
        return !article.hidden;
      });
      for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === selected));
      const label = selected === null ? 'All' : categoryNames.get(selected);
      const summary = (unknown ? 'Category not found in this section. ' : '') +
        (visible.length ? label + ': ' + visible.length + (visible.length === 1 ? ' post.' : ' posts.') :
          selected === null ? 'No posts yet.' : 'No posts in ' + label + ' yet.');
      filterStatus.textContent = summary;

      // Always start from the original date and sequence order for stable ties.
      if (sort.value === 'date-asc') {
        visible.sort((a, b) => a.post.date.localeCompare(b.post.date));
      } else if (visible.length && (sort.value === 'views-asc' || sort.value === 'views-desc')) {
        filterStatus.textContent = summary + ' Loading views…';
        const counts = new Map(await Promise.all(visible.map(async row =>
          [row, await window.readPostViews?.(row.header) ?? null]
        )));
        if (current !== revision) return;
        const direction = sort.value === 'views-asc' ? 1 : -1;
        visible.sort((a, b) => {
          const left = counts.get(a);
          const right = counts.get(b);
          if (left === null) return right === null ? 0 : 1;
          if (right === null) return -1;
          return direction * (left - right);
        });
        const missing = visible.filter(row => counts.get(row) === null).length;
        filterStatus.textContent = summary + (missing === visible.length ? ' Views unavailable. Newest first.' :
          missing ? ' Posts with unavailable counts appear last.' : '');
      }
      visible.forEach(({ article }, index) => {
        const before = feed.children[index];
        if (article !== before) feed.insertBefore(article, before);
      });
    }
    addFilter(null, 'All', posts.length);
    for (const category of categories) {
      const count = posts.filter(post => post.categories.includes(category.id)).length;
      if (count > 0) addFilter(category.id, category.name, count);
    }
    const help = filters.querySelector('[data-category-help]');
    if (help && buttons.has(help.dataset.categoryHelp)) {
      attachCategoryHelp(options, buttons.get(help.dataset.categoryHelp), help);
    }
    filters.hidden = false;
    sort.addEventListener('change', () => setParam('sort', sort.value === 'date-desc' ? null : sort.value));
    applyFilter();
    document.dispatchEvent(new Event('feed:ready'));
    window.addEventListener('popstate', applyFilter);
    window.addEventListener('pageshow', event => { if (event.persisted) applyFilter(); });
    let failed = 0;
    await Promise.all(rows.map(async ({ post, article }) => {
      try {
        const url = new URL(post.url, document.baseURI);
        const response = await fetch(url);
        if (!response.ok) throw new Error('Unable to load article.');
        const page = new DOMParser().parseFromString(await response.text(), 'text/html');
        const body = page.querySelector('[data-post-body]');
        if (!body) throw new Error('Article body is missing.');
        const excerpt = document.createElement('p');
        excerpt.className = 'post-excerpt';
        const summary = body.closest('.essay') && page.querySelector('meta[name="description"]')?.content;
        excerpt.textContent = summary || [...body.querySelectorAll('p')].map(p => p.textContent.trim()).join(' ').replace(/\s+/g, ' ');
        const more = document.createElement('span');
        more.className = 'post-read-more';
        more.textContent = 'Read full post ↗';
        article.append(excerpt, more);
      } catch (error) {
        failed += 1;
        const message = document.createElement('p');
        message.textContent = 'This post could not be loaded. Open its title to read it directly.';
        article.append(message);
        console.error(error);
      }
    }));
    status.textContent = posts.length === 0 ? 'No posts yet.' :
      failed ? 'Some posts could not be loaded. Please try refreshing the page.' : '';
    status.hidden = posts.length > 0 && failed === 0;
  } catch (error) {
    status.textContent = 'Posts could not be loaded. Check the local post index and category catalog. ' + error.message;
    console.error(error);
  }
}

loadFeed();
