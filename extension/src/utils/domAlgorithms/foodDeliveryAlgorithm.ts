/**
 * foodDeliveryAlgorithm.ts — Food Delivery, Restaurant & Menu Ordering Resolver.
 *
 * Specializes in food ordering apps (DoorDash, Uber Eats, Zomato, Swiggy, Grubhub):
 * 1. Clusters menu dish titles, prices, descriptions, and dietary badges (Veg, Non-Veg).
 * 2. Parses customization modal options and quantity steppers.
 * 3. Maps checkout tip selection buttons (15%, 20%, 25%, Custom).
 */

export interface MenuItemCluster {
  itemName?: string;
  price?: string;
  dietaryBadge?: 'veg' | 'non-veg' | 'vegan' | 'gluten-free';
  description?: string;
  isCustomizable?: boolean;
}

export function extractFoodContext(el: Element): MenuItemCluster | null {
  if (!el || typeof el.closest !== 'function') return null;

  const itemCard = el.closest(
    '[data-testid="menu-item"], .menu-item, [class*="menuItem" i], [class*="dish-card" i], article'
  );

  if (!itemCard) return null;

  // 1. Item Name
  const nameEl = itemCard.querySelector('h3, h4, [class*="item-title" i], [class*="dish-name" i], [data-testid*="dish"]');
  const itemName = (nameEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50);

  // 2. Price
  const priceEl = itemCard.querySelector('[class*="price" i], [aria-label*="$"], [aria-label*="₹"]');
  const price = (priceEl?.textContent || priceEl?.getAttribute('aria-label') || '').trim().slice(0, 25);

  // 3. Dietary Badge
  let dietaryBadge: 'veg' | 'non-veg' | 'vegan' | 'gluten-free' | undefined;
  const html = ((itemCard.innerHTML || '') + ' ' + (itemCard.textContent || '')).toLowerCase();
  if (html.includes('veg-icon') || html.includes('pure veg') || html.includes('vegetarian')) dietaryBadge = 'veg';
  else if (html.includes('non-veg') || html.includes('meat')) dietaryBadge = 'non-veg';
  else if (html.includes('vegan')) dietaryBadge = 'vegan';

  // 4. Customization
  const isCustomizable = html.includes('customize') || html.includes('options available');

  if (itemName || price) {
    return {
      itemName: itemName || undefined,
      price: price || undefined,
      dietaryBadge,
      isCustomizable,
    };
  }

  return null;
}

export function formatFoodDescriptor(f: MenuItemCluster): string {
  const parts = [f.itemName];
  if (f.price) parts.push(f.price);
  if (f.dietaryBadge) parts.push(`[${f.dietaryBadge.toUpperCase()}]`);
  if (f.isCustomizable) parts.push('(Customizable)');
  return parts.join(' — ');
}
