// Antigravity Chinese Localization Engine (Dynamic DOM & Context Engine)

(function() {

  'use strict';



  const exactMap = new Map();

  const lowerMap = new Map();



  const AGY_ZH_META = {};

  const MERGED_DICT = {};

  for (const [k, v] of Object.entries(MERGED_DICT)) {
    if (!k) continue;
    const trimmed = String(k).trim();
    exactMap.set(trimmed, v);
    if (trimmed.includes(' ') || trimmed.length >= 12) {
      lowerMap.set(trimmed.toLowerCase(), v);
    }
  }

  const BLOCKED_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'KBD', 'SAMP', 'INPUT', 'TEXTAREA', 'SVG', 'CANVAS']);
  const BLOCKED_CLASSES = [
    'monaco-editor', 'editor-container', 'editor-instance',
    'cm-editor', 'cm-content', 'katex', 'katex-html', 'font-mono',
    'terminal', 'xterm', 'xterm-screen', 'xterm-rows', 'xterm-cursor-layer',
    'thought-content', 'thinking-content', 'cursor-edit'
  ];

  function replaceTrimmed(str, trimmed, repl) {
    const idx = str.indexOf(trimmed);
    if (idx === -1) return repl;
    return str.slice(0, idx) + repl + str.slice(idx + trimmed.length);
  }

  function normalizeLookupKey(s) {
    return s
      .replace(/\u2026/g, '...')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u00a0/g, ' ');
  }

  function formatEnDateStr(ds) {
    if (!ds) return ds;
    const ms = { jan: '1', feb: '2', mar: '3', apr: '4', may: '5', jun: '6', jul: '7', aug: '8', sep: '9', oct: '10', nov: '11', dec: '12' };
    const dmWithYear = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+([0-9]{1,2})(?:st|nd|rd|th)?,?\s+([0-9]{4})/i.exec(ds);
    if (dmWithYear) {
      const mon = dmWithYear[1].slice(0, 3).toLowerCase();
      return dmWithYear[3] + ' 年 ' + (ms[mon] || mon) + ' 月 ' + dmWithYear[2] + ' 日';
    }
    const dmNoYear = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+([0-9]{1,2})(?:st|nd|rd|th)?/i.exec(ds);
    if (dmNoYear) {
      const mon = dmNoYear[1].slice(0, 3).toLowerCase();
      return (ms[mon] || mon) + ' 月 ' + dmNoYear[2] + ' 日';
    }
    return ds;
  }

  function formatEnDurationStr(ds, spaced) {
    if (!ds) return '';
    const cleaned = ds.trim();
    if (/^less\s+than\s+a\s+minute$/i.test(cleaned) || /^<\s*1m$/i.test(cleaned)) return '不到 1 分钟';
    if (/^less\s+than\s+an\s+hour$/i.test(cleaned)) return '不到 1 小时';
    const dMatch = /([0-9]+)\s*(?:d\b|days?)/i.exec(cleaned);
    const hMatch = /([0-9]+)\s*(?:h\b|hours?|hrs?)/i.exec(cleaned);
    const mMatch = /([0-9]+)\s*(?:m\b|minutes?|mins?)/i.exec(cleaned);
    const sMatch = /([0-9]+)\s*(?:s\b|seconds?|secs?)/i.exec(cleaned);
    const parts = [];
    if (dMatch) parts.push(dMatch[1] + (spaced ? ' 天' : '天'));
    if (hMatch) parts.push(hMatch[1] + (spaced ? ' 小时' : '小时'));
    if (mMatch) parts.push(mMatch[1] + (spaced ? ' 分钟' : '分钟'));
    if (sMatch) parts.push(sMatch[1] + (spaced ? ' 秒' : '秒'));
    return parts.join(spaced ? ' ' : '');
  }

  const EFFORT_MAP = { low: '低', medium: '中', high: '高', xhigh: '超高', 'extra high': '超高', extra: '超高', max: '极高' };

  function isBlockedNode(el) {
    if (!el || !el.closest) return false;

    // 0. 隔离汉化工具自身挂载的状态胶囊与设置卡片，避免触发循环翻译
    if (el.closest('[data-agy-zh-guard="1"]')) return true;

    // 1. 先强力隔离终端、代码块、等宽命令/路径 (.font-mono) 及可编辑区域（即使位于 dialog/Settings 内）
    if (el.closest('pre, code, kbd, samp, .font-mono, .terminal, .xterm, .xterm-screen')) return true;
    if (el.getAttribute && el.getAttribute('contenteditable') === 'true') return true;

    for (let i = 0; i < BLOCKED_CLASSES.length; i++) {
      if (el.closest('.' + BLOCKED_CLASSES[i])) return true;
    }

    // 2. 用户自身输入与用户自定义代码块保护
    const userMsg = el.closest('[data-role="user"], [data-author="user"]');
    if (userMsg) return true;

    // 3. 系统菜单、弹窗、下拉项、提示气泡、单选/开关、按钮、操作条放行汉化
    if (el.closest('[role="dialog"], [role="alertdialog"], dialog, .modal, .dialog, [role="tooltip"], .tooltip, [data-tooltip], [role="status"], [role="listbox"], [role="option"], [role="radiogroup"], [role="radio"], [role="switch"], [role="menu"], [role="menubar"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [data-radix-menu-content], [data-radix-popper-content-wrapper], [data-floating-ui-portal], [data-menu], .menu, .context-menu, .dropdown-menu, popover, [popover], button, [role="button"], [aria-haspopup], [data-action]')) {
      return false;
    }

    return false;
  }

  function formatCountUnitSuffix(tail) {
    if (!tail) return '项';
    const t = tail.trim();
    if (!t) return '项';
    if (/^plugins?$/i.test(t)) return '个插件';
    if (/^conversations?$/i.test(t)) return '个对话';
    if (/^items?$/i.test(t)) return '项';
    if (/^files?$/i.test(t)) return '个文件';
    if (/^messages?$/i.test(t)) return '条消息';
    if (/^results?$/i.test(t)) return '条结果';
    return exactMap.get(t) || lowerMap.get(t.toLowerCase()) || t;
  }

  function translateText(str) {
    if (!str) return str;
    const trimmed = str.trim();
    if (!trimmed || !/[a-zA-Z]/.test(trimmed)) return str;

    // 1. 完全匹配 (含Unicode标点归一回退)
    if (exactMap.has(trimmed)) {
      return replaceTrimmed(str, trimmed, exactMap.get(trimmed));
    }
    const normTrimmed = normalizeLookupKey(trimmed);
    if (normTrimmed !== trimmed && exactMap.has(normTrimmed)) {
      return replaceTrimmed(str, trimmed, exactMap.get(normTrimmed));
    }

    // 2. 小写完全匹配 (仅限短语/长词，避免误伤正文单个小写词)
    const lower = trimmed.toLowerCase();
    if (lowerMap.has(lower)) {
      return replaceTrimmed(str, trimmed, lowerMap.get(lower));
    }
    const normLower = normTrimmed.toLowerCase();
    if (normLower !== lower && lowerMap.has(normLower)) {
      return replaceTrimmed(str, trimmed, lowerMap.get(normLower));
    }
    const collapsed = normTrimmed.replace(/\s+/g, ' ');
    if (collapsed !== normTrimmed) {
      if (exactMap.has(collapsed)) return replaceTrimmed(str, trimmed, exactMap.get(collapsed));
      const cLower = collapsed.toLowerCase();
      if (lowerMap.has(cLower)) return replaceTrimmed(str, trimmed, lowerMap.get(cLower));
    }

    // 3. 动态前缀加括号数字匹配：例如 "See all (16)", "Items (5+)"
    const countMatch = /^([\s\S]*?)\s*\(([0-9]+(?:\+)?)\)$/.exec(trimmed);
    if (countMatch) {
      const prefix = countMatch[1].trim();
      const normPref = normalizeLookupKey(prefix);
      const count = countMatch[2];
      const transPref = exactMap.get(prefix) || exactMap.get(normPref) || lowerMap.get(prefix.toLowerCase()) || lowerMap.get(normPref.toLowerCase());
      if (transPref) {
        return replaceTrimmed(str, trimmed, transPref + ' (' + count + ')');
      }
    }

    // 4. 快捷键文本支持：例如 "Save (Ctrl+S)"
    const shortcutMatch = /^(.+?)\s*\((Ctrl|Cmd|Alt|Shift|⌘|⌥|⇧|⌃)\+?([^)]*)\)$/i.exec(trimmed);
    if (shortcutMatch) {
      const p = shortcutMatch[1].trim();
      const tp = exactMap.get(p) || lowerMap.get(p.toLowerCase());
      if (tp) {
        return replaceTrimmed(str, trimmed, tp + ' (' + shortcutMatch[2] + (shortcutMatch[3] ? '+' + shortcutMatch[3] : '') + ')');
      }
    }

    // 4.1 首页动态问候语匹配 (Hey <name> / Welcome back / Good to see you)
    let m;
    if ((m = /^Hey\s+(.+?),\s+what should we build today\??$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '你好 ' + m[1] + '，今天想构建什么？');
    }
    if ((m = /^Welcome back,\s+(.+?)\.\s*Where should we pick up\??$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '欢迎回来，' + m[1] + '。我们从哪里继续？');
    }
    if ((m = /^Good to see you,\s+(.+?)\.\s*What's next\??$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '很高兴见到你，' + m[1] + '。接下来做什么？');
    }
    if ((m = /^Hello,\s+(.+?)!$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '你好，' + m[1] + '！');
    }
    if ((m = /^Welcome to\s+(.+?)!$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '欢迎使用 ' + m[1] + '！');
    }

    // 4.2 额度、AI Credits 与限额刷新动态匹配
    if ((m = /^When toggled on,\s*(.+?)\s+will use your AI credits to fulfill model requests once you're out of model quota\.\s*.+?\s+will always use your model quota first before using AI credits\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '开启后，当模型配额耗尽时，' + m[1] + ' 将自动使用您的 AI 额度来继续处理模型请求。' + m[1] + ' 始终会优先消耗模型配额，然后再使用 AI 额度。');
    }
    if ((m = /^You have used (some of |all of )?your\s+(.+?)\s+limit,\s*it will\s+(?:fully\s+)?refresh in\s+(.+?)\.?$/i.exec(normTrimmed))) {
      const partCn = m[1] && /all/i.test(m[1]) ? '全部' : '部分';
      const pRaw = m[2].trim().toLowerCase();
      let periodCn = pRaw;
      if (pRaw === 'weekly') periodCn = '每周';
      else if (pRaw === 'daily') periodCn = '每日';
      else if (pRaw === 'monthly') periodCn = '每月';
      else if (pRaw === 'hourly') periodCn = '每小时';
      else if (/^([0-9]+)[-\s]?hours?$/.test(pRaw)) periodCn = pRaw.replace(/^([0-9]+)[-\s]?hours?$/, '$1 小时');
      const durCn = formatEnDurationStr(m[3], true) || m[3];
      return replaceTrimmed(str, trimmed, '您已使用' + partCn + periodCn + '限额，将于 ' + durCn + '后完全重置。');
    }
    if ((m = /^(.+?)\s+(Weekly|Daily|Hourly|Monthly|[0-9]+[-\s]?Hours?)\s+Limits?$/i.exec(normTrimmed))) {
      const uRaw = m[2].toLowerCase();
      let uCn = m[2];
      if (uRaw === 'weekly') uCn = '每周限额';
      else if (uRaw === 'daily') uCn = '每日限额';
      else if (uRaw === 'hourly') uCn = '每小时限额';
      else if (uRaw === 'monthly') uCn = '每月限额';
      else uCn = uRaw.replace(/^([0-9]+)[-\s]?hours?$/, '$1 小时限额');
      return replaceTrimmed(str, trimmed, m[1] + ' ' + uCn);
    }
    if ((m = /^Available AI Credits:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '可用 AI 额度：' + m[1]);
    }
    if ((m = /^Your Plan:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '当前方案：' + m[1]);
    }
    if ((m = /^Your plan's baseline quota will refresh on\s+(.+?)\.\s*To continue using this model now,\s*enable AI Credit overages\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '您方案的基础配额将于 ' + formatEnDateStr(m[1]) + ' 重置。如需立即继续使用此模型，请启用 AI 额度超额用量。');
    }
    if ((m = /^Your plan's baseline quota will refresh on\s+([^.]+?)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '您方案的基础配额将于 ' + formatEnDateStr(m[1]) + ' 重置。');
    }
    if ((m = /^Your quota for\s+(.+?)\s+has been reached\.\s*Switch to another available model to continue\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '您对 ' + m[1] + ' 的配额已用完。请切换至其他可用模型以继续。');
    }

    // 4.5 模型额度与重置倒计时动态匹配 (Model Quota & Reset Timers)
    const limitMatch = /^([0-9]+)\s*(h|d|m)\s+limits?$/i.exec(trimmed);
    if (limitMatch) {
      const unit = limitMatch[2].toLowerCase();
      const unitCn = unit === 'h' ? '小时' : (unit === 'd' ? '天' : '分钟');
      return replaceTrimmed(str, trimmed, limitMatch[1] + unitCn + '限额');
    }
    if (/([0-9]+(?:\.[0-9]+)?%)\s*(?:left|remaining)\b/i.test(trimmed)) {
      return str.replace(/([0-9]+(?:\.[0-9]+)?%)\s*(?:left|remaining)\b/gi, function(_, p1) { return p1 + ' 剩余'; });
    }
    if (/%+\s*(?:left|remaining)\b/i.test(trimmed)) {
      return str.replace(/%+\s*(?:left|remaining)\b/gi, '% 剩余');
    }
    if (/^([0-9]+(?:\.[0-9]+)?%)\s+used$/i.test(trimmed)) {
      return str.replace(/^([0-9]+(?:\.[0-9]+)?%)\s+used$/i, function(_, p1) { return p1 + ' 已使用'; });
    }
    if (/^(?:Resets?|Refreshes?)\s+in\s+less\s+than\s+a\s+minute$/i.test(trimmed) || /^(?:Resets?|Refreshes?)\s+in\s*<\s*1m$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '不到 1 分钟后重置');
    }
    if (/^(?:Resets?|Refreshes?)\s+in\s+less\s+than\s+an\s+hour$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '不到 1 小时后重置');
    }
    if (/^(?:Resets?|Refreshes?)\s+soon$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '即将重置');
    }
    const resetTimerMatch = /^(?:Resets?|Refreshes?)\s+in\s+(.+)$/i.exec(trimmed);
    if (resetTimerMatch) {
      const timeCn = formatEnDurationStr(resetTimerMatch[1], false);
      if (timeCn) {
        return replaceTrimmed(str, trimmed, timeCn + '后重置');
      }
    }

    // 4.5.1 会话与历史记录相对时间动态匹配 (Relative Time & Timestamps)
    // A. 紧凑单字缩写：如 "6h", "9h", "1d", "3d", "4d", "5d", "20h", "15m", "2w", "3mo", "1y", "· 6h"
    const relCompactMatch = /^([\u00b7\u2022\u22c5\u2027\s]*)([0-9]+)\s*(m|h|d|w|mo|y)$/i.exec(trimmed);
    if (relCompactMatch) {
      const lead = relCompactMatch[1];
      const num = relCompactMatch[2];
      const u = relCompactMatch[3].toLowerCase();
      const unitMap = {
        m: '分钟前',
        h: '小时前',
        d: '天前',
        w: '周前',
        mo: '个月前',
        y: '年前'
      };
      if (unitMap[u]) {
        return replaceTrimmed(str, trimmed, lead + num + unitMap[u]);
      }
    }

    // B. 完整英文相对时间 (含 ago)：如 "9 days ago", "12 hours ago", "just now", "yesterday"
    if (/^([\u00b7\u2022\u22c5\u2027\s]*)just\s+now$/i.test(normTrimmed)) {
      return normTrimmed.replace(/just\s+now$/i, '刚刚');
    }
    if (/^([\u00b7\u2022\u22c5\u2027\s]*)yesterday$/i.test(normTrimmed)) {
      return normTrimmed.replace(/yesterday$/i, '昨天');
    }
    const relAgoMatch = /^([\u00b7\u2022\u22c5\u2027\s]*)([0-9]+)\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|mos?|years?|yrs?)\s+ago$/i.exec(normTrimmed);
    if (relAgoMatch) {
      const lead = relAgoMatch[1];
      const num = relAgoMatch[2];
      const uRaw = relAgoMatch[3].toLowerCase();
      let uCn = '前';
      if (/^sec/i.test(uRaw)) uCn = '秒前';
      else if (/^min/i.test(uRaw)) uCn = '分钟前';
      else if (/^h/i.test(uRaw)) uCn = '小时前';
      else if (/^d/i.test(uRaw)) uCn = '天前';
      else if (/^w/i.test(uRaw)) uCn = '周前';
      else if (/^mo/i.test(uRaw)) uCn = '个月前';
      else if (/^y/i.test(uRaw)) uCn = '年前';
      return replaceTrimmed(str, trimmed, lead + num + uCn);
    }
    if (/^([\u00b7\u2022\u22c5\u2027\s]*)an?\s+hour\s+ago$/i.test(normTrimmed)) return normTrimmed.replace(/an?\s+hour\s+ago$/i, '1小时前');
    if (/^([\u00b7\u2022\u22c5\u2027\s]*)a\s+day\s+ago$/i.test(normTrimmed)) return normTrimmed.replace(/a\s+day\s+ago$/i, '1天前');
    if (/^([\u00b7\u2022\u22c5\u2027\s]*)a\s+week\s+ago$/i.test(normTrimmed)) return normTrimmed.replace(/a\s+week\s+ago$/i, '1周前');
    if (/^([\u00b7\u2022\u22c5\u2027\s]*)a\s+month\s+ago$/i.test(normTrimmed)) return normTrimmed.replace(/a\s+month\s+ago$/i, '1个月前');
    if (/^([\u00b7\u2022\u22c5\u2027\s]*)a\s+year\s+ago$/i.test(normTrimmed)) return normTrimmed.replace(/a\s+year\s+ago$/i, '1年前');
    if (/^([\u00b7\u2022\u22c5\u2027\s]*)a\s+minute\s+ago$/i.test(normTrimmed)) return normTrimmed.replace(/a\s+minute\s+ago$/i, '1分钟前');

    // 4.6 危险操作与删除确认弹窗动态正则流
    if ((m = /^Are you sure you want to delete (?:this )?conversation\?(?:\s*(This action cannot be undone\.?))?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] ? '您确定要删除此对话吗？此操作无法撤销。' : '您确定要删除此对话吗？');
    }
    if ((m = /^Are you sure you want to permanently delete (?:this )?conversation\?(?:\s*(This action cannot be undone\.?))?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] ? '您确定要彻底删除此对话吗？此操作无法撤销。' : '您确定要彻底删除此对话吗？');
    }
    if ((m = /^Are you sure you want to delete (?:this )?project\?(?:\s*(This action cannot be undone\.?))?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] ? '您确定要删除此项目吗？此操作无法撤销。' : '您确定要删除此项目吗？');
    }
    if ((m = /^Are you sure you want to delete the hook\s+"(.+?)"\??$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '您确定要删除钩子 “' + m[1] + '” 吗？');
    }
    if (/^This action cannot be undone\.?$/i.test(normTrimmed) || /^This cannot be undone\.?$/i.test(normTrimmed)) {
      return replaceTrimmed(str, trimmed, '此操作无法撤销。');
    }

    // 4.7 模型状态标签与通知/移除公告 Tooltip 动态流
    if (/^Notice(?:\s*[ⓘℹ])?$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '提示' + (/[ⓘℹ]/.test(trimmed) ? ' ⓘ' : ''));
    }
    if (/^Unavailable(?:\s*[ⓘℹ])?$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '不可用' + (/[ⓘℹ]/.test(trimmed) ? ' ⓘ' : ''));
    }
    if (/^Available(?:\s*[ⓘℹ])?$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '可用' + (/[ⓘℹ]/.test(trimmed) ? ' ⓘ' : ''));
    }
    if (/^Thinking\s+effort(?:\s*[ⓘℹ])?$/i.test(normTrimmed)) {
      return replaceTrimmed(str, trimmed, '思考力度' + (/[ⓘℹ]/.test(trimmed) ? ' ⓘ' : ''));
    }
    if (/^Controls\s+how\s+much\s+time\s+and\s+quota\s+the\s+model\s+spends\s+reasoning\s+before\s+responding\.\s*Higher\s+effort\s+improves\s+accuracy\s+on\s+hard\s+problems,\s*at\s+the\s+cost\s+of\s+slower\s+responses\s+and\s+higher\s+quota\s+use\.?$/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '控制模型在回复前用于推理的时间与配额。更高的思考力度可提升难题准确率，但会降低响应速度并消耗更多配额。');
    }
    if ((m = /^(Built-in|External)\s+Browser\s*\(Default\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, (m[1].toLowerCase() === 'built-in' ? '内置浏览器' : '外部浏览器') + '（默认）');
    }
    if (/^Thinking(?:\s*[ⓘℹ])?$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '深度思考' + (/[ⓘℹ]/.test(trimmed) ? ' ⓘ' : ''));
    }
    if (/^Limited\s+time(?:\s*[ⓘℹ])?$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '限时' + (/[ⓘℹ]/.test(trimmed) ? ' ⓘ' : ''));
    }
    if (/^Leaving\s+Soon(?:\s*[ⓘℹ])?$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '即将下线' + (/[ⓘℹ]/.test(trimmed) ? ' ⓘ' : ''));
    }
    if ((m = /^Use\s+(.+?)\s+for\s+better\s+quality\s+with\s+lower\s+quota\s+usage\.?(?:\s+Leaving\s+on\s+([^.]+?)\.?)?$/i.exec(collapsed))) {
      const base = '建议使用 ' + m[1] + '，以更低的配额消耗获得更高质量。';
      return replaceTrimmed(str, trimmed, m[2] ? base + '将于 ' + formatEnDateStr(m[2]) + ' 下线。' : base);
    }
    if ((m = /^(.+?)\.\s+Leaving\s+on\s+([^.]+?)\.?$/i.exec(collapsed))) {
      const lead = m[1].trim();
      const leadCn = exactMap.get(lead + '.') || exactMap.get(lead) || lowerMap.get((lead + '.').toLowerCase()) || lowerMap.get(lead.toLowerCase());
      if (leadCn) {
        const leadFormatted = /[。！？.!?]$/.test(leadCn) ? leadCn : (leadCn + '。');
        return replaceTrimmed(str, trimmed, leadFormatted + '将于 ' + formatEnDateStr(m[2]) + ' 下线。');
      }
    }
    if ((m = /^Leaving\s+on\s+([^.]+?)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '将于 ' + formatEnDateStr(m[1]) + ' 下线。');
    }
    if (/^Orchestrator\s+Settings$/i.test(normTrimmed)) {
      return replaceTrimmed(str, trimmed, '编排器设置');
    }
    if (/^Orchestrator\s+Model$/i.test(normTrimmed)) {
      return replaceTrimmed(str, trimmed, '编排器模型');
    }
    if (/^Executor\s+Model$/i.test(normTrimmed)) {
      return replaceTrimmed(str, trimmed, '执行器模型');
    }
    if (/^Choose\s+the\s+models\s+Orchestrator\s+uses\.\s*A\s+larger,\s*smarter\s+orchestrator\s+model\s+with\s+a\s+faster,\s*cheaper\s+executor\s+gives\s+high\s+quality\s+for\s+fewer\s+tokens\.?$/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '选择编排器使用的模型。将更强大、更智能的编排器模型与更快、更经济的执行器结合，可在消耗更少 Token 的同时保持高质量。');
    }
    if (/^Plans\s+the\s+work,\s*makes\s+design\s+decisions,\s*and\s+reviews\s+the\s+result\.\s*Pick\s+a\s+top-tier\s+model\.\s*You\s+can\s+also\s+pick\s+one\s+per\s+conversation\s+from\s+the\s+Orchestrator\s+row\s+in\s+the\s+model\s+menu\.?$/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '负责规划工作、制定设计决策并审查结果。建议选择顶级模型；您也可以在模型菜单的“编排器”行中为每个对话单独选择。');
    }
    if (/^Carries\s+out\s+the\s+plan:\s*searches,\s*edits,\s*builds,\s*and\s+tests\.\s*Pick\s+a\s+faster,\s*cheaper\s+model\.?$/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '负责执行计划：搜索、编辑、构建与测试。建议选择更快、更经济的模型。');
    }
    if (/^Orchestrator$/i.test(normTrimmed)) {
      return replaceTrimmed(str, trimmed, '编排器');
    }
    if ((m = /^Orchestrator\s*\((.+?)\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '编排器 (' + m[1] + ')');
    }
    if ((m = /^Orchestrator\s+(.+)$/i.exec(normTrimmed))) {
      const rest = m[1].replace(/\b(Extra\s+High|Low|Medium|High|Extra|Max)\b/gi, function(w) {
        return EFFORT_MAP[w.toLowerCase().replace(/\s+/g, ' ')] || w;
      });
      return replaceTrimmed(str, trimmed, '编排器 ' + rest);
    }
    if (/^Offloads\s+routine\s+steps\s+to\s+a\s+faster\s+executor\.\s*Same\s+quality,\s*fewer\s+tokens\s+used\.?$/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '将常规步骤分流至更快的执行器。保持同等质量，消耗更少 Token。');
    }
    if ((m = /^(.+?)\s+that\s+may\s+offload\s+routine\s+steps\s+to\s+(.+?)\.\s*Same\s+(.+?)-\s*level\s+quality,\s*fewer\s+tokens\s+used\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '由 ' + m[1] + ' 主导，并将常规步骤分流至 ' + m[2] + '。保持与 ' + m[3] + ' 同等质量，消耗更少 Token。');
    }
    if ((m = /^(.+?\s+is\s+now\s+available\s+on\s+paid\s+Pro\s+and\s+Ultra\s+plans\.)\s*(Third-party\s+model\s+access\s+will\s+no\s+longer\s+be\s+available\s+on\s+your\s+current\s+plan\s+starting\s+on\s+.+?\.)?$/i.exec(normTrimmed))) {
      let res = '';
      const p1 = /^(.+?)\s+is\s+now\s+available/i.exec(m[1]);
      if (p1) res += p1[1] + ' 现已向 Pro 与 Ultra 付费方案开放。';
      if (m[2]) {
        const p2 = /starting\s+on\s+(.+?)\.?$/i.exec(m[2]);
        if (p2) res += ' 自 ' + formatEnDateStr(p2[1]) + ' 起，您当前的方案将不再支持访问第三方模型。';
        else res += ' 您当前的方案将不再支持访问第三方模型。';
      }
      return replaceTrimmed(str, trimmed, res.trim());
    }
    if ((m = /^(.+?)\s+is\s+now\s+available\s+on\s+paid\s+Pro\s+and\s+Ultra\s+plans\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 现已向 Pro 与 Ultra 付费方案开放。');
    }
    if ((m = /^(.+?)\s+will\s+be\s+removed\s+from\s+Antigravity\s+on\s+(.+?)\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 将于 ' + formatEnDateStr(m[2]) + ' 从 Antigravity 中移除。');
    }
    if ((m = /^(.+?)\s+will\s+be\s+deprecated(?:\s+from\s+Antigravity)?\s+on\s+(.+?)\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 将于 ' + formatEnDateStr(m[2]) + ' 停止支持。');
    }
    if ((m = /^(.+?)\s+is\s+(currently|now)\s+available\s+to\s+(.+?)\s+plan\s+subscribers\.?$/i.exec(normTrimmed))) {
      const adv = m[2].toLowerCase() === 'currently' ? '目前仅向 ' : '现已向 ';
      return replaceTrimmed(str, trimmed, m[1] + ' ' + adv + m[3] + ' 方案订阅用户开放。');
    }
    if ((m = /^(.+?)\s+is\s+no\s+longer\s+available\.\s*Runs\s+will\s+fail\s+until\s+you\s+pick\s+another\s+model\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 已不可用。在选择其他模型前，运行将会失败。');
    }
    if ((m = /^Third-party\s+model\s+access\s+will\s+no\s+longer\s+be\s+available\s+on\s+your\s+current\s+plan(?:\s+starting\s+on\s+(.+?))?\.?$/i.exec(normTrimmed))) {
      if (m[1]) return replaceTrimmed(str, trimmed, '自 ' + formatEnDateStr(m[1]) + ' 起，您当前的方案将不再支持访问第三方模型。');
      return replaceTrimmed(str, trimmed, '您当前的方案将不再支持访问第三方模型。');
    }
    if ((m = /^Models within this group:\s*(.+)$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '此分组包含的模型：' + m[1].replace(/,\s*/g, '、'));
    }
    if ((m = /^For paid\s+(.+?)\s+plans,\s*(.+?)\s+quota is separate\.\s*Higher\s+.+?\s+quota\s*\(included as part of the larger\s+(.+?)\s+quota bucket\)\s+is available on\s+(.+?)\s+plans\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '对于付费 ' + m[1] + ' 方案，' + m[2] + ' 配额独立计算。' + m[4] + ' 方案提供更高的 ' + m[2] + ' 配额（包含在更大的 ' + m[3] + ' 配额池中）。');
    }

    // 4.8 其他高频动态模板 (Model Selector aria / Thinking / Voice / Shortcuts / Running / Steps / Browser)
    if ((m = /^Select model,\s*current:\s*(.+)$/i.exec(normTrimmed))) {
      const cur = m[1]
        .replace(/^Orchestrator\s*\((.+?)\)/i, '编排器 ($1)')
        .replace(/^Orchestrator\b/i, '编排器')
        .replace(/\b(Extra\s+High|Low|Medium|High|Extra|Max)\b/gi, function(w) { return EFFORT_MAP[w.toLowerCase().replace(/\s+/g, ' ')] || w; });
      return replaceTrimmed(str, trimmed, '选择模型，当前：' + cur);
    }
    if ((m = /^Choose\s+(.+?)'s\s+Voice$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '选择 ' + m[1] + ' 的语音');
    }
    if ((m = /^System default\s*\((.+)\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '系统默认 (' + m[1] + ')');
    }
    if ((m = /^Show\s+([0-9]+)\s+breakdowns?$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '显示 ' + m[1] + ' 项明细');
    }
    if (/^Hide\s+breakdowns?$/i.test(trimmed)) {
      return replaceTrimmed(str, trimmed, '隐藏明细');
    }
    if ((m = /^([0-9]+)\s+tools?\s+enabled$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个工具已启用');
    }
    if ((m = /^([0-9]+)\s+tools?\s+disabled$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个工具已禁用');
    }
    if ((m = /^Recording shortcut for\s+(.+?)\.\s*Press keys to bind,\s*Enter to save,\s*Escape to cancel\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在录制“' + m[1] + '”的快捷键。请按下组合键，按 Enter 保存，按 Escape 取消。');
    }
    if ((m = /^Add shortcut for\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '为“' + m[1] + '”添加快捷键');
    }
    if ((m = /^Reset\s+(.+?)\s+to default$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '将“' + m[1] + '”恢复默认');
    }
    if ((m = /^Stop\s+([0-9]+)\s+selected$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '停止所选的 ' + m[1] + ' 项');
    }
    if ((m = /^Thought for\s+([0-9]+)s$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '已思考 ' + m[1] + ' 秒');
    }
    if ((m = /^Thinking for\s+([0-9]+)s$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '正在思考 ' + m[1] + ' 秒');
    }
    if ((m = /^Thinking\s*\(([0-9]+)s\)\.{0,3}\u2026?$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '正在思考 (' + m[1] + '秒)…');
    }
    if ((m = /^Still thinking,\s*([0-9]+)\s+seconds$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '仍在思考，已耗时 ' + m[1] + ' 秒');
    }
    if ((m = /^Worked for\s+(.+)$/i.exec(trimmed))) {
      const dur = formatEnDurationStr(m[1], true) || m[1];
      return replaceTrimmed(str, trimmed, '已运行 ' + dur);
    }
    if ((m = /^Show\s+([0-9]+)\s+earlier\s+steps?$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '显示更早的 ' + m[1] + ' 个步骤');
    }
    if ((m = /^Turn\s+([0-9]+)\s+of\s+([0-9]+)$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '第 ' + m[1] + ' / ' + m[2] + ' 轮');
    }
    if ((m = /^Go to turn\s+([0-9]+)\s+of\s+([0-9]+)$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '跳转至第 ' + m[1] + ' / ' + m[2] + ' 轮');
    }
    if ((m = /^Turns\s+([0-9]+)[\u2013-]([0-9]+)$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '第 ' + m[1] + '–' + m[2] + ' 轮');
    }
    if ((m = /^Turn\s+([0-9]+)$/i.exec(trimmed))) {
      return replaceTrimmed(str, trimmed, '第 ' + m[1] + ' 轮');
    }
    if ((m = /^Load older messages,\s*showing\s+([0-9]+)\s+of\s+([0-9]+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '加载更早消息（当前显示 ' + m[1] + ' / ' + m[2] + '）');
    }
    if ((m = /^No more older messages,\s*showing\s+([0-9]+)\s+of\s+([0-9]+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '没有更早消息了（共显示 ' + m[1] + ' / ' + m[2] + '）');
    }
    if ((m = /^Credentials expire in\s+(.+?)\.\s*Refresh credentials to keep this automation running$/i.exec(normTrimmed))) {
      const dur = formatEnDurationStr(m[1], true) || m[1];
      return replaceTrimmed(str, trimmed, '凭据将在 ' + dur + '后过期，请刷新凭据以保持此自动化任务运行');
    }
    if ((m = /^When toggled on,\s*(.+?)\s+collects usage data to help Google enhance performance and features\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '开启后，' + m[1] + ' 将收集使用数据，帮助 Google 改进产品性能与功能体验。');
    }
    if ((m = /^Receive product updates,\s*tips,\s*and promotions from Google\s+(.+?)\s+via email\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '通过电子邮件接收来自 Google ' + m[1] + ' 的产品更新、使用技巧和推广活动通知。');
    }
    if ((m = /^Low contrast ratio\s*\(([^)]+)\)\.\s*Text may be hard to read\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '对比度偏低（' + m[1] + '），文字可能不易辨认。');
    }

    // 4.8 设置、插件/MCP、工作区、语音与错误提示动态流
    if ((m = /^Manage\s+(.+?)\s+app settings\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '管理 ' + m[1] + ' 应用设置。');
    }
    if ((m = /^Inherits your Global Permissions when working\s+(.+?)\.?$/i.exec(collapsed))) {
      const wRaw = m[1].trim().toLowerCase();
      const wCn = wRaw === 'locally' ? '本地' : (wRaw === 'remotely' ? '远程' : m[1]);
      return replaceTrimmed(str, trimmed, '在' + wCn + '工作时继承您的全局权限。');
    }
    if ((m = /^Open\s+(.+?)\s+skill$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '打开 ' + m[1] + ' 技能');
    }
    if ((m = /^Open the\s+(.+?)\s+plugin$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '打开 ' + m[1] + ' 插件');
    }
    if ((m = /^Build with\s+(.+?)\s+Plugins$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '使用 ' + m[1] + ' 插件构建');
    }
    if ((m = /^Work in\s+(.+?)\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '在 ' + m[1] + ' 中工作');
    }
    if ((m = /^This deletes\s+(\d+)\s+call recordings?\s*\(([^)]+)\)\s*from your machine\.\s*You can't undo this\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '这将从您的设备中永久删除 ' + m[1] + ' 条通话录音（' + m[2] + '）。此操作无法撤销。');
    }
    if ((m = /^Deleted\s+(\d+)\s+call recordings?\s*\(([^)]+)\)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已删除 ' + m[1] + ' 条通话录音（' + m[2] + '）');
    }
    if ((m = /^Failed to delete recordings:\s*(.+)$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '删除录音记录失败：' + m[1]);
    }
    if ((m = /^(.+?),\s*voice\s+(\d+)\s+of\s+(\d+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + '，第 ' + m[2] + ' / ' + m[3] + ' 种语音');
    }
    if ((m = /^(Mute|Unmute)\s+mic(?:\s*\(([^)]+)\))?$/i.exec(normTrimmed))) {
      const micAct = m[1].toLowerCase() === 'mute' ? '静音麦克风' : '取消静音麦克风';
      return replaceTrimmed(str, trimmed, micAct + (m[2] ? ' (' + m[2] + ')' : ''));
    }
    if ((m = /^(Mute|Unmute)\s+(Antigravity|Jetski)(?:\s*\(([^)]+)\))?$/i.exec(normTrimmed))) {
      const agyAct = m[1].toLowerCase() === 'mute' ? '静音 ' : '取消静音 ';
      return replaceTrimmed(str, trimmed, agyAct + m[2] + (m[3] ? ' (' + m[3] + ')' : ''));
    }
    if ((m = /^Voice speed,\s*([0-9.]+x)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '语速 ' + m[1]);
    }
    if ((m = /^(Live chat|Voice mode),\s*([0-9]+:[0-9]{2})$/i.exec(normTrimmed))) {
      const labelCn = m[1].toLowerCase() === 'live chat' ? '实时对话' : '语音模式';
      return replaceTrimmed(str, trimmed, labelCn + '，' + m[2]);
    }
    if ((m = /^No audio from\s+(.+?)\.\s*Switch mic$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '未检测到来自 ' + m[1] + ' 的音频，切换麦克风');
    }
    if ((m = /^No audio from\s+(.+?)\.\s*Switch microphone\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '未检测到来自 ' + m[1] + ' 的音频，请切换麦克风。');
    }
    if ((m = /^No audio from\s+(.+)$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '未检测到来自 ' + m[1] + ' 的音频');
    }
    if (/^No mic audio detected\.\s*Switch mic$/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '未检测到麦克风声音，切换麦克风');
    }
    if (/^No mic audio detected\.\s*Switch microphone\.?$/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '未检测到麦克风声音，请切换麦克风。');
    }
    if ((m = /^Started voice chat\s*\u00b7\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已开启语音对话 · ' + m[1]);
    }
    if ((m = /^Stopped voice chat\s*\u00b7\s*(.+)$/i.exec(normTrimmed))) {
      const durCn = formatEnDurationStr(m[1], true) || m[1];
      return replaceTrimmed(str, trimmed, '已结束语音对话 · ' + durCn);
    }
    if ((m = /^Open\s+(Voice transcript|Live transcript),\s*(.+)$/i.exec(normTrimmed))) {
      const trCn = m[1].toLowerCase() === 'live transcript' ? '实时转录' : '语音转录';
      return replaceTrimmed(str, trimmed, '打开' + trCn + '，' + m[2].replace(/\.\s*Summarizing call$/i, '。正在生成通话摘要'));
    }
    if ((m = /^(Send Message|Queue Message)\s+(\u23ce|Enter)$/i.exec(normTrimmed))) {
      const actCn = m[1].toLowerCase().startsWith('send') ? '发送消息 ' : '加入消息队列 ';
      return replaceTrimmed(str, trimmed, actCn + m[2]);
    }
    if (/^Sends after agent finishes working\.?$/i.test(normTrimmed)) {
      return replaceTrimmed(str, trimmed, '智能体工作完成后发送');
    }
    if ((m = /^Send now:\s*([\s\S]+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '立即发送：' + m[1]);
    }
    if ((m = /^Edit:\s*([\s\S]+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '编辑：' + m[1]);
    }
    if ((m = /^Delete:\s*([\s\S]+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '删除：' + m[1]);
    }
    if ((m = /^\+([0-9]+)\s*attachments?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '+' + m[1] + ' 个附件');
    }
    if ((m = /^([0-9]+)\s*attachment\(s\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个附件');
    }
    if ((m = /^Message queued\.\s*(?:([0-9]+)\s*messages in queue\.)?\s*Sends after agent finishes working\.\s*Actions available:\s*Send Now,\s*Edit,\s*Delete\.?$/i.exec(normTrimmed))) {
      const qPart = m[1] ? ('队列中有 ' + m[1] + ' 条消息。') : '';
      return replaceTrimmed(str, trimmed, '消息已加入队列。' + qPart + '智能体工作完成后发送。可用操作：立即发送、编辑、删除。');
    }
    if ((m = /^(Record Audio|Stop Recording)\s+((?:Ctrl|Cmd|Alt|Shift|\u2318|\u2325|\u21e7|\u2303)[^\s]*)$/i.exec(normTrimmed))) {
      const recCn = m[1].toLowerCase().startsWith('record') ? '录制语音 ' : '停止录音 ';
      return replaceTrimmed(str, trimmed, recCn + m[2]);
    }
    if ((m = /^Cancel\s*\(([^)]+)\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '取消 (' + m[1] + ')');
    }
    if ((m = /^(Enable|Disable)\s+(.+?)\s+tool for\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, (m[1].toLowerCase() === 'enable' ? '启用 ' : '停用 ') + m[3] + ' 的 ' + m[2] + ' 工具');
    }
    if ((m = /^MCP server\s+(.+?)\s+does not have any installation commands\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, 'MCP 服务器 ' + m[1] + ' 未配置安装命令。');
    }
    if ((m = /^MCP server\s+(.+?)\s+not found in config\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '配置中未找到 MCP 服务器 ' + m[1]);
    }
    if ((m = /^Error deleting MCP server:\s*(.+)$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '删除 MCP 服务器时出错：' + m[1]);
    }
    if ((m = /^Error toggling tool:\s*(.+)$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '切换工具状态时出错：' + m[1]);
    }
    if ((m = /^No plugins found for\s+"([^"]+)"\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '未找到与“' + m[1] + '”匹配的插件。');
    }
    if ((m = /^Search for\s+"([^"]+)"\s+in the Marketplace$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '在应用市场中搜索“' + m[1] + '”');
    }
    if ((m = /^Adding plugins from\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在从 ' + m[1] + ' 添加插件...');
    }
    if ((m = /^Add\s+(\d+)\s+plugins?\s+from\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '从 ' + m[2] + ' 添加 ' + m[1] + ' 个插件');
    }
    if ((m = /^Plugins in\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 中的插件');
    }
    if ((m = /^(\d+)\s+models selected$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个已选模型');
    }
    if ((m = /^gates\s+(.+?)\s+\+(\d+)\s+more$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '控制开关：' + m[1] + ' 等共 +' + m[2] + ' 项');
    }
    if ((m = /^gates\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '控制开关：' + m[1]);
    }
    if ((m = /^Microphone blocked\.\s*Allow in\s+(.+?)\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '麦克风权限已被阻止。请在' + m[1] + '中允许访问。');
    }
    if ((m = /^Move to Group:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '移至分组：' + m[1]);
    }
    if ((m = /^Automation\s+(\d+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '自动化任务 ' + m[1]);
    }
    if ((m = /^Unnamed skill\s+(\d+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '未命名技能 ' + m[1]);
    }

    // 4.8.1 v2.36.0 新增动态模板（悬浮输入胶囊、应用菜单、自定义展开、队列等待与文件视图）
    if ((m = /^([0-9]+)\s+tasks?\s+running$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个任务运行中');
    }
    if ((m = /^(.+?)\s*\u2014\s*restore\s+split\s+view$/i.exec(normTrimmed))) {
      const prefixCn = translateText(m[1].trim());
      return replaceTrimmed(str, trimmed, prefixCn + ' — 恢复分栏视图');
    }
    if ((m = /^(?:See|Show)\s+([0-9]+)\s+more(?:\s+(.+))?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '展开其余 ' + m[1] + ' ' + formatCountUnitSuffix(m[2]));
    }
    if ((m = /^(?:See|Show)\s+all\s+([0-9]+)(?:\s+(.+))?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '显示全部 ' + m[1] + ' ' + formatCountUnitSuffix(m[2]));
    }
    if ((m = /^Show\s+([0-9]+)\s+(?:less|fewer)(?:\s+(.+))?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '收起 ' + m[1] + ' ' + formatCountUnitSuffix(m[2]));
    }
    if ((m = /^(?:See|Show)\s+(more|less)\s+in\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1].toLowerCase() === 'more' ? ('在 ' + m[2] + ' 中查看更多') : ('收起 ' + m[2] + ' 中的更多内容'));
    }
    if ((m = /^Version\s+([0-9]+\.[0-9][A-Za-z0-9.+_-]*)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '版本 ' + m[1]);
    }
    if ((m = /^Connect\s+an\s+account\s+for\s+(.+?)\s+so\s+the\s+agent\s+can\s+run\s+automations\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '请为 ' + m[1] + ' 连接账户，以便智能体运行自动化任务。');
    }
    if ((m = /^Waiting\s+on\s+(.+)$/i.exec(normTrimmed))) {
      const waitTarget = m[1].trim();
      if (/^background\s+work$/i.test(waitTarget)) {
        return replaceTrimmed(str, trimmed, '等待后台工作完成');
      }
      const formatted = waitTarget
        .replace(/\b([0-9]+)\s+subagents?\b/gi, '$1 个子智能体')
        .replace(/\b([0-9]+)\s+background\s+tasks?\b/gi, '$1 个后台任务')
        .replace(/(\u4e2a(?:\u5b50\u667a\u80fd\u4f53|\u540e\u53f0\u4efb\u52a1))\s+and\s+/g, '$1与 ')
        .replace(/,\s*\+([0-9]+)\s+more$/i, ' 等共 +$1 项');
      return replaceTrimmed(str, trimmed, '等待 ' + formatted);
    }
    if ((m = /^Select\s+Sidebar\s+Item\s+([0-9]+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '选择侧边栏第 ' + m[1] + ' 项');
    }
    if ((m = /^([0-9]+)\s+files?\s+changed$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个文件已更改');
    }
    if ((m = /^([0-9]+)\s+cookies?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个 Cookie');
    }
    if ((m = /^No\s+matching\s+languages\s+for\s+"([^"]+)"\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '未找到与“' + m[1] + '”匹配的语言');
    }
    if ((m = /^You're\s+signing\s+in\s+on\s+(.+?)\.\s*Your\s+sign-in\s+stays\s+on\s+that\s+machine\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '您正在 ' + m[1] + ' 上登录，登录状态将保留在该设备上。');
    }
    if ((m = /^All\s+([0-9]+)\s+will\s+be\s+revoked\.\s*The\s+plugin\s+will\s+ask\s+before\s+doing\s+this\s+again\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '全部 ' + m[1] + ' 项权限都将被撤销。此插件下次执行相关操作前会重新询问。');
    }
    if ((m = /^Step\s+([0-9]+)\s+of\s+([0-9]+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '第 ' + m[1] + ' / ' + m[2] + ' 步');
    }
    if ((m = /^Help\s+us\s+improve\s+(.+?)\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '帮助我们改进 ' + m[1] + '。');
    }
    if ((m = /^Sign\s+up\s+for\s+newsletters,\s*tips\s+and\s+tricks,\s*and\s+other\s+notifications\s+about\s+(.+?)\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '订阅有关 ' + m[1] + ' 的新闻资讯、使用技巧及其他通知。');
    }
    if ((m = /^Stream\s+and\s+control\s+(.+?)\s+directly\s+in\s+the\s+side\s+pane\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '在侧边栏中直接查看并控制 ' + m[1] + '。');
    }
    if ((m = /^Could\s+not\s+load\s+the\s+app\s+view:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '无法加载应用视图：' + m[1]);
    }
    if ((m = /^Couldn't\s+connect\s+to\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '无法连接到 ' + m[1]);
    }

    // 4.8.1 v2.42.0 新增动态文案 (Computer Use / Remote Control / Chrome Cookie / 插件更新 / 费用 / 暂停环境)
    if ((m = /^Using computer\s*·\s*(.+?)\s*·\s*Thinking\s*\(([0-9]+)s\)\.{0,3}\u2026?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在使用计算机 · ' + m[1] + ' · 思考中 (' + m[2] + '秒)…');
    }
    if ((m = /^Using computer\s*·\s*Thinking\s*\(([0-9]+)s\)\.{0,3}\u2026?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在使用计算机 · 思考中 (' + m[1] + '秒)…');
    }
    if ((m = /^Using computer\s*·\s*(.+?)\s*·\s*Thinking\.{0,3}\u2026?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在使用计算机 · ' + m[1] + ' · 思考中…');
    }
    if ((m = /^Using computer\s*·\s*(.+?)\s*·\s*(.+?)\s*\(([0-9]+)s\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在使用计算机 · ' + m[1] + ' · ' + m[2] + ' (' + m[3] + '秒)');
    }
    if ((m = /^Using computer\s*·\s*(.+?)\s*\(([0-9]+)s\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在使用计算机 · ' + m[1] + ' (' + m[2] + '秒)');
    }
    if ((m = /^Using computer\s*·\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在使用计算机 · ' + m[1]);
    }
    if ((m = /^Using computer\s*\(([0-9]+)s\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在使用计算机 (' + m[1] + '秒)');
    }
    if ((m = /^Foreground action in\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 中的前台操作');
    }
    if ((m = /^Confirm action in\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '确认 ' + m[1] + ' 中的操作');
    }
    if ((m = /^(.+?)\s+can't be controlled by Computer Use\.\s*Browser Use is disabled by your organization's administrator\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '计算机使用无法控制 ' + m[1] + '。您的组织管理员已停用浏览器使用。');
    }
    if ((m = /^(.+?)\s+can't be controlled by Computer Use\.\s*Set up Browser Use in Browser Settings to handle web pages\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '计算机使用无法控制 ' + m[1] + '。请在“浏览器设置”中配置浏览器使用以处理网页。');
    }
    if ((m = /^(.+?)\s+can't be controlled by Computer Use\.\s*Browser Use isn't available to handle web pages right now\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '计算机使用无法控制 ' + m[1] + '。浏览器使用目前无法处理网页。');
    }
    if ((m = /^Remote active\s*\(([0-9]+)\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '远程控制活跃 (' + m[1] + ')');
    }
    if ((m = /^Expires in\s+(.+)$/i.exec(normTrimmed))) {
      const dur = formatEnDurationStr(m[1], false) || m[1];
      return replaceTrimmed(str, trimmed, dur + '后过期');
    }
    if ((m = /^Connected\s+([0-9]+)\s+hrs?\s+ago$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 小时前连接');
    }
    if ((m = /^Connected\s+([0-9]+)\s+mins?\s+ago$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 分钟前连接');
    }
    if ((m = /^([0-9]+)\s+remote devices?\s+connected to this computer\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 台远程设备已连接到此计算机。');
    }
    if ((m = /^(.+?)\s+connected to this computer\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 已连接到此计算机。');
    }
    if ((m = /^Unpair\s+(.+?)\s*\(([^)]+)\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '取消配对 ' + m[1] + ' (' + m[2] + ')');
    }
    if ((m = /^Allow for\s+([0-9]+)\s+hours?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '允许 ' + m[1] + ' 小时');
    }
    if ((m = /^Allow for\s+([0-9]+)\s+minutes?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '允许 ' + m[1] + ' 分钟');
    }
    if ((m = /^Always allow\s+'(.+)'$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '始终允许“' + m[1] + '”');
    }
    if ((m = /^Signed by\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '签名者：' + m[1]);
    }
    if ((m = /^Imported\s+([0-9]+)\s+cookies?\s+from Chrome(?:\s+(.+?))?\s+and reloaded\s+(.+?)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已从 Chrome' + (m[2] ? '（' + m[2] + '）' : ' ') + '导入 ' + m[1] + ' 条 Cookie，并已重新加载 ' + m[3] + '。');
    }
    if ((m = /^Imported\s+([0-9]+)\s+cookies?\s+for\s+(.+?)\s+from Chrome(?:\s+(.+?))?\.\s*No cookies found for\s+(.+?)\s+in Chrome\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已从 Chrome' + (m[3] ? '（' + m[3] + '）' : ' ') + '为 ' + m[2] + ' 导入 ' + m[1] + ' 条 Cookie；未在 Chrome 中找到 ' + m[4] + ' 的 Cookie。');
    }
    if ((m = /^Imported\s+([0-9]+)\s+cookies?\s+for\s+(.+?)\s+from Chrome(?:\s+(.+?))?\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已从 Chrome' + (m[3] ? '（' + m[3] + '）' : ' ') + '为 ' + m[2] + ' 导入 ' + m[1] + ' 条 Cookie。');
    }
    if ((m = /^Imported\s+([0-9]+)\s+cookies?\s+from Chrome(?:\s+(.+?))?\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已从 Chrome' + (m[2] ? '（' + m[2] + '）' : ' ') + '导入 ' + m[1] + ' 条 Cookie。');
    }
    if ((m = /^Imported\s+([0-9]+)\s+cookies?\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已导入 ' + m[1] + ' 条 Cookie。');
    }
    if ((m = /^Updated\s+([0-9]+)\s+sites?\.\s*No cookies found for\s+(.+?)\s+in Chrome\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已更新 ' + m[1] + ' 个站点；未在 Chrome 中找到 ' + m[2] + ' 的 Cookie。');
    }
    if ((m = /^Updated\s+([0-9]+)\s+sites?;\s*couldn't import\s+(.+?)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已更新 ' + m[1] + ' 个站点；无法导入 ' + m[2] + '。');
    }
    if ((m = /^Updated\s+([0-9]+)\s+sites?\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已更新 ' + m[1] + ' 个站点。');
    }
    if ((m = /^Couldn't import cookies for\s+(.+?)\.\s*Try again\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '无法导入 ' + m[1] + ' 的 Cookie，请重试。');
    }
    if ((m = /^([0-9]+)\s+plugin updates?\s+available$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '有 ' + m[1] + ' 项插件更新可用');
    }
    if ((m = /^([0-9]+)\s+plugins?\s+auto-updated$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个插件已自动更新');
    }
    if ((m = /^([0-9]+)\s+auto-updated\s*·\s*([0-9]+)\s+needs?\s+setup$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个已自动更新 · ' + m[2] + ' 个需要设置');
    }
    if ((m = /^([0-9]+)\s+auto-updated$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个已自动更新');
    }
    if ((m = /^Updated\s+([0-9]+)\s+plugins?;\s*([0-9]+)\s+paused to review changes$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已更新 ' + m[1] + ' 个插件；' + m[2] + ' 个已暂停以供审查更改');
    }
    if ((m = /^Updated\s+([0-9]+)\s+plugins?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已更新 ' + m[1] + ' 个插件');
    }
    if ((m = /^Update all\s+([0-9]+)\s+plugins?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '更新全部 ' + m[1] + ' 个插件');
    }
    if ((m = /^Setup required to finish updating\s+([0-9]+)\s+plugins?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '需要完成设置以结束 ' + m[1] + ' 个插件的更新');
    }
    if ((m = /^Setup required to finish updating\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '需要完成设置以结束“' + m[1] + '”的更新');
    }
    if ((m = /^([0-9]+)\s+auto-updated plugins?\s+needs?\s+setup$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个自动更新的插件需要设置');
    }
    if ((m = /^Updated\s+(.+?)\s+to\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已将“' + m[1] + '”更新至 ' + m[2]);
    }
    if ((m = /^Updated\s+(.+?);\s*paused to review changes$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已更新“' + m[1] + '”；已暂停以供审查更改');
    }
    if ((m = /^New version\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '新版本 ' + m[1]);
    }
    if ((m = /^(Input|Output|Cache):\s*(.+?)\s*\/\s*1M tokens$/i.exec(normTrimmed))) {
      const lbl = m[1].toLowerCase() === 'input' ? '输入' : (m[1].toLowerCase() === 'output' ? '输出' : '缓存');
      return replaceTrimmed(str, trimmed, lbl + '：' + m[2] + ' / 1M token');
    }
    if ((m = /^Turn:\s*([0-9.,kKmM]+\/[0-9.,kKmM]+(?:\s+\S+)?)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '本轮：' + m[1]);
    }
    if ((m = /^Tot:\s*([0-9.,kKmM]+\/[0-9.,kKmM]+(?:\s+\S+)?)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '总计：' + m[1]);
    }
    if ((m = /^Cost summary:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '费用摘要：' + m[1]);
    }
    if ((m = /^Resuming environment to load\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在恢复环境以加载 ' + m[1]);
    }
    if ((m = /^Resume environment to load\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '恢复环境以加载 ' + m[1]);
    }
    if ((m = /^Retry loading\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '重试加载“' + m[1] + '”');
    }
    if ((m = /^Unable to load image:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '无法加载图片：' + m[1]);
    }
    if ((m = /^Zoom\s+([0-9]+%),\s*reset to fit$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '缩放 ' + m[1] + '，重置以适应窗口');
    }
    if ((m = /^Open\s+(.+?)\s+automation details$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '打开“' + m[1] + '”自动化详情');
    }
    if ((m = /^Zipping\s+(.+?)\.{0,3}\u2026?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在压缩 ' + m[1] + '…');
    }
    if ((m = /^Searching\s+(.+?)\s+for\s+"(.+)"$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '正在 ' + m[1] + ' 上搜索“' + m[2] + '”');
    }
    if ((m = /^Searched\s+(.+?)\s+for\s+"(.+)"$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已在 ' + m[1] + ' 上搜索“' + m[2] + '”');
    }
    if ((m = /^Your network's proxy blocked voice dictation\.\s*Ask your admin to allow connections to\s+(.+?)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '您的网络代理阻止了语音听写。请联系管理员允许连接到 ' + m[1] + '。');
    }
    if ((m = /^Your network blocked voice dictation\.\s*Ask your admin to allow HTTP\/2 to\s+(.+?)\s+and exempt it from TLS inspection\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '您的网络阻止了语音听写。请联系管理员允许到 ' + m[1] + ' 的 HTTP/2 连接并将其排除在 TLS 检查之外。');
    }
    if ((m = /^Your network blocked voice dictation\.\s*Ask your admin to allow HTTP\/2 to\s+(.+?)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '您的网络阻止了语音听写。请联系管理员允许到 ' + m[1] + ' 的 HTTP/2 连接。');
    }
    if ((m = /^Your network blocked voice dictation\.\s*Ask your admin to exempt\s+(.+?)\s+from TLS inspection\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '您的网络阻止了语音听写。请联系管理员将 ' + m[1] + ' 排除在 TLS 检查之外。');
    }

    // 4.8.5 v2.43.0 新增动态文案（自定义插件市场 / 跨应用导入 / PDF 与媒体限制 / 云端设备 / 限额与企业计费）
    if ((m = /^Marketplace:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '插件市场：' + m[1]);
    }
    if ((m = /^Could not add marketplace:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '无法添加插件市场：' + m[1]);
    }
    if ((m = /^(.+?)\s+has not synced yet\.\s*Its plugins show up here once it has\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 尚未同步。同步后，其中的插件会显示在此处。');
    }
    if ((m = /^Import from\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '从 ' + m[1] + ' 导入');
    }
    if ((m = /^Imported\s+([0-9]+)\s+items?\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '已导入 ' + m[1] + ' 项内容。');
    }
    if ((m = /^([0-9]+)\s+chats?\s+(?:was|were)\s+already imported and\s+(?:was|were)\s+skipped\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 个对话此前已导入，已跳过。');
    }
    if ((m = /^Could not import cookies for\s+(.+?)\.?$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '无法为 ' + m[1] + ' 导入 Cookie。');
    }
    if ((m = /^Import cookies for\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '导入 ' + m[1] + ' 的 Cookie');
    }
    if ((m = /^Import cookies from Chrome\s*\((.+)\)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '从 Chrome 导入 Cookie (' + m[1] + ')');
    }
    if ((m = /^Imported\s+([0-9]+)\s+cookies?\s+for\s+([0-9]+)\s+sites?;\s*couldn't import\s+(.+?)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已为 ' + m[2] + ' 个网站导入 ' + m[1] + ' 条 Cookie；无法导入 ' + m[3] + '。');
    }
    if ((m = /^Successfully imported project:\s*(.+?)\s+from AI Studio$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '已成功从 AI Studio 导入项目：' + m[1]);
    }
    if ((m = /^PDF file size exceeds\s+([0-9.]+)\s*MB limit$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, 'PDF 文件大小超过 ' + m[1] + ' MB 上限');
    }
    if ((m = /^Total media size exceeds\s+([0-9.]+)\s*MB limit$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '媒体总大小超过 ' + m[1] + ' MB 上限');
    }
    if ((m = /^Unable to load PDF:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '无法加载 PDF：' + m[1]);
    }
    if ((m = /^Enlarged media:\s*(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '放大的媒体：' + m[1]);
    }
    if ((m = /^User uploaded media\s+([0-9]+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '用户上传的媒体 ' + m[1]);
    }
    if ((m = /^Available to your cloud conversations as\s+(.+)$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, '可供您的云端对话使用（显示为“' + m[1] + '”）');
    }
    if ((m = /^(.+?)\s+Sends immediately$/i.exec(normTrimmed))) {
      return replaceTrimmed(str, trimmed, m[1] + ' 立即发送');
    }
    if ((m = /^You have hit your 5-hour limit,\s*it will refresh in\s+(.+?)\.\s*Contact your administrator for pay-as-you-go overages\.?$/i.exec(collapsed))) {
      const dur = formatEnDurationStr(m[1], false) || m[1];
      return replaceTrimmed(str, trimmed, '您已达到 5 小时限额，将在 ' + dur + '后刷新。如需使用随用随付超额用量，请联系您的管理员。');
    }
    if ((m = /^You have hit your weekly limit,\s*it refreshes in\s+(.+?)\.\s*Contact your administrator for pay-as-you-go overages\.?$/i.exec(collapsed))) {
      const dur = formatEnDurationStr(m[1], false) || m[1];
      return replaceTrimmed(str, trimmed, '您已达到每周限额，将在 ' + dur + '后刷新。如需使用随用随付超额用量，请联系您的管理员。');
    }
    if ((m = /^Billing is not enabled for your organization\.\s*Please ask your administrator to review billing in the Gemini Admin Console at\s+(.+?)\.?$/i.exec(collapsed))) {
      return replaceTrimmed(str, trimmed, '您的组织尚未启用计费功能。请联系管理员前往 Gemini 管理控制台（' + m[1] + '）查看计费设置。');
    }

    // 4.9 内置技能描述前缀兜底（防止长文本截断或换行差异导致漏译）
    if (/^Comprehensive guide and reference for the Antigravity Customization System\./i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, 'Antigravity 自定义扩展系统的完整指南与技术参考。用于阐述自定义项的工作机制、加载优先级、自动发现机制，并指导技能、规则、插件、钩子及 MCP 服务器创建。');
    }
    if (/^Provides a comprehensive guide, quick reference, and sitemap for Google Antigravity/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '提供 Google Antigravity (AGY) 的全面指南、快速参考与功能索引，涵盖 Antigravity CLI (agy)、Antigravity 2.0、Antigravity IDE、Python SDK、斜杠命令、快捷键及自定义扩展。');
    }
    if (/^Interactive guide to design and create a scheduled background automation\./i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '用于设计与创建后台定时自动化任务的交互式指南。当用户希望创建自动或周期性定时任务时使用，也可通过 /automation 斜杠命令触发。');
    }
    if (/^How to render rich interactive HTML widgets inline in the chat or as standalone artifacts\./i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '如何在对话中以内联方式或作为独立产物渲染丰富的交互式 HTML 组件，用于向用户展示图表、数据可视化、交互控件与教学演示等内容。');
    }
    if (/^Migrates the user's MCP servers, skills, slash commands, subagents, and instruction files from other coding agents/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '将其他编程智能体（Claude Code、Codex、Cursor、Gemini CLI）中的 MCP 服务器、技能、斜杠命令、子智能体及指令文件迁移至一个新 Antigravity 插件。');
    }
    if (/^Automatically migrate legacy workflows to modern skills across global and workspace configurations\./i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '自动将全局与工作区配置中的旧版工作流迁移为现代技能：扫描现有工作流，生成目标 SKILL.md 文件并安全归档旧版工作流文件。');
    }
    if (/^\(Preview & Quota Heavy\) Run a swarm: several agents working in parallel on one task/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '（预览功能 · 配额消耗较高）运行智能体集群：多个智能体在各自会话中并行处理同一任务，并通过共享消息板协同工作。适用于可并行拆分的任务，或需要另一双眼睛交叉复核结果的场景。');
    }
    if (/^How to manage and create plugins\b/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '说明如何管理与创建插件（将技能、智能体、规则、MCP 服务器与钩子按命名空间打包为可统一安装、启用和停用的单一单元）。当需要启用、停用、安装、卸载或新建插件时使用。');
    }
    if (/^How to write and run a dynamic workflow script with the `run_workflow` tool:/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '说明如何使用 `run_workflow` 工具编写并运行动态工作流脚本：通过 `agent`、`parallel`、`pipeline` 和 `phase` 编排多个智能体的 Python 脚本，适用于多阶段或并行拆分任务。');
    }
    if (/^ONLY for the native-swarm worker whose brief says it is the monitor\./i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '仅限任务简报中指定为监控员的原生集群成员使用。按定时器检查整个集群是否发生停滞，并唤醒能够解除阻塞的关键成员；协调者与其他成员请勿加载。');
    }
    if (/^ONLY for the native-swarm worker whose brief says it is the narrator\./i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '仅限任务简报中指定为旁白员的原生集群成员使用。持续监听消息板，并保持用户概览视图（view.json）背后的事实状态实时更新；协调者与其他成员请勿加载。');
    }
    if (/^Discover UI plugin panels relevant to the current task and surface a one-click pill/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '发现与当前任务相关的 UI 插件面板，并在对话中显示一键切换按钮以便在侧边栏中打开或收起。当运行中的 UI 插件面板有助当前操作，或刚启用新面板需要快捷入口时使用。');
    }
    if (/^Build, package, and debug MCP Apps for Antigravity:/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '为 Antigravity 构建、打包与调试 MCP 应用：让 MCP 服务器工具的返回结果以交互式 UI 形式渲染在对话、侧边栏面板或全页视图中。当需要为 MCP 工具添加界面、开发或定制应用主题、打包为插件，或排查渲染与行为异常时使用。');
    }
    if (/^What the coordinator writes so the Swarm UI's Overview can show the swarm's goal/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '供协调者编写的状态说明规范，用于让集群界面的“概览”展示集群目标、工作分组与截图时间线。请在向集群分派简报并添加首批成员前加载。');
    }
    if (/^Guidelines for interacting with GitHub and request permissions from the user/i.test(collapsed)) {
      return replaceTrimmed(str, trimmed, '与 GitHub 交互的操作准则，当命令因智能体环境限制执行失败时向用户申请授权。');
    }

    // 5. 常见操作短语兜底
    if (/^see all$/i.test(trimmed)) return replaceTrimmed(str, trimmed, '查看全部');
    if (/^delete$/i.test(trimmed)) return replaceTrimmed(str, trimmed, '删除');
    if (/^rename$/i.test(trimmed)) return replaceTrimmed(str, trimmed, '重命名');
    if (/^mark\s+unread$/i.test(trimmed)) return replaceTrimmed(str, trimmed, '标记为未读');
    if (/^mark\s+read$/i.test(trimmed)) return replaceTrimmed(str, trimmed, '标记为已读');

    return str;
  }

  function translateContextualTextNode(node, el, original) {
    const trimmed = original.trim();

    // A. 模型卡片中的 "left" / "% left" 跨节点兄弟感知
    if (/^left$/i.test(trimmed) || /^%\s*left$/i.test(trimmed)) {
      let isQuota = false;
      let prev = node.previousSibling;
      while (prev && prev.nodeType === 3 && !prev.nodeValue.trim()) {
        prev = prev.previousSibling;
      }
      if (prev) {
        const prevText = prev.nodeType === 3 ? prev.nodeValue : prev.textContent;
        if (prevText && (/%|\d/.test(prevText))) isQuota = true;
      }
      if (!isQuota && el && el.textContent && /[0-9]+%/.test(el.textContent)) {
        isQuota = true;
      }
      if (!isQuota && el && el.closest && el.closest('[class*="quota"], [class*="usage"], [class*="limit"], [class*="popover"], [class*="card"]')) {
        isQuota = true;
      }
      if (isQuota) {
        node.nodeValue = original.replace(/left/i, '剩余');
        return true;
      }
    }

    // B. 上下文区分 "New": 新建按钮 vs 模型新版本/组件全新角标
    if (trimmed === 'New' && el) {
      if (el.closest('[data-testid="sidecar-new-button"]')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '新建');
        return true;
      }
      const isModelBadge =
        el.closest('[data-testid*="model-selector"], [data-radix-popper-content-wrapper], [data-floating-ui-portal]') ||
        (el.closest('.rounded-full') && !el.closest('button, [role="button"]')) ||
        Boolean(el.parentElement && el.parentElement.hasAttribute && el.parentElement.hasAttribute('data-tooltip-id'));
      if (isModelBadge) {
        node.nodeValue = replaceTrimmed(original, trimmed, '全新');
        return true;
      }
      if (el.tagName === 'SPAN' && typeof el.className === 'string' && el.className.includes('bg-secondary')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '新增');
        return true;
      }
      if (el.closest('button, [role="button"]')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '新建');
        return true;
      }
      return true;
    }

    // C. 模型推理档位 (Low / Medium / High / Extra High / Extra / Max) 及其触发器拼接词 (" Medium · 1M")
    const effortMatch = /^(\s*)(Extra\s+High|Low|Medium|High|Extra|Max)(\s*\u00b7\s*[A-Za-z0-9.]+)?(\s*)$/i.exec(original);
    if (effortMatch && el) {
      const inModelUi = Boolean(
        el.closest('[data-testid*="model-selector"], [data-testid*="effort"], [data-effort], [data-radix-popper-content-wrapper], [data-radix-menu-content], [data-floating-ui-portal], [role="menu"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="listbox"], [role="option"]') ||
        (el.previousElementSibling && el.previousElementSibling.getAttribute && el.previousElementSibling.getAttribute('data-testid') === 'model-selector-effort-group')
      );
      if (inModelUi) {
        const efCn = EFFORT_MAP[effortMatch[2].toLowerCase().replace(/\s+/g, ' ')] || effortMatch[2];
        const nextVal = effortMatch[1] + efCn + (effortMatch[3] || '') + effortMatch[4];
        if (nextVal !== original) node.nodeValue = nextVal;
        return true;
      }
    }

    // C2. 模型名称 + 推理档位同节点拼接（例如编排器行中的 "Gemini 4 Neon Extra High" / "Gemini 4 Hydrogen Medium"）
    const modelEffortMatch = /^(\s*)(.+?\s+)(Extra\s+High|Low|Medium|High|Extra|Max)(\s*\u00b7\s*[A-Za-z0-9.]+)?(\s*)$/i.exec(original);
    if (modelEffortMatch && el && !exactMap.has(trimmed)) {
      const inModelUi = Boolean(
        el.closest('[data-testid*="model-selector"], [data-testid*="effort"], [data-effort], [data-radix-popper-content-wrapper], [data-radix-menu-content], [data-floating-ui-portal], [role="menu"], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="listbox"], [role="option"]') ||
        (el.previousElementSibling && el.previousElementSibling.getAttribute && el.previousElementSibling.getAttribute('data-testid') === 'model-selector-effort-group')
      );
      if (inModelUi && /^(?:Gemini|Claude|GPT|Sonnet|Opus|Haiku|Orchestrator|DeepSeek|Qwen|Llama|o[134])\b/i.test(modelEffortMatch[2])) {
        const efCn = EFFORT_MAP[modelEffortMatch[3].toLowerCase().replace(/\s+/g, ' ')] || modelEffortMatch[3];
        const prefix = modelEffortMatch[2].replace(/^Orchestrator\b/i, '编排器');
        const nextVal = modelEffortMatch[1] + prefix + efCn + (modelEffortMatch[4] || '') + modelEffortMatch[5];
        if (nextVal !== original) node.nodeValue = nextVal;
        return true;
      }
    }

    // D. 分裂 DOM 句子片段精准感知 (Plan Review Policy / Modified in / Voice Picker / Remote Control)
    if (el) {
      const parentText = el.textContent || '';
      if ((trimmed === 'Type' || trimmed === 'and select' || trimmed === 'to have the agent generate a plan.') &&
          (/generate a plan|生成计划/i.test(parentText) || el.querySelector('code'))) {
        if (trimmed === 'Type' && /and select.*(?:generate a plan|生成计划)|并选择.*生成计划/i.test(parentText)) {
          node.nodeValue = replaceTrimmed(original, 'Type', '输入');
          return true;
        }
        if (trimmed === 'and select' && /generate a plan|生成计划/i.test(parentText)) {
          node.nodeValue = replaceTrimmed(original, 'and select', '并选择');
          return true;
        }
        if (trimmed === 'to have the agent generate a plan.') {
          node.nodeValue = replaceTrimmed(original, trimmed, '即可让智能体生成计划。');
          return true;
        }
      }
      if (trimmed === 'Modified in') {
        const hasTargetChild = Boolean(el.querySelector && el.querySelector('button, a, [role="button"]'));
        const hasTargetNextEl = Boolean(el.nextElementSibling && (el.nextElementSibling.tagName === 'BUTTON' || el.nextElementSibling.tagName === 'A'));
        if (hasTargetChild || hasTargetNextEl) {
          node.nodeValue = replaceTrimmed(original, trimmed, '修改于');
          return true;
        }
      }
      if (/^Powered by Gemini Live(?:\s*\u00b7)?$/i.test(trimmed)) {
        node.nodeValue = original.replace(/Powered by Gemini Live(\s*\u00b7)?/i, '由 Gemini Live 提供支持$1');
        return true;
      }
      if (trimmed === 'You can change this in' && /later\.?/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '您之后可以在');
        return true;
      }
      if (trimmed === 'later.' && (parentText.includes('You can change this in') || parentText.includes('您之后可以在'))) {
        node.nodeValue = replaceTrimmed(original, trimmed, '中修改。');
        return true;
      }
      if (/^Using\s+(.+)$/i.test(trimmed) && el.closest('[data-testid="voice-mic-switched"]')) {
        const devMatch = /^Using\s+(.+)$/i.exec(trimmed);
        if (devMatch) {
          const repl = /^system default microphone$/i.test(devMatch[1].trim())
            ? '正在使用系统默认麦克风'
            : '正在使用 ' + devMatch[1];
          node.nodeValue = replaceTrimmed(original, trimmed, repl);
          return true;
        }
      }
      if (trimmed === 'End' && el.closest('[data-testid="voice-call-end"]')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '结束');
        return true;
      }
      if (trimmed === 'Open' && el.closest('[data-testid="voice-transcript-card"]')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '打开');
        return true;
      }
      if (trimmed === 'Your sign-in needs an update.' && (el.closest('[data-testid="voice-error-tip"]') || /to use Voice|Sign in again|重新登录/.test(parentText))) {
        node.nodeValue = '您的登录状态需要更新，请 ';
        return true;
      }
      if (trimmed === 'to use Voice.' && (el.closest('[data-testid="voice-error-tip"]') || /Sign in again|重新登录|登录状态需要更新/.test(parentText))) {
        node.nodeValue = ' 后再使用语音模式。';
        return true;
      }
      if (trimmed === 'Microphone blocked. Allow in' && (el.closest('[data-testid="voice-error-tip"]') || /Privacy Settings|System Settings|隐私设置|系统设置/.test(parentText))) {
        node.nodeValue = '麦克风权限已被拦截，请前往 ';
        return true;
      }
      if (trimmed === "Remote Control isn't active on this instance. Enable it in") {
        node.nodeValue = replaceTrimmed(original, trimmed, '当前实例未启用远程控制。请前往');
        return true;
      }
      if (trimmed === ', then reopen this dialog.' && (parentText.includes("Remote Control isn't active") || parentText.includes('当前实例未启用远程控制'))) {
        node.nodeValue = replaceTrimmed(original, trimmed, '，然后重新打开此对话框。');
        return true;
      }
      if (trimmed === 'For Antigravity Business consumption options, see') {
        node.nodeValue = replaceTrimmed(original, trimmed, '有关 Antigravity Business 的用量计费选项，请参阅');
        return true;
      }
      if (trimmed === 'documentation' && el.tagName === 'A' && el.parentElement &&
          /(?:Antigravity Business|用量计费选项|请参阅)/i.test(el.parentElement.textContent || '')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '官方文档');
        return true;
      }
      if (trimmed === 'Delete' && /\? This removes it from your config directory|\? This action cannot be undone|从您的配置目录中移除|此操作无法撤销/.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '确定要删除');
        return true;
      }
      if (trimmed === 'Are you sure you want to delete' && (el.querySelector('strong, b, code') || /\? (?:This will remove it from your MCP|This action cannot be undone)|MCP 配置中移除|此操作无法撤销/.test(parentText))) {
        node.nodeValue = replaceTrimmed(original, trimmed, '您确定要删除');
        return true;
      }
      if (trimmed === 'Permanently delete' && (el.querySelector('strong, b') || /无法撤销|This action cannot be undone/i.test(parentText))) {
        node.nodeValue = replaceTrimmed(original, trimmed, '永久删除');
        return true;
      }
      if (trimmed === '? This removes it from your config directory.') {
        node.nodeValue = replaceTrimmed(original, trimmed, ' 吗？这将从您的配置目录中移除该项。');
        return true;
      }
      if (trimmed === '? This will remove it from your MCP configuration.') {
        node.nodeValue = replaceTrimmed(original, trimmed, ' 吗？这将从您的 MCP 配置中移除该项。');
        return true;
      }
      if (trimmed === '? This action cannot be undone.') {
        node.nodeValue = replaceTrimmed(original, trimmed, ' 吗？此操作无法撤销。');
        return true;
      }
      if (trimmed === 'is managed by the' && /automation and can only be deleted|删除该自动化任务/.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '由自动化任务');
        return true;
      }
      if (/^automation and can only be deleted by deleting that automation\.?$/i.test(trimmed)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '托管，只能通过删除该自动化任务来移除。');
        return true;
      }
      if (trimmed === 'This' && /(?:is managed by the|由自动化任务)/.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '此');
        return true;
      }
      if (trimmed === '. Reload the window if a change does not take effect.') {
        node.nodeValue = replaceTrimmed(original, trimmed, '。如更改未生效，请重新加载窗口。');
        return true;
      }
      if (trimmed === 'Google Privacy Policy') {
        node.nodeValue = replaceTrimmed(original, trimmed, 'Google 隐私政策');
        return true;
      }
      if (trimmed === '. You can control this from your settings at any point.') {
        node.nodeValue = replaceTrimmed(original, trimmed, '。您可以随时在设置中进行调整。');
        return true;
      }
      if (trimmed === 'Many external websites (such as Google Search, GitHub, or Wikipedia) restrict iframe embedding via') {
        node.nodeValue = replaceTrimmed(original, trimmed, '许多外部网站（例如 Google 搜索、GitHub 或 Wikipedia）会通过');
        return true;
      }
      if (trimmed === 'or' && /restrict iframe embedding via|限制 iframe 嵌入|X-Frame-Options/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '或');
        return true;
      }
      if (trimmed === '. If a page fails to load, use the') {
        node.nodeValue = replaceTrimmed(original, trimmed, '。如果页面加载失败，请使用地址栏中的');
        return true;
      }
      if (trimmed === 'icon in the URL bar.') {
        node.nodeValue = replaceTrimmed(original, trimmed, '图标。');
        return true;
      }
      if (trimmed === 'Open in new tab' && el.parentElement && /URL bar|地址栏|页面加载失败/.test(el.parentElement.textContent || '')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '在新标签页中打开');
        return true;
      }
      if (trimmed === 'Hold' && /to add to Agent|添加到智能体/.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '按住');
        return true;
      }
      if (trimmed === 'to add to Agent') {
        node.nodeValue = replaceTrimmed(original, trimmed, '以添加到智能体');
        return true;
      }
      if (trimmed === ". It is not visible in the agent's sandbox and is shared across all your projects.") {
        node.nodeValue = replaceTrimmed(original, trimmed, '。该文件在智能体沙盒中不可见，并在您的所有项目间共享。');
        return true;
      }
      if (trimmed === 'Copy the folder elsewhere first if you might want it back.') {
        node.nodeValue = replaceTrimmed(original, trimmed, '如日后可能需要恢复，请先将该文件夹复制到其他位置。');
        return true;
      }
      if (trimmed === 'This cannot be undone.' && el.parentElement && /Copy the folder elsewhere|先将该文件夹复制到其他位置/.test(el.parentElement.textContent || '')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '此操作无法撤销。');
        return true;
      }
      if (trimmed === 'Project' && /already exists for this|已存在于/.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '项目');
        return true;
      }
      if (trimmed === 'already exists for this') {
        node.nodeValue = replaceTrimmed(original, trimmed, '已存在于当前');
        return true;
      }
      if ((trimmed === 'folder' || trimmed === 'combination of folders') && /already exists for this|已存在于当前/.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, trimmed === 'folder' ? '文件夹' : '文件夹组合');
        return true;
      }
      if (trimmed === '. Would you like to continue using it or make a new one?') {
        node.nodeValue = replaceTrimmed(original, trimmed, '中。您想继续使用该项目，还是创建一个新项目？');
        return true;
      }
      if (/^Comments?$/i.test(trimmed) && el.closest('[data-testid="aux-pane-floating-composer-comment-badge"]')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '条评论');
        return true;
      }
      if (/^Attached$/i.test(trimmed) && el.closest('[data-testid="aux-pane-floating-composer-attachment-badge"]')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '个附件');
        return true;
      }
      if (trimmed === 'Please verify your account to continue using') {
        node.nodeValue = replaceTrimmed(original, trimmed, '请先验证您的账户以继续使用');
        return true;
      }
      if (trimmed === 'says.' && /influence what|广告商影响/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '的回复内容。');
        return true;
      }
      if (normalizeLookupKey(trimmed) === "'s agents are powerful and will help you get a lot done better and faster than before, but still make sure to verify the actions taken by the agent.") {
        node.nodeValue = ' 的智能体功能强大，可助您比以往更高效、更出色地完成任务，但仍请务必核实智能体执行的各项操作。';
        return true;
      }
      if (trimmed === 'Sign up for newsletters, tips and tricks, and other notifications about') {
        node.nodeValue = replaceTrimmed(original, trimmed, '订阅有关');
        let sib = node.nextSibling;
        while (sib && sib.nodeType === 3 && !sib.nodeValue.trim()) sib = sib.nextSibling;
        if (sib && sib.nodeType === 3 && sib.nextSibling && sib.nextSibling.nodeType === 3 && sib.nextSibling.nodeValue.trim() === '.') {
          sib.nextSibling.nodeValue = ' 的新闻资讯、使用技巧及其他通知。';
        }
        return true;
      }
      if (trimmed === 'Stream and control' && /directly in the side pane|在侧边栏中直接/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '在侧边栏中直接查看并控制');
        return true;
      }
      if (trimmed === 'directly in the side pane.' && /Stream and control|在侧边栏中直接/i.test(parentText)) {
        node.nodeValue = '。';
        return true;
      }
      if (trimmed === 'Could not load the app view:') {
        node.nodeValue = '无法加载应用视图：';
        return true;
      }
      if (trimmed === 'settings' && el.tagName === 'BUTTON' && el.closest('span') &&
          el.parentElement && el.parentElement.parentElement &&
          /Messages now send immediately|消息现已改为立即发送/i.test(el.parentElement.parentElement.textContent || '')) {
        node.nodeValue = replaceTrimmed(original, trimmed, '设置');
        if (el.nextSibling && el.nextSibling.nodeType === 3 && el.nextSibling.nodeValue.trim() === '.') {
          el.nextSibling.nodeValue = ' 中配置。';
        }
        return true;
      }
      if (trimmed === 'Inspect live bindings or record custom key chords filtered to') {
        node.nodeValue = replaceTrimmed(original, trimmed, '查看实时按键绑定或录制筛选为');
        return true;
      }
      if (trimmed === 'commands.' && /antigravity\.|filtered to|筛选为/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '命令的自定义组合键。');
        return true;
      }
      if (trimmed === 'Clearing cookies and site data for') {
        node.nodeValue = replaceTrimmed(original, trimmed, '清除');
        return true;
      }
      if (trimmed === 'may sign you out of this site.' && /Clearing cookies|清除/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '的 Cookie 和网站数据可能会导致您退出该网站的登录状态。');
        return true;
      }
      if (trimmed === 'Site data cleared for') {
        node.nodeValue = replaceTrimmed(original, trimmed, '已清除网站数据：');
        let sib = node.nextSibling;
        while (sib && sib.nodeType === 3 && !sib.nodeValue.trim()) sib = sib.nextSibling;
        if (sib && sib.nextSibling && sib.nextSibling.nodeType === 3 && sib.nextSibling.nodeValue.trim() === '.') {
          sib.nextSibling.nodeValue = '。';
        }
        return true;
      }
      if (trimmed === 'Could not clear site data for') {
        node.nodeValue = replaceTrimmed(original, trimmed, '无法清除网站数据：');
        let sib = node.nextSibling;
        while (sib && sib.nodeType === 3 && !sib.nodeValue.trim()) sib = sib.nextSibling;
        if (sib && sib.nextSibling && sib.nextSibling.nodeType === 3 && sib.nextSibling.nodeValue.trim() === '.') {
          sib.nextSibling.nodeValue = '。';
        }
        return true;
      }
      if (trimmed === "Couldn't delete cookies for") {
        node.nodeValue = replaceTrimmed(original, trimmed, '无法删除');
        return true;
      }
      if (trimmed === '. Try again.' && /delete cookies|无法删除/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, ' 的 Cookie，请重试。');
        return true;
      }
      if (normalizeLookupKey(trimmed) === 'No sites match "') {
        node.nodeValue = replaceTrimmed(original, trimmed, '未找到匹配“');
        let sib = node.nextSibling;
        while (sib && sib.nodeType === 3 && !sib.nodeValue.trim()) sib = sib.nextSibling;
        if (sib && sib.nextSibling && sib.nextSibling.nodeType === 3 && normalizeLookupKey(sib.nextSibling.nodeValue.trim()) === '".') {
          sib.nextSibling.nodeValue = '”的网站。';
        }
        return true;
      }
      if (normalizeLookupKey(trimmed) === 'No messages matching "') {
        node.nodeValue = replaceTrimmed(original, trimmed, '未找到匹配“');
        let sib = node.nextSibling;
        while (sib && sib.nodeType === 3 && !sib.nodeValue.trim()) sib = sib.nextSibling;
        if (sib && sib.nextSibling && sib.nextSibling.nodeType === 3) {
          const tail = normalizeLookupKey(sib.nextSibling.nodeValue.trim());
          if (tail === '".') {
            sib.nextSibling.nodeValue = '”的消息。';
          } else if (tail === '"') {
            sib.nextSibling.nodeValue = '”的消息';
          } else if (tail === '" in loaded messages.') {
            sib.nextSibling.nodeValue = '”的已加载消息。';
          }
        }
        return true;
      }
      if (trimmed === 'in loaded messages.' && /No messages matching|未找到匹配/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '的已加载消息。');
        return true;
      }
      if (trimmed === 'No hosts in') {
        node.nodeValue = replaceTrimmed(original, trimmed, '当前');
        return true;
      }
      if (trimmed === 'yet. Type one above.' && /No hosts in|当前/i.test(parentText)) {
        node.nodeValue = replaceTrimmed(original, trimmed, '中尚无主机配置，请在上方直接输入。');
        return true;
      }

      const nextNonEmptySibling = (n) => {
        let s = n ? n.nextSibling : null;
        while (s && s.nodeType === 3 && !s.nodeValue.trim()) s = s.nextSibling;
        return s;
      };
      const prevNonEmptySibling = (n) => {
        let s = n ? n.previousSibling : null;
        while (s && s.nodeType === 3 && !s.nodeValue.trim()) s = s.previousSibling;
        return s;
      };

      if (/^(?:Show|See)$/i.test(trimmed)) {
        const numSib = nextNonEmptySibling(node);
        const numText = numSib ? (numSib.nodeType === 3 ? numSib.nodeValue : numSib.textContent) : '';
        if (numSib && /^[0-9]+$/.test((numText || '').trim())) {
          const tailSib = nextNonEmptySibling(numSib);
          if (tailSib && tailSib.nodeType === 3) {
            const tm = /^(more|less|fewer)(?:\s+(.+))?$/i.exec(tailSib.nodeValue.trim());
            if (tm) {
              const isMore = tm[1].toLowerCase() === 'more';
              let headVal = replaceTrimmed(original, trimmed, isMore ? '展开其余' : '收起');
              if (!/\s$/.test(headVal) && node.nextSibling === numSib) headVal += ' ';
              node.nodeValue = headVal;
              tailSib.nodeValue = (numSib.nextSibling === tailSib ? ' ' : '') + formatCountUnitSuffix(tm[2]);
              return true;
            }
          }
        }
      }

      const tailMatch = /^(more|less|fewer)(?:\s+(.+))?$/i.exec(trimmed);
      if (tailMatch) {
        const numSib = prevNonEmptySibling(node);
        const numText = numSib ? (numSib.nodeType === 3 ? numSib.nodeValue : numSib.textContent) : '';
        if (numSib && /^[0-9]+$/.test((numText || '').trim())) {
          const headSib = prevNonEmptySibling(numSib);
          if (headSib && headSib.nodeType === 3) {
            const headTrimmed = headSib.nodeValue.trim();
            if (/^(?:Show|See|展开其余|收起)$/i.test(headTrimmed)) {
              const isMore = tailMatch[1].toLowerCase() === 'more';
              if (/^(?:Show|See)$/i.test(headTrimmed)) {
                let headVal = replaceTrimmed(headSib.nodeValue, headTrimmed, isMore ? '展开其余' : '收起');
                if (!/\s$/.test(headVal) && headSib.nextSibling === numSib) headVal += ' ';
                headSib.nodeValue = headVal;
              }
              node.nodeValue = (numSib.nextSibling === node ? ' ' : '') + formatCountUnitSuffix(tailMatch[2]);
              return true;
            }
          }
        }
      }
    }

    return false;
  }

  function translateNode(node) {
    if (!node) return;

    if (node.nodeType === 3) {
      const el = node.parentElement;
      if (!el || isBlockedNode(el)) return;
      const original = node.nodeValue;
      if (!original || !original.trim() || !/[a-zA-Z]/.test(original)) return;
      if (translateContextualTextNode(node, el, original)) return;
      const translated = translateText(original);
      if (translated !== original) {
        node.nodeValue = translated;
      }
    } else if (node.nodeType === 1) {
      const tag = node.tagName.toUpperCase();
      if (BLOCKED_TAGS.has(tag)) {
        if (tag === 'INPUT' || tag === 'TEXTAREA') {
          const ph = node.getAttribute('placeholder');
          if (ph && /[a-zA-Z]/.test(ph)) {
            const tph = translateText(ph);
            if (tph !== ph) node.setAttribute('placeholder', tph);
          }
        }
        return;
      }

      if (isBlockedNode(node)) return;

      const attrs = ['placeholder', 'title', 'aria-label'];
      for (let i = 0; i < attrs.length; i++) {
        const attr = attrs[i];
        if (node.hasAttribute && node.hasAttribute(attr)) {
          const val = node.getAttribute(attr);
          if (val && /[a-zA-Z]/.test(val)) {
            const tVal = translateText(val);
            if (tVal !== val) node.setAttribute(attr, tVal);
          }
        }
      }

      for (let child = node.firstChild; child; child = child.nextSibling) {
        translateNode(child);
      }
    }
  }

  // =========================================================================
  // 位置 A：设置页边栏状态胶囊 + 「通用」页面汉化版本与更新检查卡片
  // =========================================================================
  const AGY_ZH_GUARD_ATTR = 'data-agy-zh-guard';
  const AGY_ZH_PREF_KEY = 'agy_zh_auto_check_v1';
  const AGY_ZH_CACHE_KEY = 'agy_zh_update_cache_v1';
  const AGY_ZH_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

  const uiState = {
    checking: false,
    simulatedUpdate: false,
    copied: false,
    downloadStatus: 'idle', // 'idle' | 'downloading' | 'ready' | 'error'
    downloadPercent: 0,
    downloadError: '',
    meta: {
      appVersion: (AGY_ZH_META && AGY_ZH_META.targetAppVersion) || '2.31.0',
      patchVersion: (AGY_ZH_META && AGY_ZH_META.patchVersion) || '2.31.4',
      targetAppVersion: (AGY_ZH_META && AGY_ZH_META.targetAppVersion) || '2.31.0',
      versionMismatch: false,
      repoUrl: (AGY_ZH_META && AGY_ZH_META.repoUrl) || 'https://github.com/ruxiayu/antigravity-zh-cn',
      releasesUrl: (AGY_ZH_META && AGY_ZH_META.releasesUrl) || 'https://github.com/ruxiayu/antigravity-zh-cn/releases/latest',
      isTestPreview: Boolean(AGY_ZH_META && AGY_ZH_META.isTestPreview === true)
    },
    remote: null
  };

  let mountTimer = null;
  let bootMetaDone = false;
  let autoCheckDone = false;
  let downloadPollTimer = null;

  function startDownloadPolling() {
    if (downloadPollTimer) clearInterval(downloadPollTimer);
    downloadPollTimer = setInterval(function() {
      invokeUpdateIpc('zh-localization:get-download-status').then(function(st) {
        if (!st) return;
        uiState.downloadStatus = st.status || 'idle';
        uiState.downloadPercent = Number(st.percent || 0);
        uiState.downloadError = st.error || '';
        renderPositionA(findSettingsSidebarAnchor());
        if (st.status === 'ready' || st.status === 'error') {
          clearInterval(downloadPollTimer);
          downloadPollTimer = null;
        }
      });
    }, 250);
  }

  function readStorage(key, fallback) {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        const val = localStorage.getItem(key);
        return val === null ? fallback : val;
      }
    } catch (_e) {}
    return fallback;
  }

  function writeStorage(key, value) {
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        localStorage.setItem(key, String(value));
      }
    } catch (_e) {}
  }

  function isAutoCheckEnabled() {
    return readStorage(AGY_ZH_PREF_KEY, '1') !== '0';
  }

  function setAutoCheckEnabled(enabled) {
    writeStorage(AGY_ZH_PREF_KEY, enabled ? '1' : '0');
  }

  function loadCachedUpdate() {
    const raw = readStorage(AGY_ZH_CACHE_KEY, '');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_e) {
      return null;
    }
  }

  uiState.remote = loadCachedUpdate();

  function getIpcRenderer() {
    try {
      if (typeof electron_1 !== 'undefined' && electron_1 && electron_1.ipcRenderer && typeof electron_1.ipcRenderer.invoke === 'function') {
        return electron_1.ipcRenderer;
      }
      if (typeof require === 'function') {
        const el = require('electron');
        if (el && el.ipcRenderer && typeof el.ipcRenderer.invoke === 'function') {
          return el.ipcRenderer;
        }
      }
    } catch (_e) {}
    return null;
  }

  function invokeUpdateIpc(channel, arg) {
    const ipc = getIpcRenderer();
    if (!ipc) return Promise.resolve(null);
    try {
      return arg === undefined ? ipc.invoke(channel) : ipc.invoke(channel, arg);
    } catch (_e) {
      return Promise.resolve(null);
    }
  }

  function getEffectiveDisplayState() {
    const meta = uiState.meta;
    const remote = uiState.remote;
    if (uiState.simulatedUpdate) {
      return {
        mode: 'update',
        hasUpdate: true,
        latestVersion: '2.32.0',
        latestTag: 'v2.32.0',
        htmlUrl: meta.releasesUrl,
        assetUrl: 'simulated',
        assetSize: 25 * 1024 * 1024,
        summary: '发现 GitHub 新版汉化 v2.32.0（当前补丁 v' + meta.patchVersion + '）。支持应用内一键下载更新，无需打开浏览器。',
        error: ''
      };
    }
    if (meta.versionMismatch) {
      return {
        mode: 'mismatch',
        hasUpdate: true,
        latestVersion: remote && remote.latestVersion ? remote.latestVersion : '',
        latestTag: remote && remote.latestTag ? remote.latestTag : '',
        htmlUrl: (remote && remote.htmlUrl) || meta.releasesUrl,
        assetUrl: (remote && remote.assetUrl) || '',
        assetSize: (remote && remote.assetSize) || 0,
        summary: '检测到客户端已升级至 v' + meta.appVersion + '（当前补丁适配 v' + meta.targetAppVersion + '），建议获取新版汉化。',
        error: ''
      };
    }
    if (remote && remote.ok && remote.hasUpdate) {
      return {
        mode: 'update',
        hasUpdate: true,
        latestVersion: remote.latestVersion,
        latestTag: remote.latestTag,
        htmlUrl: remote.htmlUrl || meta.releasesUrl,
        assetUrl: remote.assetUrl || '',
        assetSize: remote.assetSize || 0,
        summary: '发现 GitHub 新版汉化 ' + remote.latestTag + '（当前补丁 v' + meta.patchVersion + '）。可直接在当前界面一键下载更新。',
        error: ''
      };
    }
    if (remote && remote.ok) {
      return {
        mode: 'latest',
        hasUpdate: false,
        latestVersion: remote.latestVersion,
        latestTag: remote.latestTag,
        htmlUrl: remote.htmlUrl || meta.releasesUrl,
        summary: '当前已是最新汉化版本（补丁 v' + meta.patchVersion + ' · 线上 ' + remote.latestTag + ' · ' + exactMap.size + ' 条词库）。',
        error: ''
      };
    }
    return {
      mode: remote && remote.error ? 'error' : 'idle',
      hasUpdate: false,
      latestVersion: '',
      latestTag: '',
      htmlUrl: meta.releasesUrl,
      summary: remote && remote.error
        ? ('暂未获取到线上版本（' + remote.error + '），本地补丁 v' + meta.patchVersion + ' 正常运行中。')
        : ('本地补丁 v' + meta.patchVersion + ' · 已适配客户端 v' + meta.appVersion + '（' + exactMap.size + ' 条词库）。'),
      error: remote && remote.error ? remote.error : ''
    };
  }

  function detectDarkTheme(anchor) {
    try {
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        let cur = anchor || document.body || document.documentElement;
        while (cur && cur.nodeType === 1) {
          const bg = window.getComputedStyle(cur).backgroundColor;
          const m = /rgba?\(\s*([0-9]+)\s*,\s*([0-9]+)\s*,\s*([0-9]+)(?:\s*,\s*([0-9.]+))?\s*\)/i.exec(bg || '');
          if (m) {
            const alpha = m[4] === undefined ? 1 : parseFloat(m[4]);
            if (alpha > 0.15) {
              const lum = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
              return lum < 128;
            }
          }
          cur = cur.parentElement;
        }
      }
      if (document.documentElement && document.documentElement.classList && document.documentElement.classList.contains('dark')) {
        return true;
      }
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
    } catch (_e) {}
    return false;
  }

  function getPalette(dark) {
    if (dark) {
      return {
        text: '#F4F4F5',
        muted: 'rgba(244, 244, 245, 0.68)',
        cardBg: 'rgba(255, 255, 255, 0.04)',
        border: 'rgba(255, 255, 255, 0.12)',
        divider: 'rgba(255, 255, 255, 0.09)',
        btnBg: 'rgba(255, 255, 255, 0.07)',
        btnBorder: 'rgba(255, 255, 255, 0.16)',
        accent: '#60A5FA',
        accentBg: 'rgba(96, 165, 250, 0.14)',
        accentBorder: 'rgba(96, 165, 250, 0.36)',
        primaryBtnBg: '#2563EB',
        primaryBtnText: '#FFFFFF',
        okDot: '#22C55E',
        warnDot: '#F59E0B',
        warnBg: 'rgba(245, 158, 11, 0.12)',
        warnBorder: 'rgba(245, 158, 11, 0.36)',
        idleDot: '#9CA3AF',
        popoverBg: '#202124',
        switchOffBg: 'rgba(255, 255, 255, 0.18)'
      };
    }
    return {
      text: '#0A0A0C',
      muted: 'rgba(10, 10, 12, 0.62)',
      cardBg: 'rgba(10, 10, 12, 0.02)',
      border: 'rgba(10, 10, 12, 0.10)',
      divider: 'rgba(10, 10, 12, 0.08)',
      btnBg: '#FFFFFF',
      btnBorder: 'rgba(10, 10, 12, 0.14)',
      accent: '#2F75C3',
      accentBg: 'rgba(47, 117, 195, 0.09)',
      accentBorder: 'rgba(47, 117, 195, 0.34)',
      primaryBtnBg: '#2F75C3',
      primaryBtnText: '#FFFFFF',
      okDot: '#16A34A',
      warnDot: '#D97706',
      warnBg: 'rgba(217, 119, 6, 0.09)',
      warnBorder: 'rgba(217, 119, 6, 0.34)',
      idleDot: '#71717A',
      popoverBg: '#FFFFFF',
      switchOffBg: 'rgba(10, 10, 12, 0.16)'
    };
  }

  function findSettingsSidebarAnchor() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function' || typeof document.createElement !== 'function') {
      return null;
    }
    const explicitSidebar = document.querySelector && document.querySelector('[data-testid="settings-sidebar"]');
    const navTokens = ['通用', '应用设置', '外观', '快捷键', '驱动模型', '系统通知', '浏览器', 'General', 'Application', 'App Settings', 'Appearance', 'Shortcuts', 'Notifications', 'Browser', 'Models'];
    const candidates = explicitSidebar ? [explicitSidebar] : document.querySelectorAll('button, a, div, span, li');

    for (let i = 0; i < candidates.length; i++) {
      let sidebarRoot = null;
      let el = null;
      if (explicitSidebar) {
        sidebarRoot = explicitSidebar;
        el = explicitSidebar.querySelector('[data-testid="settings-nav-item-Provide Feedback"]') ||
             explicitSidebar.querySelector('button, a, [role="button"]');
      } else {
        el = candidates[i];
        if (!el || (el.closest && el.closest('[' + AGY_ZH_GUARD_ATTR + '="1"]'))) continue;
        const txt = (el.textContent || '').trim();
        if (txt !== '提交反馈' && txt !== 'Give Feedback') continue;
        if (el.children && el.children.length > 2) continue;

        let cur = el.parentElement;
        for (let step = 0; step < 8 && cur && cur !== document.body; step++) {
          const allText = cur.textContent || '';
          let hits = 0;
          for (let k = 0; k < navTokens.length; k++) {
            if (allText.indexOf(navTokens[k]) !== -1) hits++;
          }
          if (hits >= 3) {
            sidebarRoot = cur;
            break;
          }
          cur = cur.parentElement;
        }
      }
      if (!sidebarRoot) continue;

      let feedbackRow = (explicitSidebar && explicitSidebar.querySelector('[data-testid="settings-nav-item-Provide Feedback"]')) ||
                        (el && el.closest && el.closest('button, a, [role="button"]')) || el;
      if (feedbackRow) {
        while (feedbackRow.parentElement && feedbackRow.parentElement !== sidebarRoot && feedbackRow.parentElement.children && feedbackRow.parentElement.children.length === 1) {
          feedbackRow = feedbackRow.parentElement;
        }
      }

      // 向上寻找完整设置窗口的容器（跨过侧边栏底部的账户信息与抽屉包装层）
      let dialogRoot = sidebarRoot.parentElement || document.body;
      let curAncestor = sidebarRoot.parentElement;
      for (let up = 0; up < 8 && curAncestor && curAncestor !== document.body; up++) {
        if (curAncestor.querySelector && (curAncestor.querySelector('#agent-permissions') || curAncestor.querySelector('#voice') || (curAncestor.textContent || '').length > (sidebarRoot.textContent || '').length + 200)) {
          dialogRoot = curAncestor;
          break;
        }
        dialogRoot = curAncestor;
        curAncestor = curAncestor.parentElement;
      }
      return { sidebarRoot, feedbackRow, dialogRoot };
    }
    return null;
  }

  function findGeneralSectionsAnchor(dialogRoot, sidebarRoot) {
    if (typeof document === 'undefined') return null;

    // 1. 最高优先级：Antigravity 原生唯一 ID（不受汉化或字符数影响）
    const agentPerm = document.getElementById('agent-permissions');
    if (agentPerm && agentPerm.parentElement) {
      const p = agentPerm.parentElement;
      if (!sidebarRoot || !sidebarRoot.contains || !sidebarRoot.contains(p)) {
        return { sectionsContainer: p, permSection: agentPerm };
      }
    }
    const voiceSec = document.getElementById('voice');
    if (voiceSec && voiceSec.parentElement) {
      const p = voiceSec.parentElement;
      if (!sidebarRoot || !sidebarRoot.contains || !sidebarRoot.contains(p)) {
        return { sectionsContainer: p, permSection: voiceSec };
      }
    }

    // 2. 容器与文档级多级查找兜底
    const searchRoots = [];
    if (dialogRoot && dialogRoot !== document.body) searchRoots.push(dialogRoot);
    searchRoots.push(document.body || document.documentElement);

    for (let r = 0; r < searchRoots.length; r++) {
      const root = searchRoots[r];
      if (!root || typeof root.querySelectorAll !== 'function') continue;

      const nodes = root.querySelectorAll('h1, h2, h3, h4, div, span, p');
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (!el || (el.closest && el.closest('[' + AGY_ZH_GUARD_ATTR + '="1"]'))) continue;
        if (sidebarRoot && typeof sidebarRoot.contains === 'function' && sidebarRoot.contains(el)) continue;
        const txt = (el.textContent || '').trim();
        if (txt !== '全局权限' && txt !== 'Global Permissions' && txt !== '权限' && txt !== 'Permissions' && txt !== '界面布局' && txt !== 'Interface Layout' && txt !== '语音模式' && txt !== 'Voice mode') continue;

        let sec = el;
        for (let step = 0; step < 6 && sec && sec.parentElement && sec.parentElement !== root; step++) {
          const pTxt = sec.parentElement.textContent || '';
          if (pTxt.indexOf('智能体行为') !== -1 || pTxt.indexOf('Agent Behavior') !== -1 || pTxt.indexOf('执行') !== -1 || pTxt.indexOf('Execution') !== -1 || pTxt.indexOf('语音模式') !== -1 || pTxt.indexOf('Voice mode') !== -1 || pTxt.indexOf('界面布局') !== -1 || pTxt.indexOf('Interface Layout') !== -1 || pTxt.indexOf('全局权限') !== -1 || pTxt.indexOf('Global Permissions') !== -1) {
            return { sectionsContainer: sec.parentElement, permSection: sec };
          }
          sec = sec.parentElement;
        }
      }
    }
    return null;
  }

  function clickGeneralSidebarTab(sidebarRoot) {
    // 1. 优先使用原生 data-testid 零失误定位
    const directBtn = (sidebarRoot && sidebarRoot.querySelector && sidebarRoot.querySelector('[data-testid="settings-nav-item-General"]')) ||
                      (typeof document !== 'undefined' && document.querySelector && document.querySelector('[data-testid="settings-nav-item-General"]'));
    if (directBtn && typeof directBtn.click === 'function') {
      directBtn.click();
      return true;
    }

    // 2. 文本匹配兜底
    if (!sidebarRoot || typeof sidebarRoot.querySelectorAll !== 'function') return false;
    const items = sidebarRoot.querySelectorAll('button, a, [role="button"], div, span');
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.closest && it.closest('[' + AGY_ZH_GUARD_ATTR + '="1"]')) continue;
      const txt = (it.textContent || '').trim();
      if (txt === '通用' || txt === 'General') {
        const clickable = (it.closest && it.closest('button, a, [role="button"]')) || it;
        if (typeof clickable.click === 'function') {
          clickable.click();
          return true;
        }
      }
    }
    return false;
  }

  function closeFloatingPopover() {
    const pop = document.getElementById('agy-zh-floating-popover');
    if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
  }

  function triggerManualUpdateCheck() {
    if (uiState.checking) return;
    uiState.checking = true;
    renderPositionA(findSettingsSidebarAnchor());
    invokeUpdateIpc('zh-localization:check-update').then(function(res) {
      uiState.checking = false;
      if (res && typeof res === 'object') {
        uiState.meta = {
          appVersion: res.appVersion || uiState.meta.appVersion,
          patchVersion: res.patchVersion || uiState.meta.patchVersion,
          targetAppVersion: res.targetAppVersion || uiState.meta.targetAppVersion,
          versionMismatch: Boolean(res.versionMismatch),
          repoUrl: uiState.meta.repoUrl,
          releasesUrl: uiState.meta.releasesUrl,
          isTestPreview: uiState.meta.isTestPreview
        };
        uiState.remote = res;
        writeStorage(AGY_ZH_CACHE_KEY, JSON.stringify(res));
      } else {
        uiState.remote = {
          ok: false,
          error: '仅离线/预览环境可用 IPC 检查',
          checkedAt: Date.now()
        };
      }
      renderPositionA(findSettingsSidebarAnchor());
    });
  }

  function makeActionBtn(label, opts) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute(AGY_ZH_GUARD_ATTR, '1');
    btn.textContent = label;
    btn.style.cssText = [
      'font-size: 12px',
      'line-height: 1.2',
      'padding: 5px 10px',
      'border-radius: 7px',
      'cursor: pointer',
      'font-weight: 500',
      'white-space: nowrap',
      'border: 1px solid ' + (opts.borderColor || 'transparent'),
      'background: ' + (opts.bg || 'transparent'),
      'color: ' + (opts.color || 'inherit')
    ].join(';');
    if (opts.onClick) btn.addEventListener('click', opts.onClick);
    return btn;
  }

  function buildCardRows(pal, ds) {
    const meta = uiState.meta;
    const card = document.createElement('div');
    card.setAttribute(AGY_ZH_GUARD_ATTR, '1');
    card.style.cssText = [
      'border: 1px solid ' + (ds.hasUpdate ? (ds.mode === 'mismatch' ? pal.warnBorder : pal.accentBorder) : pal.border),
      'border-radius: 12px',
      'background: ' + (ds.hasUpdate ? (ds.mode === 'mismatch' ? pal.warnBg : pal.accentBg) : pal.cardBg),
      'overflow: hidden'
    ].join(';');

    // 第1行：版本状态与更新操作
    const row1 = document.createElement('div');
    row1.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;flex-wrap:wrap;';

    const left1 = document.createElement('div');
    left1.style.cssText = 'min-width:200px;flex:1;';

    const titleLine = document.createElement('div');
    titleLine.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;';
    const titleText = document.createElement('span');
    titleText.textContent = 'Antigravity 深度中文汉化';
    titleText.style.cssText = 'font-size:13px;font-weight:600;color:' + pal.text + ';';
    titleLine.appendChild(titleText);

    const badge = document.createElement('span');
    badge.textContent = uiState.checking
      ? '检查中...'
      : (ds.mode === 'update' ? ('有新版 ' + (ds.latestTag || '')) : (ds.mode === 'mismatch' ? '客户端已升级' : (ds.mode === 'latest' ? '已是最新' : ('补丁 v' + meta.patchVersion))));
    badge.style.cssText = [
      'font-size:11px',
      'font-weight:500',
      'padding:2px 7px',
      'border-radius:999px',
      'color:' + (ds.mode === 'mismatch' ? pal.warnDot : (ds.mode === 'update' ? pal.accent : pal.okDot)),
      'background:' + (ds.mode === 'mismatch' ? pal.warnBg : (ds.mode === 'update' ? pal.accentBg : pal.btnBg)),
      'border:1px solid ' + pal.border
    ].join(';');
    titleLine.appendChild(badge);
    left1.appendChild(titleLine);

    const desc1 = document.createElement('div');
    desc1.textContent = ds.summary;
    desc1.style.cssText = 'font-size:12px;margin-top:3px;color:' + pal.muted + ';';
    left1.appendChild(desc1);
    row1.appendChild(left1);

    const actions1 = document.createElement('div');
    actions1.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;';
    actions1.appendChild(makeActionBtn(uiState.checking ? '检查中...' : '检查更新', {
      bg: pal.btnBg,
      borderColor: pal.btnBorder,
      color: pal.text,
      onClick: triggerManualUpdateCheck
    }));

    if (ds.hasUpdate) {
      if (uiState.downloadStatus === 'downloading') {
        const progBox = document.createElement('div');
        progBox.style.cssText = 'display:flex;align-items:center;gap:8px;padding:4px 10px;background:' + pal.btnBg + ';border-radius:8px;border:1px solid ' + pal.btnBorder + ';';
        const progText = document.createElement('span');
        progText.style.cssText = 'font-size:12px;font-weight:500;color:' + pal.text + ';';
        progText.textContent = '正在下载 ' + uiState.downloadPercent + '%';
        const track = document.createElement('div');
        track.style.cssText = 'width:90px;height:6px;border-radius:999px;background:' + pal.divider + ';overflow:hidden;';
        const bar = document.createElement('div');
        bar.style.cssText = 'height:100%;border-radius:999px;background:' + pal.accent + ';width:' + uiState.downloadPercent + '%;transition:width 0.2s;';
        track.appendChild(bar);
        progBox.appendChild(progText);
        progBox.appendChild(track);
        actions1.appendChild(progBox);
      } else if (uiState.downloadStatus === 'ready') {
        const restartBtn = makeActionBtn('下载完成 · 立即重启生效', {
          bg: '#10b981',
          borderColor: '#10b981',
          color: '#ffffff',
          onClick: function() {
            restartBtn.textContent = '正在重启 Antigravity...';
            restartBtn.disabled = true;
            invokeUpdateIpc('zh-localization:apply-and-restart', {
              isSimulated: Boolean(uiState.simulatedUpdate)
            });
          }
        });
        actions1.appendChild(restartBtn);
      } else {
        const updateBtn = makeActionBtn('一键更新汉化', {
          bg: pal.primaryBtnBg,
          borderColor: pal.primaryBtnBg,
          color: pal.primaryBtnText,
          onClick: function() {
            uiState.downloadStatus = 'downloading';
            uiState.downloadPercent = 0;
            renderPositionA(findSettingsSidebarAnchor());
            if (uiState.simulatedUpdate) {
              invokeUpdateIpc('zh-localization:download-update', { isSimulated: true });
            } else {
              invokeUpdateIpc('zh-localization:download-update', {
                downloadUrl: ds.assetUrl,
                totalBytes: ds.assetSize,
                isSimulated: false
              });
            }
            startDownloadPolling();
          }
        });
        actions1.appendChild(updateBtn);
      }

      actions1.appendChild(makeActionBtn('更新日志', {
        bg: pal.btnBg,
        borderColor: pal.btnBorder,
        color: pal.text,
        onClick: function() {
          const url = ds.htmlUrl || meta.releasesUrl;
          invokeUpdateIpc('zh-localization:open-release', url).then(function(res) {
            if (res === null && typeof window !== 'undefined' && typeof window.open === 'function') {
              window.open(url, '_blank', 'noopener,noreferrer');
            }
          });
        }
      }));
    }
    row1.appendChild(actions1);
    card.appendChild(row1);

    // 第2行：每日只读自动检查开关
    const row2 = document.createElement('div');
    row2.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border-top:1px solid ' + pal.divider + ';';
    const left2 = document.createElement('div');
    const lbl2 = document.createElement('div');
    lbl2.textContent = '每日启动时自动检查 GitHub 汉化更新';
    lbl2.style.cssText = 'font-size:13px;font-weight:500;color:' + pal.text + ';';
    const sub2 = document.createElement('div');
    sub2.textContent = '24 小时最多发一次只读请求获取 Release 版本号，不上传任何本机数据。';
    sub2.style.cssText = 'font-size:12px;margin-top:2px;color:' + pal.muted + ';';
    left2.appendChild(lbl2);
    left2.appendChild(sub2);
    row2.appendChild(left2);

    const enabled = isAutoCheckEnabled();
    const toggleBtn = makeActionBtn(enabled ? '已开启' : '已关闭', {
      bg: enabled ? pal.primaryBtnBg : pal.btnBg,
      borderColor: enabled ? pal.primaryBtnBg : pal.btnBorder,
      color: enabled ? pal.primaryBtnText : pal.muted,
      onClick: function() {
        setAutoCheckEnabled(!enabled);
        renderPositionA(findSettingsSidebarAnchor());
      }
    });
    row2.appendChild(toggleBtn);
    card.appendChild(row2);

    // 第3行：测试版本地预览控制（仅预览态展示，正式发布前可一键关闭）
    if (meta.isTestPreview) {
      const row3 = document.createElement('div');
      row3.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 14px;border-top:1px solid ' + pal.divider + ';';
      const hint3 = document.createElement('div');
      hint3.textContent = '本地测试专区：点击右侧按钮可模拟新版、体验应用内下载进度与无感重启流程。';
      hint3.style.cssText = 'font-size:12px;color:' + pal.muted + ';';
      row3.appendChild(hint3);

      const testActions = document.createElement('div');
      testActions.style.cssText = 'display:flex;align-items:center;gap:6px;';

      testActions.appendChild(makeActionBtn(uiState.simulatedUpdate ? '恢复真实状态' : '模拟新版 (v2.32.0)', {
        bg: pal.btnBg,
        borderColor: pal.btnBorder,
        color: pal.text,
        onClick: function() {
          uiState.simulatedUpdate = !uiState.simulatedUpdate;
          uiState.downloadStatus = 'idle';
          uiState.downloadPercent = 0;
          renderPositionA(findSettingsSidebarAnchor());
        }
      }));

      testActions.appendChild(makeActionBtn('测试热更新与重启', {
        bg: pal.primaryBtnBg,
        borderColor: pal.primaryBtnBg,
        color: pal.primaryBtnText,
        onClick: function() {
          uiState.simulatedUpdate = true;
          uiState.downloadStatus = 'downloading';
          uiState.downloadPercent = 0;
          renderPositionA(findSettingsSidebarAnchor());
          invokeUpdateIpc('zh-localization:download-update', { isSimulated: true });
          startDownloadPolling();
        }
      }));

      row3.appendChild(testActions);
      card.appendChild(row3);
    }

    return card;
  }

  function showFloatingFallbackPopover() {
    closeFloatingPopover();
  }

  function renderPositionA(anchors) {
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') return;
    const sidebarEl = anchors ? anchors.sidebarRoot : null;
    const dark = detectDarkTheme(sidebarEl || document.body);
    const pal = getPalette(dark);
    const ds = getEffectiveDisplayState();
    const sig = [
      uiState.checking,
      uiState.simulatedUpdate,
      uiState.copied,
      uiState.downloadStatus,
      uiState.downloadPercent,
      isAutoCheckEnabled(),
      ds.mode,
      ds.latestTag,
      ds.summary,
      dark
    ].join('|');

    // 1. 左侧边栏「提交反馈」上方状态胶囊（仅在当前能够定位到侧边栏时注入）
    let pill = document.getElementById('agy-zh-sidebar-pill');
    if (anchors && anchors.sidebarRoot && anchors.feedbackRow) {
      const pillFresh = Boolean(pill && anchors.sidebarRoot.contains(pill) && pill.getAttribute('data-agy-zh-sig') === sig);
      if (!pill || !anchors.sidebarRoot.contains(pill)) {
        if (pill && pill.parentNode) pill.parentNode.removeChild(pill);
        pill = document.createElement('button');
        pill.id = 'agy-zh-sidebar-pill';
        pill.type = 'button';
        pill.setAttribute(AGY_ZH_GUARD_ATTR, '1');
        if (anchors.feedbackRow.parentNode) {
          anchors.feedbackRow.parentNode.insertBefore(pill, anchors.feedbackRow);
        }
        pill.addEventListener('click', function() {
          const existingCard = document.getElementById('agy-zh-settings-card');
          if (existingCard) {
            closeFloatingPopover();
            try { existingCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) {}
            const oldOutline = existingCard.style.outline;
            existingCard.style.outline = '2px solid ' + getPalette(detectDarkTheme(existingCard)).accent;
            existingCard.style.borderRadius = '12px';
            setTimeout(function() { existingCard.style.outline = oldOutline; }, 1200);
            return;
          }

          const curAnchors = findSettingsSidebarAnchor();
          if (curAnchors && clickGeneralSidebarTab(curAnchors.sidebarRoot)) {
            let tries = 0;
            const pollTimer = setInterval(function() {
              tries++;
              const nextAnchors = findSettingsSidebarAnchor();
              renderPositionA(nextAnchors);
              const mountedCard = document.getElementById('agy-zh-settings-card');
              if (mountedCard) {
                clearInterval(pollTimer);
                closeFloatingPopover();
                try { mountedCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) {}
              } else if (tries >= 10) {
                clearInterval(pollTimer);
              }
            }, 60);
          } else {
            renderPositionA(curAnchors);
            const mountedCard = document.getElementById('agy-zh-settings-card');
            if (mountedCard) {
              closeFloatingPopover();
              try { mountedCard.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) {}
            }
          }
        });
      }

      if (!pillFresh) {
        pill.setAttribute('data-agy-zh-sig', sig);
        const dotColor = uiState.checking
          ? pal.warnDot
          : (ds.mode === 'update' ? pal.accent : (ds.mode === 'mismatch' ? pal.warnDot : (ds.mode === 'latest' ? pal.okDot : pal.idleDot)));
        const pillBg = ds.mode === 'update' ? pal.accentBg : (ds.mode === 'mismatch' ? pal.warnBg : 'transparent');
        const pillBorder = ds.mode === 'update' ? pal.accentBorder : (ds.mode === 'mismatch' ? pal.warnBorder : pal.border);
        const pillTextColor = ds.mode === 'update' ? pal.accent : (ds.mode === 'mismatch' ? pal.warnDot : pal.text);

        pill.style.cssText = [
          'width:100%',
          'display:flex',
          'align-items:center',
          'justify-content:space-between',
          'gap:6px',
          'padding:6px 10px',
          'margin:0 0 6px 0',
          'border-radius:8px',
          'font-size:12px',
          'line-height:1.3',
          'cursor:pointer',
          'box-sizing:border-box',
          'text-align:left',
          'border:1px solid ' + pillBorder,
          'background:' + pillBg,
          'color:' + pillTextColor
        ].join(';');

        while (pill.firstChild) pill.removeChild(pill.firstChild);
        const pillLeft = document.createElement('span');
        pillLeft.style.cssText = 'display:flex;align-items:center;gap:6px;min-width:0;flex:1;';
        const dot = document.createElement('span');
        dot.style.cssText = 'width:7px;height:7px;border-radius:999px;flex-shrink:0;background:' + dotColor + ';';
        const labelSpan = document.createElement('span');
        labelSpan.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500;';
        labelSpan.textContent = uiState.checking
          ? '检查汉化更新中...'
          : (ds.mode === 'update'
            ? ('汉化有新版 ' + (ds.latestTag || ''))
            : (ds.mode === 'mismatch'
              ? '客户端已升级 · 需更新汉化'
              : (ds.mode === 'latest' ? ('汉化 v' + uiState.meta.patchVersion + ' · 最新') : ('汉化 v' + uiState.meta.patchVersion))));
        pillLeft.appendChild(dot);
        pillLeft.appendChild(labelSpan);
        const chev = document.createElement('span');
        chev.textContent = '›';
        chev.style.cssText = 'opacity:0.65;flex-shrink:0;';
        pill.appendChild(pillLeft);
        pill.appendChild(chev);
      }
    }

    // 2. 右侧「通用」内容区汉化状态卡片
    const dialogRoot = anchors ? anchors.dialogRoot : null;
    const sidebarRoot = anchors ? anchors.sidebarRoot : null;
    const genAnchor = findGeneralSectionsAnchor(dialogRoot, sidebarRoot);
    if (genAnchor && genAnchor.sectionsContainer) {
      let section = document.getElementById('agy-zh-settings-card');
      const cardFresh = Boolean(section && section.parentNode === genAnchor.sectionsContainer && section.getAttribute('data-agy-zh-sig') === sig);
      if (!cardFresh) {
        if (!section) {
          section = document.createElement('div');
          section.id = 'agy-zh-settings-card';
          section.setAttribute(AGY_ZH_GUARD_ATTR, '1');
        }
        section.setAttribute('data-agy-zh-sig', sig);
        section.style.cssText = 'margin-top:16px;';
        if (section.parentNode !== genAnchor.sectionsContainer) {
          genAnchor.sectionsContainer.appendChild(section);
        }
        while (section.firstChild) section.removeChild(section.firstChild);

        const secHeading = document.createElement('div');
        secHeading.textContent = '中文汉化与更新';
        secHeading.style.cssText = 'font-size:14px;font-weight:600;color:' + pal.text + ';margin-bottom:2px;';
        const secSub = document.createElement('div');
        secSub.textContent = '查看当前中文补丁状态并手动或每日只读检查 GitHub Releases 更新。';
        secSub.style.cssText = 'font-size:12px;color:' + pal.muted + ';margin-bottom:10px;';
        section.appendChild(secHeading);
        section.appendChild(secSub);
        section.appendChild(buildCardRows(pal, ds));
      }
    }

    // 若备用浮层正打开且签名有变则同步刷新
    const pop = document.getElementById('agy-zh-floating-popover');
    if (pop && pop.getAttribute('data-agy-zh-sig') !== sig) {
      showFloatingFallbackPopover(pill, pal, ds);
      const refreshedPop = document.getElementById('agy-zh-floating-popover');
      if (refreshedPop) refreshedPop.setAttribute('data-agy-zh-sig', sig);
    }
  }

  function schedulePositionAMount() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    if (mountTimer) return;
    mountTimer = setTimeout(function() {
      mountTimer = null;
      const anchors = findSettingsSidebarAnchor();
      if (anchors) {
        renderPositionA(anchors);
      }
    }, 90);
  }

  let officialToastHooked = false;
  let officialToastHideTimer = null;

  function renderOfficialUpdateToast(payload) {
    if (typeof document === 'undefined' || !document.body) return;
    const phase = payload && payload.phase ? String(payload.phase) : '';
    if (!phase) return;
    let toast = document.getElementById('agy-zh-official-update-toast');
    if (officialToastHideTimer) {
      clearTimeout(officialToastHideTimer);
      officialToastHideTimer = null;
    }
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'agy-zh-official-update-toast';
      toast.setAttribute(AGY_ZH_GUARD_ATTR, '1');
      document.body.appendChild(toast);
    }
    const dark = detectDarkTheme(document.body);
    const pal = getThemePalette(dark);
    toast.style.cssText = [
      'position:fixed',
      'right:18px',
      'bottom:18px',
      'z-index:2147483000',
      'max-width:340px',
      'padding:10px 14px',
      'border-radius:10px',
      'font-size:12px',
      'line-height:1.45',
      'box-shadow:0 8px 24px rgba(0,0,0,0.22)',
      'display:flex',
      'align-items:center',
      'gap:8px',
      'border:1px solid ' + (phase === 'error' ? pal.dangerBorder : pal.border),
      'background:' + pal.surface,
      'color:' + pal.text
    ].join(';');
    const verTxt = payload && payload.detail ? (' v' + String(payload.detail).replace(/^v/i, '')) : '';
    const pct = Math.max(0, Math.min(100, Number((payload && payload.percent) || 0)));
    let msg = '';
    if (phase === 'downloading') {
      msg = pct > 0
        ? ('正在下载官方新版' + verTxt + '（' + pct + '%），完成后将自动安装重启...')
        : ('正在连接官方更新服务器下载新版' + verTxt + '...');
    } else if (phase === 'ready') {
      msg = '官方新版' + verTxt + ' 已下载完成，正在拉起安装并重启...';
    } else if (phase === 'error') {
      msg = '官方更新下载失败：' + String((payload && payload.detail) || '请稍后重试');
      toast.style.color = pal.dangerText;
    } else {
      msg = String(payload.detail || '');
    }
    while (toast.firstChild) toast.removeChild(toast.firstChild);
    const span = document.createElement('span');
    span.style.cssText = 'flex:1;';
    span.textContent = msg;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.style.cssText = 'border:none;background:transparent;color:' + pal.muted + ';cursor:pointer;font-size:15px;padding:0 2px;line-height:1;';
    closeBtn.onclick = function() {
      if (toast && toast.parentNode) toast.parentNode.removeChild(toast);
    };
    toast.appendChild(span);
    toast.appendChild(closeBtn);
    if (phase === 'ready' || phase === 'error') {
      officialToastHideTimer = setTimeout(function() {
        const cur = document.getElementById('agy-zh-official-update-toast');
        if (cur && cur.parentNode) cur.parentNode.removeChild(cur);
      }, 9000);
    }
  }

  function hookOfficialUpdateToast() {
    if (officialToastHooked) return;
    const ipc = getIpcRenderer();
    if (!ipc || typeof ipc.on !== 'function') return;
    officialToastHooked = true;
    try {
      ipc.on('zh-localization:official-update-status', function(_ev, payload) {
        renderOfficialUpdateToast(payload);
      });
    } catch (_e) {}
  }

  let officialUpdateBtnHooked = false;
  let officialUpdateApplyInFlight = false;

  function hookOfficialUpdateButtonClick() {
    if (
      officialUpdateBtnHooked ||
      typeof document === 'undefined' ||
      typeof document.addEventListener !== 'function'
    ) {
      return;
    }
    const ipc = getIpcRenderer();
    if (!ipc || typeof ipc.invoke !== 'function') return;
    officialUpdateBtnHooked = true;
    document.addEventListener('click', function(ev) {
      try {
        const rawTarget = ev && ev.target;
        const el = rawTarget && rawTarget.nodeType === 1 ? rawTarget : (rawTarget && rawTarget.parentElement);
        if (!el || typeof el.closest !== 'function') return;
        const btn = el.closest('[data-testid="app-update-button"]');
        if (!btn || officialUpdateApplyInFlight) return;
        officialUpdateApplyInFlight = true;
        Promise.resolve(ipc.invoke('updater:get-state')).then(function(st) {
          if (st && st.type === 'available for download') {
            return ipc.invoke('updater:apply');
          }
        }).catch(function() {}).finally(function() {
          setTimeout(function() { officialUpdateApplyInFlight = false; }, 1200);
        });
      } catch (_e) {
        officialUpdateApplyInFlight = false;
      }
    }, true);
  }

  function syncUpdateMetaAndAutoCheck() {
    hookOfficialUpdateToast();
    hookOfficialUpdateButtonClick();
    if (!bootMetaDone) {
      bootMetaDone = true;
      invokeUpdateIpc('zh-localization:get-meta').then(function(meta) {
        if (meta && typeof meta === 'object') {
          uiState.meta = Object.assign({}, uiState.meta, meta);
          const anchors = findSettingsSidebarAnchor();
          if (anchors) renderPositionA(anchors);
        }
      });
    }
    if (!autoCheckDone) {
      autoCheckDone = true;
      if (isAutoCheckEnabled()) {
        const cached = uiState.remote;
        const fresh = cached && cached.checkedAt && (Date.now() - Number(cached.checkedAt) < AGY_ZH_CACHE_TTL_MS);
        if (!fresh && getIpcRenderer()) {
          setTimeout(triggerManualUpdateCheck, 3200);
        }
      }
    }
  }

  const observer = new MutationObserver(function(mutations) {
    let sawDomChange = false;
    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (m.target && m.target.closest && m.target.closest('[' + AGY_ZH_GUARD_ATTR + '="1"]')) continue;
      if (m.type === 'childList') {
        sawDomChange = true;
        for (let j = 0; j < m.addedNodes.length; j++) {
          translateNode(m.addedNodes[j]);
        }
      } else if (m.type === 'characterData') {
        translateNode(m.target);
      } else if (m.type === 'attributes') {
        const el = m.target;
        if (!el || el.nodeType !== 1 || !m.attributeName || isBlockedNode(el)) continue;
        const val = el.getAttribute(m.attributeName);
        if (val && /[a-zA-Z]/.test(val)) {
          const tVal = translateText(val);
          if (tVal !== val) el.setAttribute(m.attributeName, tVal);
        }
      }
    }
    if (sawDomChange) schedulePositionAMount();
  });

  const obsOpts = {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label']
  };

  function start() {
    const root = document.documentElement || document.body;
    if (root) {
      try {
        observer.observe(root, obsOpts);
        translateNode(root);
      } catch (e) {}
    }
    schedulePositionAMount();
    syncUpdateMetaAndAutoCheck();
  }

  if (typeof Element !== 'undefined' && Element.prototype && Element.prototype.attachShadow) {
    const origAttachShadow = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function() {
      const sr = origAttachShadow.apply(this, arguments);
      try {
        observer.observe(sr, obsOpts);
        translateNode(sr);
      } catch (e) {}
      return sr;
    };
  }

  if (typeof document !== 'undefined') {
    start();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('load', start);
    }
    setTimeout(start, 50);
    setTimeout(start, 200);
    setTimeout(start, 600);
    setTimeout(start, 1500);
    setTimeout(start, 3000);
    setTimeout(start, 6000);
  }
})();
