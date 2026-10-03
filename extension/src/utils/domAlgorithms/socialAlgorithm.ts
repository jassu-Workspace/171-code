/**
 * socialAlgorithm.ts — Feed Post Thread Clustering & Rich-Text Composer Resolver.
 *
 * Specializes in social media streams and feed-driven portals (X/Twitter, LinkedIn, Reddit, YouTube):
 * 1. Clusters post cards, associating the author handle, post snippet, and action bar triggers.
 * 2. Resolves rich-text contenteditable composers (ProseMirror, DraftJS, Lexical, Quill).
 */

export interface SocialPostCluster {
  author?: string;
  snippet?: string;
  actionType?: 'like' | 'repost' | 'comment' | 'bookmark' | 'share';
}

export function extractSocialPostContext(el: Element): SocialPostCluster | null {
  if (!el || typeof el.closest !== 'function') return null;

  const postContainer = el.closest(
    '[data-testid="tweet"], .feed-shared-update-v2, [role="article"], .Post, [class*="post-card" i], [class*="timeline-item" i]'
  );

  if (!postContainer) return null;

  // 1. Author
  const authorEl = postContainer.querySelector(
    '[data-testid="User-Name"], .update-components-actor__name, .author, [class*="author" i], strong'
  );
  const author = (authorEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);

  // 2. Post Content Snippet
  const textEl = postContainer.querySelector(
    '[data-testid="tweetText"], .feed-shared-update-v2__description, .post-content, [class*="post-body" i], p'
  );
  const snippet = (textEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 100);

  // 3. Action Type
  let actionType: 'like' | 'repost' | 'comment' | 'bookmark' | 'share' | undefined;
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();
  const testId = (el.getAttribute('data-testid') || '').toLowerCase();

  if (aria.includes('like') || testId.includes('like')) actionType = 'like';
  else if (aria.includes('retweet') || aria.includes('repost') || testId.includes('retweet')) actionType = 'repost';
  else if (aria.includes('reply') || aria.includes('comment') || testId.includes('reply')) actionType = 'comment';
  else if (aria.includes('bookmark') || testId.includes('bookmark')) actionType = 'bookmark';
  else if (aria.includes('share') || testId.includes('share')) actionType = 'share';

  if (author || snippet || actionType) {
    return {
      author: author || undefined,
      snippet: snippet || undefined,
      actionType,
    };
  }

  return null;
}

export function extractComposerContext(el: Element): { isComposer: boolean; charCount?: number; placeholder?: string } | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const isRichEditor =
    el.classList?.contains?.('ProseMirror') ||
    el.classList?.contains?.('DraftEditor-root') ||
    el.classList?.contains?.('ql-editor') ||
    el.classList?.contains?.('notranslate') ||
    el.getAttribute('role') === 'textbox';

  if (!isRichEditor) return null;

  const text = (el.textContent || '').trim();
  const placeholder = el.getAttribute('data-placeholder') || el.getAttribute('aria-placeholder') || el.getAttribute('placeholder') || undefined;

  return {
    isComposer: true,
    charCount: text.length,
    placeholder: placeholder || undefined,
  };
}
