# 本地文章维护

- `index.html`：首页三个入口。
- `about.html`：原个人主页内容。
- `blogs.html`：博客全文列表，按日期倒序排列，向下滚动阅读。
- `ramblings.html`：闲聊（Ramblings），使用相同的文章列表机制。

## 新增博客

1. 复制 `posts/2026-12-01-welcome.html`，在 `posts` 目录中保存为新的 `.html` 文件。
2. 修改文件中的页面标题、描述、文章标题和日期。正文写在带有 `data-post-body` 属性的元素内，可使用段落、小标题、列表、图片等 HTML。
3. 在 `posts/blogs.json` 数组中增加一项，例如：

```json
{
  "title": "文章标题",
  "date": "2026-12-01",
  "url": "posts/2026-12-01-welcome.html",
  "lang": "zh-CN"
}
```

将示例中的 `url` 换成实际文件路径，标题、日期与文章内保持一致。日期必须为 `YYYY-MM-DD`。索引中无需手工排序，页面自动按日期倒序显示；同日文章按路径排序。文章标题可点击，进入独立文章页面。

正文中的图片和链接相对于文章文件填写，例如图片放在 `posts/images` 时，可使用 `src="images/example.png"`。列表加载正文时会保留这些相对路径的指向。

## 新增闲聊

可复制 `posts/2026-12-01-small-thoughts.html` 作为短文模板，将索引项添加到 `posts/ramblings.json`。独立文章中的返回链接使用 `../ramblings.html`，链接文字使用 `Back to Ramblings`。

## 本地预览与发布

在仓库目录运行：

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 `http://127.0.0.1:8000/`。预览结束按 Ctrl+C 停止。博客列表通过 JavaScript 读取本地静态文件，需要 HTTP 服务，不能直接以 `file://` 打开预览。

修改完成后，将文章、索引和网站文件一起提交并 push，GitHub Pages 即可发布；没有在线编辑、账号或后台服务，也不需要额外构建步骤。
