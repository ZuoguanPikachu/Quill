// Quill Blog — 全站脚本（构建时输出到 public/main.js）
// 负责：移动端导航开关、顶栏滚动状态、当前栏目高亮、代码块复制。
// 行号由 CSS 生成（::before / 独立 gutter），不会进入复制内容。

// —— 导航当前项高亮 ——
// 构建期不做路径判断，这里按 location.pathname 标记 aria-current，CSS 负责样式。
const currentPath = (() => {
  const p = location.pathname.replace(/\/index\.html$/, '/');
  return p.endsWith('/') ? p : `${p}/`;
})();
document.querySelectorAll('.site-menu .nav-link').forEach((link) => {
  if (link.classList.contains('nav-link-github')) return;
  const href = link.getAttribute('href');
  if (!href) return;
  const isHome = href === '/' && (currentPath === '/' || currentPath.startsWith('/page/'));
  const isSection = href !== '/' && currentPath.startsWith(href);
  if (isHome || isSection) link.setAttribute('aria-current', 'page');
});

// —— 移动端导航开关（汉堡按钮 → 下拉菜单）——
const navToggle = document.querySelector('[data-nav-toggle]');
const siteMenu = document.getElementById('site-menu');
const siteHeader = document.querySelector('.site-header');

function setMenu(open, restoreFocus = false) {
  if (!navToggle || !siteMenu) return;
  siteMenu.classList.toggle('open', open);
  navToggle.classList.toggle('open', open);
  siteHeader.classList.toggle('menu-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? '收起菜单' : '打开菜单');
  if (open) {
    const first = siteMenu.querySelector('a');
    if (first) first.focus({ preventScroll: true });
  } else if (restoreFocus) {
    navToggle.focus({ preventScroll: true });
  }
}

if (navToggle && siteMenu) {
  navToggle.addEventListener('click', () => {
    setMenu(!siteMenu.classList.contains('open'));
  });
  // 点击菜单里的链接后自动收起
  siteMenu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  // 点击顶栏以外区域自动收起；Esc 收起并把焦点还给按钮
  document.addEventListener('click', (e) => {
    if (siteMenu.classList.contains('open') && !e.target.closest('.site-header')) {
      setMenu(false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && siteMenu.classList.contains('open')) {
      setMenu(false, true);
    }
  });
  // 视口变宽（回到桌面布局）时收起菜单
  window.matchMedia('(min-width: 721px)').addEventListener('change', (e) => {
    if (e.matches) setMenu(false);
  });
}

// —— 移动端封面视差 ——
// 宽屏桌面用整页 fixed 背景（纯 CSS）；移动端改为略大于 hero 的绝对定位图片，
// 滚动手动位移，避免 iOS 对 fixed 的抖动。
const heroEl = document.querySelector('.hero');
const heroImg = heroEl && heroEl.querySelector('.hero-img');
const mobileHeroMQ = window.matchMedia('(max-width: 720px)');
const HERO_PARALLAX_MAX = 100;

function updateHeroParallax() {
  if (!heroEl || !heroImg) return;
  const rect = heroEl.getBoundingClientRect();
  // 已完全滚出视口就不再处理
  if (rect.bottom < 0 || rect.top > window.innerHeight) return;
  const offset = Math.max(
    -HERO_PARALLAX_MAX,
    Math.min(HERO_PARALLAX_MAX, rect.top * -0.35)
  );
  heroImg.style.transform = `translate3d(0, ${offset}px, 0)`;
}

let heroTicking = false;
function onHeroScroll() {
  if (heroTicking) return;
  heroTicking = true;
  requestAnimationFrame(() => {
    heroTicking = false;
    updateHeroParallax();
  });
}

function syncHeroParallax() {
  if (!heroEl || !heroImg) return;
  window.removeEventListener('scroll', onHeroScroll);
  if (mobileHeroMQ.matches) {
    window.addEventListener('scroll', onHeroScroll, { passive: true });
    updateHeroParallax();
  } else {
    heroImg.style.transform = '';
  }
}

if (heroEl && heroImg) {
  mobileHeroMQ.addEventListener('change', syncHeroParallax);
  syncHeroParallax();
}

// —— 顶栏滚动状态：离开首屏后收起高度并换成毛玻璃实底 ——
let headerTicking = false;
function updateHeaderState() {
  headerTicking = false;
  if (!siteHeader) return;
  siteHeader.classList.toggle('is-stuck', window.scrollY > 8);
}
window.addEventListener(
  'scroll',
  () => {
    if (!headerTicking) {
      headerTicking = true;
      requestAnimationFrame(updateHeaderState);
    }
    // 菜单展开时滚动页面 → 收起菜单，避免浮层悬在半空
    if (siteMenu && siteMenu.classList.contains('open')) setMenu(false);
  },
  { passive: true }
);
updateHeaderState();

// —— 代码块复制 ——
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-code-copy]');
  if (!btn) return;
  const block = btn.closest('.code-block');
  if (!block) return;
  const codeEl = block.querySelector('code');
  if (!codeEl) return;

  // innerText 只取实际文本，不含 CSS 生成的行号
  const text = codeEl.innerText;

  const done = () => {
    const original = btn.textContent;
    btn.textContent = '已复制';
    setTimeout(() => {
      btn.textContent = original;
    }, 1500);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(done)
      .catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
});

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {
    /* 复制失败则忽略 */
  }
  document.body.removeChild(ta);
  done();
}
