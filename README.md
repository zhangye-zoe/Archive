# Archive · Ye Zhang

第一版：Astro 静态网站，日间天蓝、夜间藏蓝，6 个主栏目、Zotero 式文献浏览、主题/年份/状态筛选和详情面板。

## 本地运行

```bash
npm install
npm run dev
```

访问终端输出的地址（通常为 http://localhost:4321/Archive/）。

## 导入旧库（在 Archive 根目录执行）

```bash
git clone https://github.com/zhangye-zoe/PathOmics-Literature.git ../PathOmics-Literature
npm run migrate -- ../PathOmics-Literature
npm run dev
```

迁移脚本读取旧 script.js 的数据定义部分，将 topics 中的论文按规范化标题去重，保留原分类、标签、摘要、笔记字段和 PDF 路径，复制 notes/，并额外保存 legacy-topics.json。只对自己信任的旧仓库运行；该脚本没有对真实完整源文件做端到端测试。旧站独立的首页阅读队列、最近录用列表、浏览器本地草稿等未纳入自动迁移范围。导入后核对论文数量、重复标题、分类和 PDF 路径。迁移会覆盖 papers.json，先备份手工修改。

## 添加内容

`public/data/entries.json` 是文章数据数组。每条记录包含 module、category、title、date、summary、body；module 为 literature/cancer/knowledge/lexicon/research/insights/toolkit/gallery/life/collections 之一（论文记录请直接写 papers.json）。正文支持纯文本、可选 tags（字符串数组）、refs（label/url 对象数组）、organ（词汇所属器官）。主栏目为 Literature、Cancer Atlas、Lexicon、Insights、Life、Toolkit；Knowledge 移出主导航，旧 knowledge/research/collections 链接及记录保留。gallery 并入 insights。Life 以 Moments、Cooking、Photography、Calligraphy、Books、Travel 记录公开日常内容。Cancer Atlas 正文以英文为主，中文仅辅助专业术语理解。乳腺专题维护于 src/scripts/breast-atlas.js；切片使用来源链接及本地普通图像预览（非 SVS/DICOM 查看器）。见 templates/。

## 部署

新建 GitHub 仓库 Archive，上传本目录内容，在 Settings → Pages → Source 选择 GitHub Actions，推送 main。配置默认使用 https://zhangye-zoe.github.io/Archive/，如采用其他地址请修改 astro.config.mjs 的 site/base。不要提交未公开研究或私人日记，GitHub Pages 内容为公开内容。

## 当前范围

已实现静态浏览、检索、分类、详情和主题偏好本地保存；未实现在线编辑、Zotero 文件导入、跨设备同步、全站全文索引、闪卡、知识图谱。已保留现有迁移文献和知识数据。不修改旧 Literature 或个人主页仓库。

## Extending the organ atlas

- `src/scripts/breast-atlas.js`: existing breast cancer atlas.
- `src/scripts/lung-atlas.js`: lung cancer educational atlas (anatomy, histology, diagnostic workflow, biomarkers and references).
- `src/scripts/cancer-atlas.js`: register further organ modules here with a unique id, English/Chinese label, renderer and event binder. Each organ owns its own tabs and content; do not duplicate the main routing logic.
- Add any organ-specific notes to `public/data/entries.json` with `module: "cancer"` and the corresponding category.

Conference entries in `public/data/papers.json` use the existing paper schema. New conference records are initially **To read**; the source link and short research-oriented summary are not personal reading notes.
