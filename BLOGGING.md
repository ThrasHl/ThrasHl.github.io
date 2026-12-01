# 本地文章维护

- `index.html`：首页三个入口。
- `about.html`：原个人主页内容。
- `blogs.html`：博客木牌摘要列表，按日期倒序排列，可按分类筛选。
- `ramblings.html`：闲聊（Ramblings），使用独立的文章索引和分类总览。
- 点击文章木牌可进入独立全文页。摘要桌面最多 4 行、手机最多 3 行。

## 分类设置（全部在本地编辑）

| 栏目 | 分类总览 | 每篇文章的分类 |
| --- | --- | --- |
| Blogs | `posts/blogs-categories.json` | `posts/blogs.json` 中的 `categories` |
| Ramblings | `posts/ramblings-categories.json` | `posts/ramblings.json` 中的 `categories` |

两个栏目的配置完全独立。如果在两边都设置 `internship`，它们仍是不同栏目的分类，只筛选各自栏目的文章。修改一个栏目的分类不会更改另一个栏目。

### 1. 编辑分类总览

例如，在 `posts/blogs-categories.json` 中维护：

```json
[
  { "id": "internship", "name": "internship" }
]
```

- `id`：分类标识，同一栏目内必须唯一，不能留空或包含首尾空格。文章使用此值，大小写必须完全一致。
- `name`：页面上显示的名称，可使用中文或英文。
- 数组顺序就是按钮显示顺序。`All` 按钮由页面自动生成，不需要写入文件。
- 仅显示文章数大于 0 的分类按钮，并标注文章数。空分类仍保留在配置中，添加文章后会自动显示；`All` 始终保留。若通过旧链接访问空分类，会显示无文章提示，可点 `All` 返回。

新增分类：向对应总览添加一项，例如 `{ "id": "computer-vision", "name": "Computer Vision" }`。调整显示名称时只改 `name`，文章索引无需修改。若修改或删除 `id`，须同步修改该栏目文章索引中使用它的所有 `categories`，否则页面会提示配置错误。

### 2. 设置文章所属分类

在对应文章索引项中填写 `categories` 数组。支持多个类别，例如：

```json
"categories": ["internship", "computer-vision"]
```

先在该栏目分类总览中添加上节的 `computer-vision` 后，上述文章会分别出现在 internship、Computer Vision 的筛选结果中。数组不能包含重复标识，也不能引用本栏目分类总览中不存在的标识。填写 `"categories": []` 表示暂不分类，仅在 `All` 中显示。

当前文章配置：

| 栏目 | 文章 | 分类 |
| --- | --- | --- |
| Blogs | 着手找日常实习的一些思绪 | internship |
| Ramblings | 写在冬日余晖杯的第1314天 | CS |

两个栏目都已移除样例文章和默认分类。Blogs 目前显示 internship，Ramblings 目前显示 CS；之后新增的空分类仍会自动隐藏。

### 3. 预览筛选

页面一次选择一个分类，点 `All` 恢复全部文章。筛选后仍按日期倒序排列，按钮括号中的数字为当前栏目的文章数。筛选保存在当前页面 URL 的 `category` 参数中，刷新或浏览器前进/后退可恢复选择，例如 `blogs.html?category=internship`。切换到 Ramblings 时不会带入 Blogs 的选择。

JSON 不支持注释或尾随逗号。修改后请通过下方 HTTP 服务预览；页面若出现配置错误，按提示核对文件及分类标识。

## 新增博客

### 文件命名与共用序号

所有 Blog 和 Rambling 文章统一使用 `YYYY-MM-DD-N.html`，例如 `2026-08-08-1.html`。文件名不包含栏目名称或标题。

- 日期与文章索引的 `date`、正文显示日期一致；补发旧文章时使用文章指定日期。
- 每个日期从 `1` 开始编号，按上传先后依次递增。Blog 和 Rambling 共用同一天的编号，不各自重新从 `1` 开始。
- 例如某天先上传 Blog，再上传 Rambling，两篇分别是 `2026-12-02-1.html` 和 `2026-12-02-2.html`；当天再上传一篇 Blog，则用 `2026-12-02-3.html`。
- 新建前检查两个索引和 `posts` 目录里该日期的文件，使用下一个序号；已删除文章的序号不复用，可从 Git 历史核对。已发布文章不因删除或移动栏目而重新编号。
- 页面仍按日期倒序显示，同一天按数字序号升序显示（`2` 在 `10` 前）。

当前文章分别为 `2026-08-08-1.html` 和 `2026-12-02-1.html`，日期不同，所以各自从 `1` 开始。

### 编辑与登记

1. 复制 `posts/2026-12-02-1.html`，在 `posts` 目录中按上述规则另存为新的 `.html` 文件。
2. 修改文件中的页面标题、描述、文章标题和日期。正文写在带有 `data-post-body` 属性的元素内，可使用段落、小标题、列表、图片等 HTML。
3. 在 `posts/blogs.json` 数组中增加一项，例如：

```json
{
  "title": "文章标题",
  "date": "2026-12-02",
  "url": "posts/2026-12-02-1.html",
  "lang": "zh-CN",
  "categories": ["internship"]
}
```

将示例中的 `url` 换成新文件的实际路径，不要覆盖已有文章。标题、日期与文章内保持一致。日期必须为 `YYYY-MM-DD`。索引中无需手工排序，页面自动按日期倒序显示；同日文章按数字序号升序排列。文章标题可点击，进入独立文章页面。

正文中的图片和链接相对于文章文件填写，例如图片放在 `posts/images` 时，可使用 `src="images/example.png"`。列表只提取正文段落作为纯文本摘要，完整图文和链接在独立文章页显示。

## 新增闲聊

可复制 `posts/2026-08-08-1.html` 作为文章模板，按同一套日期与共用序号规则命名，将索引项添加到 `posts/ramblings.json`，并从 `posts/ramblings-categories.json` 中选择分类标识填写 `categories`，例如 `["CS"]`。独立文章中的返回链接使用 `../ramblings.html`，链接文字使用 `Back to Ramblings`。

## 本地预览与发布

在仓库目录运行：

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 `http://127.0.0.1:8000/`。预览结束按 Ctrl+C 停止。博客列表通过 JavaScript 读取本地静态文件，需要 HTTP 服务，不能直接以 `file://` 打开预览。

修改完成并确认后，将文章、文章索引、分类总览和网站文件一起提交并 push，GitHub Pages 即可发布；没有在线编辑、账号或后台服务，也不需要额外构建步骤。
