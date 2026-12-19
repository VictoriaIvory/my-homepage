/* =========================================================
   我的成长主页 · 全站脚本
   原生 JavaScript，无框架、无依赖。
   功能：主题切换 / 移动端导航 / 滚动出现 / 学习记录增删筛选
        / 技能证据标签页 / 复制邮箱 / 留言表单校验
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 通用小工具 ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /** 创建元素：el('p', 'class', '文本') */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  /** 安全读写 localStorage（隐私模式 / 禁用存储时不会报错） */
  const storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        return false;
      }
    }
  };

  /** 复制文本：优先 Clipboard API，失败时退回 textarea 方案 */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) { /* 继续尝试旧方案 */ }

    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function flash(button, message) {
    const original = button.textContent;
    button.textContent = message;
    button.disabled = true;
    setTimeout(() => {
      button.textContent = original;
      button.disabled = false;
    }, 1600);
  }

  /* ---------- 1. 深浅色主题 ---------- */
  const root = document.documentElement;
  const themeButton = $('#theme-toggle');

  function isDark() {
    return root.dataset.theme === 'dark';
  }

  function syncThemeButton() {
    if (!themeButton) return;
    const dark = isDark();
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
    themeButton.title = dark ? '切换到浅色模式' : '切换到深色模式';
  }

  if (themeButton) {
    syncThemeButton();
    themeButton.addEventListener('click', function () {
      const next = isDark() ? 'light' : 'dark';
      if (next === 'dark') {
        root.dataset.theme = 'dark';
      } else {
        delete root.dataset.theme;
      }
      // 直接存字符串，方便 <head> 里的内联脚本在首屏前读取，避免闪白
      try { localStorage.setItem('growth.theme', next); } catch (err) { /* 忽略隐私模式限制 */ }
      syncThemeButton();
    });
  }

  /* ---------- 2. 移动端导航 ---------- */
  const nav = $('#site-nav');
  const navButton = $('#nav-toggle');

  if (nav && navButton) {
    const setOpen = function (open) {
      nav.dataset.open = String(open);
      navButton.setAttribute('aria-expanded', String(open));
      navButton.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    };

    navButton.addEventListener('click', function () {
      setOpen(nav.dataset.open !== 'true');
    });

    // 菜单展开时，键盘从按钮按 Tab 可进入菜单；Esc 关闭后把焦点还给按钮
    navButton.addEventListener('keydown', function (event) {
      if (event.key === 'Tab' && !event.shiftKey && nav.dataset.open === 'true') {
        const firstLink = $('a', nav);
        if (firstLink) {
          event.preventDefault();
          firstLink.focus();
        }
      }
    });

    $$('a', nav).forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || nav.dataset.open !== 'true') return;
      const focusInside = nav.contains(document.activeElement) || document.activeElement === navButton;
      setOpen(false);
      if (focusInside) navButton.focus();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 820) setOpen(false);
    });
  }

  /* ---------- 3. 当前页导航高亮（兜底：即使漏写 aria-current 也能标出） ---------- */
  (function highlightCurrentPage() {
    const file = location.pathname.split('/').pop() || 'index.html';
    $$('.nav a').forEach(function (link) {
      if (link.getAttribute('href') === file) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  })();

  /* ---------- 4. 页脚年份 ---------- */
  $$('[data-year]').forEach(function (node) {
    node.textContent = new Date().getFullYear();
  });

  /* ---------- 5. 滚动出现动画 ---------- */
  (function setupReveal() {
    const targets = $$('.section, .project, .skill-card, .panel, .record, .contact-card, .quote, .learning-next, .stats');
    if (!targets.length) return;
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

    targets.forEach(function (target) {
      target.classList.add('reveal');
      observer.observe(target);
    });
  })();

  /* =========================================================
     6. 学习记录页：筛选 / 搜索 / 新增 / 删除 / 导出
     ========================================================= */
  const timeline = $('#timeline');

  if (timeline) {
    const RECORD_KEY = 'growth.records.v1';
    const totalNode = $('#record-count');
    const emptyNode = $('#empty-state');
    const chips = $$('#filters .chip');
    const searchInput = $('#q');

    let activeFilter = 'all';
    let keyword = '';

    /* --- 本地存储里的记录渲染成时间线条目 --- */
    function buildUserEntry(record) {
      const li = el('li');
      li.setAttribute('data-entry', '');
      li.setAttribute('data-tag', record.tag || '其他');
      li.setAttribute('data-user', 'true');
      li.setAttribute('data-id', record.id || '');

      const article = el('article', 'record');
      const top = el('div', 'record-top');
      const time = el('time', null, record.date || '');
      if (record.date) time.setAttribute('datetime', record.date);
      top.appendChild(time);
      top.appendChild(el('span', 'tag', record.tag || '其他'));

      const del = el('button', 'del', '删除');
      del.type = 'button';
      del.setAttribute('data-delete-id', record.id || '');
      del.setAttribute('aria-label', '删除这条学习记录');
      top.appendChild(del);
      article.appendChild(top);

      article.appendChild(el('h3', null, record.title || '未命名记录'));

      const dl = el('dl');
      const rows = [
        ['学了什么', record.learned],
        ['遇到什么问题', record.problem],
        ['怎么解决 / 还没解决', record.solved || '还没解决']
      ];
      rows.forEach(function (row) {
        const wrap = el('div');
        wrap.appendChild(el('dt', null, row[0]));
        const dd = el('dd', null, row[1] || '—');
        if (row[0].indexOf('怎么解决') === 0 && (!record.solved || !record.solved.trim())) {
          dd.classList.add('is-open');
        }
        wrap.appendChild(dd);
        dl.appendChild(wrap);
      });
      article.appendChild(dl);
      li.appendChild(article);
      return li;
    }

    function renderUserRecords() {
      $$('[data-user="true"]', timeline).forEach(function (node) { node.remove(); });
      const records = storage.get(RECORD_KEY, []);
      if (!Array.isArray(records)) return;
      records.forEach(function (record) {
        timeline.appendChild(buildUserEntry(record));
      });
    }

    /* --- 条数统计 --- */
    function refreshCount() {
      if (!totalNode) return;
      totalNode.textContent = String($$('[data-entry]', timeline).length);
    }

    /* --- 筛选 + 搜索 --- */
    function applyFilter() {
      let visible = 0;
      $$('[data-entry]', timeline).forEach(function (item) {
        const tagOk = activeFilter === 'all' || item.getAttribute('data-tag') === activeFilter;
        const textOk = !keyword || (item.textContent || '').toLowerCase().indexOf(keyword) !== -1;
        const show = tagOk && textOk;
        item.hidden = !show;
        if (show) visible += 1;
      });
      if (emptyNode) emptyNode.hidden = visible !== 0;
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        activeFilter = chip.getAttribute('data-filter') || 'all';
        chips.forEach(function (other) {
          other.setAttribute('aria-pressed', String(other === chip));
        });
        applyFilter();
      });
    });

    if (searchInput) {
      let timer = 0;
      searchInput.addEventListener('input', function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          keyword = searchInput.value.trim().toLowerCase();
          applyFilter();
        }, 120);
      });
    }

    /* --- 新增记录表单 --- */
    const form = $('#record-form');
    const statusNode = $('#form-status');

    function setError(id, message) {
      const input = document.getElementById(id);
      const box = $('[data-error-for="' + id + '"]');
      if (input) {
        if (message) {
          input.setAttribute('aria-invalid', 'true');
        } else {
          input.removeAttribute('aria-invalid');
        }
      }
      if (box) box.textContent = message || '';
    }

    function clearErrors() {
      ['f-date', 'f-tag', 'f-title', 'f-learned', 'f-problem'].forEach(function (id) {
        setError(id, '');
      });
    }

    function todayString() {
      const now = new Date();
      const offset = now.getTimezoneOffset() * 60000;
      return new Date(now.getTime() - offset).toISOString().slice(0, 10);
    }

    const dateInput = $('#f-date');
    if (dateInput && !dateInput.value) dateInput.value = todayString();

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        clearErrors();

        const data = {
          date: ($('#f-date') || {}).value || '',
          tag: ($('#f-tag') || {}).value || '',
          title: (($('#f-title') || {}).value || '').trim(),
          learned: (($('#f-learned') || {}).value || '').trim(),
          problem: (($('#f-problem') || {}).value || '').trim(),
          solved: (($('#f-solved') || {}).value || '').trim()
        };

        const errors = [];
        if (!data.date) { setError('f-date', '请选择日期'); errors.push('f-date'); }
        if (!data.tag) { setError('f-tag', '请选择一个标签'); errors.push('f-tag'); }
        if (!data.title) { setError('f-title', '写个标题，方便以后找'); errors.push('f-title'); }
        if (!data.learned) { setError('f-learned', '至少写一句「学了什么」'); errors.push('f-learned'); }
        if (!data.problem) { setError('f-problem', '写清楚卡住的地方，以后复习才有用'); errors.push('f-problem'); }

        if (errors.length) {
          if (statusNode) {
            statusNode.textContent = '还有 ' + errors.length + ' 项没填完整';
            statusNode.setAttribute('data-state', 'error');
          }
          const first = document.getElementById(errors[0]);
          if (first) first.focus();
          return;
        }

        const records = storage.get(RECORD_KEY, []);
        const list = Array.isArray(records) ? records : [];
        const record = {
          id: 'u' + Date.now(),
          date: data.date,
          tag: data.tag,
          title: data.title,
          learned: data.learned,
          problem: data.problem,
          solved: data.solved
        };
        list.push(record);

        if (!storage.set(RECORD_KEY, list)) {
          if (statusNode) {
            statusNode.textContent = '保存失败：浏览器禁用了本地存储';
            statusNode.setAttribute('data-state', 'error');
          }
          return;
        }

        form.reset();
        if (dateInput) dateInput.value = todayString();

        renderUserRecords();
        refreshCount();
        activeFilter = 'all';
        keyword = '';
        if (searchInput) searchInput.value = '';
        chips.forEach(function (chip) {
          chip.setAttribute('aria-pressed', String(chip.getAttribute('data-filter') === 'all'));
        });
        applyFilter();

        if (statusNode) {
          statusNode.textContent = '已保存到本机，共 ' + $$('[data-entry]', timeline).length + ' 条记录';
          statusNode.removeAttribute('data-state');
        }

        const added = timeline.lastElementChild;
        if (added) {
          added.scrollIntoView({ behavior: 'smooth', block: 'center' });
          added.setAttribute('tabindex', '-1');
          added.focus({ preventScroll: true });
        }
      });

      ['f-date', 'f-tag', 'f-title', 'f-learned', 'f-problem'].forEach(function (id) {
        const input = document.getElementById(id);
        if (!input) return;
        input.addEventListener('input', function () { setError(id, ''); });
        input.addEventListener('change', function () { setError(id, ''); });
      });
    }

    /* --- 删除（事件委托） --- */
    timeline.addEventListener('click', function (event) {
      const button = event.target.closest('[data-delete-id]');
      if (!button) return;
      const id = button.getAttribute('data-delete-id');
      if (!id) return;
      if (!window.confirm('确定删除这条记录吗？删除后无法恢复。')) return;

      const records = storage.get(RECORD_KEY, []);
      const next = (Array.isArray(records) ? records : []).filter(function (item) {
        return String(item.id) !== String(id);
      });
      storage.set(RECORD_KEY, next);
      renderUserRecords();
      refreshCount();
      applyFilter();

      if (statusNode) {
        statusNode.textContent = '已删除这条记录';
        statusNode.removeAttribute('data-state');
      }
    });

    /* --- 导出 JSON --- */
    const exportButton = $('#export-btn');
    if (exportButton) {
      exportButton.addEventListener('click', function () {
        const records = storage.get(RECORD_KEY, []);
        const payload = {
          exportedAt: new Date().toISOString(),
          note: '这是「学习记录」页在本机新增的记录；页面里原有的 5 条静态记录不在其中。',
          records: Array.isArray(records) ? records : []
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'my-learning-records.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);

        if (statusNode) {
          statusNode.textContent = '已导出 JSON 文件';
          statusNode.removeAttribute('data-state');
        }
      });
    }

    renderUserRecords();
    refreshCount();
    applyFilter();
  }

  /* =========================================================
     7. 技能页：证据标签页
     ========================================================= */
  (function setupTabs() {
    const list = $('[role="tablist"]');
    if (!list) return;
    const tabs = $$('[role="tab"]', list);

    function selectTab(tab) {
      tabs.forEach(function (item) {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectTab(tab); });
    });

    list.addEventListener('keydown', function (event) {
      const index = tabs.indexOf(document.activeElement);
      if (index === -1) return;
      let next = null;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      tabs[next].focus();
      selectTab(tabs[next]);
    });
  })();

  /* ---------- 8. 复制按钮 ---------- */
  $$('[data-copy]').forEach(function (button) {
    button.addEventListener('click', async function () {
      const ok = await copyText(button.getAttribute('data-copy') || '');
      flash(button, ok ? '已复制' : '复制失败');
    });
  });

  /* =========================================================
     9. 联系页：留言表单校验 + 生成邮件
     ========================================================= */
  (function setupContactForm() {
    const form = $('#contact-form');
    if (!form) return;
    const statusNode = $('#contact-status');
    const messageField = $('#c-message');
    const counter = $('#char-count');
    const contactEmail = 'u202617611@hust.edu.cn';

    function setError(id, message) {
      const input = document.getElementById(id);
      const box = $('[data-error-for="' + id + '"]');
      if (input) {
        if (message) {
          input.setAttribute('aria-invalid', 'true');
        } else {
          input.removeAttribute('aria-invalid');
        }
      }
      if (box) box.textContent = message || '';
    }

    function buildMail() {
      const name = ($('#c-name') || {}).value || '';
      const email = ($('#c-email') || {}).value || '';
      const topic = ($('#c-topic') || {}).value || '其他';
      const message = ($('#c-message') || {}).value || '';
      const subject = '[成长主页] ' + topic + ' · 来自 ' + name;
      const body = message + '\n\n—— ' + name + '（' + email + '）';
      return { subject: subject, body: body };
    }

    if (messageField && counter) {
      const updateCounter = function () {
        counter.textContent = String(messageField.value.length);
      };
      messageField.addEventListener('input', updateCounter);
      updateCounter();
    }

    ['c-name', 'c-email', 'c-message'].forEach(function (id) {
      const input = document.getElementById(id);
      if (!input) return;
      input.addEventListener('input', function () { setError(id, ''); });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      const name = ($('#c-name') || {}).value || '';
      const email = (($('#c-email') || {}).value || '').trim();
      const message = (($('#c-message') || {}).value || '').trim();

      ['c-name', 'c-email', 'c-message'].forEach(function (id) { setError(id, ''); });

      const errors = [];
      if (!name.trim()) { setError('c-name', '告诉我怎么称呼你'); errors.push('c-name'); }
      if (!email) {
        setError('c-email', '留一个邮箱，我才回得了你');
        errors.push('c-email');
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setError('c-email', '邮箱格式看起来不太对');
        errors.push('c-email');
      }
      if (!message) {
        setError('c-message', '留言不能是空的');
        errors.push('c-message');
      } else if (message.length < 10) {
        setError('c-message', '再多写几个字吧（至少 10 个）');
        errors.push('c-message');
      }

      if (errors.length) {
        if (statusNode) {
          statusNode.textContent = '还有 ' + errors.length + ' 项需要检查';
          statusNode.setAttribute('data-state', 'error');
        }
        const first = document.getElementById(errors[0]);
        if (first) first.focus();
        return;
      }

      const mail = buildMail();
      window.location.href = 'mailto:' + contactEmail +
        '?subject=' + encodeURIComponent(mail.subject) +
        '&body=' + encodeURIComponent(mail.body);

      if (statusNode) {
        statusNode.textContent = '已打开邮件客户端；如果没反应，请点「复制内容」手动发送。';
        statusNode.removeAttribute('data-state');
      }
    });

    const copyButton = $('#copy-message');
    if (copyButton) {
      copyButton.addEventListener('click', async function () {
        const mail = buildMail();
        const ok = await copyText('收件人：' + contactEmail + '\n主题：' + mail.subject + '\n\n' + mail.body);
        flash(copyButton, ok ? '已复制' : '复制失败');
      });
    }
  })();

})();
