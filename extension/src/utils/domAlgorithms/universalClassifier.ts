/**
 * universalClassifier.ts — Ultra-Fast Sub-Millisecond Page Archetype Classifier.
 *
 * Scans page DOM signatures, element tags, and structural patterns to identify
 * active domain archetypes across all 20 universal web categories.
 */

export type PageArchetype =
  // Original 8 categories
  | 'ecommerce'
  | 'forms'
  | 'coding'
  | 'booking'
  | 'tables'
  | 'social'
  | 'exam'
  | 'gis'
  // 12 New Categories
  | 'media_player'
  | 'chat_messenger'
  | 'cloud_devops'
  | 'crypto_web3'
  | 'real_estate'
  | 'job_board'
  | 'food_delivery'
  | 'healthcare'
  | 'auction_bidding'
  | 'file_drive'
  | 'docs_wiki'
  | 'news_editorial';

export interface ArchetypeClassification {
  archetypes: Set<PageArchetype>;
  primary: PageArchetype;
  confidence: number;
}

export function classifyPageArchetypes(root: Document | Element = document): ArchetypeClassification {
  const archetypes = new Set<PageArchetype>();

  if (!root || typeof (root as any).querySelector !== 'function') {
    return { archetypes: new Set(['forms']), primary: 'forms', confidence: 0.5 };
  }

  const doc = (root as Document).documentElement ? (root as Document) : root.ownerDocument || document;
  const htmlSnippet = doc.documentElement ? doc.documentElement.innerHTML.slice(0, 50000).toLowerCase() : '';

  const q = (sel: string) => {
    try {
      return typeof doc.querySelector === 'function' ? doc.querySelector(sel) : null;
    } catch {
      return null;
    }
  };

  const qAll = (sel: string) => {
    try {
      return typeof doc.querySelectorAll === 'function' ? Array.from(doc.querySelectorAll(sel)) : [];
    } catch {
      return [];
    }
  };

  // --- ORIGINAL 8 CATEGORIES ---

  // 1. Coding / IDE Archetype
  if (
    htmlSnippet.includes('monaco-editor') ||
    htmlSnippet.includes('cm-editor') ||
    htmlSnippet.includes('ace_editor') ||
    htmlSnippet.includes('problem-statement') ||
    q('.monaco-editor, .cm-editor, .ace_editor, #compile_btn, #submit_btn')
  ) {
    archetypes.add('coding');
  }

  // 2. E-Commerce & Marketplace Archetype
  if (
    q('[data-asin], .product-card, .s-result-item, [class*="add-to-cart" i], [id*="add-to-cart" i], .price-box') ||
    (htmlSnippet.includes('add to cart') && (htmlSnippet.includes('item') || htmlSnippet.includes('product') || htmlSnippet.includes('price')))
  ) {
    archetypes.add('ecommerce');
  }

  // 3. Travel, Booking & Calendar Archetype
  if (
    q('.datepicker, [role="dialog"][aria-label*="calendar" i], [class*="flight-card" i], [class*="hotel-card" i], .ui-datepicker') ||
    (htmlSnippet.includes('departure') && htmlSnippet.includes('arrival')) ||
    (htmlSnippet.includes('check-in') && htmlSnippet.includes('check-out'))
  ) {
    archetypes.add('booking');
  }

  // 4. Data Tables & Enterprise Dashboards
  if (
    q('table, [role="grid"], .ag-grid, .slickgrid, .kanban-board, [class*="swimlane" i]') ||
    (qAll('tr').length > 5 && q('th'))
  ) {
    archetypes.add('tables');
  }

  // 5. Social Media & Feeds Archetype
  if (
    q('[data-testid="tweet"], .feed-shared-update-v2, [role="feed"], .artdeco-card, [data-testid="post-container"]') ||
    (htmlSnippet.includes('repost') && htmlSnippet.includes('retweet'))
  ) {
    archetypes.add('social');
  }

  // 6. Exam & Academic LMS Archetype
  if (
    q('.question-palette, [class*="quiz-question" i], .exam-timer, [data-testid*="exam" i]') ||
    (htmlSnippet.includes('question palette') || (htmlSnippet.includes('marks') && htmlSnippet.includes('time remaining')))
  ) {
    archetypes.add('exam');
  }

  // 7. Geospatial, Map & Canvas Archetype
  if (
    q('canvas, .ol-viewport, .leaflet-container, .map-container, [class*="telemetry" i]')
  ) {
    archetypes.add('gis');
  }

  // 8. Forms & Auth Archetype
  if (
    q('form, input, [role="combobox"], [autocomplete="one-time-code"]')
  ) {
    archetypes.add('forms');
  }

  // --- 12 NEW CATEGORIES ---

  // 9. Streaming & Media Players
  if (
    q('video, audio, .html5-video-player, [data-player], .video-js, [class*="player" i]') ||
    (htmlSnippet.includes('ytp-play-button') || htmlSnippet.includes('video-player'))
  ) {
    archetypes.add('media_player');
  }

  // 10. Real-Time Chat & Collaboration
  if (
    q('[data-qa="channel_name"], .active-chat-title, [data-qa="message_container"], [class*="chat-message" i]') ||
    (htmlSnippet.includes('type a message') || htmlSnippet.includes('mute microphone'))
  ) {
    archetypes.add('chat_messenger');
  }

  // 11. Cloud Computing & DevOps Consoles
  if (
    q('#nav-regionMenu, [data-testid="region-selector"], .awsui-table-row, [class*="k8s" i], .xterm-screen') ||
    (htmlSnippet.includes('ec2') || htmlSnippet.includes('kubernetes') || htmlSnippet.includes('cloud console'))
  ) {
    archetypes.add('cloud_devops');
  }

  // 12. Crypto, Web3 & DEX
  if (
    q('[data-testid*="wallet" i], [class*="wallet-address" i], .token-symbol-container, [data-testid="token-select"]') ||
    (htmlSnippet.includes('connect wallet') || htmlSnippet.includes('slippage tolerance'))
  ) {
    archetypes.add('crypto_web3');
  }

  // 13. Real Estate & Property Portals
  if (
    q('[data-testid="property-card"], .property-card, [class*="home-card" i], [class*="listing-card" i]') ||
    (htmlSnippet.includes('beds') && htmlSnippet.includes('baths') && htmlSnippet.includes('sqft'))
  ) {
    archetypes.add('real_estate');
  }

  // 14. Job Boards & ATS
  if (
    q('[data-testid="job-card"], .job-card, .jobsearch-JobComponent, [class*="jobCard" i]') ||
    (htmlSnippet.includes('easy apply') || (htmlSnippet.includes('job description') && htmlSnippet.includes('salary')))
  ) {
    archetypes.add('job_board');
  }

  // 15. Food Delivery & Ordering
  if (
    q('[data-testid="menu-item"], .menu-item, [class*="dish-card" i], [class*="menuItem" i]') ||
    (htmlSnippet.includes('delivery fee') && (htmlSnippet.includes('menu') || htmlSnippet.includes('order now')))
  ) {
    archetypes.add('food_delivery');
  }

  // 16. Healthcare & Telemedicine
  if (
    q('[data-testid="doctor-card"], .doctor-card, [class*="appointment-slot" i], .provider-name') ||
    (htmlSnippet.includes('refill prescription') || (htmlSnippet.includes('book appointment') && htmlSnippet.includes('doctor')))
  ) {
    archetypes.add('healthcare');
  }

  // 17. Auctions & Classified Bidding
  if (
    q('[class*="auction-card" i], .current-bid, [data-testid*="bid-price"], [class*="countdown" i]') ||
    (htmlSnippet.includes('place bid') || htmlSnippet.includes('current bid'))
  ) {
    archetypes.add('auction_bidding');
  }

  // 18. Cloud Drives & File Managers
  if (
    q('.file-row, [class*="drive-item" i], nav.breadcrumb, [aria-label*="breadcrumb" i]') ||
    (htmlSnippet.includes('my drive') || (htmlSnippet.includes('download') && htmlSnippet.includes('share') && htmlSnippet.includes('folder')))
  ) {
    archetypes.add('file_drive');
  }

  // 19. Online Docs, Knowledge Bases & API Runners
  if (
    q('.swagger-ui, .opblock, .toc, [class*="api-explorer" i], [class*="docsearch" i]') ||
    (htmlSnippet.includes('try it out') || (htmlSnippet.includes('table of contents') && htmlSnippet.includes('curl')))
  ) {
    archetypes.add('docs_wiki');
  }

  // 20. News, Journalism & Editorial Media
  if (
    q('.paywall, [class*="subscription-modal" i], [data-testid="headline"], .article-title') ||
    (htmlSnippet.includes('read comments') || htmlSnippet.includes('subscriber-only'))
  ) {
    archetypes.add('news_editorial');
  }

  if (archetypes.size === 0) {
    archetypes.add('forms');
  }

  // Prioritize primary archetype
  const priorityOrder: PageArchetype[] = [
    'coding',
    'exam',
    'booking',
    'ecommerce',
    'gis',
    'crypto_web3',
    'cloud_devops',
    'real_estate',
    'job_board',
    'food_delivery',
    'healthcare',
    'auction_bidding',
    'media_player',
    'chat_messenger',
    'tables',
    'file_drive',
    'docs_wiki',
    'news_editorial',
    'social',
    'forms',
  ];

  let primary: PageArchetype = 'forms';
  for (const p of priorityOrder) {
    if (archetypes.has(p)) {
      primary = p;
      break;
    }
  }

  return {
    archetypes,
    primary,
    confidence: archetypes.size > 0 ? 0.95 : 0.6,
  };
}
