# 我的成长主页 · My Growth Homepage

> 陈城鸿的个人成长主页：记录从「不会」到「会」的过程，也作为以后找实习、参加比赛时的个人名片。

![首页预览](assets/img/preview-home.png)

这是一个**纯静态**的个人网站，只用原生 HTML / CSS / JavaScript 写成，没有任何框架和运行时依赖。双击 `index.html` 就能在浏览器里打开；`tools/build.py` 只用于同步公共页头/页脚模板，不运行也不影响页面。

- 作者：陈城鸿，华中科技大学软件学院软件工程专业 2026 级本科生
- 邮箱：<u202617611@hust.edu.cn>
- GitHub：<https://github.com/VictoriaIvory>
- GitHub 仓库：<https://github.com/VictoriaIvory/my-homepage>
- 在线主页：<https://victoriaivory.github.io/my-homepage/>

## 项目简介

这个主页记录了 5 条学习记录，涉及 C 语言实验、校园失物招领页、Transformer 自注意力、极限定义和 Git 使用；技能页列出 6 项技能并附 3 段代码证据，项目页整理了 3 个作品，联系页提供邮箱、GitHub 与留言表单。接下来我会每学完一个知识点就补一条「学了什么—卡在哪—怎么解决」的记录，并补充项目截图、仓库链接和技能证据。

---

## 一、页面结构

全站共 5 个页面，共用一套导航、样式和脚本：

| 页面 | 文件 | 内容 |
|---|---|---|
| 首页 · 关于我 | `index.html` | 自我介绍、学习方向、一句话介绍、最新记录、页面导览 |
| 学习记录 | `learning.html` | 5 条学习记录（时间 / 学了什么 / 遇到什么问题 / 怎么解决或没解决），支持筛选、搜索、新增、删除、导出 |
| 技能展示 | `skills.html` | 6 项技能，每项都写「用它做过什么」，并配 3 段代码 / 配置作为证据 |
| 项目作品 | `projects.html` | 3 个项目，每个都写清：解决什么问题、我负责什么、用了什么技术、最大的困难 |
| 联系方式 | `contact.html` | 邮箱、GitHub、留言表单；不放手机号、家庭住址等隐私信息 |

## 二、功能与交互

- **多页面跳转**：顶部导航在 5 个页面之间切换，并用 `aria-current` 标出当前页；移动端折叠为汉堡菜单。
- **深浅色主题**：右上角按钮切换，选择记在 `localStorage`，刷新后保持；首次访问跟随系统偏好。
- **学习记录筛选 + 搜索**：按标签（C 语言 / Web 前端 / AI / 数学 / 工具 / 其他）筛选，按关键词实时搜索。
- **学习记录表单**：填写日期、标签、标题、学了什么、遇到什么问题、怎么解决，保存进浏览器 `localStorage`，新增的记录可删除、可导出 JSON。
- **留言表单**：校验称呼、邮箱格式、留言长度，通过后生成 `mailto:` 邮件；也可以一键复制内容。
- **复制按钮**：复制邮箱和 GitHub 地址，优先用 Clipboard API，失败时退回旧方案。
- **技能证据标签页**：三个代码 / 配置片段之间切换，支持左右方向键、Home、End。
- **无障碍与细节**：跳转到正文的 skip link、可见焦点、`prefers-reduced-motion` 降级、打印样式、滚动出现动画（`IntersectionObserver`）。

## 三、技术方案

| 项目 | 说明 |
|---|---|
| 结构 | HTML5，语义化标签（`header` / `nav` / `main` / `section` / `article` / `footer`） |
| 样式 | 原生 CSS：CSS 变量做设计令牌，Grid / Flex 布局，媒体查询响应式，`color-mix()` 做半透明层次 |
| 脚本 | 原生 JavaScript（ES2017 起），无框架、无打包 |
| 数据 | 学习记录的新增项存在 `localStorage`（键：`growth.records.v1`），主题存在 `growth.theme` |
| 部署 | 已部署到 GitHub Pages：<https://victoriaivory.github.io/my-homepage/>（由 `main` 分支根目录发布） |
| 维护 | 公共页头 / 页脚由 `partials/header.html`、`partials/footer.html` 提供，`tools/build.py` 同步到 5 个页面；改导航或页脚只需改一处。 |

## 四、如何运行

**方式一：双击打开（最简单）**

直接双击 `index.html`。所有资源都用相对路径，`file://` 协议下也能正常显示。

> 注意：个别浏览器会限制 `file://` 页面使用 `localStorage`，此时学习记录的「保存」可能失效。遇到这种情况请用方式二。

**方式二：本地静态服务器（推荐）**

```bash
# 进入项目目录（clone 本仓库后默认是 my-homepage）
cd my-homepage

# Python 3 自带服务器，任选其一
python -m http.server 8000
# 或者
python3 -m http.server 8000
```

然后访问 <http://localhost:8000>。

VS Code 用户也可以安装 Live Server 插件，右键 `index.html` → Open with Live Server。

**无需安装依赖**，没有 `npm install`，运行页面不需要构建命令；仓库附带的 `tools/build.py` 只负责同步公共页头/页脚模板，可选。

## 五、目录结构

```text
my-homepage/
├─ index.html               # 首页 / 关于我
├─ learning.html            # 学习记录
├─ skills.html              # 技能展示
├─ projects.html            # 项目作品
├─ contact.html             # 联系方式
├─ assets/
│  ├─ css/style.css         # 全站样式（设计变量 / 布局 / 响应式 / 打印）
│  ├─ js/main.js            # 全站脚本（主题 / 导航 / 表单 / 筛选 / 标签页）
│  ├─ img/favicon.svg       # 站点图标
│  └─ img/preview-home.png  # 首页预览截图（README 使用）
├─ partials/
│  ├─ header.html           # 公共页头 / 导航 / 主题切换模板
│  └─ footer.html           # 公共页脚 / 脚本引用模板
├─ tools/
│  └─ build.py              # 把公共页头、页脚同步进 5 个页面
├─ .gitignore
├─ 提交说明.md              # 作业要求的 100—200 字说明
└─ README.md                # 本文件
```

## 六、如何更新内容

**新增一条学习记录（两种方式）**

1. 打开 `learning.html`，在 `<ol class="timeline" id="timeline">` 里复制一个 `<li data-entry data-tag="……" id="rN">…</li>` 块，改掉日期、标签和四段内容即可（适合永久保存）。
2. 或者直接在页面底部表单里填写，保存后存在本机浏览器里；想长期保留就点「导出 JSON」，再按方式 1 手动补进 HTML。

**改自我介绍 / 项目**

- 首页首屏与「名片」：`index.html` 的 `<section class="hero">` 和「名片」一节。
- 项目：`projects.html` 里每个 `<article class="project">` 的四段 `dt/dd`。

**改颜色和字体**

打开 `assets/css/style.css` 顶部的 `:root` 和 `html[data-theme="dark"]`，改 CSS 变量即可，全站同步生效。

**修改公共页头 / 页脚（模板化）**

5 个页面的页头和页脚来自同一套模板，不再在每个页面里各写一份：

- `partials/header.html`：页头、导航、主题切换按钮；导航的当前页高亮由脚本根据页面名自动加 `aria-current="page"`。
- `partials/footer.html`：页脚与全站 `main.js` 引用。
- 改完模板后运行 `python tools/build.py`，会同步更新 5 个页面；`python tools/build.py --check` 只检查是否同步。
- 页面本身仍是生成好的纯静态 HTML，直接打开、部署都不需要运行脚本；只在维护页头/页脚时用它。

**本地开发与预览**

```bash
cd my-homepage
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

- 5 个页面都通过同一个静态服务器访问，资源和相对路径无需额外配置；Ctrl+C 停止服务。
- 只改 HTML 时保存后刷新即可；改了 `assets/css/style.css` 或 `assets/js/main.js` 后建议用 Ctrl+F5 强制刷新。
- VS Code 也可以右键 `index.html` → Open with Live Server。
- 提交前建议逐个打开 5 个页面，检查导航跳转、深浅色切换、学习记录表单、留言表单和移动端宽度下的导航折叠。

**新增一个页面**

1. 复制一个现有页面（例如 `projects.html`），改名为新页面，保留 `assets/` 相对路径、`<head>` 引用以及页头/页脚标记（`<!-- header:start -->` 等）。
2. 改 `<title>`、`<meta name="description">` 和 `<main>` 里的内容。
3. 在 `partials/header.html` 的导航里加链接（使用新的 `{{ACTIVE_新页面}}` 占位符），并在 `tools/build.py` 的 `PAGES` 里登记新页面，然后运行 `python tools/build.py` 生成当前页高亮。
4. 更新本文件的「一、页面结构」表格和「五、目录结构」。
5. 本地预览确认导航、主题切换和移动端菜单都正常后，再 `git add` / `git commit` / `git push`。

## 七、作业要求对照

| 作业要求 | 落实情况 |
|---|---|
| 关于我：你是谁、学习方向、一句话介绍 | `index.html` 首屏 + 「名片」三张卡片 |
| 学习记录 ≥ 3 条，含时间 / 学了什么 / 问题 / 解决 | `learning.html` 共 5 条，四段结构完整 |
| 技能展示，至少 1 个作品 / 代码 / 截图作证据 | `skills.html` 6 项技能 + 3 段代码、配置片段 + 本项目源码 |
| 项目作品 ≥ 1 个，说明问题 / 职责 / 技术 / 困难 | `projects.html` 共 3 个项目 |
| 联系方式（邮箱 / GitHub），不放隐私 | `contact.html` 邮箱 + GitHub + 隐私说明 |
| 技术栈不限，HTML/CSS/JS 即可 | 原生 HTML / CSS / JS，零依赖 |
| 至少 3 个页面且能互相跳转 | 5 个页面，全站共享导航 |
| 至少使用一次表单或交互元素 | 学习记录表单、留言表单、筛选、搜索、主题切换、标签页 |
| 代码提交到 Git 仓库，含 README | 已提交到 [GitHub 仓库](https://github.com/VictoriaIvory/my-homepage)，提交历史、README 与本文件中的说明均在仓库内 |
| 浏览器能正常打开 | 纯静态，双击、本地服务器或在线主页均可 |
| 鼓励 GitHub Pages 部署 | 已通过 GitHub Pages 部署到 <https://victoriaivory.github.io/my-homepage/> |

## 八、仓库与在线访问

- GitHub 仓库：<https://github.com/VictoriaIvory/my-homepage>
- 在线主页：<https://victoriaivory.github.io/my-homepage/>
- 部署方式：GitHub Pages 已设置为从 `main` 分支的根目录发布，推送到 `main` 后会自动重新构建。

后续更新时，在项目目录执行：

```bash
git add .
git commit -m "docs: 补充新的学习记录"
git push
```

推送后等待 1—2 分钟，刷新在线主页即可。

**Git 提交规范**

| 前缀 | 用途 |
|---|---|
| `feat:` | 新功能或新内容（新增学习记录、页面、组件） |
| `fix:` | 修复错误（链接、样式、脚本、内容错字） |
| `docs:` | 文档（README、提交说明等） |
| `style:` | 纯样式或格式调整 |
| `refactor:` | 不改变行为的重构（如提取公共页头/页脚模板） |
| `chore:` | 构建、配置、清理等杂项 |

示例：`feat: 新增一条 Git 学习记录`、`docs: 补充本地开发说明`、`refactor: 提取公共页头页脚模板`。

**自动部署**

- 推送到 `main` 分支后，GitHub Pages 会自动重新构建并发布，不需要手动执行构建或上传。
- 通常等待 1—2 分钟；可在仓库的 **Actions** 或 **Settings → Pages** 中查看构建状态。
- 只有推送到 `main` 才会触发线上更新；建议先在本地运行 `python -m http.server 8000` 预览，再提交和推送。
- 如果构建失败，先检查 `main` 分支根目录的 `index.html` 与 `assets/` 是否完整，再查看 Actions / Pages 的报错信息。

## 九、提交材料

| 材料 | 位置 |
|---|---|
| 网页源代码 | 5 个 HTML 页面 + `assets/` + `partials/` + `tools/` |
| 项目说明与运行方式 | 本文件 `README.md` |
| 首页截图 | `assets/img/preview-home.png` |
| 100—200 字说明 | [`提交说明.md`](提交说明.md) |
| Git 仓库与提交记录 | <https://github.com/VictoriaIvory/my-homepage> |
| 在线主页 | <https://victoriaivory.github.io/my-homepage/> |

## 十、隐私说明

页面只公开学校邮箱和 GitHub 主页，**不包含**手机号、家庭住址、身份证号等敏感信息。
学习记录的新增项只保存在访问者自己的浏览器里，不会上传到任何服务器；留言表单通过邮件客户端发送，也不经过本站服务器。

## 十一、更新记录

| 日期 | 内容 |
|---|---|
| 2026-12-19 | 在 README 补充 Git 提交规范与 GitHub Pages 自动部署说明；为入口页增加页内快速跳转导航 |
| 2026-12-19 | 提取公共页头/页脚为 `partials/` 模板，并添加 `tools/build.py` 同步脚本；补充模板维护说明 |
| 2026-12-19 | 补充本地开发、预览与新增页面的操作指南；为代码框入口页补充内容预览与表单样式类 |
| 2026-12-19 | 推送到 GitHub 仓库并开启 GitHub Pages（main 分支根目录发布），补充仓库/在线地址、提交说明和页面内仓库链接 |
| 2026-12-19 | 补齐个人信息与联系方式，整理最终目录和 README，修复资源引用、失效链接与两处文案错误 |
| 2026-11-19 | 完成 5 个页面、深浅色主题、学习记录表单与筛选、技能证据标签页、留言表单；补 README 与部署配置 |
| 2026-11-03 | 整理内容框架：确定「关于我 / 学习记录 / 技能 / 项目 / 联系」五部分 |
| 2026-09-22 | 建立第一份学习记录，开始用「学了什么 → 卡在哪 → 怎么解决」的格式记笔记 |
