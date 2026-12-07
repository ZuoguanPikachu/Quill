// Quill Blog — 页面骨架模板
// 站点信息（SITE）、导航（NAV）、HTML 外壳（layout）与 HTML 转义（escapeHtml）。
// 各页面渲染函数都复用这里的 layout()。

// 站点信息默认值：build.js 会读取 source/_data/site.yml 并调用
// applySiteConfig() 覆盖这里的内容；配置文件缺失时使用这些默认值。
export const SITE = {
  title: 'Quill',
  subtitle: '一个用 Markdown 写的极简博客',
  favicon: '', // 站点图标（site.yml → favicon，留空则不输出）
  banner: '', // 首页 Hero Banner 背景图（site.yml → banner，留空则不输出）
  github: '', // GitHub 主页地址（site.yml → github，留空则导航栏不显示）
};

/** 用 site.yml 的内容覆盖 SITE（标题 / 副标题 / 图标 / banner / GitHub） */
export function applySiteConfig(cfg = {}) {
  if (cfg && typeof cfg === 'object') {
    if (typeof cfg.title === 'string' && cfg.title.trim()) {
      SITE.title = cfg.title.trim();
    }
    if (typeof cfg.subtitle === 'string') {
      SITE.subtitle = cfg.subtitle.trim(); // 填写了字符串（可留空）→ 按内容显示
    } else {
      SITE.subtitle = ''; // 未填写（null / 缺省）→ 不显示
    }
    if (typeof cfg.favicon === 'string') {
      SITE.favicon = cfg.favicon.trim(); // 留空 → 不输出 <link rel="icon">
    } else {
      SITE.favicon = '';
    }
    if (typeof cfg.banner === 'string') {
      SITE.banner = cfg.banner.trim(); // 留空 → 首页不显示 Hero Banner
    } else {
      SITE.banner = '';
    }
    if (typeof cfg.github === 'string') {
      SITE.github = cfg.github.trim(); // 留空 → 导航栏不显示 GitHub 链接
    } else {
      SITE.github = '';
    }
  }
  return SITE;
}

// 导航图标：Feather Icons 4.29.2（MIT 许可）线条风格，
// 统一 24×24 网格 + stroke="currentColor" + stroke-width="2"。
// 桌面端导航只显示文字（更克制），图标在移动端下拉菜单中显示。
const NAV = [
  { label: '首页', href: '/', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
  { label: '归档', href: '/archives/', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>' },
  { label: '分类', href: '/categories/', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>' },
  { label: '标签', href: '/tags/', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>' },
  { label: '友链', href: '/friends/', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>' },
];

// GitHub 图标（Feather icons/github 线条版）：与上面五项同一套网格与描边参数；
// 仅在 site.yml 配置了 github 时追加到导航栏末尾。
const GITHUB_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>';

export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Hero 横幅（全站页面通用）：整幅封面图 + 左下角标题区。
 * hero 对象字段：
 *   background  背景图（缺省回退站点 banner；为空则不渲染）
 *   variant     'home' | 'page' | 'article'（决定高度与字级）
 *   eyebrow     标题上方的小字栏目（如 JOURNAL / ARCHIVE）
 *   title       主标题（缺省回退站点标题）
 *   subtitle    副标题（缺省回退站点副标题；传 null / '' 隐藏）
 *   meta        元信息 HTML 数组（日期 / 分类等，调用方保证安全）
 *   tags        [{ label, href }] 标签胶囊
 */
export function heroHtml(hero = {}) {
  const background = hero.background || SITE.banner;
  if (!background) return '';
  const variant =
    hero.variant === 'home' ? 'hero--home' : hero.variant === 'article' ? 'hero--article' : 'hero--page';
  const title = hero.title || SITE.title;
  // 站点的副标题只属于首页封面；栏目页 / 文章页默认不继承（避免在每页重复标语）
  const subtitle =
    hero.subtitle != null ? hero.subtitle : variant === 'hero--home' ? SITE.subtitle : '';
  const eyebrow = hero.eyebrow
    ? `<p class="hero-eyebrow">${escapeHtml(hero.eyebrow)}</p>`
    : '';
  const subHtml = subtitle
    ? `<p class="hero-subtitle">${escapeHtml(subtitle)}</p>`
    : '';
  const meta = Array.isArray(hero.meta) ? hero.meta.filter(Boolean) : [];
  const metaHtml = meta.length
    ? `<div class="hero-meta">${meta
        .map(
          (m, i) =>
            `${i ? '<span class="hero-meta-sep" aria-hidden="true"></span>' : ''}<span class="hero-meta-item">${m}</span>`
        )
        .join('')}</div>`
    : '';
  const tags = Array.isArray(hero.tags) ? hero.tags : [];
  const tagsHtml = tags.length
    ? `<div class="hero-tags">${tags
        .map(
          (t) =>
            `<a class="hero-tag" href="${escapeHtml(t.href)}">${escapeHtml(t.label)}</a>`
        )
        .join('')}</div>`
    : '';
  return `<section class="hero ${variant}">
  <div class="hero-media">
    <img class="hero-img" src="${escapeHtml(background)}" alt="" fetchpriority="high" decoding="async">
  </div>
  <div class="hero-shade" aria-hidden="true"></div>
  <div class="hero-inner container">
    <div class="hero-copy">
      ${eyebrow}
      <h1 class="hero-title">${escapeHtml(title)}</h1>
      ${subHtml}
      ${metaHtml}
      ${tagsHtml}
    </div>
    <a class="hero-scroll" href="#content" aria-label="滚动到正文">
      <span>Scroll</span>
      <i class="hero-scroll-line" aria-hidden="true"></i>
    </a>
  </div>
</section>
`;
}

export function layout(title, bodyHtml, extraHead = '', opts = {}) {
  // 站内导航 + 可选的 GitHub 外链（配置了 site.yml → github 才追加，排在末尾）
  const navItems = [...NAV];
  if (SITE.github) {
    navItems.push({
      label: 'GitHub',
      href: SITE.github,
      icon: GITHUB_ICON,
      external: true,
      className: 'nav-link-github',
    });
  }
  const nav = navItems
    .map(
      (n) =>
        `<a class="nav-link${n.className ? ' ' + n.className : ''}" href="${escapeHtml(n.href)}"${
          n.external
            ? ' target="_blank" rel="noopener noreferrer" aria-label="' +
              escapeHtml(n.label) +
              ' 主页" title="' +
              escapeHtml(n.label) +
              '"'
            : ''
        }>${n.icon}<span>${n.label}</span></a>`
    )
    .join('');
  const subtitle = SITE.subtitle
    ? `<span class="site-subtitle">${escapeHtml(SITE.subtitle)}</span>`
    : '';
  const faviconLink = SITE.favicon
    ? `<link rel="icon" href="${escapeHtml(SITE.favicon)}">`
    : '';
  const heroOpts = opts.hero
    ? typeof opts.hero === 'object'
      ? opts.hero
      : {}
    : null;
  const hero = heroOpts ? heroHtml(heroOpts) : '';
  // 封面图通常是首屏 LCP，提前预加载，避免首屏先黑一下
  const heroImage = heroOpts ? heroOpts.background || SITE.banner : '';
  const heroPreload =
    hero && heroImage
      ? `<link rel="preload" as="image" href="${escapeHtml(heroImage)}" fetchpriority="high">`
      : '';
  // 桌面端整页固定背景：同一张封面图固定在视口上，正文以半透明纸面浮在其上。
  // 移动端隐藏这一层（继续用 hero 内位移视差），避免背景压过正文。
  const hasCanvas = Boolean(hero && heroImage);
  const canvas = hasCanvas
    ? `<div class="page-canvas${heroOpts.variant === 'article' ? ' page-canvas--article' : ''}" aria-hidden="true"><img src="${escapeHtml(heroImage)}" alt="" fetchpriority="high" decoding="async"></div>`
    : '';
  // 无 hero 的页面顶栏一开始就是实底（避免白字落在浅色背景上不可读）
  const headerClass = `site-header${hero ? '' : ' is-solid'}`;
  const mainClasses = ['container'];
  if (opts.mainClass) mainClasses.push(opts.mainClass);
  if (!hero) mainClasses.push('no-hero');
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light">
<title>${escapeHtml(title)}</title>
${faviconLink}
${heroPreload}
<!-- 全站字体：Maple Mono NF CN（ZeoSeven 拆分 CSS；main=400，bold=700） -->
<link rel="preconnect" href="https://fontsapi.zeoseven.com" crossorigin>
<link rel="stylesheet" href="https://fontsapi.zeoseven.com/442/main/result.css">
<link rel="stylesheet" href="https://fontsapi.zeoseven.com/442/bold/result.css">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/prism.css">
${extraHead}
</head>
<body${hasCanvas ? ' class="has-canvas"' : ''}>
${canvas}
<a class="skip-link" href="#content">跳到正文</a>
<header class="${headerClass}">
  <div class="container site-nav">
    <a class="site-title" href="/" aria-label="${escapeHtml(SITE.title)} · 返回首页"><span>${escapeHtml(SITE.title)}</span><span class="site-title-dot" aria-hidden="true"></span></a>
    ${subtitle}
    <button type="button" class="nav-toggle" data-nav-toggle aria-controls="site-menu" aria-expanded="false" aria-label="打开菜单">
      <span class="nav-toggle-lines" aria-hidden="true"><i></i><i></i></span>
    </button>
    <nav class="site-menu" id="site-menu" aria-label="主菜单">${nav}</nav>
  </div>
</header>
${hero}
<main id="content" class="${mainClasses.join(' ')}">
${bodyHtml}
</main>
<footer class="site-footer">
  <div class="container">
    <p class="footer-note">© ${new Date().getFullYear()} · Powered by <strong>Quill</strong></p>
  </div>
</footer>
<script src="/main.js" defer></script>
</body>
</html>`;
}
