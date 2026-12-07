# Archive · Ye Zhang

第一版：Astro 静态网站，日间天蓝、夜间藏蓝，10 个内容模块、Zotero 式文献浏览、主题/年份/状态筛选和详情面板。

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

`public/data/entries.json` 是文章数据数组。每条记录包含 module、category、title、date、summary、body；module 为 literature/cancer/knowledge/lexicon/research/insights/toolkit/gallery/life/collections 之一（论文记录请直接写 papers.json）。目前正文以纯文本显示，Markdown/MDX 独立文章页是下一阶段。见 templates/。

## 部署

新建 GitHub 仓库 Archive，上传本目录内容，在 Settings → Pages → Source 选择 GitHub Actions，推送 main。配置默认使用 https://zhangye-zoe.github.io/Archive/，如采用其他地址请修改 astro.config.mjs 的 site/base。不要提交未公开研究或私人日记，GitHub Pages 内容为公开内容。

## 当前范围

已实现静态浏览、检索、分类、详情和主题偏好本地保存；未实现在线编辑、Zotero 文件导入、跨设备同步、全站全文索引、闪卡、知识图谱。实际完整文献数据需本地迁移，初始数据为空。不自动发布、不修改旧 GitHub 仓库。
