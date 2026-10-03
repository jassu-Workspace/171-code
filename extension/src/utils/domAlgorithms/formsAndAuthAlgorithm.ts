/**
 * formsAndAuthAlgorithm.ts — Split OTP/PIN Aggregator, Combobox Synthesizer & Wizard Tracker.
 *
 * Resolves complex auth/checkout forms by:
 * 1. Aggregating 4-8 single-digit split OTP input boxes into a unified virtual target.
 * 2. Synthesizing custom div/span comboboxes and custom select menus.
 * 3. Extracting wizard step indicators ("Step 2 of 4: Payment Method").
 */

export interface OtpCluster {
  isOtp: boolean;
  boxCount: number;
  firstElement: Element;
  allElements: Element[];
  label: string;
}

export function detectOtpSequence(root: Document | Element = document): OtpCluster | null {
  if (!root || typeof root.querySelectorAll !== 'function') return null;

  const candidateInputs = Array.from(
    root.querySelectorAll('input[type="text"], input[type="tel"], input[type="number"], input:not([type])')
  ) as HTMLInputElement[];

  if (candidateInputs.length < 4) return null;

  // Search for contiguous sequence of single-digit inputs
  let currentRun: HTMLInputElement[] = [];

  for (let i = 0; i < candidateInputs.length; i++) {
    const input = candidateInputs[i];
    const maxLen = input.maxLength;
    const name = (input.name || input.id || input.className || '').toLowerCase();
    const isSingleChar = maxLen === 1 || input.size === 1;
    const isOtpNamed = name.includes('otp') || name.includes('pin') || name.includes('code') || input.autocomplete === 'one-time-code';

    if (isSingleChar || isOtpNamed) {
      currentRun.push(input);
    } else {
      if (currentRun.length >= 4 && currentRun.length <= 8) {
        break; // found complete run
      }
      currentRun = [];
    }
  }

  if (currentRun.length >= 4 && currentRun.length <= 8) {
    return {
      isOtp: true,
      boxCount: currentRun.length,
      firstElement: currentRun[0],
      allElements: currentRun,
      label: `One-Time Password / PIN (${currentRun.length} digits)`,
    };
  }

  return null;
}

export interface ComboboxContext {
  isCombobox: boolean;
  currentValue?: string;
  hasPopup: boolean;
  expanded: boolean;
  options: string[];
}

export function extractComboboxContext(el: Element): ComboboxContext | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const role = el.getAttribute('role');
  const ariaHasPopup = el.getAttribute('aria-haspopup');
  const isCombobox = role === 'combobox' || ariaHasPopup === 'listbox' || ariaHasPopup === 'menu' || el.classList?.contains?.('select-trigger');

  if (!isCombobox) return null;

  const expanded = el.getAttribute('aria-expanded') === 'true';
  const currentValue = (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40);

  // Look for options in linked listbox or adjacent popover
  const options: string[] = [];
  const controlsId = el.getAttribute('aria-controls') || el.getAttribute('aria-owns');
  let listbox: Element | null = null;

  if (controlsId && typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    listbox = document.getElementById(controlsId);
  }
  if (!listbox && typeof el.querySelector === 'function') {
    listbox = (controlsId ? el.querySelector(`#${controlsId}`) : null) || el.querySelector('[role="listbox"], ul, .dropdown-menu, .select-options');
  }
  if (!listbox && el.parentElement && typeof el.parentElement.querySelector === 'function') {
    listbox = el.parentElement.querySelector('[role="listbox"], .dropdown-menu, .select-options');
  }

  if (listbox) {
    const optionElements = listbox.querySelectorAll('[role="option"], li, .dropdown-item');
    optionElements.forEach((opt, idx) => {
      if (idx < 10) {
        const txt = (opt.textContent || '').trim().replace(/\s+/g, ' ');
        if (txt) options.push(txt.slice(0, 30));
      }
    });
  }

  return {
    isCombobox: true,
    currentValue: currentValue || undefined,
    hasPopup: Boolean(ariaHasPopup),
    expanded,
    options,
  };
}

export function extractWizardStep(root: Document | Element = document): string | null {
  if (!root || typeof root.querySelector !== 'function') return null;

  // Search for step markers
  const stepEl = root.querySelector(
    '[class*="step-indicator" i], .wizard-steps, [aria-current="step"], .progress-step, [class*="stepper" i]'
  );

  if (stepEl) {
    const text = (stepEl.textContent || '').trim().replace(/\s+/g, ' ');
    if (text && text.length < 80) return text;
  }

  return null;
}
