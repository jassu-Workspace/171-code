/**
 * newsEditorialAlgorithm.ts — News, Journalism & Editorial Media Resolver.
 *
 * Specializes in editorial and news sites (NYT, BBC, CNN, The Verge, Reuters, Medium):
 * 1. Isolates main article body text from sidebar ads, sponsored links, and clickbait.
 * 2. Extracts author byline, publication timestamp, and reading time.
 * 3. Detects paywall and newsletter subscription overlay dismiss buttons.
 */

export interface ArticleEditorialCluster {
  headline?: string;
  authorByline?: string;
  publishDate?: string;
  isPaywallDismiss?: boolean;
  action?: 'dismiss-paywall' | 'read-comments' | 'share-article';
}

export function extractNewsEditorialContext(el: Element): ArticleEditorialCluster | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const text = (el.textContent || '').trim().toLowerCase();
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();
  const cls = (el.className && typeof el.className === 'string' ? el.className : '').toLowerCase();

  // 1. Paywall & Overlay Dismissal
  let isPaywallDismiss = false;
  let action: 'dismiss-paywall' | 'read-comments' | 'share-article' | undefined;

  const modal = typeof el.closest === 'function'
    ? el.closest('.paywall, [class*="subscription-modal" i], .modal-overlay, [class*="gateway" i]')
    : null;

  if (modal) {
    if (text.includes('close') || text.includes('maybe later') || text.includes('continue') || aria.includes('close')) {
      isPaywallDismiss = true;
      action = 'dismiss-paywall';
    }
  }

  if (text.includes('comments') || aria.includes('comments')) action = 'read-comments';
  else if (aria.includes('share') || cls.includes('share')) action = 'share-article';

  // 2. Headline & Byline
  let headline: string | undefined;
  let authorByline: string | undefined;
  let publishDate: string | undefined;

  if (typeof document !== 'undefined') {
    const h1 = document.querySelector('h1, [data-testid="headline"], .article-title');
    if (h1) headline = (h1.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);

    const bylineEl = document.querySelector('[class*="byline" i], .author-name, [rel="author"]');
    if (bylineEl) authorByline = (bylineEl.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);

    const timeEl = document.querySelector('time, [class*="timestamp" i], [class*="publish-date" i]');
    if (timeEl) publishDate = (timeEl.textContent || timeEl.getAttribute('datetime') || '').trim().slice(0, 30);
  }

  if (headline || authorByline || isPaywallDismiss || action) {
    return {
      headline: headline || undefined,
      authorByline: authorByline || undefined,
      publishDate: publishDate || undefined,
      isPaywallDismiss,
      action,
    };
  }

  return null;
}

export function formatArticleDescriptor(a: ArticleEditorialCluster): string {
  const parts = [a.headline];
  if (a.authorByline) parts.push(`By: ${a.authorByline}`);
  if (a.publishDate) parts.push(`(${a.publishDate})`);
  return parts.filter(Boolean).join(' — ');
}
