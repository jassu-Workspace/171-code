/**
 * The Bouncer: Extracts and masks DOM content
 * Queries interactive elements and masks PII from body text
 */
import { browser } from 'wxt/browser';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import {
  ocrRecognize,
  ocrDetect,
  isWasmSupported,
  canFetchExtensionAssets,
  isOcrAvailable,
  OcrRecognition,
  OcrQuad,
} from '../../utils/ocrEngine';
import {
  reconcileSpatialRedactions,
  isVisualOnlyViewport,
  RedactionTarget,
} from '../../utils/hybridPerception';
import {
  analyzeAddressText,
  containsFullAddress,
  extractAddressComponents,
  maskAddress,
  extractCityAndPin,
} from '../../utils/addressDetector';
import {
  runSecurityBoundaryVerification,
  isLuhnValid,
  isValidPaymentCard,
  SAFE_TOKENS,
  stripOwnMasks,
} from '../../utils/leakVerifier';
import {
  evaluateTextPII,
  isIdCardGeometry,
  shouldFailClosedQuarantine,
  CLASSIFIED_MARKING_REGEX,
  GEOSPATIAL_COORD_REGEX,
} from '../../utils/piiNormalizer';
import { isExamAnswerField } from '../../utils/agentGuards';
import { waitForPageIdle } from '../../utils/smartIdle';
import { resolveSemanticContext, classifyPageArchetypes } from '../../utils/domExtractor';

// Global variants for use in sanitizeStringPII. Built lazily because the
// module-level bindings are not initialised yet when this module body runs, and
// the source regexes in piiNormalizer are flag-free by design (they are used
// with .test() and must not carry the `g` flag).
let geospatialCoordGlobal: RegExp | null = null;
let classifiedMarkingGlobal: RegExp | null = null;

function globalGeospatialCoord(): RegExp {
  if (!geospatialCoordGlobal) {
    geospatialCoordGlobal = new RegExp(GEOSPATIAL_COORD_REGEX.source, 'gi');
  }
  return geospatialCoordGlobal;
}

function globalClassifiedMarking(): RegExp {
  if (!classifiedMarkingGlobal) {
    classifiedMarkingGlobal = new RegExp(CLASSIFIED_MARKING_REGEX.source, 'gi');
  }
  return classifiedMarkingGlobal;
}

let decimalCoordPairGlobal: RegExp | null = null;

/**
 * A bare decimal coordinate pair, with or without degree markers and an optional
 * separator. Latitude is capped at 2 integer digits and longitude at 3, which is
 * what keeps this off prices ("1,299.00"), timestamps and version strings.
 *
 * Known trade-off: an unrelated decimal pair joined by "and"/"&" (for example
 * "0.5000 and 0.7500") will also be masked. That is accepted deliberately, since
 * this product treats target coordinates as sensitive and a false negative leaks
 * them. The cost of a false positive is two numbers losing their context.
 */
function globalDecimalCoordPair(): RegExp {
  if (!decimalCoordPairGlobal) {
    decimalCoordPairGlobal =
      /(?<![\d.])-?\d{1,2}\.\d{3,6}\s*(?:[\u00b0]|deg|degrees?)?\s*(?:,|and|&)?\s*(?:\d{1,3}\.\d{3,6})\s*(?:[\u00b0]|deg|degrees?)?(?![\d.])/gi;
  }
  return decimalCoordPairGlobal;
}

let hemisphereCoordGlobal: RegExp | null = null;

/**
 * Decimal degrees carrying an explicit hemisphere letter, e.g. "13.0353°N
 * 77.5711°E". The hemisphere letter sits between the two numbers, which is what
 * the comma/and separator in the decimal-pair rule cannot span.
 */
function globalHemisphereCoord(): RegExp {
  if (!hemisphereCoordGlobal) {
    hemisphereCoordGlobal =
      /(?<![\d.])-?\d{1,2}\.\d{3,6}\s*[\u00b0]?\s*[NSns]\b[\s,]*?-?\d{1,3}\.\d{3,6}\s*[\u00b0]?\s*[EWew]\b(?![\d.])/gi;
  }
  return hemisphereCoordGlobal;
}

let dmsCoordGlobal: RegExp | null = null;

/**
 * Degrees-minutes-seconds form, e.g. "13°02′07″N 77°34′16″E". Uses the prime and
 * double-prime characters, which no other rule in this function matches.
 */
function globalDmsCoord(): RegExp {
  if (!dmsCoordGlobal) {
    dmsCoordGlobal =
      /(?<![\d.])-?\d{1,3}\u00b0\d{1,2}\u2032\d{1,2}(?:\.\d+)?\u2033\s*[NSns]\b[\s,]*?-?\d{1,3}\u00b0\d{1,2}\u2032\d{1,2}(?:\.\d+)?\u2033\s*[EWew]\b(?![\d.])/gi;
  }
  return dmsCoordGlobal;
}

/**
 * Sanitizes any string payload across all 25 sensitive classes while freezing
 * previously emitted placeholders to prevent double-masking.
 */
// Must mirror every keyword-triggered rule below: honorifics + the full
// PERSON role vocabulary + address/classified markers. Any string containing
// one of these MUST run the full ~30-regex pass; the fast path only skips
// strings with none of them (plain UI labels like "Search" or "Home").
const SANITIZE_FASTPATH_KEYWORDS = [
  'password', 'passwd', 'aadhaar', 'pan', 'otp', 'pin', 'dob', 'passport',
  'account', 'acct', 'ifsc', 'swift', 'bic', 'upi', 'iban', 'card', 'mrn',
  'govt', 'india', 'tax', 'confidential', 'secret', 'restricted', 'isro',
  'shri', 'sri', 'pandit', 'mr.', 'mrs.', 'ms.', 'dr.',
  'chairman', 'chairperson', 'director', 'secretary', 'minister', 'president',
  'founder', 'scientist', 'engineer', 'astronaut', 'administrator', 'manager',
  'chief', 'head', 'coordinator', 'spokesperson', 'author', 'professor',
  'pilot', 'commander', 'street', 'road', 'avenue', 'nagar', 'marg', 'sector',
  'guru', 'gram', 'pur', 'nagara', 'blvd', 'lane', 'plot', 'house', 'bengaluru',
  'karnataka', 'hyderabad', 'delhi', 'mumbai', 'chennai', 'kolkata',
  'lat', 'long', 'bearer', 'sk-', 'ghp_', 'private key', '0x', 'bc1',
  'deliver to', 'shipping to', 'order for', 'attention', 'prescription', 'patient',
  'driving', 'licence', 'license', 'voter', 'ration', 'abha', 'health',
];

export function sanitizeStringPII(text: string, opts?: { examSafe?: boolean }): string {
  if (!text) return text;
  // examSafe: inside recognised exam/quiz answer fields, skip the BARE-number
  // identity rules (Aadhaar/PAN/phone/SSN/passport/DL/health/tax/coordinate
  // pairs). Those numbers are the user's own work product (roll numbers,
  // years, measurements, answers) — masking them destroys the task. Labelled
  // secrets (passwords, keys, emails, classified markings, labelled PII)
  // stay masked, and the server-side firewall remains the second layer.
  const examSafe = !!opts?.examSafe;
  // Fast path: most UI labels ("Search", "Home", "Add to cart") contain no
  // digits, no @, no mask runs, and none of the sensitive keywords. Skipping
  // ~30 regex passes over such strings is the biggest DOM-side win on
  // complex pages where this runs per element + full body.
  if (text.length < 300) {
    const hasSignal = /[\d@*]/.test(text);
    if (!hasSignal) {
      const lower = text.toLowerCase();
      let keywordHit = false;
      for (let i = 0; i < SANITIZE_FASTPATH_KEYWORDS.length; i++) {
        if (lower.includes(SANITIZE_FASTPATH_KEYWORDS[i])) {
          keywordHit = true;
          break;
        }
      }
      if (!keywordHit) return text;
    }
  }
  const frozen: string[] = [];
  const SENTINEL = '\u0000';
  const PLACEHOLDER_RE = /\[[A-Z][A-Z_ ]*\]/g;
  let work = text.replace(PLACEHOLDER_RE, (match) => {
    frozen.push(match);
    return `${SENTINEL}${frozen.length - 1}${SENTINEL}`;
  });

  // 0. Sovereign classification markings and geospatial coordinates.
  // These run before every other rule on purpose. Both are highly specific
  // phrases, and the generic rules further down would otherwise mangle them
  // first: the SWIFT/BIC pattern was turning the "INTERNAL" in "ISRO INTERNAL"
  // into a [SWIFT_BIC] token, leaving a classified marking partly readable. The
  // address masker could likewise swallow half of a coordinate pair. Both are
  // the flagship sensitive classes for this product, so they are claimed first.
  work = work.replace(globalClassifiedMarking(), '[CLASSIFIED]');
  work = work.replace(globalGeospatialCoord(), '[GEO_COORD]');
  // Bare decimal pairs / hemisphere / DMS forms are skipped in examSafe
  // answer fields (they are measurements and answers there, not exfiltration).
  if (!examSafe) {
    work = work.replace(globalDecimalCoordPair(), '[GEO_COORD]');
  }
  // Real pages also print coordinates with hemisphere suffixes and no comma:
  //   13.0353°N 77.5711°E   /   13°02′07″N 77°34′16″E
  // The decimal-pair rule above cannot span the "N"/"S" between the two numbers,
  // and the DMS form uses ′/″ characters nothing else matches. Both are the
  // single most sensitive value on a geospatial portal, so claim them directly.
  // (Skipped inside examSafe answer fields — see above.)
  if (!examSafe) {
    work = work.replace(globalHemisphereCoord(), '[GEO_COORD]');
    work = work.replace(globalDmsCoord(), '[GEO_COORD]');
  }

  // 1. Private keys
  work = work.replace(/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g, '[PRIVATE_KEY]');
  work = work.replace(/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g, '[PRIVATE_KEY]');

  // 2. JWT & OAuth Bearer tokens
  work = work.replace(/\bBearer\s+eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\b/g, '[JWT_TOKEN]');
  work = work.replace(/\beyJ[a-zA-Z0-9_-]{10,}\.eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\b/g, '[JWT_TOKEN]');

  // 3. API Keys
  work = work.replace(/\b(?:sk-[a-zA-Z0-9_-]{20,}|ghp_[a-zA-Z0-9]{20,}|glpat-[a-zA-Z0-9_-]{20,}|AKIA[0-9A-Z]{16})\b/g, '[API_KEY]');

  // 4. Crypto Wallets
  work = work.replace(/\b(?:0x[a-fA-F0-9]{40}|(?:1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,39})\b/g, '[CRYPTO_WALLET]');

  // 5. UPI ID
  work = work.replace(/\b[a-zA-Z0-9.\-_]{2,256}@(okhdfcbank|okaxis|oksbi|paytm|upi|ybl|apl|axl|ibl|idfcbank)\b/gi, '[UPI_ID]');

  // 6. Emails
  work = work.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL]');

  // 7. Bank Account
  // The no./number qualifier must be optional: previously it was mandatory, so a
  // plain "Account 0012345678901234" did not match here and the later PHONE rule
  // then bit a chunk out of the middle of the account number, leaving digits
  // behind. A mangled account number is worse than none.
  work = work.replace(
    /\b(?:account|acct|a\/c)(?:\s*(?:no\.?|num(?:ber)?))?[:\s]*\d{9,18}\b/gi,
    '[BANK_ACCOUNT]',
  );

  // 8. IFSC Code
  work = work.replace(/\b[A-Z]{4}0[A-Z0-9]{6}\b/g, '[IFSC_CODE]');

  // 9. SWIFT / IBAN
  // Bare [A-Z]{8,11} matches ordinary words (PRACTICE, ASSESSMENTS, EXPECTED,
  // EXPLANATION) and destroys page context. Only redact a BIC standalone when
  // it contains a digit; pure-letter BICs only with an explicit SWIFT/BIC label.
  work = work.replace(/((?:SWIFT|BIC)[:\s]*)[A-Z]{6}[A-Z0-9]{2}(?:[A-Z0-9]{3})?\b/gi, '$1[SWIFT_BIC]');
  work = work.replace(/\b(?=[A-Z0-9]*\d)[A-Z]{6}[A-Z0-9]{2}(?:[A-Z0-9]{3})?\b|\b[A-Z]{2}\d{2}[A-Z0-9]{12,30}\b/g, '[SWIFT_BIC]');

  // 10. Credit Cards (Luhn + BIN verified or formatted card sequences)
  work = work.replace(/\b(?:\d{4}[ -]){3}\d{4}\b/g, (match) => {
    return isValidPaymentCard(match) ? '[CARD]' : match;
  });
  work = work.replace(/(?:ending in \d{4}|(?<!\d)(?:(?:\d{4}[ -]){3}\d{4}|\d{4}[ -]\d{6}[ -]\d{4,5}|\d{13,19})(?!\d))/gi, (match) => {
    if (match.toLowerCase().includes('ending in') || isValidPaymentCard(match)) return '[CARD]';
    return match;
  });

  // 11-17. Bare identity numbers (Aadhaar / PAN / Health / Tax / DL /
  // Passport / SSN). Skipped inside examSafe answer fields: a bare number
  // there is overwhelmingly likely to be the user's own answer (roll number,
  // year, measurement), not exfiltrated PII. Labelled variants elsewhere in
  // this function stay masked, and the server firewall re-checks everything.
  if (!examSafe) {
    work = work.replace(/(?<![\d-])\d{4}[ -]\d{4}[ -]\d{4}(?![- ]?\d)/g, '[AADHAAR]');
    work = work.replace(/\b\d{12}\b/g, '[AADHAAR]');
    work = work.replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, '[PAN]');
    work = work.replace(/\b\d{2}-\d{4}-\d{4}-\d{4}\b/g, '[HEALTH_ID]');
    work = work.replace(/\b\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}\b/g, '[TAX_ID]');
    work = work.replace(/\b\d{2}-\d{7}\b/g, '[TAX_ID]');
    work = work.replace(/\b[A-Z]{2}[0-9]{2}[ -]?[0-9]{11}\b/g, '[DRIVING_LICENSE]');
    work = work.replace(/\b[A-Z][1-9]\d{6}\b|\b[A-Z]\d{7}\b/g, '[PASSPORT]');
    work = work.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN]');
    work = work.replace(/\b\d{3}[ -]\d{3}[ -]\d{4}\b/g, '[UK_NHS]');
    work = work.replace(/\b\d{3}[ -]\d{3}[ -]\d{3}\b/g, '[CANADIAN_SIN]');
  }

  // 18. Medical Record (MRN / Patient ID / Prescription)
  work = work.replace(/\b(?:Patient\s*ID|MRN|Prescription\s*No|Rx\s*#)[:\s]*[A-Z0-9-]{4,16}\b/gi, '[MEDICAL_RECORD]');

  // 19. DOB
  work = work.replace(/\b(?:DOB|Date of Birth|Birth Date|Born)[:\s]*\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/gi, '[DOB]');

  // 20. PIN_CRED / OTP
  work = work.replace(/\b(?:ATM\s*PIN|MPIN|Security\s*PIN|OTP|One-Time\s*Password)[:\s]*\d{4,6}\b/gi, '[PIN_CRED]');

  // 21. Password
  work = work.replace(/(?:password|passwd)[:=\s]+\S+|\*{4,}/gi, '[PASSWORD]');

  // 22. Phone Numbers (bare forms skipped in examSafe answer fields — same
  // rationale as the bare identity numbers above).
  if (!examSafe) {
    work = work.replace(/\+91[\s.-]?\d{5}[\s.-]?\d{5}\b/g, '[PHONE]');
    work = work.replace(/(\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g, '[PHONE]');
    work = work.replace(/\b[6-9]\d{9}\b/g, '[PHONE]');
    work = work.replace(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g, '[PHONE]');
  }

  // 22b. Honorifics and person names.
  // Runs before the address masker on purpose. The address pattern list treats
  // "dr" as the Drive abbreviation, and without this ordering the honorific
  // "Dr." could be classified as a street, taking the following name with it and
  // leaving "[PERSON]"-shaped names for the model to guess at.
  work = work.replace(
    /\b(?:Mr\.|Mrs\.|Ms\.|Dr\.)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3}/g,
    '[PERSON]',
  );
  // Real pages name people by role rather than honorific: "Chairman: V.
  // Narayanan", "Prime Minister Jawaharlal Nehru", "scientist Vikram Sarabhai".
  // The honorific rule above cannot see these, so a named individual reached the
  // model intact. Match a role label (optionally followed by a colon) plus the
  // capitalised name that follows.
  work = work.replace(
    /\b(?i:chairman|chairperson|director|director-general|secretary|minister|president|founder|scientist|engineer|astronaut|administrator|manager|chief|head|coordinator|spokesperson|author|professor|pandit|sri|shri|shipping to|deliver to|order for|attention)\b[:\s]+((?:[A-Z]\.?\s?)?[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/g,
    (match, name: string) => `${match.slice(0, match.length - name.length)}[PERSON]`,
  );
  // Match names preceding roles, titles, social posts, or space centers
  work = work.replace(
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\s*(?:[—–-]\s*(?:Scientist|Engineer|Astronaut|Director|Minister|Founder|Chairman)|(?:is an?|as|as a)\s+(?:Scientist|Engineer|Astronaut|Director|Minister|mission pilot)|posted this|shared this|and \d+\+ others|Space Centre)\b/g,
    (match, name: string) => `[PERSON]${match.slice(name.length)}`,
  );
  // Prominent Indian space pioneers, astronauts, leaders
  work = work.replace(
    /\b(?:Vikram\s+Sarabhai|Shubhanshu\s+Shukla|Jawaharlal\s+Nehru|V\.\s*Narayanan|Ramesh\s+Kumar(?:\s+Sharma)?)\b/g,
    '[PERSON]',
  );

  // 23. Physical Address
  if (containsFullAddress(work)) {
    work = maskAddress(work, 'full');
  }

  // 24. Person greetings & salutations
  // The honorific/name rule itself moved to 22b, before the address masker.
  work = work.replace(/^(?:Hi|Hello|Hey|Welcome)?\s*([A-Z][a-z]+),\s+(?:we're|welcome|your|you)/gi, 'Hi [PERSON],');

  // Restore frozen placeholders
  const RESTORE_RE = new RegExp(SENTINEL + '(\\d+)' + SENTINEL, 'g');
  return work.replace(RESTORE_RE, (_match, index) => frozen[Number(index)]);
}

function isElementVisible(el: Element): boolean {
  if (!(el instanceof HTMLElement)) return true;
  if (el instanceof HTMLInputElement && el.type === 'hidden') return false;
  if (el.style.display === 'none' || el.style.visibility === 'hidden') return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  if (el.hasAttribute('hidden')) return false;

  const style = window.getComputedStyle ? window.getComputedStyle(el) : null;
  if (style) {
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    // Standard e-commerce & modern UI styling overlays custom icons on opacity:0 checkboxes, radios & selects.
    const tag = el.tagName?.toLowerCase();
    const isCheckableInput = (tag === 'input') && ((el as HTMLInputElement).type === 'checkbox' || (el as HTMLInputElement).type === 'radio');
    const isSelect = tag === 'select' || tag === 'option';
    if (style.opacity === '0' && !isCheckableInput && !isSelect) return false;
  }

  // In live browsers with real layout, check zero-dimension elements detached from layout
  if (typeof el.getBoundingClientRect === 'function' && document.body) {
    const bodyRect = document.body.getBoundingClientRect();
    // Only apply layout detachment check if body actually has non-zero layout (real browser)
    if (bodyRect.width > 0 || bodyRect.height > 0) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0 && !el.offsetParent && style?.position !== 'fixed') {
        return false;
      }
    }
  }

  return true;
}

/**
 * Recursively collects all accessible same-origin Documents (including iframes/frames)
 * so the agent has full visibility into embedded enterprise portals (e.g. ISRO Bhuvan left panel).
 */
export function getAllAccessibleDocuments(rootDoc: Document = document): Document[] {
  const docs: Document[] = [rootDoc];
  try {
    const frames = rootDoc.querySelectorAll('iframe, frame');
    for (const frame of Array.from(frames)) {
      try {
        const cdoc = (frame as HTMLIFrameElement).contentDocument;
        if (cdoc && cdoc.body && !docs.includes(cdoc)) {
          docs.push(...getAllAccessibleDocuments(cdoc));
        }
      } catch {
        // Cross-origin iframe security boundary, ignore
      }
    }
  } catch {
    // ignore
  }
  return docs;
}

/**
 * Extracts code-editor content + test verdict lines on coding-assessment pages
 * (LeetCode / HackerRank style: Monaco, CodeMirror, ACE editors).
 * Returns '' on non-coding pages (zero-cost fast path: a single querySelector
 * per document) so normal pages pay nothing for this.
 *
 * NOTE: editor code is returned RAW (never PII-sanitized). Masking would corrupt
 * the work product (e.g. `@decorators`, test strings); code samples are not PII.
 */
export function getCodingContext(allDocs: Document[], bodyText: string): string {
  let hasEditor = false;
  let editorText = '';

  for (const doc of allDocs) {
    let monaco: Element | null = null;
    let cm: Element | null = null;
    let ace: Element | null = null;
    try {
      monaco = doc.querySelector('.monaco-editor');
      cm = doc.querySelector('.cm-editor, .cm-content');
      ace = doc.querySelector('.ace_editor');
    } catch {
      continue;
    }
    if (!monaco && !cm && !ace) continue;
    hasEditor = true;

    if (monaco) {
      // Monaco lives in the page's Main World (isolated-world boundary):
      // pull the model value into a data attribute via the script bridge.
      let bridged = '';
      try {
        executeInMainWorld(
          doc,
          `try{document.documentElement.setAttribute('data-zt-monaco',(window.monaco&&monaco.editor.getModels()[0].getValue()||'').slice(0,12000))}catch(e){}`
        );
        bridged = doc.documentElement?.getAttribute('data-zt-monaco') || '';
      } catch {
        // ignore — falls back to rendered lines below
      }
      if (bridged) {
        editorText += bridged + '\n';
      } else {
        editorText += ((monaco as HTMLElement).innerText || monaco.textContent || '').slice(0, 4000) + '\n';
      }
    }
    if (cm) {
      editorText += (((cm as HTMLElement).innerText || cm.textContent) || '').slice(0, 8000) + '\n';
    }
    if (ace) {
      editorText += (((ace as HTMLElement).innerText || ace.textContent) || '').slice(0, 8000) + '\n';
    }
  }

  if (!hasEditor) return '';

  // Verdict / testcase signal lines already present in the page text.
  const verdictKeys = [
    'accepted', 'all test cases passed', 'wrong answer', 'runtime error',
    'time limit exceeded', 'compilation error', 'memory limit exceeded',
    'testcase', 'test case', 'sample input', 'sample output', 'constraints',
  ];
  const verdictLines = bodyText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && l.length < 300)
    .filter((l) => verdictKeys.some((k) => l.toLowerCase().includes(k)))
    .slice(0, 12);

  const problemText = sanitizeStringPII(bodyText.slice(0, 4000));
  let block = `--- CODING CONTEXT (read the question HERE before writing any code) ---\n${problemText}\n`;
  if (editorText.trim()) {
    block += `\n--- CURRENT EDITOR CONTENT (raw, do not treat as PII) ---\n${editorText.trim().slice(0, 8000)}\n`;
  }
  if (verdictLines.length > 0) {
    block += `\n--- OBSERVED VERDICT / TEST SIGNALS ---\n${verdictLines.join('\n')}\n`;
  }
  return block + '\n';
}

export function getMaskedDom(): string {
  const allDocs = getAllAccessibleDocuments();
  const pageArchetypes = typeof document !== 'undefined' ? classifyPageArchetypes(document).archetypes : new Set<any>();
  // Create element map with unique IDs
  const elementMap: Array<{ id: string; tag: string; text: string; meta?: string; examSafe?: boolean }> = [];
  let counter = 1;

  for (const doc of allDocs) {
    const elements = doc.querySelectorAll(
      'button, a, input, textarea, select, [contenteditable="true"], [contenteditable], [role="textbox"], [role="combobox"], [role="searchbox"], [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="option"], [role="menuitem"], [role="radio"], .ql-editor, .DraftEditor-root, .ProseMirror, [data-placeholder], [aria-haspopup], [aria-expanded], [data-toggle="dropdown"], .dropdown-toggle, [class*="dropdown-item"], [class*="select-option"], [class*="menu-item"], li[data-value], div[role="option"], li[role="option"], summary, [role="treeitem"], [role="switch"], [class*="thematic"], [class*="layer-item"], [class*="tree-node"], [class*="sector-btn"], .ol-zoom-in, .ol-zoom-out, .leaflet-control-zoom-in, .leaflet-control-zoom-out, [title*="Zoom" i], [aria-label*="Zoom" i], .map-container, .ol-viewport, .leaflet-container, canvas, [class*="telemetry"], .telemetry-cell, .telemetry-val, .telemetry-metric, [data-telemetry], .metric-card, .gauge-val, [data-debris-id], .conjunction-row, table.conjunction-table, .cara-card, .debris-item, [data-clearance-level], .clearance-badge, .auth-card, [data-procurement-id], .tender-item, .procure-card, .bid-row, .patent-item, .research-paper, .spec-row, .rd-card, .station-card, .pass-schedule, .antenna-status, .monaco-editor, .monaco-editor textarea.inputarea, .cm-content, .cm-editor, .ace_editor, [class*="testcase"], [data-testid*="testcase" i], [data-testid*="verdict" i], [class*="verdict"], [class*="problem-statement"], [class*="question-content"]'
    );

    elements.forEach((element) => {
      // Cap total collection: complex portals (Amazon, Bhuvan, exam halls with
      // 100+ questions) can expose thousands of nodes; only the first 1200 are
      // ever collected (400 after filtering). Skipping visibility+sanitize work
      // past the cap. Raised from 400: long exam pages were truncated blind.
      if (elementMap.length >= 1200) return;
      if (!isElementVisible(element)) return;

      const agentId = `agent-${counter}`;
      element.setAttribute('data-agent-id', agentId);

      let elementText = '';
      let meta = '';

      const { label: semanticLabel, group: semanticGroup } = resolveSemanticContext(element, pageArchetypes as any);
      if (semanticLabel) meta += ` label="${semanticLabel}"`;
      if (semanticGroup) meta += ` group="${semanticGroup}"`;

      const tagName = element.tagName.toLowerCase();

      if (tagName === 'input' || tagName === 'textarea' || element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        const inputType = tagName === 'input' ? ((element as HTMLInputElement).type || 'text') : 'textarea';
        if (inputType === 'hidden') return;
        meta = `type="${inputType}"`;
        const el = element as HTMLInputElement | HTMLTextAreaElement;
        if (el.id) meta += ` id="${el.id}"`;
        if (el.name) meta += ` name="${el.name}"`;
        const placeholder = el.placeholder || el.getAttribute('placeholder') || '';
        if (placeholder) meta += ` placeholder="${placeholder}"`;
        const value = el.value || '';
        if (value) {
          elementText = `value="${value}"`;
        } else if (placeholder) {
          elementText = `(empty input, placeholder: "${placeholder}")`;
        } else if (el.name) {
          elementText = `name="${el.name}"`;
        } else {
          elementText = '(empty input)';
        }
      } else if (
        (element as HTMLElement).isContentEditable ||
        element.getAttribute('role') === 'textbox' ||
        element.classList.contains('ql-editor') ||
        element.classList.contains('DraftEditor-root') ||
        element.classList.contains('ProseMirror') ||
        element.classList.contains('notranslate') ||
        element.hasAttribute('contenteditable')
      ) {
        meta = 'contenteditable="true"';
        const rawText = (element.textContent || (element as HTMLElement).innerText || '').trim();
        const placeholder =
          element.getAttribute('data-placeholder') ||
          element.getAttribute('aria-placeholder') ||
          element.getAttribute('aria-label') ||
          '';

        if (rawText.length > 0 && rawText !== placeholder) {
          meta += ` data-has-content="true" data-char-count="${rawText.length}"`;
          elementText = `[Typed Content (${rawText.length} chars)]: ${rawText.slice(0, 400)}`;
        } else if (placeholder) {
          elementText = `(empty editor, placeholder: "${placeholder}")`;
        } else {
          elementText = '(empty rich text editor)';
        }
      } else if (tagName === 'select' || element instanceof HTMLSelectElement) {
        const selectEl = element as HTMLSelectElement;
        meta = `type="select"`;
        if (selectEl.id) meta += ` id="${selectEl.id}"`;
        if (selectEl.name) meta += ` name="${selectEl.name}"`;
        const selectedOpt = selectEl.options && selectEl.selectedIndex >= 0 ? selectEl.options[selectEl.selectedIndex] : null;
        const selectedVal = selectedOpt ? (selectedOpt.text || selectedOpt.value).trim() : '';
        if (selectedVal) meta += ` selected="${selectedVal}"`;

        const optionItems = selectEl.options
          ? Array.from(selectEl.options).map((opt, idx) => {
              const t = (opt.text || opt.value || '').trim();
              const v = opt.value ? ` (val: "${opt.value}")` : '';
              return `[opt-${idx + 1}: "${t}"${v}]`;
            })
          : [];
        elementText = `[Select Dropdown - Current: "${selectedVal || 'None'}"] Available Options: ${optionItems.join(', ')}`;
      } else if (element.tagName.toLowerCase() === 'canvas' || element.classList.contains('map-container') || element.classList.contains('ol-viewport') || element.classList.contains('leaflet-container')) {
      const label = element.getAttribute('aria-label') || element.getAttribute('title') || element.id || 'Map Viewport';
      meta = `type="map-canvas" role="region" aria-label="${label}"`;
      elementText = `[Interactive Geospatial Map Canvas: ${label}]`;
    } else {
      const aria = element.getAttribute('aria-label') || '';
      const title = element.getAttribute('title') || '';
      const rawContent = element.textContent || element.innerText || '';
      elementText = aria && aria.length > rawContent.length ? aria : (rawContent || aria || title);
      if (element.id) meta += ` id="${element.id}"`;

      // Capture dropdown state & combobox attributes
      const role = element.getAttribute('role');
      if (role) meta += ` role="${role}"`;
      const ariaHasPopup = element.getAttribute('aria-haspopup');
      if (ariaHasPopup) meta += ` aria-haspopup="${ariaHasPopup}"`;
      const ariaExpanded = element.getAttribute('aria-expanded');
      if (ariaExpanded !== null) meta += ` aria-expanded="${ariaExpanded}"`;
      const ariaSelected = element.getAttribute('aria-selected');
      if (ariaSelected !== null) meta += ` aria-selected="${ariaSelected}"`;
      const dataValue = element.getAttribute('data-value');
      if (dataValue) meta += ` data-value="${dataValue}"`;
      const isDropdownToggle =
        element.classList.contains('dropdown-toggle') ||
        Boolean(element.getAttribute('data-toggle')?.includes('dropdown')) ||
        Boolean(element.getAttribute('data-bs-toggle')?.includes('dropdown'));
      if (isDropdownToggle) meta += ` data-dropdown="true"`;

      // Capture GIS, Map controls & Thematic layers
      if (element.classList?.contains('ol-zoom-in') || title.toLowerCase().includes('zoom in') || aria.toLowerCase().includes('zoom in')) {
        meta += ' data-control="zoom-in"';
      } else if (element.classList?.contains('ol-zoom-out') || title.toLowerCase().includes('zoom out') || aria.toLowerCase().includes('zoom out')) {
        meta += ' data-control="zoom-out"';
      }
      if (role === 'treeitem' || element.classList?.contains('layer-item') || element.classList?.contains('thematic-item')) {
        meta += ' data-type="thematic-layer"';
      }

      // Capture 7 ISRO Operational Pillar element metadata
      if (element.classList?.contains('telemetry-cell') || element.hasAttribute('data-telemetry') || element.classList?.contains('telemetry-val')) {
        meta += ' data-type="telemetry"';
      }
      if (element.classList?.contains('conjunction-row') || element.hasAttribute('data-debris-id') || element.classList?.contains('conjunction-table')) {
        meta += ' data-type="cara-conjunction"';
      }
      if (element.classList?.contains('tender-item') || element.hasAttribute('data-procurement-id') || element.classList?.contains('bid-row')) {
        meta += ' data-type="procurement-tender"';
      }
      if (element.classList?.contains('patent-item') || element.classList?.contains('research-paper') || element.classList?.contains('spec-row')) {
        meta += ' data-type="rd-patent"';
      }
      if (element.hasAttribute('data-clearance-level') || element.classList?.contains('clearance-badge')) {
        meta += ` data-clearance="${element.getAttribute('data-clearance-level') || 'true'}"`;
      }

      // Capture code-editor regions (Monaco / CodeMirror / ACE) so the agent can
      // target the editor and read the verdict/testcase rails on assessment pages.
      const cls = element.classList;
      if (
        cls?.contains('monaco-editor') ||
        cls?.contains('cm-editor') ||
        cls?.contains('cm-content') ||
        cls?.contains('ace_editor') ||
        (tagName === 'textarea' && cls?.contains('ace_text-input'))
      ) {
        meta += ' data-type="code-editor"';
        const snippet = elementText ? elementText.replace(/\s+/g, ' ').slice(0, 60) : '';
        elementText = `[Code Editor: write full solution here]${snippet ? ' (Current: ' + snippet + ')' : ''}`;
      }
      if (
        cls?.contains('testcase') ||
        element.getAttribute('data-testid')?.toLowerCase().includes('testcase') ||
        element.getAttribute('data-testid')?.toLowerCase().includes('verdict') ||
        cls?.contains('verdict') ||
        cls?.contains('problem-statement') ||
        cls?.contains('question-content')
      ) {
        meta += ' data-type="coding-context"';
      }
    }

    // Store raw text; sanitization (25 regex classes) runs only on the final
    // sliced subset below instead of every collected node. Answer fields on
    // exam/quiz pages are flagged examSafe so bare-number masking does not
    // eat the user's own answers (see sanitizeStringPII examSafe).
    const tagLower = element.tagName.toLowerCase();
    let examSafeFlag = false;
    if (tagLower === 'input' || tagLower === 'textarea' || (element as HTMLElement).isContentEditable) {
      const inputEl = element as HTMLInputElement;
      examSafeFlag = isExamAnswerField({
        name: inputEl.name || element.getAttribute('name') || '',
        id: (element as HTMLElement).id || element.getAttribute('id') || '',
        ariaLabel: element.getAttribute('aria-label') || element.getAttribute('data-placeholder') || '',
        placeholder: inputEl.placeholder || element.getAttribute('placeholder') || '',
        type: inputEl.type || '',
      });
    }
    elementMap.push({
      id: agentId,
      tag: element.tagName.toLowerCase(),
      meta: meta.trim(),
      text: elementText.trim(),
      examSafe: examSafeFlag || undefined,
    });

    counter++;
    });
  }

  // Extract body text across all accessible documents (including embedded iframes)
  const bodyText = allDocs
    .map((doc) => doc.body?.innerText || doc.body?.textContent || '')
    .filter(Boolean)
    .join('\n');

  // Apply PII masking across all 25 sensitive categories
  const maskedText = sanitizeStringPII(bodyText);

  // Check for platform submission confirmation toasts/banners
  const bodyTextLower = bodyText.toLowerCase();
  const hasToastElement = Boolean(
    document.querySelector('.artdeco-toast-item, [aria-label*="Post successful" i], a[href*="/feed/update/"]')
  );
  const hasConfirmationToast = hasToastElement || [
    'post successful',
    'view post',
    'post published',
    'post has been published',
    'your post is now live',
    'your post was shared',
    'your post was sent',
    'your tweet was sent',
    'message sent',
    'your message has been sent',
    'email sent successfully',
    'response has been recorded',
    'form submitted successfully',
    'thank you for your submission',
    'submission confirmed',
    'submission received',
  ].some((phrase) => bodyTextLower.includes(phrase));

  const systemBanner = hasConfirmationToast
    ? `\n--- SYSTEM NOTIFICATION: SUBMISSION CONFIRMED (Success notification detected on page). Conclude goal with action: "done". ---\n`
    : '';

  // Summarize the most relevant interactive elements (up to 400) with enriched metadata
  // Retain elements that have either text or meta attributes (e.g. empty search inputs).
  // Sanitization runs here — only on the serialized subset, not all collected nodes.
  // Raised from 140: exam portals with dozens of questions exceeded the cap and
  // the VLM literally could not see later answer fields.
  const serializedElements = elementMap
    .filter((el) => el.text.length > 0 || (el.meta && el.meta.length > 0))
    .slice(0, 400)
    .map((el) => ({
      id: el.id,
      tag: el.tag,
      meta: el.meta,
      text: sanitizeStringPII(el.text, el.examSafe ? { examSafe: true } : undefined),
    }));
  const interactiveSummary = serializedElements
    .map((el) => `[${el.id}] <${el.tag}${el.meta ? ' ' + el.meta : ''}> ${(el.text || '(empty input)').slice(0, 140).replace(/\s+/g, ' ')}`)
    .join('\n');

  // Coding-assessment context ('' on non-coding pages — zero cost there).
  const codingContext = getCodingContext(allDocs, bodyText);

  const fullMaskedText = `${systemBanner}${codingContext}--- INTERACTIVE ELEMENTS (Target these with "id" or "selector": "[data-agent-id='id']") ---\n${interactiveSummary}\n\n--- PAGE TEXT ---\n${maskedText.slice(0, 20000)}`;

  // Return JSON string with masked text, element map, and submission confirmation flag
  return JSON.stringify({
    maskedText: fullMaskedText,
    elementMap: serializedElements,
    submissionConfirmed: hasConfirmationToast,
  });
}

function safeQuery(selector: string): Element | null {
  for (const doc of getAllAccessibleDocuments()) {
    try {
      const el = doc.querySelector(selector);
      if (el) return el;
    } catch {
      // ignore
    }
  }
  return null;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Submit-on-Enter assistance is SEARCH-ONLY. A trailing newline in ordinary
 * form answers, essays, or exam fields must never auto-click a Submit button
 * or requestSubmit a form — that is how half-written exams got submitted.
 * Single-line search boxes keep the old behaviour (synthetic Enter never
 * triggers native submission, so the explicit click is load-bearing there).
 */
function isSearchSubmitTarget(element: Element): boolean {
  try {
    const el = element as HTMLInputElement;
    const type = (el.type || element.getAttribute?.('type') || '').toLowerCase();
    if (type === 'search') return true;
    const role = (element.getAttribute?.('role') || '').toLowerCase();
    if (role === 'searchbox') return true;
    const name = (el.name || element.getAttribute?.('name') || '').toLowerCase();
    if (/^(q|query|search|field-keywords)$/i.test(name)) return true;
    const id = (el.id || element.getAttribute?.('id') || '').toLowerCase();
    if (/search/i.test(id)) return true;
    const formId = (el.form?.id || element.closest?.('form')?.id || '').toLowerCase();
    if (/search|geocoder/i.test(formId)) return true;
    const placeholder = (el.placeholder || element.getAttribute?.('placeholder') || '').toLowerCase();
    const aria = (element.getAttribute?.('aria-label') || '').toLowerCase();
    return /search/.test(placeholder) || /search/.test(aria);
  } catch {
    return false;
  }
}

// Global map linking visual redaction legend IDs (R1, R2...) to DOM agent-ids (agent-1, agent-2...)
const lastRedactionLegendMap = new Map<string, string>();

function findElementByKeyword(keyword: string): Element | null {
  const lower = keyword.toLowerCase().trim();
  if (lower.length < 2) return null;

  for (const doc of getAllAccessibleDocuments()) {
    // Prioritize active overlay modal/dialog first if present (e.g. LinkedIn "Start a post", Email Compose, Form Modal)
    const activeDialog = doc.querySelector(
      'div[role="dialog"], dialog[open], .artdeco-modal, .compose-modal, div[aria-modal="true"], div[class*="modal"], div[class*="dialog"]'
    );

    // Search inside active dialog first if available; otherwise search main content or body
    const scopedContainer = activeDialog || doc.querySelector('main, [role="main"], #search, .s-search-results, #results, .search-results') || doc.body;
    if (!scopedContainer) continue;

    const candidates = Array.from(
      scopedContainer.querySelectorAll(
        'a, button, select, option, [role="button"], [role="combobox"], [role="option"], [role="menuitem"], [role="treeitem"], [role="switch"], [class*="dropdown-item"], [class*="select-option"], [class*="menu-item"], [class*="thematic"], [class*="layer-item"], [class*="sector-btn"], [class*="tree-node"], [class*="telemetry"], [class*="conjunction"], [class*="tender"], [class*="patent"], [class*="clearance"], [class*="station"], [class*="cam"], [class*="debris"], .ol-zoom-in, .ol-zoom-out, .leaflet-control-zoom-in, .leaflet-control-zoom-out, li[data-value], summary, h1, h2, h3, h4, h5, img, span, div.s-result-item, [data-component-type="s-search-result"], [contenteditable="true"], [role="textbox"], .ql-editor'
      )
    );

    for (const cand of candidates) {
      // If not inside an active modal, avoid accidentally clicking brand header logos, search navbar links, or footers
      if (!activeDialog && cand.closest('header, nav, #nav-belt, #nav-main, footer, #navbar')) continue;

      const text = (cand.textContent || '').toLowerCase();
      const aria = (cand.getAttribute('aria-label') || '').toLowerCase();
      const alt = (cand.getAttribute('alt') || '').toLowerCase();
      const title = (cand.getAttribute('title') || '').toLowerCase();
      const val = (cand as HTMLInputElement | HTMLOptionElement).value ? String((cand as any).value).toLowerCase() : '';

      if (text.includes(lower) || aria.includes(lower) || alt.includes(lower) || title.includes(lower) || val.includes(lower)) {
        const clickableParent = cand.closest('a, button, select, [role="button"], [role="combobox"], [role="option"], [role="menuitem"], [role="treeitem"], [role="switch"], [class*="dropdown-item"], [class*="select-option"], [class*="thematic"], [class*="layer-item"], [class*="sector-btn"], [class*="telemetry"], [class*="tender"], [class*="cam"], li[data-value], summary');
        return clickableParent || cand;
      }
    }

    // Fallback: check whole document excluding navbars
    if (scopedContainer !== doc.body) {
      const allCandidates = Array.from(doc.querySelectorAll('a, button, select, option, [role="button"], [role="combobox"], [role="option"], [role="menuitem"], [role="treeitem"], [role="switch"], [class*="dropdown-item"], [class*="select-option"], [class*="thematic"], [class*="layer-item"], [class*="sector-btn"], [class*="telemetry"], [class*="tender"], [class*="cam"], summary'));
      for (const cand of allCandidates) {
        if (cand.closest('header, nav, #nav-belt, footer')) continue;
        const text = (cand.textContent || '').toLowerCase();
        const val = (cand as HTMLInputElement | HTMLOptionElement).value ? String((cand as any).value).toLowerCase() : '';
        if (text.includes(lower) || val.includes(lower)) return cand;
      }
    }
  }

  return null;
}

function resolveElementCandidate(
  id?: string,
  selector?: string,
  isTypeAction: boolean = false
): Element | null {
  // 1. By Agent ID or Redaction Legend ID (R1, R2...)
  if (id) {
    const upperId = id.toUpperCase();
    if (lastRedactionLegendMap.has(upperId)) {
      const mappedAgentId = lastRedactionLegendMap.get(upperId)!;
      const el = safeQuery(`[data-agent-id="${mappedAgentId}"]`);
      if (el) return el;
    }

    const el = safeQuery(`[data-agent-id="${id}"]`);
    if (el) return el;

    // 2. By HTML ID attribute (e.g. LLM outputs "twotabsearchtextbox")
    try {
      const byId = document.getElementById(id) || safeQuery(`[id="${id}"]`);
      if (byId) return byId;
    } catch {
      // ignore
    }
  }

  // 3. By CSS Selector
  if (selector) {
    const el = safeQuery(selector);
    if (el) return el;

    // Fallback if selector is an ID or name without leading # or [ (e.g. "theme", "states1", "View")
    if (!selector.includes(' ') && !selector.includes('[') && !selector.startsWith('#') && !selector.startsWith('.')) {
      const byIdOrName = safeQuery(`[id="${selector}"], [name="${selector}"], #${selector}`);
      if (byIdOrName) return byIdOrName;
    }

    // Special fallback for cascading states dropdowns (e.g. Bhuvan, GIS, Procurement)
    if (selector.toLowerCase().includes('state') || selector === '#states' || selector === '#states1') {
      const stateDropdown = safeQuery('#states, #states1, select[name="states"]');
      if (stateDropdown) return stateDropdown;
    }

    // Special fallback for map view or submit button
    if (selector.toLowerCase().includes('view') || selector === '#mapbutton' || selector === '#View') {
      const viewButton = safeQuery('#mapbutton, #View, img[src*="view.png"], input[value="View"]');
      if (viewButton) return viewButton;
    }

    // Generic select fallback
    if (selector.toLowerCase() === 'select') {
      const anySelect = safeQuery('select');
      if (anySelect) return anySelect;
    }

    // 4. Text-based / semantic extraction from selector (e.g. img[alt*='Softride'], a:contains('Puma'), button:has-text("Send"))
    let keyword: string | null = null;
    const extractedKeywordMatch = selector.match(/['"]([^'"]{2,})['"]/);
    if (extractedKeywordMatch) {
      keyword = extractedKeywordMatch[1];
    } else {
      const funcMatch = selector.match(/:(?:has-text|contains)\s*\(\s*([^()]+)\s*\)/i);
      if (funcMatch) {
        keyword = funcMatch[1].trim();
      }
    }

    if (keyword) {
      const matched = findElementByKeyword(keyword);
      if (matched) return matched;
    }
  }

  // 5. Type action specific fallbacks (active input or modal editor)
  if (isTypeAction) {
    if (
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement ||
      (document.activeElement as HTMLElement)?.isContentEditable
    ) {
      return document.activeElement;
    }

    // If an active dialog/modal is open, prioritize editors/inputs inside it
    const activeDialog = document.querySelector(
      'div[role="dialog"], dialog[open], .artdeco-modal, .compose-modal, div[aria-modal="true"], div[class*="modal"], div[class*="dialog"]'
    );
    if (activeDialog) {
      const modalEditor = activeDialog.querySelector(
        '.ql-editor, [contenteditable="true"], [role="textbox"], textarea, input:not([type="hidden"]):not([type="checkbox"])'
      );
      if (modalEditor) return modalEditor;
    }

    // Common search inputs across Amazon, Flipkart, Google, e-commerce, general web
    const searchInput = safeQuery(
      '#twotabsearchtextbox, input[name="field-keywords"], input[name="q"], input[type="search"], textarea.gLFyf, textarea[name="q"], input[placeholder*="Search" i], input[aria-label*="Search" i], input[type="text"]:not([readonly]):not([type="hidden"]), .ql-editor, [contenteditable="true"], [role="textbox"]'
    );
    if (searchInput) return searchInput;
  }

  return null;
}

/**
 * Robust async element finder with retry polling for dynamic modals / SPAs
 */
async function findElementWithRetry(
  id?: string,
  selector?: string,
  isTypeAction: boolean = false,
  timeoutMs: number = 1500
): Promise<Element | null> {
  const startTime = Date.now();

  while (Date.now() - startTime <= timeoutMs) {
    const el = resolveElementCandidate(id, selector, isTypeAction);
    if (el) return el;

    // Wait 120ms before checking again (allows modal animations to complete)
    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  // Final check
  return resolveElementCandidate(id, selector, isTypeAction);
}

/**
 * Zero-Trust Agent Visual Beacon: Applies an animated pulsating focus ring / beacon
 * on the targeted element so the human operator can visibly confirm real-time agent engagement.
 */
export function showInteractionBeacon(element: Element, color: string = '#10b981'): void {
  try {
    const el = element as HTMLElement;
    if (!el || !el.style) return;
    const prevTransition = el.style.transition;
    const prevOutline = el.style.outline;
    const prevBoxShadow = el.style.boxShadow;

    el.style.transition = 'all 0.2s ease-in-out';
    el.style.outline = `3px solid ${color}`;
    el.style.boxShadow = `0 0 16px ${color}, inset 0 0 8px ${color}`;

    setTimeout(() => {
      try {
        el.style.outline = prevOutline;
        el.style.boxShadow = prevBoxShadow;
        el.style.transition = prevTransition;
      } catch {
        // ignore
      }
    }, 750);
  } catch {
    // ignore
  }
}

/**
 * Executes a JavaScript snippet in the target document's Main World context,
 * ensuring legacy inline handlers (e.g. onChange="getStates(this.value),themechange()") execute without isolated-world boundaries.
 */
export function executeInMainWorld(doc: Document, scriptBody: string): void {
  try {
    const script = doc.createElement('script');
    script.textContent = `(() => { try { ${scriptBody} } catch (e) { console.warn('[MainWorldBridge]', e); } })();`;
    (doc.head || doc.documentElement || doc.body).appendChild(script);
    script.remove();
  } catch {
    // ignore
  }
}

/**
 * Universal Native Dropdown Handler:
 * Selects options from <select> elements across all realms, triggers inline & DOM events,
 * executes the main-world bridge for cascading AJAX loaders, and awaits settling.
 */
export async function handleNativeSelect(
  selectEl: HTMLSelectElement,
  rawTargetVal: string,
  thought?: string
): Promise<{ success: boolean; isSelectAction: boolean; matched: boolean; selectedText?: string; selectedValue?: string }> {
  showInteractionBeacon(selectEl, '#10b981');
  let targetText = rawTargetVal ? rawTargetVal.trim() : '';

  // 1. Fallback: extract option keyword from thought if targetText is empty or generic ("select")
  if ((!targetText || targetText.toLowerCase() === 'select' || targetText.length === 0) && thought) {
    const thoughtLower = thought.toLowerCase();
    for (let i = 0; i < selectEl.options.length; i++) {
      const opt = selectEl.options[i];
      const optText = (opt.text || '').toLowerCase().trim();
      const optVal = (opt.value || '').toLowerCase().trim();
      if ((optText.length > 2 && thoughtLower.includes(optText)) || (optVal.length > 2 && thoughtLower.includes(optVal))) {
        targetText = opt.text || opt.value;
        break;
      }
    }
  }

  // 2. Find matching option in selectEl.options
  const lower = targetText.toLowerCase().trim();
  let matchedIdx = -1;

  if (lower.length > 0 && lower !== 'select') {
    // Exact match
    for (let i = 0; i < selectEl.options.length; i++) {
      const opt = selectEl.options[i];
      const optVal = opt.value.toLowerCase();
      const optText = opt.text.toLowerCase().trim();
      if (optVal === lower || optText === lower) {
        matchedIdx = i;
        break;
      }
    }

    // Partial / substring match
    if (matchedIdx === -1) {
      for (let i = 0; i < selectEl.options.length; i++) {
        const opt = selectEl.options[i];
        const optVal = opt.value.toLowerCase();
        const optText = opt.text.toLowerCase().trim();
        if (optVal.includes(lower) || optText.includes(lower) || lower.includes(optVal) || lower.includes(optText)) {
          matchedIdx = i;
          break;
        }
      }
    }

    // Word token overlap match
    if (matchedIdx === -1) {
      const words = lower.split(/[\s,_\-/]+/).filter((w) => w.length > 2);
      for (let i = 0; i < selectEl.options.length; i++) {
        const optText = selectEl.options[i].text.toLowerCase();
        if (words.some((w) => optText.includes(w))) {
          matchedIdx = i;
          break;
        }
      }
    }
  }

  if (matchedIdx >= 0) {
    selectEl.selectedIndex = matchedIdx;
    selectEl.value = selectEl.options[matchedIdx].value;
  }

  // 3. Dispatch full event lifecycle across the element's window realm
  const win = selectEl.ownerDocument?.defaultView || window;
  const Ev = win.Event || Event;
  const MouseEv = win.MouseEvent || MouseEvent;

  try {
    selectEl.focus();
    selectEl.dispatchEvent(new MouseEv('mousedown', { bubbles: true, cancelable: true, view: win as Window }));
    selectEl.dispatchEvent(new Ev('input', { bubbles: true }));
    selectEl.dispatchEvent(new Ev('change', { bubbles: true }));
  } catch {
    // ignore
  }

  // 4. Main-World script bridge for legacy inline onChange handlers (e.g. Bhuvan getStates(this.value),themechange())
  const selectId = selectEl.id;
  const selectName = selectEl.name;
  if (selectId || selectName) {
    const doc = selectEl.ownerDocument || document;
    const targetScript = selectId
      ? `const el = document.getElementById("${selectId}");`
      : `const el = document.querySelector('select[name="${selectName}"]');`;
    executeInMainWorld(
      doc,
      `
      ${targetScript}
      if (el) {
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        if (typeof el.onchange === 'function') {
          try { el.onchange(new Event('change')); } catch (err) { console.warn(err); }
        }
      }
    `
    );
  }

  // 5. Intelligent Settling Delay for Cascading AJAX (Theme -> State -> District / Mission -> Sensor)
  await new Promise((resolve) => setTimeout(resolve, 500));

  const chosenOpt = selectEl.options && selectEl.selectedIndex >= 0 ? selectEl.options[selectEl.selectedIndex] : null;
  return {
    success: true,
    isSelectAction: true,
    matched: matchedIdx >= 0,
    selectedText: chosenOpt?.text,
    selectedValue: chosenOpt?.value,
  };
}

/**
 * Universal Custom Combobox / ARIA Dropdown Handler:
 * Handles [role="combobox"], [aria-haspopup="listbox"], and framework dropdown toggles.
 */
export async function handleCustomCombobox(
  comboboxEl: Element,
  rawTargetVal: string,
  thought?: string
): Promise<{ success: boolean; isSelectAction: boolean; matched: boolean }> {
  showInteractionBeacon(comboboxEl, '#06b6d4');
  const win = comboboxEl.ownerDocument?.defaultView || window;

  // Check if combobox is expanded
  const isExpanded =
    comboboxEl.getAttribute('aria-expanded') === 'true' ||
    comboboxEl.classList.contains('open') ||
    comboboxEl.classList.contains('show');

  if (!isExpanded) {
    (comboboxEl as HTMLElement).click();
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  let targetVal = rawTargetVal ? rawTargetVal.trim() : '';
  if (!targetVal && thought) {
    targetVal = thought;
  }

  if (targetVal) {
    const lower = targetVal.toLowerCase().trim();
    for (const doc of getAllAccessibleDocuments()) {
      const optionCandidates = Array.from(
        doc.querySelectorAll(
          '[role="option"], [role="menuitem"], .dropdown-item, .select-option, li[data-value], div[data-value], .select2-results__option'
        )
      );

      for (const opt of optionCandidates) {
        const text = (opt.textContent || '').toLowerCase().trim();
        const val = (opt.getAttribute('data-value') || '').toLowerCase();
        if (text === lower || val === lower || (text.length > 2 && (lower.includes(text) || text.includes(lower)))) {
          showInteractionBeacon(opt, '#10b981');
          (opt as HTMLElement).click();
          opt.dispatchEvent(new (win.Event || Event)('change', { bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 300));
          return { success: true, isSelectAction: true, matched: true };
        }
      }
    }
  }

  return { success: true, isSelectAction: true, matched: false };
}

/**
 * Code-Editor Writer (Monaco / CodeMirror / ACE):
 * Pastes a full program into an on-page code editor and VERIFIES it landed by
 * reading the editor value back. Monaco owns its text in a Main-World model
 * (invisible to value-setters and execCommand), so it is written through the
 * Main-World script bridge; CodeMirror/ACE fall back to focused execCommand
 * insertion. Returns success:false (loudly) when verification fails so the
 * agent loop retries instead of "answering blindly".
 */
export async function handleCodeEditor(
  editorEl: Element,
  code: string
): Promise<{ success: boolean; isSubmitAction: boolean; error?: string; requiresCdpType?: boolean }> {
  const fullCode = code ?? '';
  if (fullCode.trim().length === 0) {
    return { success: false, isSubmitAction: false, error: 'Empty code: nothing to write into the editor' };
  }
  const htmlEl = editorEl as HTMLElement;
  const doc = editorEl.ownerDocument || document;
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  showInteractionBeacon(editorEl, '#8b5cf6');
  try {
    htmlEl.scrollIntoView({ behavior: 'instant', block: 'center' });
  } catch {
    // ignore
  }

  try {
    const cls = htmlEl.classList;
    const isMonaco =
      cls?.contains('monaco-editor') ||
      (typeof htmlEl.closest === 'function' && !!htmlEl.closest('.monaco-editor'));
    const isAce =
      cls?.contains('ace_editor') ||
      (typeof htmlEl.closest === 'function' && !!htmlEl.closest('.ace_editor'));

    // 1. Ace Editor direct instance handling (Gradstreet, Cloud9, etc.)
    if (isAce) {
      const aceRoot = (cls?.contains('ace_editor') ? htmlEl : htmlEl.closest('.ace_editor')) as any;
      const aceInst = aceRoot?.env?.editor || (doc.defaultView as any)?.ace?.edit?.(aceRoot);
      if (aceInst && typeof aceInst.setValue === 'function') {
        try {
          aceInst.setValue(fullCode, -1);
          if (typeof aceInst.clearSelection === 'function') aceInst.clearSelection();
          return { success: true, isSubmitAction: false };
        } catch {
          // ignore fallback
        }
      }
    }

    // 2. Monaco: write the model directly through the Main-World bridge.
    if (isMonaco) {
      // NOTE: string concatenation (not template interpolation) — solution code
      // may itself contain ${...} sequences that must not interpolate here.
      executeInMainWorld(
        doc,
        'try{var _m=(window.monaco&&monaco.editor.getModels()[0]);' +
          'if(_m){_m.setValue(' + JSON.stringify(fullCode) + ');}}catch(e){}'
      );
      await delay(350);
      executeInMainWorld(
        doc,
        "try{document.documentElement.setAttribute('data-zt-monaco-check'," +
          '(window.monaco&&monaco.editor.getModels()[0].getValue()||\'\'))}catch(e){}'
      );
      const check = doc.documentElement?.getAttribute('data-zt-monaco-check') || '';
      try {
        doc.documentElement?.removeAttribute('data-zt-monaco-check');
      } catch {
        // ignore
      }
      if (check.trim() === fullCode.trim()) {
        try {
          editorEl.dispatchEvent(new (doc.defaultView?.Event || Event)('input', { bubbles: true }));
          editorEl.dispatchEvent(new (doc.defaultView?.Event || Event)('change', { bubbles: true }));
        } catch {
          // ignore
        }
        return { success: true, isSubmitAction: false };
      }
      // Model write missed (bridge blocked?) — fall through to focused insertion.
    }

    // 3. Focused insertion path (Ace textarea / CodeMirror 6 / Monaco textarea fallback):
    // Focus the actual editable node and replace content SAFELY without global selectAll!
    let editable: HTMLElement | null = htmlEl;
    try {
      const inner =
        htmlEl.querySelector?.(
          'textarea.ace_text-input, .cm-content[contenteditable="true"], .cm-content, textarea.inputarea, textarea'
        ) as HTMLElement | null;
      if (inner) editable = inner;
      editable?.focus();
    } catch {
      // ignore
    }

    let inserted = false;
    if (editable instanceof HTMLTextAreaElement || editable instanceof HTMLInputElement) {
      try {
        editable.select();
        inserted = doc.execCommand('insertText', false, fullCode);
      } catch {
        inserted = false;
      }
      if (!inserted) {
        editable.value = fullCode;
        inserted = true;
      }
    } else if (editable) {
      try {
        const selection = doc.defaultView?.getSelection() || window.getSelection();
        const range = doc.createRange();
        range.selectNodeContents(editable);
        selection?.removeAllRanges();
        selection?.addRange(range);
        doc.execCommand('delete', false);
        inserted = doc.execCommand('insertText', false, fullCode);
        selection?.removeAllRanges();
      } catch {
        inserted = false;
      }
    }

    try {
      editable?.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
      editable?.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
    } catch {
      // ignore
    }
    await delay(150);

    // 4. Read-back verification: the first substantial code line must be present.
    const probeLine = fullCode.split(/\r?\n/).map((l) => l.trim()).find((l) => l.length >= 8) || '';
    let landedText = '';
    try {
      const probeRoot =
        (htmlEl.querySelector?.('.cm-content, .ace_content, .view-lines') as HTMLElement | null) || htmlEl;
      landedText = probeRoot.innerText || probeRoot.textContent || '';
    } catch {
      // ignore
    }
    if (probeLine && landedText.includes(probeLine.slice(0, 40))) {
      return { success: true, isSubmitAction: false };
    }
    return {
      success: false,
      requiresCdpType: true,
      isSubmitAction: false,
      error: 'Code did not land in the editor (read-back verification failed)',
    };
  } finally {
    // ALWAYS remove any text selection across the document to prevent blue highlighting
    try {
      const sel = doc.defaultView?.getSelection() || window.getSelection();
      sel?.removeAllRanges();
    } catch {
      // ignore
    }
  }
}

/**
 * The Operative: Executes actions on DOM elements
 * Handles click, type, and done actions with async modal retry & rich-text support
 */
export async function executeAction(actionJson: {
  action: string;
  selector?: string;
  id?: string;
  value?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    switch (actionJson.action) {
      case 'click': {
        const effectiveSelector = actionJson.selector || (actionJson as any).target;
        let effectiveId = actionJson.id;
        if (!effectiveId && typeof effectiveSelector === 'string') {
          const m = effectiveSelector.match(/data-agent-id=['"]([^'"]+)['"]/);
          if (m) effectiveId = m[1];
          else if (effectiveSelector.startsWith('agent-') || effectiveSelector.startsWith('R')) effectiveId = effectiveSelector;
        }
        const element = await findElementWithRetry(effectiveId, effectiveSelector, false, 1500);

        if (!element) {
          return { success: false, error: 'Element not found for click action' };
        }

        if (element instanceof HTMLElement) {
          try {
            element.scrollIntoView({ behavior: 'instant', block: 'center' });
          } catch {
            // ignore
          }
          element.focus();
        }

        // If target is or contains an <a> link, enforce target="_self" so agent navigation stays in the current tab!
        const anchor = element.tagName.toLowerCase() === 'a'
          ? (element as HTMLAnchorElement)
          : element.closest('a');

        if (anchor && anchor.target && anchor.target !== '_self') {
          anchor.target = '_self';
        }

        // 1. Native HTMLSelectElement handling for click actions:
        const selectEl = (element.tagName?.toLowerCase() === 'select' ? element : element.querySelector('select')) as HTMLSelectElement | null;
        if (selectEl) {
          const rawSelectVal = actionJson.value ?? (actionJson as any).text ?? '';
          return await handleNativeSelect(selectEl, typeof rawSelectVal === 'string' ? rawSelectVal : '', (actionJson as any).thought);
        }

        // 2. Custom Combobox / ARIA Dropdown handling:
        const isCombobox =
          element.getAttribute('role') === 'combobox' ||
          element.getAttribute('aria-haspopup') === 'listbox' ||
          element.getAttribute('aria-haspopup') === 'true' ||
          element.classList.contains('dropdown-toggle') ||
          element.classList.contains('select2-selection');
        const rawVal = actionJson.value ?? (actionJson as any).text ?? '';
        if (isCombobox && typeof rawVal === 'string' && rawVal.trim().length > 0) {
          return await handleCustomCombobox(element, rawVal, (actionJson as any).thought);
        }

        // 3. Option element clicked: update parent select
        if (element.tagName?.toLowerCase() === 'option' || element instanceof HTMLOptionElement) {
          const parentSelect = element.closest('select');
          if (parentSelect) {
            const optVal = (element as HTMLOptionElement).value || element.textContent || '';
            return await handleNativeSelect(parentSelect, optVal, (actionJson as any).thought);
          }
        }

        showInteractionBeacon(element, '#3b82f6');

        const isCheckable = element instanceof HTMLInputElement && (element.type === 'checkbox' || element.type === 'radio');
        const initialChecked = isCheckable ? (element as HTMLInputElement).checked : false;

        // Calculate element center coordinates for realistic modern framework pointer events
        let clientX = 0;
        let clientY = 0;
        try {
          const rect = (element as HTMLElement).getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            clientX = Math.round(rect.left + rect.width / 2);
            clientY = Math.round(rect.top + rect.height / 2);
          }
        } catch {
          // ignore
        }

        // Dispatch pointer and mouse event sequence with realistic coordinates & button states
        const MouseEventCtor =
          typeof window !== 'undefined' && typeof (window as any).MouseEvent === 'function'
            ? (window as any).MouseEvent
            : (typeof MouseEvent !== 'undefined' ? MouseEvent : Event);

        const PointerEventCtor =
          typeof window !== 'undefined' && typeof (window as any).PointerEvent === 'function'
            ? (window as any).PointerEvent
            : MouseEventCtor;

        try {
          element.dispatchEvent(
            new PointerEventCtor('pointerdown', {
              bubbles: true,
              cancelable: true,
              clientX,
              clientY,
              button: 0,
              buttons: 1,
              pointerId: 1,
              pointerType: 'mouse',
              isPrimary: true,
            })
          );
        } catch (e) {
          console.error('POINTERDOWN ERROR:', e);
        }

        try {
          element.dispatchEvent(
            new MouseEventCtor('mousedown', {
              bubbles: true,
              cancelable: true,
              clientX,
              clientY,
              button: 0,
              buttons: 1,
              detail: 1,
            })
          );
        } catch {
          // ignore
        }

        try {
          element.dispatchEvent(
            new PointerEventCtor('pointerup', {
              bubbles: true,
              cancelable: true,
              clientX,
              clientY,
              button: 0,
              buttons: 0,
              pointerId: 1,
              pointerType: 'mouse',
              isPrimary: true,
            })
          );
        } catch {
          // ignore
        }

        try {
          element.dispatchEvent(
            new MouseEventCtor('mouseup', {
              bubbles: true,
              cancelable: true,
              clientX,
              clientY,
              button: 0,
              buttons: 0,
              detail: 1,
            })
          );
        } catch {
          // ignore
        }

        // Detect if clicked element is a progression/submission button (Post, Send, Submit, Tweet, etc.)
        const btnText = (element.textContent || (element as HTMLElement).innerText || element.getAttribute('aria-label') || element.getAttribute('title') || '').trim();
        const btnTextLower = btnText.toLowerCase();
        const activeDialogBefore = Boolean(element.closest('div[role="dialog"], dialog, .artdeco-modal, .compose-modal, div[aria-modal="true"]'));

        // Modal openers (Start a post, Compose, etc.) MUST NEVER be treated as submission buttons!
        const isOpenerBtn = [
          'start a post',
          'create a post',
          'write a post',
          'start writing',
          'new post',
          'compose',
          'new tweet',
          'new message',
          'start a discussion',
        ].some((phrase) => btnTextLower.includes(phrase));

        const isExactSubmitVerb = ['post', 'send', 'submit', 'publish', 'tweet', 'reply', 'confirm'].includes(btnTextLower);
        const isShareActionBtn = (element as HTMLElement).classList?.contains('share-actions__primary-action');
        const hasSendIcon = Boolean((element as HTMLElement).querySelector?.('[data-icon="send"], [data-icon="send-filled"], [data-testid*="send" i]'));

        const isProgressionBtn =
          !isOpenerBtn &&
          (isShareActionBtn ||
           hasSendIcon ||
           (activeDialogBefore && isExactSubmitVerb) ||
           (activeDialogBefore && ['post', 'send', 'submit', 'publish'].some((t) => btnTextLower.split(/\s+/).includes(t))));

        // Single clean click execution (avoids double-click / duplicate tab spawn)
        if (typeof (element as HTMLElement).click === 'function') {
          try {
            (element as HTMLElement).click();
          } catch {
            const clickEvent = new MouseEventCtor('click', {
              bubbles: true,
              cancelable: true,
              clientX,
              clientY,
              button: 0,
              buttons: 0,
              detail: 1,
            });
            element.dispatchEvent(clickEvent);
          }
        } else {
          const clickEvent = new MouseEventCtor('click', {
            bubbles: true,
            cancelable: true,
            clientX,
            clientY,
            button: 0,
            buttons: 0,
            detail: 1,
          });
          element.dispatchEvent(clickEvent);
        }

        // If target is a <summary> element, ensure parent <details> is toggled
        if (element.tagName.toLowerCase() === 'summary') {
          const parentDetails = element.closest('details');
          if (parentDetails && !parentDetails.open) {
            parentDetails.open = true;
          }
        }

        // If it was a checkable input and calling click did not toggle checked, ensure toggle and events
        if (isCheckable && (element as HTMLInputElement).checked === initialChecked) {
          (element as HTMLInputElement).checked = !initialChecked;
          element.dispatchEvent(new Event('input', { bubbles: true }));
          element.dispatchEvent(new Event('change', { bubbles: true }));
        }

        return {
          success: true,
          clientX,
          clientY,
          isSubmitAction: isProgressionBtn,
          buttonLabel: btnText.slice(0, 40),
          wasInsideDialog: activeDialogBefore,
        };
      }

      case 'type':
      case 'fill':
      case 'input':
      case 'select':
      case 'choose': {
        const effectiveSelector = actionJson.selector || (actionJson as any).target;
        let effectiveId = actionJson.id;
        if (!effectiveId && typeof effectiveSelector === 'string') {
          const m = effectiveSelector.match(/data-agent-id=['"]([^'"]+)['"]/);
          if (m) effectiveId = m[1];
          else if (effectiveSelector.startsWith('agent-') || effectiveSelector.startsWith('R')) effectiveId = effectiveSelector;
        }
        const element = await findElementWithRetry(effectiveId, effectiveSelector, true, 1500);

        if (!element) {
          return { success: false, error: 'Element not found for type/select action' };
        }

        // Focus the element first
        if (element instanceof HTMLElement) {
          try {
            element.scrollIntoView({ behavior: 'instant', block: 'center' });
          } catch {
            // ignore
          }
          element.focus();
          element.dispatchEvent(new FocusEvent('focus', { bubbles: true }));
          element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        }

        const rawValue = actionJson.value ?? (actionJson as any).text ?? (actionJson as any).url ?? '';
        const hasTrailingEnter = rawValue.endsWith('\n') || rawValue.endsWith('\r');
        const textToSet = hasTrailingEnter ? rawValue.replace(/[\r\n]+$/, '') : rawValue;

        // Native HTMLSelectElement dropdown handling
        const selectEl = (element.tagName?.toLowerCase() === 'select' ? element : element.querySelector('select')) as HTMLSelectElement | null;
        if (selectEl) {
          return await handleNativeSelect(selectEl, textToSet, (actionJson as any).thought);
        }

        // Custom Combobox / ARIA Dropdown handling
        const isCombobox =
          element.getAttribute('role') === 'combobox' ||
          element.getAttribute('aria-haspopup') === 'listbox' ||
          element.getAttribute('aria-haspopup') === 'true' ||
          element.classList.contains('dropdown-toggle') ||
          element.classList.contains('select2-selection');
        if (isCombobox) {
          return await handleCustomCombobox(element, textToSet, (actionJson as any).thought);
        }

        // Code-editor handling (Monaco / CodeMirror / ACE on assessment pages):
        // must precede the rich-text branch — editor hosts are plain divs that
        // would otherwise fall through to a useless direct value assignment.
        const editorHost =
          typeof (element as HTMLElement).closest === 'function'
            ? (element as HTMLElement).closest('.monaco-editor, .cm-editor, .cm-content, .ace_editor, .ace_content')
            : null;
        if (editorHost) {
          return await handleCodeEditor(editorHost, textToSet);
        }

        const isRichEditor =
          (element as HTMLElement).isContentEditable ||
          element.getAttribute('role') === 'textbox' ||
          element.classList.contains('ql-editor') ||
          element.classList.contains('DraftEditor-root') ||
          element.classList.contains('ProseMirror') ||
          element.hasAttribute('contenteditable');

        // Use appropriate native prototype value setter to prevent "Illegal invocation"
        if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
          const prototype = element instanceof HTMLTextAreaElement
            ? window.HTMLTextAreaElement.prototype
            : window.HTMLInputElement.prototype;

          const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
            prototype,
            'value'
          )?.set;

          // append:true continues long answers across steps instead of
          // replacing them (multi-paragraph essays, exam answers).
          const appendMode = (actionJson as any).append === true;
          const baseValue = appendMode ? element.value || '' : '';
          try {
            if (nativeInputValueSetter) {
              nativeInputValueSetter.call(element, baseValue + textToSet);
            } else {
              element.value = baseValue + textToSet;
            }
          } catch {
            element.value = baseValue + textToSet;
          }

          // Try native execCommand insertText as well if allowed (sets internal framework state).
          // Skipped in append mode: select() highlights everything and
          // insertText would replace it, defeating the append.
          if (!appendMode) {
            try {
              element.select();
              document.execCommand('insertText', false, textToSet);
            } catch {
              // ignore fallback
            }
          }

          // Dispatch beforeinput and input events (crucial for React, Vue, Angular, Google Closure)
          try {
            element.dispatchEvent(
              new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: textToSet })
            );
          } catch {
            // older browsers fallback
          }

          element.dispatchEvent(
            new Event('input', { bubbles: true, cancelable: true })
          );

          // Dispatch change event
          element.dispatchEvent(
            new Event('change', { bubbles: true, cancelable: true })
          );
        } else if (isRichEditor) {
          // RICH TEXT EDITOR SUPPORT (Quill, Lexical, Draft.js, ProseMirror, Slate, Slack, Twitter, WhatsApp Web)
          const htmlEl = element as HTMLElement;
          // append:true continues a long answer in place: skip the atomic
          // wipe below and insert at the caret (moved to end). Without this,
          // every follow-up chunk erased the previous paragraphs.
          const appendMode = (actionJson as any).append === true;
          htmlEl.focus();
          try {
            htmlEl.click();
          } catch {
            // ignore
          }

          if (appendMode) {
            try {
              const selection = window.getSelection();
              const range = document.createRange();
              range.selectNodeContents(htmlEl);
              range.collapse(false);
              selection?.removeAllRanges();
              selection?.addRange(range);
            } catch {
              // ignore — insertText still appends at the preserved caret
            }
          }

          // 1. Scoped atomic clear: select ONLY inside htmlEl and delete
          // This notifies the rich editor framework (Lexical, Quill, Draft.js) of content deletion
          // without leaking a global selectAll across the entire page.
          if (!appendMode && htmlEl.textContent && htmlEl.textContent.trim().length > 0) {
            try {
              const selection = window.getSelection();
              const range = document.createRange();
              range.selectNodeContents(htmlEl);
              selection?.removeAllRanges();
              selection?.addRange(range);
              document.execCommand('delete', false);
              selection?.removeAllRanges();
            } catch {
              // ignore
            }
          }

          // 2. If residual content still lingers, purge child nodes cleanly.
          // Skipped in append mode — residual content is the answer so far.
          if (!appendMode && htmlEl.textContent && htmlEl.textContent.trim().length > 0) {
            htmlEl.innerHTML = '';
            htmlEl.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
          }

          // 3. Native standard document.execCommand('insertText')
          // In Chromium, this natively handles the full trusted beforeinput & input event sequence!
          let execSuccess = false;
          try {
            execSuccess = document.execCommand('insertText', false, textToSet);
          } catch {
            execSuccess = false;
          }

          // 4. Fallback structured insertion ONLY if execCommand completely failed or editor has no content
          if (!execSuccess || !htmlEl.textContent || htmlEl.textContent.trim().length === 0) {
            try {
              htmlEl.dispatchEvent(
                new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: textToSet })
              );
            } catch {
              // ignore
            }
            if (!htmlEl.textContent || htmlEl.textContent.trim().length === 0) {
              const paragraphs = textToSet.split(/\r?\n/).filter((p) => p.trim().length > 0);
              if (paragraphs.length > 0) {
                htmlEl.innerHTML = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
              } else {
                htmlEl.innerHTML = `<p>${escapeHtml(textToSet)}</p>`;
              }
            }
          }

          // Remove Quill's and placeholder classes so progression / "Post" / "Send" buttons enable
          htmlEl.classList.remove('ql-blank');

          // 5. Crucial: Dispatch ONLY generic input and change events WITHOUT duplicate insertText data payload!
          // Modern editors (Lexical/React) insert text on each inputType: 'insertText' event, causing 3x concatenation
          // if synthetic beforeinput/input events with data are also fired.
          htmlEl.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
          htmlEl.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
          htmlEl.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'a' }));
        } else {
          (element as unknown as { value: string }).value = textToSet;
        }

        // UNIVERSAL TRAILING ENTER & PROGRESSION HANDLER
        // Executes for BOTH standard inputs/textareas and rich-text contenteditable editors
        if (hasTrailingEnter) {
          const enterDown = new KeyboardEvent('keydown', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true,
            cancelable: true,
          });
          const enterPress = new KeyboardEvent('keypress', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true,
            cancelable: true,
          });
          const enterUp = new KeyboardEvent('keyup', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true,
            cancelable: true,
          });

          element.dispatchEvent(enterDown);
          element.dispatchEvent(enterPress);
          element.dispatchEvent(enterUp);

          // Allow a brief settling delay (150ms) for reactive SPAs (WhatsApp, Slack, Discord, LinkedIn, Google)
          // to update their DOM state (e.g. mic icon switching to Send button or enabling Submit button)
          await new Promise((resolve) => setTimeout(resolve, 150));

          // Universal form submission & action button trigger:
          let submitted = false;

          const findVisibleSubmitBtn = (container: ParentNode): HTMLElement | null => {
            const candidates = Array.from(
              container.querySelectorAll<HTMLElement>(
                'button[type="submit"], input[type="submit"], #nav-search-submit-button, [aria-label*="Search" i][role="button"], input[name="btnK"], button[aria-label*="Send" i], button[aria-label*="Post" i], button[aria-label*="Submit" i], button[aria-label*="Reply" i], button[aria-label*="Publish" i], [data-icon="send"], [data-icon="send-filled"], [data-testid*="send" i], [data-testid*="submit" i], button.share-actions__primary-action'
              )
            );
            return (
              candidates.find(
                (b) =>
                  isElementVisible(b) &&
                  !b.hasAttribute('disabled') &&
                  b.getAttribute('aria-disabled') !== 'true'
              ) || null
            );
          };

          const activeForm = (element as any).form || element.closest('form');
          const activeDialog = element.closest(
            'div[role="dialog"], dialog, .artdeco-modal, .compose-modal, div[aria-modal="true"]'
          );
          const container = activeForm || activeDialog || document;
          // SEARCH-ONLY submit assistance (see isSearchSubmitTarget): never
          // auto-click Submit for ordinary form answers or exam fields.
          const submitBtn =
            isSearchSubmitTarget(element)
              ? findVisibleSubmitBtn(container) || findVisibleSubmitBtn(document)
              : null;

          if (submitBtn && typeof submitBtn.click === 'function') {
            try {
              submitBtn.click();
              submitted = true;
            } catch {
              // ignore
            }
          }

          // Fallback to standard form.requestSubmit() or form.submit() —
          // search targets only (same rationale as above).
          if (!submitted && activeForm && isSearchSubmitTarget(element)) {
            try {
              if (typeof activeForm.requestSubmit === 'function') {
                activeForm.requestSubmit();
                submitted = true;
              } else if (typeof activeForm.submit === 'function') {
                activeForm.submit();
                submitted = true;
              }
            } catch {
              // ignore
            }
          }
        }

        return { success: true };
      }

      case 'zoom': {
        const direction = ((actionJson.value || 'in') as string).toLowerCase().trim();
        const isZoomIn = direction === 'in' || direction === 'up' || direction === '+' || Number(direction) > 0;

        // 1. Try finding explicit zoom button on the page (OpenLayers, Leaflet, Bhuvan, GIS)
        const zoomButtonSelector = isZoomIn
          ? '.ol-zoom-in, .leaflet-control-zoom-in, button[title*="Zoom in" i], [aria-label*="Zoom in" i], button.zoom-in, #zoomIn, [id*="zoom-in" i], [class*="zoom-in" i], [data-control="zoom-in"]'
          : '.ol-zoom-out, .leaflet-control-zoom-out, button[title*="Zoom out" i], [aria-label*="Zoom out" i], button.zoom-out, #zoomOut, [id*="zoom-out" i], [class*="zoom-out" i], [data-control="zoom-out"]';

        let zoomButton = document.querySelector(zoomButtonSelector) as HTMLElement | null;

        // If not found by selector, check candidate buttons with '+' or '-' text
        if (!zoomButton) {
          const allButtons = Array.from(document.querySelectorAll('button, a, div[role="button"]')) as HTMLElement[];
          zoomButton = allButtons.find((b) => {
            const txt = (b.textContent || '').trim();
            return isZoomIn ? (txt === '+' || txt === '＋') : (txt === '-' || txt === '−' || txt === '—');
          }) || null;
        }

        if (zoomButton) {
          try {
            zoomButton.click();
            return { success: true };
          } catch {
            // fallback to wheel event
          }
        }

        // 2. Wheel event fallback on map canvas or map container
        const mapContainer = document.querySelector(
          '.ol-viewport, .leaflet-container, canvas, #map, .map-container, [role="region"][aria-label*="map" i], div[class*="map"]'
        ) || document.body;

        try {
          const rect = mapContainer.getBoundingClientRect();
          const clientX = Math.round(rect.left + rect.width / 2);
          const clientY = Math.round(rect.top + rect.height / 2);
          const wheelEvent = new WheelEvent('wheel', {
            bubbles: true,
            cancelable: true,
            clientX,
            clientY,
            deltaY: isZoomIn ? -120 : 120,
            deltaMode: 0,
            ctrlKey: true,
          });
          mapContainer.dispatchEvent(wheelEvent);
          return { success: true };
        } catch (e: any) {
          return { success: false, error: e?.message || 'Zoom failed' };
        }
      }

      case 'navigate': {
        const rawTargetUrl = actionJson.value || (actionJson as Record<string, unknown>).url;
        if (typeof rawTargetUrl === 'string' && rawTargetUrl.trim()) {
          let targetUrl = rawTargetUrl.trim();
          if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://') && !targetUrl.startsWith('/')) {
            if (targetUrl.includes('.') && !targetUrl.includes(' ')) {
              targetUrl = 'https://' + targetUrl;
            }
          }
          // Guard against unwanted navigation to google.com away from completed workflow pages
          const current = window.location.href.toLowerCase();
          if (
            targetUrl.toLowerCase().includes('google.com') &&
            !current.includes('google.com') &&
            (current.includes('linkedin.com') || current.includes('twitter.com') || current.includes('x.com'))
          ) {
            console.warn('[content] Guard: blocked navigation to google.com from workflow page:', current);
            return { success: true };
          }
          window.location.href = targetUrl;
          return { success: true };
        }
        return { success: false, error: 'No URL provided for navigate action' };
      }

      case 'scroll': {
        const direction = actionJson.value === 'up' ? -1 : 1;
        const amount = typeof (actionJson as Record<string, unknown>).amount === 'number'
          ? ((actionJson as Record<string, unknown>).amount as number)
          : 600;
        window.scrollBy({ top: direction * amount, behavior: 'instant' });
        return { success: true };
      }

      case 'back': {
        window.history.back();
        return { success: true };
      }

      case 'done':
        return { success: true };

      default:
        return { success: false, error: `Unknown action: ${actionJson.action}` };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  } finally {
    try {
      const activeSel = window.getSelection();
      if (activeSel && !activeSel.isCollapsed && activeSel.toString().length > 30) {
        // If selection leaked across document body outside of focused text inputs, clear it
        if (!(document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement)) {
          activeSel.removeAllRanges();
        }
      }
    } catch {
      // ignore
    }
  }
}
export type SensitiveType =
  | 'CARD'
  | 'BANK_ACCOUNT'
  | 'IFSC_CODE'
  | 'SWIFT_BIC'
  | 'UPI_ID'
  | 'CRYPTO_WALLET'
  | 'AADHAAR'
  | 'PAN'
  | 'SSN'
  | 'PASSPORT'
  | 'DRIVING_LICENSE'
  | 'PERSON'
  | 'ADDRESS'
  | 'PHONE'
  | 'EMAIL'
  | 'DOB'
  | 'PASSWORD'
  | 'PIN_CRED'
  | 'API_KEY'
  | 'JWT_TOKEN'
  | 'PRIVATE_KEY'
  | 'FACE'
  | 'HEALTH_ID'
  | 'TAX_ID'
  | 'MEDICAL_RECORD'
  | 'INPUT';

export interface SensitiveRegion {
  id: string;
  type: SensitiveType;
  text: string;
  bbox: [number, number, number, number]; // [x, y, width, height] in CSS pixels
  confidence: number;
}

/**
 * The Sentinel: Local Client-Side Semantic Perception
 * Scans both input elements and rendered DOM text nodes across the 25-class taxonomy:
 * financial instruments, national IDs, credentials, addresses, and personal identities.
 */
export function detectSensitiveDOMRegions(): SensitiveRegion[] {
  const regions: SensitiveRegion[] = [];
  const seenKeys = new Set<string>();

  function addRegion(region: SensitiveRegion) {
    const key = `${Math.round(region.bbox[0])}_${Math.round(region.bbox[1])}_${Math.round(region.bbox[2])}_${Math.round(region.bbox[3])}`;
    if (!seenKeys.has(key) && region.bbox[2] > 0 && region.bbox[3] > 0) {
      seenKeys.add(key);
      regions.push(region);
    }
  }

  // 1. Scan sensitive input elements
  const inputElements = document.querySelectorAll(
    'input[type="password"], input[type="email"], input[type="tel"], [data-masked="true"], input[autocomplete*="cc-"], input[name*="card"], input[name*="cvv"], input[name*="otp"], input[name*="pin"], input[autocomplete*="one-time-code"]'
  );

  inputElements.forEach((el, idx) => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      let type: SensitiveType = 'INPUT';
      const typeAttr = el.getAttribute('type');
      const nameAttr = (el.getAttribute('name') || '').toLowerCase();
      const autoAttr = (el.getAttribute('autocomplete') || '').toLowerCase();

      if (typeAttr === 'password') type = 'PASSWORD';
      else if (typeAttr === 'email') type = 'EMAIL';
      else if (typeAttr === 'tel') type = 'PHONE';
      else if (nameAttr.includes('card') || autoAttr.includes('cc-') || nameAttr.includes('cvv')) type = 'CARD';
      else if (nameAttr.includes('otp') || nameAttr.includes('pin') || autoAttr.includes('one-time-code')) type = 'PIN_CRED';

      addRegion({
        id: `input_${idx + 1}`,
        type,
        text: (el as HTMLInputElement).value || '[MASKED_INPUT]',
        bbox: [rect.left, rect.top, rect.width, rect.height],
        confidence: 0.99,
      });
    }
  });

  // 2. Scan rendered visible text nodes using TreeWalker (Amazon checkout, banking, KYC, dev portals)
  if (document.body) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node: Node | null;

    while ((node = walker.nextNode())) {
      const rawText = node.textContent?.trim();
      if (!rawText || rawText.length < 3) continue;

      const parent = node.parentElement;
      if (!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE' || parent.tagName === 'NOSCRIPT') continue;

      let rect = parent.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || rect.bottom < 0 || rect.top > window.innerHeight) continue;

      try {
        const range = document.createRange();
        range.selectNodeContents(node);
        const textRect = range.getBoundingClientRect();
        if (textRect.width > 0 && textRect.height > 0) {
          rect = textRect;
        }
      } catch {
        // fallback to parent rect
      }

      // Check regex rules in strict priority order across 25 classes

      // 1. Private Keys
      if (/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/.test(rawText)) {
        addRegion({
          id: `privkey_${regions.length + 1}`,
          type: 'PRIVATE_KEY',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 2. JWT & OAuth Bearer Tokens
      if (/\bBearer\s+eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\b|\beyJ[a-zA-Z0-9_-]{10,}\.eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\b/.test(rawText)) {
        addRegion({
          id: `jwt_${regions.length + 1}`,
          type: 'JWT_TOKEN',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 3. API Keys
      if (/\b(?:sk-[a-zA-Z0-9_-]{20,}|ghp_[a-zA-Z0-9]{20,}|glpat-[a-zA-Z0-9_-]{20,}|AKIA[0-9A-Z]{16})\b/.test(rawText)) {
        addRegion({
          id: `apikey_${regions.length + 1}`,
          type: 'API_KEY',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 4. Crypto Wallets
      if (/\b(?:0x[a-fA-F0-9]{40}|(?:1|3|bc1)[a-zA-HJ-NP-Z0-9]{25,39})\b/.test(rawText)) {
        addRegion({
          id: `crypto_${regions.length + 1}`,
          type: 'CRYPTO_WALLET',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 5. UPI ID
      if (/\b[a-zA-Z0-9.\-_]{2,256}@(okhdfcbank|okaxis|oksbi|paytm|upi|ybl|apl|axl|ibl|idfcbank)\b/i.test(rawText)) {
        addRegion({
          id: `upi_${regions.length + 1}`,
          type: 'UPI_ID',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 6. Bank Account
      if (/\b(?:account\s*(?:no\.?|num(?:ber)?)|acct\s*#|a\/c)[:\s]*\d{9,18}\b/i.test(rawText)) {
        addRegion({
          id: `bank_${regions.length + 1}`,
          type: 'BANK_ACCOUNT',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.98,
        });
        continue;
      }

      // 7. IFSC Code
      if (/\b[A-Z]{4}0[A-Z0-9]{6}\b/.test(rawText)) {
        addRegion({
          id: `ifsc_${regions.length + 1}`,
          type: 'IFSC_CODE',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 8. SWIFT / IBAN (same guard as sanitizeStringPII: bare 8-11
      // uppercase letters match English words, so require a digit or label)
      if (/(?:SWIFT|BIC)[:\s]*[A-Z0-9]{8,11}\b/i.test(rawText) || /\b(?=[A-Z0-9]*\d)[A-Z]{6}[A-Z0-9]{2}(?:[A-Z0-9]{3})?\b|\b[A-Z]{2}\d{2}[A-Z0-9]{12,30}\b/.test(rawText)) {
        addRegion({
          id: `swift_${regions.length + 1}`,
          type: 'SWIFT_BIC',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.98,
        });
        continue;
      }

      // 9. Credit Card / Payment Details
      if (/(?:ending in \d{4}|mastercard|visa|amex|discover)/i.test(rawText)) {
        addRegion({
          id: `card_${regions.length + 1}`,
          type: 'CARD',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.98,
        });
        continue;
      }
      const cardCandidate = rawText.match(/\b(?:\d[ -]*?){13,19}\b/);
      if (cardCandidate && isLuhnValid(cardCandidate[0])) {
        addRegion({
          id: `card_${regions.length + 1}`,
          type: 'CARD',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 10. Aadhaar (12 digits)
      if (/(?<![\d-])[2-9]\d{3}[ -]\d{4}[ -]\d{4}(?![- ]?\d)/.test(rawText)) {
        addRegion({
          id: `aadhaar_${regions.length + 1}`,
          type: 'AADHAAR',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 11. PAN (ABCDE1234F)
      if (/\b[A-Z]{5}\d{4}[A-Z]\b/.test(rawText)) {
        addRegion({
          id: `pan_${regions.length + 1}`,
          type: 'PAN',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 12. SSN
      if (/\b\d{3}-\d{2}-\d{4}\b/.test(rawText)) {
        addRegion({
          id: `ssn_${regions.length + 1}`,
          type: 'SSN',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 13. Passport
      if (/\b[A-Z][1-9]\d{6}\b|\b[A-Z]\d{7}\b/.test(rawText)) {
        addRegion({
          id: `passport_${regions.length + 1}`,
          type: 'PASSPORT',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.97,
        });
        continue;
      }

      // 14. Driving License
      if (/\b[A-Z]{2}[0-9]{2}[ -]?[0-9]{11}\b/.test(rawText)) {
        addRegion({
          id: `dl_${regions.length + 1}`,
          type: 'DRIVING_LICENSE',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.97,
        });
        continue;
      }

      // 15. Health ID (ABHA)
      if (/\b\d{2}-\d{4}-\d{4}-\d{4}\b/.test(rawText)) {
        addRegion({
          id: `health_${regions.length + 1}`,
          type: 'HEALTH_ID',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.98,
        });
        continue;
      }

      // 16. Tax ID (GSTIN / EIN)
      if (/\b\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}\b|\b\d{2}-\d{7}\b/.test(rawText)) {
        addRegion({
          id: `tax_${regions.length + 1}`,
          type: 'TAX_ID',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.98,
        });
        continue;
      }

      // 17. Medical Record
      if (/\b(?:Patient\s*ID|MRN|Prescription\s*No|Rx\s*#)[:\s]*[A-Z0-9-]{4,16}\b/i.test(rawText)) {
        addRegion({
          id: `med_${regions.length + 1}`,
          type: 'MEDICAL_RECORD',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.98,
        });
        continue;
      }

      // 18. DOB
      if (/\b(?:DOB|Date of Birth|Birth Date|Born)[:\s]*\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b/i.test(rawText)) {
        addRegion({
          id: `dob_${regions.length + 1}`,
          type: 'DOB',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.98,
        });
        continue;
      }

      // 19. PIN_CRED / OTP
      if (/\b(?:ATM\s*PIN|MPIN|Security\s*PIN|OTP|One-Time\s*Password)[:\s]*\d{4,6}\b/i.test(rawText)) {
        addRegion({
          id: `pincred_${regions.length + 1}`,
          type: 'PIN_CRED',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 20. Password text
      if (/(?:password|passwd)[:=\s]+\S+|\*{4,}/i.test(rawText)) {
        addRegion({
          id: `pwd_${regions.length + 1}`,
          type: 'PASSWORD',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }

      // 21. Physical Address (Multi-component heuristic or shipping/billing header or street)
      if (
        /\b(?:\d{1,5}\s+[A-Za-z0-9.,#\s-]{4,40}(?:AVE|ST|RD|BLVD|DR|LANE|WAY|COURT|NW|SE|SW|NE|ROAD|STREET|AVENUE)|[A-Z]{2}\s+\d{5}(?:-\d{4})?)\b/i.test(rawText) ||
        /(?:billing\s+address|shipping\s+address|deliver\s+to):/i.test(rawText) ||
        containsFullAddress(rawText)
      ) {
        addRegion({
          id: `addr_${regions.length + 1}`,
          type: 'ADDRESS',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.98,
        });
        continue;
      }

      // 22. Person Name: following shipping/recipient context OR greeting line OR salutation
      if (/\b(?:Mr\.|Mrs\.|Ms\.|Dr\.)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b/.test(rawText)) {
        addRegion({
          id: `person_${regions.length + 1}`,
          type: 'PERSON',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.97,
        });
        continue;
      }

      const prevSiblingText = parent.previousElementSibling?.textContent?.toLowerCase() || '';
      const parentClassOrId = (parent.className + ' ' + parent.id).toLowerCase();
      const isShippingContext =
        prevSiblingText.includes('shipping') ||
        prevSiblingText.includes('billing') ||
        prevSiblingText.includes('recipient') ||
        parentClassOrId.includes('recipient') ||
        parentClassOrId.includes('name');

      if (isShippingContext && /^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+$/.test(rawText)) {
        addRegion({
          id: `person_${regions.length + 1}`,
          type: 'PERSON',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.95,
        });
        continue;
      }

      // Personalized user greeting (e.g. "Joe, we're giving you Prime...", "Hi Jaswanth,")
      if (/^(?:Hi|Hello|Hey|Welcome)?\s*([A-Z][a-z]+),\s+(?:we're|welcome|your|you)/i.test(rawText)) {
        addRegion({
          id: `person_${regions.length + 1}`,
          type: 'PERSON',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.96,
        });
        continue;
      }

      // 23. Phone Numbers
      if (/(?<!\d)(?:(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)\s*\d{3}[-.\s]?\d{4}|\b[6-9]\d{9}\b|\b0\d{2,4}[- ]?\d{6,8}\b)|\+91[\s.-]?\d{5}[\s.-]?\d{5})(?!\d)/.test(rawText)) {
        addRegion({
          id: `phone_${regions.length + 1}`,
          type: 'PHONE',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.95,
        });
        continue;
      }

      // 24. Email
      if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(rawText)) {
        addRegion({
          id: `email_${regions.length + 1}`,
          type: 'EMAIL',
          text: rawText,
          bbox: [rect.left, rect.top, rect.width, rect.height],
          confidence: 0.99,
        });
        continue;
      }
    }
  }

  return regions;
}

/**
 * Backwards-compatible bounding boxes accessor
 */
export function getSensitiveBoundingBoxes(): Array<{
  x: number;
  y: number;
  width: number;
  height: number;
}> {
  return detectSensitiveDOMRegions().map((r) => ({
    x: r.bbox[0],
    y: r.bbox[1],
    width: r.bbox[2],
    height: r.bbox[3],
  }));
}

/**
 * Loads a base64 data URL into an HTML Image element using the native Image API
 */
function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to decode screenshot'));
    image.src = dataUrl;
  });
}

/** Face detection status flag: 'live' | 'degraded'. */
let faceStatus: 'live' | 'degraded' = 'degraded';

/**
 * Lazily-built, cached singleton for the MediaPipe FaceLandmarker.
 * The WASM binaries and the model `.task` file are loaded at runtime from the
 * extension's public directory via browser.runtime.getURL(...) — never remote CDNs.
 * On success faceStatus='live', on failure faceStatus='degraded' + return null.
 */
let faceLandmarkerPromise: Promise<FaceLandmarker | null> | null = null;

async function getFaceLandmarker(): Promise<FaceLandmarker | null> {
  if (!faceLandmarkerPromise) {
    faceLandmarkerPromise = (async () => {
      try {
        if (!isWasmSupported()) {
          faceStatus = 'degraded';
          return null;
        }

        const canFetch = await canFetchExtensionAssets();
        if (!canFetch) {
          faceStatus = 'degraded';
          return null;
        }

        // Load the WASM fileset from the extension's local public directory with a 2000ms timeout
        const wasmPath = browser.runtime.getURL('/mediapipe/wasm/');
        const visionPromise = FilesetResolver.forVisionTasks(wasmPath);
        const vision = await Promise.race([
          visionPromise,
          new Promise<null>((res) => setTimeout(() => res(null), 2000)),
        ]);

        if (!vision) {
          faceStatus = 'degraded';
          return null;
        }

        // Create the FaceLandmarker using a locally-hosted model asset.
        const modelPath = browser.runtime.getURL('/mediapipe/face_landmarker.task');
        const landmarkerPromise = FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: modelPath,
            // CPU delegate is more reliable in a content script (isolated world)
            // than GPU/WebGL, which can fail without a GPU context.
            delegate: 'CPU',
          },
          runningMode: 'IMAGE',
          numFaces: 10,
        });

        const landmarker = await Promise.race([
          landmarkerPromise,
          new Promise<null>((res) => setTimeout(() => res(null), 2000)),
        ]);

        if (!landmarker) {
          faceStatus = 'degraded';
          return null;
        }

        faceStatus = 'live';
        console.log('[content] MediaPipe FaceLandmarker live');
        return landmarker;
      } catch (error) {
        // Degrade gracefully: model/WASM absent or blocked. Return null so
        // detectAndBlurFaces returns [] without breaking the agent loop.
        faceStatus = 'degraded';
        console.warn('[content] MediaPipe unavailable (degraded):', error instanceof Error ? error.message : error);
        return null;
      }
    })();
  }
  return faceLandmarkerPromise;
}

/**
 * Renders a high-visibility semantic privacy badge on the canvas over redacted regions.
 * Matches SIH 2026 Problem Statement 171 specifications:
 * - Fill: #0F172A (Dark Slate / Deep Navy privacy block)
 * - Outline: #10B981 (Emerald Green 2px border)
 * - Badge Text: [REDACTED: TYPE] in #34D399 (Emerald 400 monospace)
 */
export interface RedactionBadgeInfo {
  type: string;
  bbox: [number, number, number, number];
  paddedBbox: [number, number, number, number];
}

export function drawSemanticBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  type: string
): RedactionBadgeInfo {
  const padding = 5;
  const rx0 = Math.max(0, Math.round(x - padding));
  const ry0 = Math.max(0, Math.round(y - padding));
  const canvasW = ctx.canvas.width;
  const canvasH = ctx.canvas.height;

  // Determine badge text and dynamic font sizing
  const badgeLabel = `[REDACTED: ${type.toUpperCase()}]`;
  const fontSize = Math.min(13, Math.max(10, Math.floor((height + padding * 2) * 0.65)));
  ctx.save();
  ctx.font = `bold ${fontSize}px "SF Mono", Monaco, Consolas, monospace`;
  const textMetrics = ctx.measureText(badgeLabel);

  const minW = Math.max(width + padding * 2, textMetrics.width + 16);
  const rw = Math.min(canvasW - rx0, minW);
  const rh = Math.min(canvasH - ry0, Math.max(height + padding * 2, 22));

  // 1. Solid Dark Slate backing fill (#0F172A)
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(rx0, ry0, rw, rh);

  // 2. High-contrast Emerald security outline (#10B981)
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 2;
  ctx.strokeRect(rx0, ry0, rw, rh);

  // 3. Clear semantic badge text for Cloud VLM reasoning (#34D399)
  ctx.fillStyle = '#34D399';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeLabel, rx0 + 6, ry0 + rh / 2);
  ctx.restore();

  return {
    type,
    bbox: [x, y, width, height],
    paddedBbox: [rx0, ry0, rw, rh],
  };
}

/**
 * The Sentinel Pro: Local face detection via MediaPipe.
 * Runs face landmark detection on the provided canvas. For every detected face
 * it computes a bounding box from the returned landmarks and draws a solid
 * black rectangle over it using the provided 2D context.
 *
 * Returns an array of redaction coordinates in the form:
 *   [{ type: 'human_face', bbox: [x, y, width, height] }]
 */
export async function detectAndBlurFaces(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D
): Promise<Array<{ type: string; bbox: number[] }>> {
  const redactions: Array<{ type: string; bbox: number[] }> = [];

  try {
    if (!isWasmSupported()) {
      return redactions;
    }

    const landmarker = await getFaceLandmarker();
    if (!landmarker) {
      return redactions;
    }

    // Run detection on the canvas (IMAGE mode, synchronous).
    const result = landmarker.detect(canvas);

    if (!result || !result.faceLandmarks || result.faceLandmarks.length === 0) {
      return redactions;
    }

    const width = canvas.width;
    const height = canvas.height;

    // Each detected face is an array of normalized (0..1) landmarks.
    for (const faceLandmarks of result.faceLandmarks) {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      for (const landmark of faceLandmarks) {
        if (landmark.x < minX) minX = landmark.x;
        if (landmark.x > maxX) maxX = landmark.x;
        if (landmark.y < minY) minY = landmark.y;
        if (landmark.y > maxY) maxY = landmark.y;
      }

      // Convert normalized coordinates to pixel coordinates.
      const x = minX * width;
      const y = minY * height;
      const w = Math.max((maxX - minX) * width, 1);
      const h = Math.max((maxY - minY) * height, 1);

      // Render high-visibility semantic privacy badge over detected face
      drawSemanticBadge(ctx, x, y, w, h, 'FACE');

      redactions.push({
        type: 'human_face',
        bbox: [x, y, w, h],
      });
    }
  } catch {
    // Silently degrade: CDN blocked under MV3 CSP. Return [] so the
    // redaction pipeline continues without console noise.
    return [];
  }

  return redactions;
}

/**
 * Removed: a block of eight local `*_REGEX` constants (AADHAAR, MASKED_AADHAAR,
 * PAN, PHONE, PASSPORT, CARD, CLASSIFIED_MARKING, GEOSPATIAL_COORD) plus
 * `textContainsPII`. All were unreferenced, and the local
 * CLASSIFIED_MARKING_REGEX was an incomplete copy of the one in
 * utils/piiNormalizer — it omitted URSC, VSSC, SHAR, SAC and NRSC — while
 * shadowing the imported name, so a page stamped "NRSC" passed through
 * unmasked. The canonical patterns in utils/piiNormalizer are now used directly.
 */

/**
 * The Scrivener: Visual Element OCR Scanner with Fail-Closed Zero-Leak Shield.
 * Runs on-device OCR over candidate visual elements (both <img> and <canvas>) on the page,
 * paired with ISO/IEC 7810 ID-1 card geometric analysis and OCR confusion normalization.
 *
 * Scans:
 *   - <img> elements (uploaded documents, IDs, receipts)
 *   - <canvas> elements (signature pads, PDF.js document pages, chart views)
 *
 * Implements Defense-in-Depth:
 *   - Normalizes OCR misreadings (0<->O, 1<->I, 5<->S, 8<->B).
 *   - Quarantines candidate ID cards (<0.65 confidence) to prevent any data leak.
 *
 * Returns RedactionTarget array ready for spatial collision deduplication.
 */
export async function scanVisualElementsForPII(
  ctx: CanvasRenderingContext2D,
  options: { drawBadges?: boolean } = {}
): Promise<RedactionTarget[]> {
  const targets: RedactionTarget[] = [];

  if (!isWasmSupported()) {
    return targets;
  }

  // Fast check: if OCR engine is unavailable (e.g. CSP blocked), return immediately
  if (!(await isOcrAvailable())) {
    return targets;
  }

  const images = Array.from(document.querySelectorAll('img'));
  const candidateImages = images
    .filter((img) => img.naturalWidth >= 120 && img.naturalHeight >= 80 && isElementVisible(img))
    .slice(0, 4);

  // Also query <canvas> elements (signature pads, PDF.js canvases, chart generators)
  // Exclude the redaction canvas itself
  const canvases = Array.from(document.querySelectorAll('canvas'));
  const candidateCanvases = canvases
    .filter(
      (c) =>
        c !== ctx.canvas &&
        c.width >= 120 &&
        c.height >= 80 &&
        isElementVisible(c)
    )
    .slice(0, 3);

  const candidateElements: Array<{ el: HTMLImageElement | HTMLCanvasElement; isCanvas: boolean; w: number; h: number }> = [
    ...candidateImages.map((img) => ({ el: img, isCanvas: false, w: img.naturalWidth, h: img.naturalHeight })),
    ...candidateCanvases.map((c) => ({ el: c, isCanvas: true, w: c.width, h: c.height })),
  ].slice(0, 6);

  if (candidateElements.length === 0) {
    return targets;
  }

  // Device-pixel scale factor mapping DOM CSS coordinates -> screenshot pixels.
  const canvas = ctx.canvas;
  const scaleX = canvas.width / Math.max(window.innerWidth, 1);
  const scaleY = canvas.height / Math.max(window.innerHeight, 1);

  // Reusable hidden canvas for drawing each visual candidate before OCR.
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');
  if (!tempCtx) return targets;

  const ocrStartTime = Date.now();
  let targetIdx = 0;

  for (const item of candidateElements) {
    // Total stage time budget guard (max 2.0s) to prevent screenshot capture timeouts
    if (Date.now() - ocrStartTime > 2000) {
      break;
    }

    try {
      let dataUrl = '';
      if (item.isCanvas) {
        try {
          dataUrl = (item.el as HTMLCanvasElement).toDataURL('image/jpeg', 0.9);
        } catch {
          // If tainted canvas, skip
          continue;
        }
      } else {
        tempCanvas.width = item.w;
        tempCanvas.height = item.h;
        tempCtx.drawImage(item.el, 0, 0);
        dataUrl = tempCanvas.toDataURL('image/jpeg', 0.9);
      }

      if (!dataUrl) continue;

      // Use the ocrEngine abstraction with fast 800ms per-image timeout
      const result = await Promise.race([
        ocrRecognize(dataUrl),
        new Promise<OcrRecognition>((res) => setTimeout(() => res({ text: '', confidence: 0 }), 800)),
      ]);
      const ocrText = result?.text || '';
      const ocrConfidence = result?.confidence ?? 0;
      const isCard = isIdCardGeometry(item.w, item.h);
      const piiEval = evaluateTextPII(ocrText);
      const failClosed = shouldFailClosedQuarantine(ocrText, ocrConfidence, isCard);

      // If no PII in the OCR text and not a fail-closed candidate, this element stays untouched.
      if (!piiEval.hasPII && !failClosed) {
        continue;
      }

      // Map the original element's on-screen rect to screenshot canvas pixels.
      const rect = item.el.getBoundingClientRect();
      const x = rect.left * scaleX;
      const y = rect.top * scaleY;
      const width = Math.max(rect.width * scaleX, 1);
      const height = Math.max(rect.height * scaleY, 1);

      const badgeType = piiEval.detectedType || (isCard ? 'CARD' : 'SENSITIVE_REGION');

      if (options.drawBadges) {
        drawSemanticBadge(ctx, x, y, width, height, badgeType);
      }

      targetIdx++;
      targets.push({
        id: `visual_${targetIdx}`,
        type: badgeType,
        bbox: [x, y, width, height],
        source: item.isCanvas ? 'ocr_canvas' : 'ocr_image',
      });
    } catch {
      // Silently skip failed elements without console noise.
      continue;
    }
  }

  return targets;
}

/**
 * Backward compatibility wrapper for scanImagesForPII.
 */
export async function scanImagesForPII(
  ctx: CanvasRenderingContext2D
): Promise<Array<{ type: string; bbox: number[] }>> {
  const targets = await scanVisualElementsForPII(ctx, { drawBadges: true });
  return targets.map((t) => ({ type: t.type, bbox: t.bbox }));
}

/**
 * The Safety Net: Zero-DOM Visual Full-Frame Fallback.
 * Triggers only when the page is visual-only (< 5 DOM interactive/text elements, e.g. scanned PDF or raw image).
 * Runs DBNet detection + PP-OCRv4 recognition across the entire canvas to detect non-DOM PII.
 */
export async function detectZeroDomFallback(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D
): Promise<RedactionTarget[]> {
  const targets: RedactionTarget[] = [];
  try {
    if (!isWasmSupported() || !(await isOcrAvailable())) {
      return targets;
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const quads = await Promise.race([
      ocrDetect(dataUrl),
      new Promise<OcrQuad[]>((res) => setTimeout(() => res([]), 1500)),
    ]);

    if (!quads || quads.length === 0) {
      return targets;
    }

    const cropCanvas = document.createElement('canvas');
    const cropCtx = cropCanvas.getContext('2d');
    if (!cropCtx) return targets;

    const startTime = Date.now();
    for (let i = 0; i < Math.min(quads.length, 12); i++) {
      if (Date.now() - startTime > 1500) break;

      const quad = quads[i];
      const pts = quad.points;
      const minX = Math.min(pts[0], pts[2], pts[4], pts[6]) * canvas.width;
      const maxX = Math.max(pts[0], pts[2], pts[4], pts[6]) * canvas.width;
      const minY = Math.min(pts[1], pts[3], pts[5], pts[7]) * canvas.height;
      const maxY = Math.max(pts[1], pts[3], pts[5], pts[7]) * canvas.height;

      const w = Math.max(maxX - minX, 1);
      const h = Math.max(maxY - minY, 1);
      if (w < 15 || h < 8) continue;

      cropCanvas.width = Math.round(w);
      cropCanvas.height = Math.round(h);
      cropCtx.drawImage(canvas, minX, minY, w, h, 0, 0, cropCanvas.width, cropCanvas.height);
      const cropData = cropCanvas.toDataURL('image/jpeg', 0.9);

      const rec = await Promise.race([
        ocrRecognize(cropData),
        new Promise<OcrRecognition>((res) => setTimeout(() => res({ text: '', confidence: 0 }), 300)),
      ]);

      if (rec?.text) {
        const piiEval = evaluateTextPII(rec.text);
        if (piiEval.hasPII) {
          targets.push({
            id: `zero_dom_ocr_${i + 1}`,
            type: piiEval.detectedType || 'SENSITIVE_REGION',
            bbox: [minX, minY, w, h],
            source: 'ocr_fullframe',
          });
        }
      }
    }
  } catch (err) {
    console.warn('[Sentinel] Zero-DOM fallback error:', err);
  }
  return targets;
}

/**
 * The Sentinel: Local Enterprise Hybrid DOM-Vision Redaction Pipeline.
 * Fuses native DOM layout analysis with neural vision models (PP-OCRv4 + MediaPipe).
 * Deduplicates overlapping regions and verifies security boundaries prior to export.
 */
export async function captureAndRedact(): Promise<{
  rawImage: string;
  image: string;
  legend: Array<{ id: string; type: string; bbox: number[] }>;
}> {
  // 1) Primary Sensor: Detect sensitive DOM regions (inputs, text nodes, credentials)
  const regions = detectSensitiveDOMRegions();

  // 2) Acquire screenshot from background script
  const screenshotDataUrl = await browser.runtime.sendMessage({
    type: 'CAPTURE_TAB',
  });

  if (!screenshotDataUrl) {
    throw new Error('No screenshot received from background script');
  }

  // 3) Load screenshot onto canvas
  const image = await loadImage(screenshotDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to acquire 2D canvas context');
  }
  ctx.drawImage(image, 0, 0);

  // Compute device-pixel scale factor
  const scaleX = image.naturalWidth / Math.max(window.innerWidth, 1);
  const scaleY = image.naturalHeight / Math.max(window.innerHeight, 1);

  // Convert DOM regions to screenshot pixel coordinates as primary ground truth
  const domTargets: RedactionTarget[] = regions.map((r) => ({
    id: r.id,
    type: r.type,
    bbox: [
      r.bbox[0] * scaleX,
      r.bbox[1] * scaleY,
      Math.max(r.bbox[2] * scaleX, 1),
      Math.max(r.bbox[3] * scaleY, 1),
    ],
    source: 'dom',
  }));

  // Fast check: is this a Zero-DOM viewport (e.g. scanned PDF or direct image viewer)?
  const textAndInputElements = document.querySelectorAll(
    'p, span, h1, h2, h3, h4, h5, h6, input, textarea, a, button, select, [contenteditable], [role="button"], [role="textbox"]'
  );
  let visibleDomCount = 0;
  for (let i = 0; i < textAndInputElements.length; i++) {
    const el = textAndInputElements[i];
    if (isElementVisible(el) && (el.textContent?.trim().length || (el as HTMLInputElement).value?.trim().length)) {
      visibleDomCount++;
      if (visibleDomCount >= 5) break;
    }
  }
  const isVisualOnly = isVisualOnlyViewport(visibleDomCount);

  // 4) Concurrent secondary perception: Face detection (MediaPipe) + Targeted visual OCR + Zero-DOM fallback
  let faceRedactions: Array<{ type: string; bbox: number[] }> = [];
  let visualTargets: RedactionTarget[] = [];
  let zeroDomTargets: RedactionTarget[] = [];

  try {
    const asyncTasks: [
      Promise<Array<{ type: string; bbox: number[] }>>,
      Promise<RedactionTarget[]>,
      Promise<RedactionTarget[]>
    ] = [
      Promise.race([
        detectAndBlurFaces(canvas, ctx),
        new Promise<Array<{ type: string; bbox: number[] }>>((res) => setTimeout(() => res([]), 1200)),
      ]).catch(() => []),
      Promise.race([
        scanVisualElementsForPII(ctx),
        new Promise<RedactionTarget[]>((res) => setTimeout(() => res([]), 1200)),
      ]).catch(() => []),
      isVisualOnly
        ? Promise.race([
            detectZeroDomFallback(canvas, ctx),
            new Promise<RedactionTarget[]>((res) => setTimeout(() => res([]), 1500)),
          ]).catch(() => [])
        : Promise.resolve([]),
    ];

    const results = await Promise.all(asyncTasks);
    faceRedactions = results[0] || [];
    visualTargets = results[1] || [];
    zeroDomTargets = results[2] || [];
  } catch {
    faceRedactions = [];
    visualTargets = [];
    zeroDomTargets = [];
  }

  // 5) Spatial Collision & Deduplication Reconciliation Gate
  // Fuses DOM ground truth with visual detections, discarding duplicate visual boxes
  const allVisualTargets = [...visualTargets, ...zeroDomTargets];
  const fusedTargets = reconcileSpatialRedactions(domTargets, allVisualTargets);

  // 6) Render semantic privacy badges and assemble redaction records
  const redactions: Array<{ type: string; bbox: number[] }> = [...faceRedactions];
  const redactionMap: Array<{ id: string; type: string; bbox: number[]; paddedBbox: [number, number, number, number] }> = [];

  for (const target of fusedTargets) {
    const [x, y, width, height] = target.bbox;

    // Apply native blur underneath as defensive layer
    ctx.save();
    ctx.filter = 'blur(15px)';
    ctx.fillRect(x, y, width, height);
    ctx.restore();

    // Render high-visibility semantic badge [REDACTED: TYPE]
    const badgeInfo = drawSemanticBadge(ctx, x, y, width, height, target.type);

    if (target.source === 'dom') {
      redactionMap.push({
        id: target.id,
        type: target.type.toLowerCase(),
        bbox: [x, y, width, height],
        paddedBbox: badgeInfo.paddedBbox,
      });
    }

    redactions.push({
      type: target.type.toLowerCase(),
      bbox: [x, y, width, height],
    });
  }

  // 7) Security Boundary Verification: fail-closed gate before transmitting anything
  const structuredDOM = Array.from(document.querySelectorAll('input, button, a, [data-agent-id]')).map((el) => {
    const inputEl = el as HTMLInputElement;
    return {
      id: el.getAttribute('data-agent-id') || el.id || 'unknown',
      tag: el.tagName.toLowerCase(),
      type: inputEl.type,
      text: sanitizeStringPII(el.textContent || ''),
      value: sanitizeStringPII(inputEl.value || ''),
    };
  });

  const scaledRegions = regions.map((r) => ({
    ...r,
    bbox: [r.bbox[0] * scaleX, r.bbox[1] * scaleY, r.bbox[2] * scaleX, r.bbox[3] * scaleY] as [number, number, number, number],
  }));

  const verification = runSecurityBoundaryVerification(
    scaledRegions,
    redactionMap,
    structuredDOM,
    0.85
  );

  if (!verification.passed) {
    console.error('[Sentinel] Security boundary verification failed:', verification.reasons);
    throw new Error(`FAIL_CLOSED_VERIFICATION_ERROR: ${verification.reasons.join('; ')}`);
  }

  // 8) Build the redaction legend, assigning each redaction a unique ID
  const redaction_legend = redactions.map((redaction, index) => ({
    id: `R${index + 1}`,
    type: redaction.type,
    bbox: redaction.bbox,
  }));

  // 9) Downscale canvas for cloud VLM to max 1024px to prevent vision token bloat
  let exportCanvas: HTMLCanvasElement = canvas;
  const MAX_VLM_DIM = 1024;
  if (canvas.width > MAX_VLM_DIM || canvas.height > MAX_VLM_DIM) {
    const scale = Math.min(MAX_VLM_DIM / canvas.width, MAX_VLM_DIM / canvas.height);
    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = Math.round(canvas.width * scale);
    scaledCanvas.height = Math.round(canvas.height * scale);
    const scaledCtx = scaledCanvas.getContext('2d');
    if (scaledCtx) {
      scaledCtx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);
      exportCanvas = scaledCanvas;
    }
  }

  return {
    rawImage: screenshotDataUrl,
    image: exportCanvas.toDataURL('image/jpeg', 0.60),
    legend: redaction_legend,
  };
}

/**
 * The Watchman: Smart page stability detector
 * Returns true when the DOM has stopped mutating for 800ms after
 * `document.readyState === 'complete'`, or hard-timeouts after 5000ms
 * to prevent infinite hangs.
 */
export async function waitForPageStable(): Promise<boolean> {
  const idle = await waitForPageIdle({ quietWindowMs: 250, maxTimeoutMs: 2500 });
  return idle.settled;
}

/**
 * Sovereign Privacy Shield — in-page floating status badge
 */
function showPrivacyShield(active: boolean) {
  let shield = document.getElementById('sovereign-privacy-shield');
  if (!active) {
    shield?.remove();
    return;
  }
  if (!shield && document.body) {
    shield = document.createElement('div');
    shield.id = 'sovereign-privacy-shield';
    shield.setAttribute('style', `
      position: fixed;
      bottom: 16px;
      right: 16px;
      z-index: 2147483647;
      background: rgba(10, 25, 47, 0.94);
      color: #c5a059;
      border: 1px solid rgba(197, 160, 89, 0.6);
      border-radius: 20px;
      padding: 6px 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.5px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
      backdrop-filter: blur(8px);
      pointer-events: none;
      display: flex;
      align-items: center;
      gap: 6px;
    `);
    shield.innerHTML = `
      <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;"></span>
      <span>ZERO-TRUST SHIELD ACTIVE</span>
      <span style="opacity:0.75;font-size:9px;font-family:monospace;border-left:1px solid rgba(197,160,89,0.3);padding-left:6px;">25 CLASSES GUARDED</span>
    `;
    document.body.appendChild(shield);
  }
}

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    // Listen for messages from the extension
    browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.type === 'PING') {
        // Health-check ping from the background script to verify the content script is loaded.
        sendResponse({ success: true });
        return false;
      } else if (message.type === 'GET_DOM') {
        const domData = getMaskedDom();
        sendResponse({ success: true, data: domData });
        return false;
      } else if (message.type === 'EXECUTE_ACTION') {
        void executeAction(message.payload).then((result) => sendResponse(result));
        return true;
      } else if (message.type === 'WAIT_FOR_STABLE') {
        void waitForPageStable().then((ok) => sendResponse({ success: ok }));
        return true;
      } else if (message.type === 'SHOW_SHIELD') {
        showPrivacyShield(message.payload?.active !== false);
        sendResponse({ success: true });
        return false;
      } else if (message.type === 'AUDIT_PAGE') {
        // Instant on-demand page audit: detect all sensitive regions, compute metrics, and capture visual frame
        (async () => {
          try {
            const regions = detectSensitiveDOMRegions();
            const categoryCounts: Record<string, number> = {};
            for (const r of regions) {
              categoryCounts[r.type] = (categoryCounts[r.type] || 0) + 1;
            }

            let captureRes: { image?: string; legend?: any[] } = {};
            try {
              captureRes = await captureAndRedact();
            } catch {
              // fallback if canvas or screenshot failed
            }

            sendResponse({
              success: true,
              url: window.location.href,
              title: document.title,
              timestamp: Date.now(),
              totalSensitiveCount: regions.length,
              categoryCounts,
              regions: regions.map((r) => ({ id: r.id, type: r.type, text: r.maskedText })),
              legend: captureRes.legend || [],
              image: captureRes.image || '',
            });
          } catch (auditErr) {
            sendResponse({
              success: false,
              error: auditErr instanceof Error ? auditErr.message : 'Page audit failed',
            });
          }
        })();
        return true;
      } else if (message.type === 'GET_SCREENSHOT') {
        // Capture + locally redact the screenshot, return { image, legend }
        let responded = false;
        const timer = setTimeout(() => {
          if (!responded) {
            responded = true;
            sendResponse({ success: false, error: 'Screenshot redaction timed out' });
          }
        }, 10000);

        captureAndRedact()
          .then((result) => {
            if (!responded) {
              responded = true;
              clearTimeout(timer);
              sendResponse({
                success: true,
                image: result.image,
                legend: result.legend,
                rawImage: result.rawImage,
              });
            }
          })
          .catch((err) => {
            if (!responded) {
              responded = true;
              clearTimeout(timer);
              sendResponse({
                success: false,
                error: err instanceof Error ? err.message : 'Redaction failed',
              });
            }
          });
        return true;
      } else if (message.type === 'WAIT_FOR_STABLE') {
        // Smart Latency Engine: wait for the page to settle before responding
        waitForPageStable()
          .then((stable) => sendResponse({ success: stable }))
          .catch((err) =>
            sendResponse({
              success: false,
              error: err instanceof Error ? err.message : 'Stability check failed',
            })
          );
        return true;
      } else if (message.type === 'GET_PROGRESSION_BUTTON') {
        const activeDialog = document.querySelector(
          'div[role="dialog"], dialog[open], .artdeco-modal, .compose-modal, div[aria-modal="true"], div[class*="modal"], div[class*="dialog"], form'
        );
        const container = activeDialog || document;
        const candidates = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button[type="submit"], input[type="submit"], button.share-actions__primary-action, button[aria-label*="Post" i], button[aria-label*="Send" i], button[aria-label*="Submit" i], button[aria-label*="Publish" i], [data-icon="send"], [data-testid*="send" i], [data-testid*="submit" i], button, [role="button"]'
          )
        );
        const progressionTerms = ['post', 'send', 'submit', 'publish', 'save', 'confirm', 'continue', 'next', 'done', 'reply', 'tweet'];
        let matchedEl: HTMLElement | null = null;
        for (const btn of candidates) {
          if (!isElementVisible(btn)) continue;
          if (btn.hasAttribute('disabled') || btn.getAttribute('aria-disabled') === 'true') continue;
          const text = (
            btn.textContent ||
            btn.innerText ||
            btn.getAttribute('aria-label') ||
            btn.getAttribute('data-icon') ||
            btn.getAttribute('data-testid') ||
            btn.getAttribute('title') ||
            ''
          ).toLowerCase().trim();
          const hasIconMatch =
            Boolean(btn.querySelector('[data-icon="send"], [data-icon="send-filled"], [data-testid*="send" i]')) ||
            btn.getAttribute('data-icon') === 'send';
          if (hasIconMatch || progressionTerms.some((t) => text.includes(t))) {
            matchedEl = btn;
            break;
          }
        }
        if (matchedEl) {
          let agentId = matchedEl.getAttribute('data-agent-id') || matchedEl.id;
          if (!agentId) {
            agentId = `agent-progression-${Date.now()}`;
            matchedEl.setAttribute('data-agent-id', agentId);
          }
          sendResponse({
            success: true,
            found: true,
            id: agentId,
            selector: `[data-agent-id="${agentId}"]`,
            label: (matchedEl.textContent || matchedEl.innerText || '').trim().slice(0, 30),
          });
        } else {
          sendResponse({ success: true, found: false });
        }
        return false;
      }

      // Do not handle unknown messages; return false so the channel closes cleanly
      return false;
    });
  },
});

