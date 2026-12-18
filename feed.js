/* Posts are authored locally; paths in each index are relative to its feed page. */
async function loadFeed() {
  const feed = document.getElementById('post-feed');
  const status = document.getElementById('feed-status');
  const filters = document.getElementById('category-filter');
  const options = document.getElementById('category-options');
  const filterStatus = document.getElementById('filter-status');
  if (!feed || !status || !filters || !options || !filterStatus) return;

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
    const articles = posts.map(post => {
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
      return article;
    });
    // This page's catalog and index are the only source of filter data.
    // Selection lives in this page's URL, so identically named categories in
    // Blogs and Ramblings never share state or article membership.
    const buttons = new Map();
    function addFilter(id, label, count) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label + ' (' + count + ')';
      button.setAttribute('aria-controls', 'post-feed');
      button.addEventListener('click', () => {
        const url = new URL(location.href);
        if (id === null) url.searchParams.delete('category');
        else url.searchParams.set('category', id);
        if (url.href !== location.href) history.pushState(null, '', url);
        applyFilter();
      });
      buttons.set(id, button);
      options.append(button);
    }
    function applyFilter() {
      const requested = new URL(location.href).searchParams.get('category');
      const unknown = requested !== null && !categoryNames.has(requested);
      const selected = unknown ? null : requested;
      let visible = 0;
      posts.forEach((post, index) => {
        const matches = selected === null || post.categories.includes(selected);
        articles[index].hidden = !matches;
        if (matches) visible += 1;
      });
      for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(id === selected));
      const label = selected === null ? 'All' : categoryNames.get(selected);
      filterStatus.textContent = (unknown ? 'Category not found in this section. ' : '') +
        (visible ? label + ': ' + visible + (visible === 1 ? ' post.' : ' posts.') :
          selected === null ? 'No posts yet.' : 'No posts in ' + label + ' yet.');
      filterStatus.hidden = false;
    }
    addFilter(null, 'All', posts.length);
    for (const category of categories) {
      const count = posts.filter(post => post.categories.includes(category.id)).length;
      if (count > 0) addFilter(category.id, category.name, count);
    }
    filters.hidden = false;
    applyFilter();
    document.dispatchEvent(new Event('feed:ready'));
    window.addEventListener('popstate', applyFilter);
    let failed = 0;
    await Promise.all(posts.map(async (post, index) => {
      try {
        const url = new URL(post.url, document.baseURI);
        const response = await fetch(url);
        if (!response.ok) throw new Error('Unable to load article.');
        const page = new DOMParser().parseFromString(await response.text(), 'text/html');
        const body = page.querySelector('[data-post-body]');
        if (!body) throw new Error('Article body is missing.');
        const excerpt = document.createElement('p');
        excerpt.className = 'post-excerpt';
        excerpt.textContent = [...body.querySelectorAll('p')].map(p => p.textContent.trim()).join(' ').replace(/\s+/g, ' ');
        const more = document.createElement('span');
        more.className = 'post-read-more';
        more.textContent = 'Read full post ↗';
        articles[index].append(excerpt, more);
      } catch (error) {
        failed += 1;
        const message = document.createElement('p');
        message.textContent = 'This post could not be loaded. Open its title to read it directly.';
        articles[index].append(message);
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
