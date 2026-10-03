/**
 * realEstateAlgorithm.ts — Real Estate & Property Listing Clusterer.
 *
 * Specializes in property portals (Zillow, Redfin, Realtor.com, MagicBricks, 99acres):
 * 1. Clusters property cards with bedrooms, bathrooms, square footage, and price.
 * 2. Binds property address and agent contact/tour request CTAs.
 */

export interface PropertyListingCluster {
  price?: string;
  beds?: string;
  baths?: string;
  sqft?: string;
  address?: string;
  propertyType?: string;
}

export function extractPropertyContext(el: Element): PropertyListingCluster | null {
  if (!el || typeof el.closest !== 'function') return null;

  const card = el.closest(
    '[data-testid="property-card"], .property-card, [class*="home-card" i], [class*="listing-card" i], article'
  );

  if (!card) return null;

  // 1. Price
  const priceEl = card.querySelector('[data-testid*="price"], .property-price, [class*="price" i]');
  const price = (priceEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 25);

  // 2. Beds, Baths, Sqft
  const bedsEl = card.querySelector('[data-testid*="beds"], [class*="beds" i], [class*="bds" i]');
  const beds = (bedsEl?.textContent || '').trim().slice(0, 15);

  const bathsEl = card.querySelector('[data-testid*="baths"], [class*="baths" i], [class*="ba" i]');
  const baths = (bathsEl?.textContent || '').trim().slice(0, 15);

  const sqftEl = card.querySelector('[data-testid*="sqft"], [class*="sqft" i], [class*="area" i]');
  const sqft = (sqftEl?.textContent || '').trim().slice(0, 20);

  // 3. Address
  const addrEl = card.querySelector('[data-testid*="address"], address, [class*="address" i]');
  const address = (addrEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);

  if (price || beds || address) {
    return {
      price: price || undefined,
      beds: beds || undefined,
      baths: baths || undefined,
      sqft: sqft || undefined,
      address: address || undefined,
    };
  }

  return null;
}

export function formatPropertyDescriptor(p: PropertyListingCluster): string {
  const specs = [p.beds, p.baths, p.sqft].filter(Boolean).join(' | ');
  const parts = [p.price, specs, p.address].filter(Boolean);
  return parts.join(' — ');
}
