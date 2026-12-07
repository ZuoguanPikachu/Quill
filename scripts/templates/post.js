// Quill Blog — 单篇文章页模板
import { layout, escapeHtml, SITE } from './layout.js';

/** index_img 的文章页大图 URL：追加 COS imageMogr2 缩略参数（等比缩到 1600x900 内，仅缩不放） */
export function bannerUrl(url) {
  if (!url) return '';
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}imageMogr2/thumbnail/1600x900>`;
}

/** 粗略估算阅读时长（中文按 400 字/分钟，英文按 220 词/分钟） */
function readingMinutes(html) {
  const text = String(html)
    .replace(/<figcaption[\s\S]*?<\/figcaption>/g, ' ')
    .replace(/<div class="code-gutter"[\s\S]*?<\/div>/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const words = (text.replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  return Math.max(1, Math.round(cjk / 400 + words / 220));
}

export function renderPostPage(post) {
  const tags = post.tags
    .map(
      (t) =>
        `<a class="tag" href="/tags/${encodeURIComponent(t)}/">${escapeHtml(t)}</a>`
    )
    .join('');
  const cats = post.categories
    .map(
      (c) =>
        `<a class="cat" href="/categories/${encodeURIComponent(c)}/">${escapeHtml(c)}</a>`
    )
    .join(' ');
  // 文章页 hero：封面图用文章自己的 index_img（缺省回退站点 banner）。
  // 有 hero 时标题、日期、分类、阅读时长与标签都放进横幅，正文直接从内容开始。
  const heroBg = post.indexImg ? bannerUrl(post.indexImg) : SITE.banner;
  const minutes = readingMinutes(post.body);
  const hero = heroBg
    ? {
        background: heroBg,
        variant: 'article',
        eyebrow: 'Article',
        title: post.title,
        meta: [
          `<time datetime="${post.dateText}">${post.dateText}</time>`,
          cats,
          `约 ${minutes} 分钟阅读`,
        ].filter(Boolean),
        tags: post.tags.map((t) => ({
          label: t,
          href: `/tags/${encodeURIComponent(t)}/`,
        })),
      }
    : null;
  const header = hero
    ? ''
    : `<header class="post-header">
    <h1 class="post-title">${escapeHtml(post.title)}</h1>
    <div class="post-meta">
      <time datetime="${post.dateText}">${post.dateText}</time>
      ${cats ? `<span class="sep">·</span> ${cats}` : ''}
      <span class="sep">·</span> 约 ${minutes} 分钟阅读
    </div>
    <div class="post-tags">${tags}</div>
  </header>`;
  const body = `
<article class="post page${hero ? ' post--cover' : ''}">
  ${header}
  <div class="post-content">
${post.body}
  </div>
</article>`;
  return layout(`${post.title} · ${SITE.title}`, body, '', hero ? { hero } : {});
}
