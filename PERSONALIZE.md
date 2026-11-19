# 提交前必改清单 · PERSONALIZE

网站已经是可运行的完整版本，但里面的**个人信息是占位符**，内容也需要换成你自己的真实经历。
按下面三步改完再提交，不用动样式和脚本。

---

## 第一步：替换占位信息（全局搜索替换最快）

| 占位符 | 出现在 | 换成 |
|---|---|---|
| `你的名字` | `index.html`（名片、页脚）、`learning.html` / `skills.html` / `projects.html` / `contact.html` 页脚 | 你的真实姓名 |
| `hello@example.com` | `contact.html` 的邮箱链接、复制按钮、脚本里的 `contactEmail`；`index.html` 页脚没有 | 你的常用邮箱 |
| `your-username` | `contact.html` 的 GitHub 链接与复制按钮、`projects.html` 的两个仓库按钮 | 你的 GitHub 用户名 |
| `软件工程 2026 级` | `index.html` 首屏、「名片」、`contact.html` 身份一栏 | 你的专业与年级 |
| `华中科技大学软件学院` | `index.html` 首屏、「名片」 | 你的学校与学院 |

> 脚本里的邮箱在 `assets/js/main.js` 搜索 `contactEmail`，只改这一处就能让「生成邮件」发到正确地址；
> 但 `contact.html` 里显示的文字和 `data-copy` 属性也要一起改，否则显示和复制的内容会不一致。

**快速检查是否还有漏网：**

```powershell
# 在项目目录执行，应该没有任何输出
Select-String -Path *.html, assets/js/*.js -Pattern '你的名字|example\.com|your-username'
```

---

## 第二步：把内容改成你真实的经历

作业明确要求「真实、具体、不编造项目」，请逐条核对：

- [ ] **学习记录（`learning.html`）**：5 条记录目前写的是「C 语言实验 1」「失物招领页」「Transformer 自注意力的 Q/K/V」
      「ε-δ 定义」「Git 管理作业」这些通用经历。如果你确实做过，改成你自己的时间、课程名和细节；
      如果没做过，换成你真踩过的坑。**每条都要有具体的错误现象和解决办法**，不要写「学习了 XX」。
- [ ] **技能展示（`skills.html`）**：只保留你真的用过的技能；不会的直接删掉整张 `skill-card`。
      「证据」区三段代码也要换成你自己写过的代码，不要保留看不懂的片段。
- [ ] **项目作品（`projects.html`）**：三个项目按你的真实情况改写或删除；
      仓库链接要么换成真的，要么把按钮删掉——**不要留打不开的链接**。
- [ ] **首页「最新记录」**：`index.html` 里那张卡片写的是 2026-11-17 的 Git 记录，换成你最新的一条并同步链接。
- [ ] **页脚更新日期**：各页面 `<time datetime="2026-11-19">` 改成实际更新日期。
- [ ] **统计数字**：首页「5 条 / 3 个项目」如果内容有增减，记得同步改。

## 第三步：隐私与细节自查

- [ ] 不出现手机号、家庭住址、身份证号、学号。
- [ ] 邮箱和 GitHub 是你愿意公开的账号。
- [ ] 所有页面用浏览器打开一遍：导航能跳、深浅色能切、表单能提交、手机宽度不横向滚动。
- [ ] 控制台没有红色报错（按 F12 看 Console）。
- [ ] 删掉 `PERSONALIZE.md` 或把它移出仓库也可以，它只是给你自己看的。

---

## 附：改成 Git 仓库并提交

```bash
cd my-growth-homepage

git init
git add .
git commit -m "feat: 完成个人成长主页五个页面与交互"
git branch -M main

# 关联远程仓库（先在 GitHub 建好空仓库）
git remote add origin https://github.com/你的用户名/my-growth-homepage.git
git push -u origin main
```

如果希望提交记录更好看，可以拆成几次语义化提交，例如：

```bash
git add index.html learning.html         && git commit -m "feat: 首页与学习记录页"
git add skills.html projects.html        && git commit -m "feat: 技能证据与项目作品"
git add contact.html assets/             && git commit -m "feat: 留言表单、主题切换与样式"
git add README.md 提示词.md .github/     && git commit -m "docs: 补 README、提示词与部署配置"
```
