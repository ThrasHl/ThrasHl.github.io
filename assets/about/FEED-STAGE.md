# Blogs and Ramblings

`blogs.html` and `ramblings.html` reuse `about.css`, the star field in `about.js`, and the shared curtain styles and transitions. Their `feed-stage.css` adds a retained stage frame and reading layout without changing Home or About me's styling.

Articles load through `feed.js` from their existing JSON indexes, newest first by default. The list shows plain-text paragraph excerpts, limited to four lines on desktop and three on mobile. Each entire card links to its original article HTML file through a native title link with an expanded click area.

Each section has its own category catalog (`posts/blogs-categories.json` or `posts/ramblings-categories.json`). Index entries use a `categories` array of exact IDs from that section's catalog. Filters show only categories with posts, alongside their counts. All remains available even for an empty feed. Readers can sort by date or views in either direction. The page URL stores both the category and the sort order. See `BLOGGING.md` for local editing instructions.

List headings reuse Home's `assets/home/wood-sign.svg` and Creepster font. Preview cards use `assets/home/wood-panel.svg`. `hanging-signs.css` runs one centered braid behind the heading, category controls and all visible cards. The braid follows the reading area's height as the list loads or filters change. Each board's `--hole-inset` controls where the braid passes behind it.

Standalone articles use the same sky, stage frame and curtain transitions, while retaining the dark reading cards and full body formatting. They display their own article title without a Blogs or Ramblings banner. When adding a post, copy one of the existing article HTML files to preserve the shared stylesheet and script links, then add its metadata to the appropriate JSON index. See `BLOGGING.md` for the summary-card workflow.

Navigation is positioned below the retained valance, and the reading area stays inside the side curtains. Bottom padding lets the final article scroll clear of the lower decoration. Reduced-motion preferences disable curtain transitions and star movement.
