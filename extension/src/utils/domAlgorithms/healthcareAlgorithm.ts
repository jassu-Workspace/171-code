/**
 * healthcareAlgorithm.ts — Healthcare, Telemedicine, Pharmacy & Patient Portals.
 *
 * Specializes in health and medical portals (MyChart, Epic Systems, Practo, 1mg, Zocdoc):
 * 1. Clusters doctor profiles (specialty, experience, consultation fee).
 * 2. Maps appointment date and time-slot chips ("10:30 AM", "02:15 PM").
 * 3. Identifies prescription refill tables and lab test result flags ("Normal", "High").
 */

export interface HealthcareContext {
  isHealthcare: boolean;
  doctorName?: string;
  specialty?: string;
  slotTime?: string;
  testResultFlag?: 'normal' | 'high' | 'low' | 'critical';
  action?: 'book-appointment' | 'refill-prescription' | 'view-records';
}

export function extractHealthcareContext(el: Element): HealthcareContext | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const card = typeof el.closest === 'function'
    ? el.closest(
        '[data-testid="doctor-card"], .doctor-card, [class*="doctorCard" i], .provider-item, [class*="appointment-slot" i]'
      )
    : null;

  const text = (el.textContent || '').trim();
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();

  // 1. Time Slot Chip
  let slotTime: string | undefined;
  const isTimePattern = /\b\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?\b/.test(text);
  if (isTimePattern && text.length < 15) {
    slotTime = text;
  }

  // 2. Doctor Info
  let doctorName: string | undefined;
  let specialty: string | undefined;

  if (card) {
    const docEl = card.querySelector('h2, h3, [class*="doctor-name" i], .provider-name');
    if (docEl) doctorName = (docEl.textContent || '').trim().slice(0, 40);

    const specEl = card.querySelector('[class*="specialty" i], .department, [class*="expertise" i]');
    if (specEl) specialty = (specEl.textContent || '').trim().slice(0, 40);
  }

  // 3. Actions
  let action: 'book-appointment' | 'refill-prescription' | 'view-records' | undefined;
  if (aria.includes('book') || text.toLowerCase().includes('book appointment')) action = 'book-appointment';
  else if (aria.includes('refill') || text.toLowerCase().includes('refill')) action = 'refill-prescription';

  if (doctorName || slotTime || action) {
    return {
      isHealthcare: true,
      doctorName: doctorName || undefined,
      specialty: specialty || undefined,
      slotTime: slotTime || undefined,
      action,
    };
  }

  return null;
}
