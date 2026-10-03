/**
 * auctionClassifiedsAlgorithm.ts — Auctions, Bidding & Classified Portals.
 *
 * Specializes in auction sites (eBay Auctions, Bring a Trailer, Sotheby's, OLX, GovDeals):
 * 1. Extracts current highest bid amount and minimum next bid increment.
 * 2. Parses live countdown timers ("2h 15m left").
 * 3. Binds "Place Bid", "Buy It Now", and max bid inputs to the auction item.
 */

export interface AuctionListingCluster {
  itemTitle?: string;
  currentBid?: string;
  timeLeft?: string;
  bidCount?: string;
  isReserveMet?: boolean;
  action?: 'place-bid' | 'buy-now' | 'make-offer';
}

export function extractAuctionContext(el: Element): AuctionListingCluster | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const card = typeof el.closest === 'function'
    ? el.closest(
        '[class*="auction-card" i], [class*="listing-auction" i], .s-item, [data-testid*="auction" i], article'
      )
    : null;

  const text = (el.textContent || '').trim().toLowerCase();
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();

  let action: 'place-bid' | 'buy-now' | 'make-offer' | undefined;
  if (text.includes('place bid') || aria.includes('place bid')) action = 'place-bid';
  else if (text.includes('buy it now') || aria.includes('buy it now')) action = 'buy-now';
  else if (text.includes('make offer') || aria.includes('make offer')) action = 'make-offer';

  let itemTitle: string | undefined;
  let currentBid: string | undefined;
  let timeLeft: string | undefined;

  if (card) {
    const titleEl = card.querySelector('h2, h3, [class*="title" i], [class*="item-title" i]');
    if (titleEl) itemTitle = (titleEl.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60);

    const bidEl = card.querySelector('[class*="bid" i], .current-bid, [data-testid*="bid-price"]');
    if (bidEl) currentBid = (bidEl.textContent || '').trim().slice(0, 25);

    const timeEl = card.querySelector('[class*="time" i], .time-left, [class*="countdown" i]');
    if (timeEl) timeLeft = (timeEl.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  }

  if (action || currentBid || timeLeft || itemTitle) {
    return {
      itemTitle: itemTitle || undefined,
      currentBid: currentBid || undefined,
      timeLeft: timeLeft || undefined,
      action,
    };
  }

  return null;
}

export function formatAuctionDescriptor(a: AuctionListingCluster): string {
  const parts = [a.itemTitle];
  if (a.currentBid) parts.push(`Bid: ${a.currentBid}`);
  if (a.timeLeft) parts.push(`(${a.timeLeft})`);
  return parts.filter(Boolean).join(' — ');
}
