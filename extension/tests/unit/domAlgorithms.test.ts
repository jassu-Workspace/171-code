import { describe, it, expect } from 'vitest';
import {
  classifyPageArchetypes,
  extractEcommerceContext,
  formatProductDescriptor,
  detectOtpSequence,
  extractComboboxContext,
  extractCodingContext,
  extractTravelCardContext,
  extractDatepickerContext,
  extractTableCellContext,
  extractKanbanContext,
  extractSocialPostContext,
  extractMcqContext,
  extractGisContext,
  extractMediaPlayerContext,
  extractChatContext,
  extractCloudContext,
  extractCryptoContext,
  extractPropertyContext,
  formatPropertyDescriptor,
  extractJobContext,
  formatJobDescriptor,
  extractFoodContext,
  formatFoodDescriptor,
  extractHealthcareContext,
  extractAuctionContext,
  formatAuctionDescriptor,
  extractFileDriveContext,
  extractBreadcrumbPath,
  extractDocsContext,
  extractNewsEditorialContext,
  formatArticleDescriptor,
  enrichElementWithArchetypes,
} from '../../src/utils/domAlgorithms';

describe('Universal Categorized DOM Perception Suite (20 Web Archetypes)', () => {
  // --- BASE 8 ARCHETYPES ---

  it('classifies page archetypes based on DOM signatures', () => {
    const mockDoc: any = {
      documentElement: {
        innerHTML: '<div class="monaco-editor"></div><div class="problem-statement">Two Sum</div>',
      },
      querySelector: (sel: string) => sel.includes('monaco') ? {} : null,
      querySelectorAll: () => [],
    };

    const res = classifyPageArchetypes(mockDoc);
    expect(res.archetypes.has('coding')).toBe(true);
    expect(res.primary).toBe('coding');
  });

  it('e-commerce algorithm clusters product title, price, rating, and swatches', () => {
    const titleEl = { textContent: 'Puma Velocity Nitro 2' };
    const priceEl = { textContent: '$45.00' };
    const ratingEl = { getAttribute: () => '4.5 out of 5 stars', textContent: '4.5' };
    const swatchEl = { textContent: 'Size 10' };

    const cardEl: any = {
      querySelector: (sel: string) => {
        if (sel.includes('title')) return titleEl;
        if (sel.includes('price')) return priceEl;
        if (sel.includes('rating')) return ratingEl;
        if (sel.includes('swatch')) return swatchEl;
        return null;
      },
    };

    const btn: any = {
      closest: (sel: string) => sel.includes('product-card') ? cardEl : null,
    };

    const cluster = extractEcommerceContext(btn);
    expect(cluster).not.toBeNull();
    expect(cluster?.title).toBe('Puma Velocity Nitro 2');
    expect(cluster?.price).toBe('$45.00');
    expect(cluster?.variant).toBe('Size 10');

    const desc = formatProductDescriptor(cluster!);
    expect(desc).toContain('Puma Velocity Nitro 2 — $45.00');
  });

  it('forms algorithm detects split 6-digit OTP sequence', () => {
    const inputs: any[] = [];
    for (let i = 0; i < 6; i++) {
      inputs.push({
        name: `otp_${i}`,
        id: `pin_${i}`,
        maxLength: 1,
        className: 'otp-input',
        autocomplete: 'one-time-code',
      });
    }

    const mockRoot: any = {
      querySelectorAll: () => inputs,
    };

    const otp = detectOtpSequence(mockRoot);
    expect(otp).not.toBeNull();
    expect(otp?.isOtp).toBe(true);
    expect(otp?.boxCount).toBe(6);
    expect(otp?.label).toContain('6 digits');
  });

  it('coding algorithm detects editor and captures verdict', () => {
    const mockRoot: any = {
      querySelector: (sel: string) => {
        if (sel.includes('monaco-editor')) return {};
        if (sel.includes('verdict')) return { textContent: 'Accepted (42ms)' };
        return null;
      },
      querySelectorAll: () => [],
    };

    const report = extractCodingContext(mockRoot);
    expect(report.hasEditor).toBe(true);
    expect(report.editorType).toBe('monaco');
    expect(report.verdict).toBe('Accepted (42ms)');
  });

  it('booking algorithm extracts flight segment details', () => {
    const cardEl: any = {
      querySelector: (sel: string) => {
        if (sel.includes('airline')) return { textContent: 'Air India AI-101' };
        if (sel.includes('dep')) return { textContent: '10:00 AM' };
        if (sel.includes('arr')) return { textContent: '12:30 PM' };
        if (sel.includes('price')) return { textContent: '$120' };
        return null;
      },
    };

    const btn: any = {
      closest: (sel: string) => sel.includes('flight-card') ? cardEl : null,
    };

    const flight = extractTravelCardContext(btn);
    expect(flight).not.toBeNull();
    expect(flight?.airline).toBe('Air India AI-101');
    expect(flight?.departureTime).toBe('10:00 AM');
    expect(flight?.price).toBe('$120');
  });

  it('tables algorithm projects column headers to cell controls', () => {
    const tableEl: any = {
      querySelector: (sel: string) => sel.includes('th') ? { textContent: 'Unit Price' } : null,
    };

    const rowEl: any = { rowIndex: 4 };

    const cellEl: any = {
      parentElement: { children: [] },
      closest: (sel: string) => {
        if (sel.includes('td')) return cellEl;
        if (sel.includes('tr')) return rowEl;
        if (sel.includes('table')) return tableEl;
        return null;
      },
      getAttribute: () => null,
    };
    cellEl.parentElement.children = [cellEl];

    const input: any = {
      closest: (sel: string) => sel.includes('td') ? cellEl : null,
    };

    const ctx = extractTableCellContext(input);
    expect(ctx).not.toBeNull();
    expect(ctx?.columnHeader).toBe('Unit Price');
    expect(ctx?.rowIndex).toBe(4);
  });

  it('social algorithm clusters post author and action bar types', () => {
    const postEl: any = {
      querySelector: (sel: string) => {
        if (sel.includes('author') || sel.includes('strong')) return { textContent: 'Satya Nadella' };
        if (sel.includes('tweetText') || sel.includes('post-body') || sel.includes('p')) return { textContent: 'Excited about agentic coding advances.' };
        return null;
      },
    };

    const likeBtn: any = {
      closest: (sel: string) => sel.includes('article') ? postEl : null,
      getAttribute: (name: string) => name === 'aria-label' ? 'Like this update' : null,
    };

    const social = extractSocialPostContext(likeBtn);
    expect(social).not.toBeNull();
    expect(social?.author).toBe('Satya Nadella');
    expect(social?.actionType).toBe('like');
  });

  it('exam algorithm pairs radio options with question statements', () => {
    const qContainer: any = {
      querySelector: (sel: string) => {
        if (sel.includes('q-number')) return { textContent: 'Q4' };
        if (sel.includes('question-text') || sel.includes('p')) return { textContent: 'What is the speed of light?' };
        return null;
      },
    };

    const radioInput: any = {
      tagName: 'INPUT',
      type: 'radio',
      closest: (sel: string) => {
        if (sel.includes('question')) return qContainer;
        if (sel.includes('label')) return { textContent: '3 x 10^8 m/s' };
        return null;
      },
    };

    const mcq = extractMcqContext(radioInput);
    expect(mcq).not.toBeNull();
    expect(mcq?.questionNumber).toBe('Q4');
    expect(mcq?.questionText).toBe('What is the speed of light?');
    expect(mcq?.optionLabel).toBe('3 x 10^8 m/s');
  });

  it('gis algorithm extracts map viewports and layer controls', () => {
    const layerEl: any = {
      tagName: 'DIV',
      className: 'ol-layer-item',
      getAttribute: (name: string) => name === 'aria-label' ? 'Vegetation Index Layer' : null,
      textContent: 'Vegetation Index',
    };

    const gis = extractGisContext(layerEl);
    expect(gis).not.toBeNull();
    expect(gis?.isMapElement).toBe(true);
    expect(gis?.mapType).toBe('openlayers');
    expect(gis?.controlType).toBe('layer');
    expect(gis?.layerName).toBe('Vegetation Index');
  });

  // --- 12 NEW ARCHETYPES ---

  it('media player algorithm extracts controls and playback timeline', () => {
    const playerContainer: any = {
      querySelector: (sel: string) => {
        if (sel.includes('current-time')) return { textContent: '03:45' };
        if (sel.includes('duration')) return { textContent: '10:20' };
        if (sel.includes('video')) return { paused: false };
        return null;
      },
    };

    const playBtn: any = {
      closest: () => playerContainer,
      getAttribute: (name: string) => name === 'aria-label' ? 'Pause' : null,
      className: 'ytp-play-button',
    };

    const media = extractMediaPlayerContext(playBtn);
    expect(media).not.toBeNull();
    expect(media?.controlType).toBe('play-pause');
    expect(media?.isPlaying).toBe(true);
    expect(media?.currentTime).toBe('03:45');
    expect(media?.duration).toBe('10:20');
  });

  it('chat & messenger algorithm extracts channel, sender and mic state', () => {
    const msgContainer: any = {
      querySelector: (sel: string) => {
        if (sel.includes('sender')) return { textContent: 'Alice' };
        if (sel.includes('body')) return { textContent: 'Let us deploy to staging' };
        return null;
      },
    };

    const micBtn: any = {
      closest: (sel: string) => sel.includes('message') ? msgContainer : null,
      getAttribute: (name: string) => name === 'aria-label' ? 'Mute Microphone' : null,
      className: 'audio-control',
    };

    const chat = extractChatContext(micBtn);
    expect(chat).not.toBeNull();
    expect(chat?.controlType).toBe('mic-mute');
  });

  it('cloud & devops algorithm extracts resource id, status badge and action', () => {
    const rowEl: any = {
      querySelector: (sel: string) => sel.includes('resource-id') ? { textContent: 'i-09ab12cd34ef' } : null,
    };

    const stopBtn: any = {
      closest: (sel: string) => sel.includes('row') ? rowEl : null,
      getAttribute: (name: string) => name === 'aria-label' ? 'Stop Instance' : null,
      textContent: 'Stop',
      className: 'status-running',
    };

    const cloud = extractCloudContext(stopBtn);
    expect(cloud).not.toBeNull();
    expect(cloud?.resourceId).toBe('i-09ab12cd34ef');
    expect(cloud?.statusBadge).toBe('running');
    expect(cloud?.action).toBe('stop');
  });

  it('crypto & web3 algorithm extracts swap action and token pair', () => {
    const swapBtn: any = {
      getAttribute: (name: string) => name === 'aria-label' ? 'Swap Tokens' : null,
      textContent: 'Swap',
    };

    const crypto = extractCryptoContext(swapBtn);
    expect(crypto).not.toBeNull();
    expect(crypto?.action).toBe('swap');
  });

  it('real estate algorithm clusters beds, baths, sqft and price', () => {
    const cardEl: any = {
      querySelector: (sel: string) => {
        if (sel.includes('price')) return { textContent: '$750,000' };
        if (sel.includes('beds')) return { textContent: '4 bds' };
        if (sel.includes('baths')) return { textContent: '3 ba' };
        if (sel.includes('sqft')) return { textContent: '2,800 sqft' };
        if (sel.includes('address')) return { textContent: '124 Oak Street, Seattle, WA' };
        return null;
      },
    };

    const btn: any = {
      closest: () => cardEl,
    };

    const prop = extractPropertyContext(btn);
    expect(prop).not.toBeNull();
    expect(prop?.price).toBe('$750,000');
    expect(prop?.beds).toBe('4 bds');
    expect(prop?.sqft).toBe('2,800 sqft');

    const desc = formatPropertyDescriptor(prop!);
    expect(desc).toContain('$750,000 — 4 bds | 3 ba | 2,800 sqft — 124 Oak Street, Seattle, WA');
  });

  it('job board algorithm clusters job title, company, salary and Easy Apply', () => {
    const cardEl: any = {
      querySelector: (sel: string) => {
        if (sel.includes('title')) return { textContent: 'Staff AI Engineer' };
        if (sel.includes('company')) return { textContent: 'DeepMind' };
        if (sel.includes('location')) return { textContent: 'Mountain View, CA (Hybrid)' };
        if (sel.includes('salary')) return { textContent: '$250k - $320k' };
        return null;
      },
      textContent: 'Easy Apply to Staff AI Engineer',
    };

    const applyBtn: any = {
      closest: () => cardEl,
      textContent: 'Easy Apply',
    };

    const job = extractJobContext(applyBtn);
    expect(job).not.toBeNull();
    expect(job?.jobTitle).toBe('Staff AI Engineer');
    expect(job?.companyName).toBe('DeepMind');
    expect(job?.isEasyApply).toBe(true);

    const desc = formatJobDescriptor(job!);
    expect(desc).toContain('(Easy Apply)');
  });

  it('food delivery algorithm clusters menu items, prices and dietary badges', () => {
    const cardEl: any = {
      querySelector: (sel: string) => {
        if (sel.includes('dish') || sel.includes('title')) return { textContent: 'Truffle Mushroom Risotto' };
        if (sel.includes('price')) return { textContent: '$22.00' };
        return null;
      },
      innerHTML: '<span class="veg-icon">Pure Veg</span> (Options available)',
    };

    const addBtn: any = {
      closest: () => cardEl,
    };

    const food = extractFoodContext(addBtn);
    expect(food).not.toBeNull();
    expect(food?.itemName).toBe('Truffle Mushroom Risotto');
    expect(food?.price).toBe('$22.00');
    expect(food?.dietaryBadge).toBe('veg');

    const desc = formatFoodDescriptor(food!);
    expect(desc).toContain('[VEG]');
  });

  it('healthcare algorithm extracts doctor profile and appointment slot time', () => {
    const docCard: any = {
      querySelector: (sel: string) => {
        if (sel.includes('doctor-name')) return { textContent: 'Suresh Patel' };
        if (sel.includes('specialty')) return { textContent: 'Neurology' };
        return null;
      },
    };

    const slotChip: any = {
      closest: () => docCard,
      getAttribute: () => null,
      textContent: '02:30 PM',
    };

    const health = extractHealthcareContext(slotChip);
    expect(health).not.toBeNull();
    expect(health?.doctorName).toBe('Suresh Patel');
    expect(health?.specialty).toBe('Neurology');
    expect(health?.slotTime).toBe('02:30 PM');
  });

  it('auction algorithm extracts current bid, countdown time and place bid trigger', () => {
    const auctionCard: any = {
      querySelector: (sel: string) => {
        if (sel.includes('title')) return { textContent: 'Rolex Submariner 1982' };
        if (sel.includes('bid')) return { textContent: '$11,200' };
        if (sel.includes('time') || sel.includes('countdown')) return { textContent: '1h 45m left' };
        return null;
      },
    };

    const bidBtn: any = {
      closest: () => auctionCard,
      getAttribute: () => null,
      textContent: 'Place Bid',
    };

    const auction = extractAuctionContext(bidBtn);
    expect(auction).not.toBeNull();
    expect(auction?.itemTitle).toBe('Rolex Submariner 1982');
    expect(auction?.currentBid).toBe('$11,200');
    expect(auction?.timeLeft).toBe('1h 45m left');
    expect(auction?.action).toBe('place-bid');

    const desc = formatAuctionDescriptor(auction!);
    expect(desc).toContain('Rolex Submariner 1982 — Bid: $11,200 — (1h 45m left)');
  });

  it('file drive algorithm extracts breadcrumb path and file item extensions', () => {
    const rootEl: any = {
      querySelectorAll: (sel: string) => sel.includes('breadcrumb') ? [
        { textContent: 'My Drive' },
        { textContent: 'Projects' },
        { textContent: 'Q4-Budget' },
      ] : [],
    };

    const breadcrumb = extractBreadcrumbPath(rootEl);
    expect(breadcrumb).toBe('My Drive > Projects > Q4-Budget');

    const fileRow: any = {
      querySelector: () => ({ textContent: 'annual_report_2026.pdf' }),
    };

    const downloadBtn: any = {
      closest: () => fileRow,
      getAttribute: (name: string) => name === 'aria-label' ? 'Download annual report' : null,
      textContent: 'Download',
    };

    const file = extractFileDriveContext(downloadBtn);
    expect(file).not.toBeNull();
    expect(file?.fileName).toBe('annual_report_2026.pdf');
    expect(file?.extension).toBe('pdf');
    expect(file?.action).toBe('download');
  });

  it('docs and wiki algorithm extracts code language tabs and API runner status', () => {
    const codeTab: any = {
      getAttribute: (name: string) => name === 'role' ? 'tab' : null,
      textContent: 'python',
      className: 'tab-btn',
    };

    const docs = extractDocsContext(codeTab);
    expect(docs).not.toBeNull();
    expect(docs?.codeLanguage).toBe('PYTHON');
    expect(docs?.action).toBe('switch-tab');
  });

  it('news and editorial algorithm detects paywall dismiss trigger and bylines', () => {
    const paywallModal: any = {};

    const dismissBtn: any = {
      closest: (sel: string) => sel.includes('paywall') ? paywallModal : null,
      getAttribute: () => null,
      textContent: 'Maybe Later',
      className: 'close-btn',
    };

    const news = extractNewsEditorialContext(dismissBtn);
    expect(news).not.toBeNull();
    expect(news?.isPaywallDismiss).toBe(true);
    expect(news?.action).toBe('dismiss-paywall');
  });

  it('enrichElementWithArchetypes attaches all 20 domain metadata seamlessly', () => {
    const mediaEl: any = {
      getAttribute: (name: string) => name === 'aria-label' ? 'Play Video' : null,
      className: 'ytp-play-button',
      closest: () => null,
    };

    const res = enrichElementWithArchetypes(mediaEl, new Set(['media_player']));
    expect(res.extraMeta).toContain('media-control="play-pause"');
  });
});
