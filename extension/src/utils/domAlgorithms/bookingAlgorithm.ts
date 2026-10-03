/**
 * bookingAlgorithm.ts — Datepicker Matrix Parser & Multi-Segment Travel Card Fusion.
 *
 * Specializes in travel, flights, and booking sites (Google Flights, Skyscanner, Booking.com):
 * 1. Parses calendar grids and maps datepicker days with exact month/year headings.
 * 2. Fuses departure/arrival multi-segment flight details with fare action buttons.
 */

export interface FlightSegmentCluster {
  airline?: string;
  departureTime?: string;
  arrivalTime?: string;
  duration?: string;
  stops?: string;
  price?: string;
}

export function extractTravelCardContext(el: Element): FlightSegmentCluster | null {
  if (!el || typeof el.closest !== 'function') return null;

  const card = el.closest(
    '[class*="flight-card" i], [class*="flightCard" i], [class*="itinerary" i], [class*="hotel-card" i], .booking-card, li[data-flight]'
  );

  if (!card) return null;

  // 1. Extract Airline
  const airlineEl = card.querySelector('[class*="airline" i], [class*="carrier" i], img[alt*="Airlines" i]');
  const airline = (typeof airlineEl?.getAttribute === 'function' ? airlineEl.getAttribute('alt') : null) || (airlineEl?.textContent || '').trim().slice(0, 30);

  // 2. Extract Times & Duration
  const depEl = card.querySelector('[class*="dep" i], [class*="depart" i], [aria-label*="Departure" i]');
  const departureTime = (depEl?.textContent || '').trim().slice(0, 20);

  const arrEl = card.querySelector('[class*="arr" i], [class*="arrive" i], [aria-label*="Arrival" i]');
  const arrivalTime = (arrEl?.textContent || '').trim().slice(0, 20);

  const durEl = card.querySelector('[class*="duration" i], [aria-label*="duration" i]');
  const duration = (durEl?.textContent || '').trim().slice(0, 20);

  const stopEl = card.querySelector('[class*="stop" i]');
  const stops = (stopEl?.textContent || '').trim().slice(0, 20);

  // 3. Extract Price
  const priceEl = card.querySelector('[class*="price" i], .fare, [aria-label*="$"], [aria-label*="₹"]');
  const price = (priceEl?.textContent || priceEl?.getAttribute('aria-label') || '').trim().slice(0, 25);

  return {
    airline: airline || undefined,
    departureTime: departureTime || undefined,
    arrivalTime: arrivalTime || undefined,
    duration: duration || undefined,
    stops: stops || undefined,
    price: price || undefined,
  };
}

export function extractDatepickerContext(el: Element): { date?: string; monthHeader?: string } | null {
  if (!el || typeof el.closest !== 'function') return null;

  const datepicker = el.closest('.ui-datepicker, [role="grid"], .calendar-container, [class*="datepicker" i]');
  if (!datepicker) return null;

  // Month & Year Header
  const headerEl = datepicker.querySelector(
    '.ui-datepicker-title, [class*="month-title" i], [class*="current-month" i], h2, caption'
  );
  const monthHeader = (headerEl?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30);

  // Specific Day Number
  const isDay = el.classList.contains('day') || el.getAttribute('role') === 'gridcell' || el.hasAttribute('data-date');
  const dateVal = el.getAttribute('data-date') || (isDay ? (el.textContent || '').trim() : undefined);

  if (monthHeader || dateVal) {
    return {
      date: dateVal,
      monthHeader: monthHeader || undefined,
    };
  }

  return null;
}
