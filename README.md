# GPDdev Projects

<div align="center"><img alt="Tests: Node.js" src="https://img.shields.io/badge/tests-node%20--test-315942"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-315942"><img alt="Version: 2.4.7" src="https://img.shields.io/badge/version-2.4.7-bb593d"><img alt="Language: HTML, CSS, JavaScript" src="https://img.shields.io/badge/language-HTML%20%2F%20CSS%20%2F%20JavaScript-586a73"></div>

[简体中文](https://dev.hachile.org/) / [繁體中文](https://dev.hachile.org/fz/) / [English](https://dev.hachile.org/en/) / [日本語](https://dev.hachile.org/ja/) / [한국어](https://dev.hachile.org/ko/) / [Deutsch](https://dev.hachile.org/de/) / [Français](https://dev.hachile.org/fr/) / [Italiano](https://dev.hachile.org/it/)

## 目录

- [介绍](#介绍)
- [本地预览](#本地预览)
- [更新项目与 Star](#更新项目与-star)
- [发布](#发布)
- [参与贡献](#参与贡献)
- [许可证](#许可证)

## 介绍

GPDdev 的开发作品集。右上角的语言菜单提供八个独立网址。简体中文使用根目录，繁体中文用 `/fz/`，其余依次为 `/en/`、`/ja/`、`/ko/`、`/de/`、`/fr/`、`/it/`。项目内容与语言链接都在静态 HTML 中，禁用 JavaScript 也能阅读和切换。

可按移动应用、桌面软件、网站、AI 工具、数据分析和游戏筛选，也可以按名称排序。按 `/` 搜索项目、仓库或技术栈。切换语言时保留分类、排序和链接中的项目锚点。搜索词只在当前页面使用。

现收录 26 个项目，按 GitHub Star 数降序展示，数量相同则按仓库名排序，没有固定置顶。循济 TongjiTap（原 Tongji-TapLoop）提供 Android 多步骤点击辅助功能介绍、实际界面截图、[官网入口](https://tap.hachile.org/)和 QQ 交流群号 934139029；hanhua 提供游戏与影视汉化介绍、中文实机截图及在线演示入口。项目功能、下载方式及许可证以各自仓库为准。

[《最后一班嘉松线》](https://dev.hachile.org/#lastbus) 是一款中文第一人称校园恐怖短篇。可在[浏览器中直接游玩](https://dev.hachile.org/games/last-bus/)，也能从[游戏仓库](https://github.com/GPDdev/last-bus-jiasong)下载离线版。

[《站长：1998—2026》](https://dev.hachile.org/games/bbs-sysop/) 可以直接在浏览器里玩，游戏语言为简体中文。[游戏仓库](https://github.com/GPDdev/bbs-sysop) 提供源码、离线版和上手指南。更新时将游戏仓库的 `index.html` 和 `LICENSE` 同步到 `games/bbs-sysop/`，并将开场截图同步到 `assets/projects/bbs-sysop.png`。

[AI 视频课堂](https://learn.hachile.org/) 提供三节示例课。AGI Relay 卡片标注了服务器待接入的预览状态。序铃 DayChime 展示离线作息、铃声提醒、专注倒计时与实际界面。同济野史与 AI 视频课堂的照片保留作者、来源和许可信息。

[同济活动日历](https://events.hachile.org/) 展示同济校园活动与竞赛日历，提供官网截图和访问入口；[生辰邮局 Birthday Post](https://github.com/GPDdev/BirthdayPost) 展示本地生日资料整理、提醒和祝福编辑功能，并使用仓库中的 Windows 界面截图。两者均参与每次发布时的 Star 排序。

[Hachmail](https://mail.hachile.org/) 提供网页邮箱项目入口，附有[项目仓库](https://github.com/GPDdev/mail.hachile.org)链接与原创信封主题封面。可在网站申请 @hachile.org 邮箱。

[拾简工具箱](https://dev.hachile.org/#shijian) 提供十个本地文件工具。卡片展示仓库中的真实界面，提供源码和 Windows x64 完整包入口。项目数据的可选字段 `download` 指向发行包。每个项目的 `id` 都是页面锚点，更新项目时请保持稳定。

网站使用原生 HTML、CSS、JavaScript，构建只依赖 Node.js 标准库；无需 npm install，没有浏览器端 GitHub API 请求和第三方字体。

[帧序 Studio](https://dev.hachile.org/#zhenxu) 支持中文视频分镜编辑、离线配音和字幕合成。访问[项目仓库](https://github.com/GPDdev/ZhenxuStudio)查看 Windows 安装步骤与极光示例。

[轨绘](https://dev.hachile.org/#guihui) 可以按城市名载入真实地图，逐站画线，按开通日期生成轨道交通发展史视频。卡片提供[项目源码](https://github.com/GPDdev/GuiHui)和 [Windows x64 下载](https://github.com/GPDdev/GuiHui/releases/latest/download/GuiHui-Windows-x64.exe)。

## 本地预览

需要 Node.js 22 或更新版本。使用已保存的 Star 快照构建：

```sh
node scripts/build.mjs
python -m http.server 8000 --directory dist
```

打开 [中文预览](http://localhost:8000/)或[英文预览](http://localhost:8000/en/)。也可以使用其他静态服务器；部署文件位于 dist/。GitHub Pages 会将 `/en` 自动转到 `/en/`。

## 更新项目与 Star

| 文件 | 用途 |
| --- | --- |
| data/projects.json | 项目基本信息、分类、简体中文与英文文案、技术标签、网站及下载入口 |
| data/ui.json | 八种语言的菜单、按钮、筛选与辅助阅读标签 |
| data/locales/ | 另外六种语言的项目标题、类别、介绍和图片说明，按项目 ID 索引 |
| data/stars.json | 最近一次成功查询的 Star 快照与时间 |
| 根目录与各语言目录的 index.html | 构建生成的静态页面，请勿直接编辑 |
| assets/style.css、assets/covers.css | 响应式布局和项目封面 |
| assets/gallery.js | 本地搜索、筛选、排序和语言切换时保留选择 |
| assets/projects/ | 仓库截图和项目横幅 |
| games/last-bus/index.html | 从游戏仓库复制的单文件发行版，含游戏与 Three.js 的 MIT 许可。更新时用上游重新构建的 HTML 替换，并保留相同的访问路径。 |
| games/bbs-sysop/ | 《站长：1998—2026》单文件游戏和 MIT 许可证 |
| scripts/build.mjs | 获取 Star、排序、生成八语静态页面并输出 dist/ |
| scripts/render.mjs、scripts/art.mjs、scripts/icons.mjs | 页面模板、项目插画与图标 |
| test/build.test.mjs | 名单、排序、异常响应、安全转义、语言路由及项目入口检查 |
| .github/workflows/pages.yml | 每次 main 推送后查询 Star、检查并部署 |
| CNAME / icon.png | 自定义域名与用户提供的图标 |

修改项目后，在 Dev 目录依次刷新快照、生成页面和运行测试。

```sh
node scripts/build.mjs --refresh
node --test
```

--refresh 会逐个查询公开仓库并更新快照与页面。可通过环境变量 GITHUB_TOKEN 或 GH_TOKEN 使用自己的令牌，避免匿名 API 限额；不要把令牌写入代码或提交到仓库。没有该选项时使用已有快照，可离线构建。

如果任何查询失败、仓库身份不匹配或 Star 数据无效，构建失败，旧快照及线上站点保留，不会把错误记作 0。处理网络、权限或限额问题后重新执行。新增项目时，在 `data/projects.json` 中设置 `id`、`repo`、`category` 和中英文信息，再在六份语言文件中添加同一 ID 的译文。带截图的项目还需提供八种语言的 `alt`。其他项目的插画在 `scripts/art.mjs` 定义。移除项目时同步清理译文并重新构建。署名与来源链接分别使用 `imageCredit` 和 `imageCreditUrl`，许可信息记录在 [素材说明](assets/README.md)。

## 发布

GitHub Pages 使用 GitHub Actions。推送到 main 或在 Actions 手动运行 **Update stars and deploy**，会：

1. 运行 Node.js 检查。
2. 使用自动提供的 GITHUB_TOKEN 获取所有项目最新 Star。
3. 使用同一份 Star 快照生成八种语言的静态页面，将 dist/ 部署到 Pages。

CI 生成结果只进入部署产物，不会反复产生机器人提交。线上 data/stars.json 可查看该次部署的实际快照；本地快照在下次 --refresh 时更新。排序在每次发布时刷新，不随每位访客实时请求。

自定义域名保存在 CNAME。发布流程不更改 DNS；GitHub Pages 设置应保持 GitHub Actions 作为 Source。

## 参与贡献

通过 [Issues](https://github.com/GPDdev/dev.hachile.org/issues) 指出失效链接或资料错误。修改构建逻辑后运行 node --test；界面变更请检查八种语言、桌面和窄屏、键盘焦点与图片加载。

## 许可证

页面与构建代码使用 [MIT License](LICENSE)。icon.png 为用户提供的图像，首页夜景为生成的插画。项目原有截图、照片与图标不包含在此代码许可中。来源见 [素材说明](assets/README.md)；被展示项目与素材保留各自的权利及授权。
