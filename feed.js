/* Posts are authored locally; paths in each index are relative to its feed page. */
async function loadFeed() {
  const feed = document.getElementById('post-feed');
  const status = document.getElementById('feed-status');
  if (!feed || !status) return;

  try {
    const response = await fetch(feed.dataset.index);
    if (!response.ok) throw new Error('Unable to load post index.');
    const posts = await response.json();
    if (!Array.isArray(posts)) throw new Error('Post index must be an array.');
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
    }
    posts.sort((a, b) => b.date.localeCompare(a.date) || a.url.localeCompare(b.url));
    const articles = posts.map(post => {
      const article = document.createElement('article');
      article.className = 'post';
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
      article.append(header);
      feed.append(article);
      return article;
    });
    let failed = 0;
    await Promise.all(posts.map(async (post, index) => {
      try {
        const url = new URL(post.url, document.baseURI);
        const response = await fetch(url);
        if (!response.ok) throw new Error('Unable to load article.');
        const page = new DOMParser().parseFromString(await response.text(), 'text/html');
        const body = page.querySelector('[data-post-body]');
        if (!body) throw new Error('Article body is missing.');
        // Keep links and images relative to the original article, including fragments.
        for (const element of body.querySelectorAll('[href], [src]')) {
          for (const attribute of ['href', 'src']) {
            if (element.hasAttribute(attribute)) {
              element.setAttribute(attribute, new URL(element.getAttribute(attribute), url).href);
            }
          }
        }
        articles[index].append(document.importNode(body, true));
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
    status.textContent = 'Posts could not be loaded. Please try refreshing the page.';
    console.error(error);
  }
}

loadFeed();
