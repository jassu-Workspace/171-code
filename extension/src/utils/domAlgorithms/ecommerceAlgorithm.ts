/**
 * ecommerceAlgorithm.ts — E-Commerce Product Card Clustering & Variant Swatch Resolver.
 *
 * Disambiguates repetitive buttons ("Add to Cart", "Buy Now", "Add to Wishlist") by
 * clustering product cards, associating prices, ratings, and variant options.
 */

export interface ProductCluster {
  title: string;
  price?: string;
  rating?: string;
  variant?: string;
  badge?: string;
}

export function extractEcommerceContext(el: Element): ProductCluster | null {
  if (!el || typeof el.closest !== 'function') return null;

  // Search for containing product card
  const container = el.closest(
    '[data-asin], .product-card, .s-result-item, .product-item, .card-product, article, [class*="product-card" i], [class*="productCard" i]'
  );

  if (!container) return null;

  // 1. Extract Product Title
  const titleEl = container.querySelector(
    'h2, h3, h4, .product-title, [class*="title" i], [class*="product-name" i], a[href*="/dp/"], a[href*="/product/"]'
  );
  let title = (titleEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);

  if (!title) {
    const imgEl = container.querySelector('img[alt]');
    const altText = imgEl?.getAttribute('alt')?.trim();
    if (altText && altText.length > 5) {
      title = altText.slice(0, 80);
    }
  }

  if (!title) return null;

  // 2. Extract Price
  const priceEl = container.querySelector(
    '.a-price, .price, [class*="price" i], [aria-label*="$"], [aria-label*="₹"], [aria-label*="€"]'
  );
  let price = (priceEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  if (!price && priceEl?.getAttribute('aria-label')) {
    price = priceEl.getAttribute('aria-label') || '';
  }

  // 3. Extract Rating
  const ratingEl = container.querySelector(
    '[class*="rating" i], [aria-label*="stars" i], [aria-label*="out of 5" i]'
  );
  const rating = ratingEl?.getAttribute('aria-label') || (ratingEl?.textContent || '').trim().slice(0, 25);

  // 4. Extract Variant Swatches
  let variant: string | undefined;
  const activeSwatch = container.querySelector(
    '.swatch.selected, [role="radio"][aria-checked="true"], .active-variant, [class*="selected-size" i]'
  );
  if (activeSwatch) {
    variant = (activeSwatch.textContent || activeSwatch.getAttribute('aria-label') || '').trim();
  }

  // 5. Extract Badge (e.g. Best Seller, Prime)
  const badgeEl = container.querySelector(
    '.badge, [class*="badge" i], .a-badge-text, [class*="seller" i]'
  );
  const badge = (badgeEl?.textContent || '').trim().slice(0, 30);

  return {
    title,
    price: price || undefined,
    rating: rating || undefined,
    variant: variant || undefined,
    badge: badge || undefined,
  };
}

export function formatProductDescriptor(cluster: ProductCluster): string {
  const parts = [cluster.title];
  if (cluster.price) parts.push(cluster.price);
  if (cluster.rating) parts.push(cluster.rating);
  if (cluster.badge) parts.push(`(${cluster.badge})`);
  return parts.join(' — ');
}
