/**
 * docsAndWikiAlgorithm.ts — Online Documentation, Knowledge Bases & API Runners.
 *
 * Specializes in developer documentation and wiki portals (MDN, Swagger UI, Stripe Docs, Confluence):
 * 1. Tracks active heading position in table of contents (TOC) sidebars.
 * 2. Identifies code sample tab language switchers (cURL, Python, Node, Go) and "Copy Code" triggers.
 * 3. Maps interactive API "Try It Out" test runners and execute buttons.
 */

export interface DocsContext {
  isDocsElement: boolean;
  activeHeading?: string;
  codeLanguage?: string;
  isApiRunner?: boolean;
  action?: 'copy-code' | 'execute-api' | 'switch-tab';
}

export function extractDocsContext(el: Element): DocsContext | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const text = (el.textContent || '').trim().toLowerCase();
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();
  const cls = (el.className && typeof el.className === 'string' ? el.className : '').toLowerCase();

  let action: 'copy-code' | 'execute-api' | 'switch-tab' | undefined;
  if (aria.includes('copy') || text.includes('copy') || cls.includes('copy-button')) action = 'copy-code';
  else if (text.includes('try it out') || text.includes('execute') || cls.includes('btn-execute')) action = 'execute-api';
  else if (el.getAttribute('role') === 'tab' || cls.includes('tab-btn')) action = 'switch-tab';

  let codeLanguage: string | undefined;
  const isLangTab = ['curl', 'python', 'javascript', 'typescript', 'bash', 'node', 'go', 'java', 'ruby', 'c#'].includes(text);
  if (isLangTab) {
    codeLanguage = text.toUpperCase();
  }

  let activeHeading: string | undefined;
  if (typeof document !== 'undefined') {
    const activeToc = document.querySelector(
      '.toc .active, [class*="toc" i] .current, nav a[aria-current="true"]'
    );
    if (activeToc) {
      activeHeading = (activeToc.textContent || '').trim().slice(0, 40);
    }
  }

  const isApiRunner = cls.includes('swagger') || cls.includes('opblock') || Boolean(typeof el.closest === 'function' && el.closest('.swagger-ui, [class*="api-explorer" i]'));

  if (action || codeLanguage || activeHeading || isApiRunner) {
    return {
      isDocsElement: true,
      activeHeading: activeHeading || undefined,
      codeLanguage,
      isApiRunner,
      action,
    };
  }

  return null;
}
