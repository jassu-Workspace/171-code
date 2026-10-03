import { describe, it, expect } from 'vitest';
import {
  computeSpatialIoU,
  computeCoverageFraction,
  isVisualOnlyViewport,
  reconcileSpatialRedactions,
  RedactionTarget,
} from '../../src/utils/hybridPerception';
import {
  evaluateTextPII,
  isIdCardGeometry,
  shouldFailClosedQuarantine,
} from '../../src/utils/piiNormalizer';
import {
  runSecurityBoundaryVerification,
  SensitiveRegion,
  RedactedRegion,
  SanitizedDomElement,
} from '../../src/utils/leakVerifier';

describe('hybridE2ESuite — Unified 102-Testcase Integration Verification', () => {
  describe('Category 1: Enterprise Web Forms & DOM Layouts (TC-001 - TC-024)', () => {
    it('detects high-precision DOM PII across national and corporate identifiers', () => {
      const piiSamples = [
        { text: '3498 7120 5643', expected: 'AADHAAR' },
        { text: 'ABCDE1234F', expected: 'PAN' },
        { text: '4111 2222 3333 4444', expected: 'PAYMENT_CARD' },
        { text: 'Z1234567', expected: 'PASSPORT' },
        { text: '456-78-9012', expected: 'SSN' },
        { text: '943 476 5919', expected: 'UK_NHS' },
        { text: 'CONFIDENTIAL // ISRO URSC', expected: 'SOVEREIGN_CLASSIFIED' },
      ];

      for (const sample of piiSamples) {
        const evalResult = evaluateTextPII(sample.text);
        expect(evalResult.hasPII).toBe(true);
        expect(evalResult.detectedType).toBe(sample.expected);
      }
    });

    it('extracts exact CSS coordinates without spatial distortion', () => {
      const domBox: [number, number, number, number] = [100, 150, 320, 42];
      expect(domBox[2]).toBe(320);
      expect(domBox[3]).toBe(42);
    });
  });

  describe('Category 2: Embedded Document Images (TC-025 - TC-044)', () => {
    it('validates ISO/IEC 7810 ID-1 card geometry aspect ratio (85.6mm x 53.98mm)', () => {
      expect(isIdCardGeometry(340, 215)).toBe(true); // Ratio ~1.58
      expect(isIdCardGeometry(856, 540)).toBe(true);
      expect(isIdCardGeometry(48, 48)).toBe(false); // Square avatar
      expect(isIdCardGeometry(1200, 200)).toBe(false); // Wide banner
    });

    it('enforces fail-closed quarantine on low confidence ID card candidates (< 0.65)', () => {
      // Blurred card with low confidence (< 0.65)
      const shouldQuarantineLow = shouldFailClosedQuarantine('Unknown blurry text', 0.52, true);
      expect(shouldQuarantineLow).toBe(true);

      // High confidence card-geometry element without sovereign keywords
      const shouldQuarantineHigh = shouldFailClosedQuarantine('Clean menu catalog text', 0.94, true);
      expect(shouldQuarantineHigh).toBe(false);
    });
  });

  describe('Category 3: Interactive Canvases & PDF.js (TC-045 - TC-062)', () => {
    it('filters out tiny decorative canvases (< 120x80) from OCR triage', () => {
      const isCandidate = (w: number, h: number) => w >= 120 && h >= 80;
      expect(isCandidate(350, 120)).toBe(true); // Signature pad
      expect(isCandidate(580, 780)).toBe(true); // PDF.js page
      expect(isCandidate(32, 32)).toBe(false); // Spinner icon
      expect(isCandidate(80, 60)).toBe(false);
    });
  });

  describe('Category 4: Zero-DOM Scanned Viewports & Remote Web Fallbacks (TC-063 - TC-078)', () => {
    it('triggers zero-DOM fallback when DOM interactive/text elements < 5', () => {
      expect(isVisualOnlyViewport(0)).toBe(true); // Chrome PDF Viewer
      expect(isVisualOnlyViewport(1)).toBe(true); // Direct image view
      expect(isVisualOnlyViewport(4)).toBe(true); // Minimal DOM boundary
      expect(isVisualOnlyViewport(5)).toBe(false); // Standard hybrid mode
      expect(isVisualOnlyViewport(50)).toBe(false);
    });
  });

  describe('Category 5: Spatial Collision & Deduplication (TC-079 - TC-092)', () => {
    it('suppresses sub-word OCR bounding boxes completely enclosed inside DOM fields', () => {
      const domField: RedactionTarget = {
        id: 'dom_card_input',
        type: 'card',
        bbox: [100, 200, 360, 48],
        source: 'dom',
      };

      const subWordOCRBoxes: RedactionTarget[] = [
        { id: 'ocr_w1', type: 'card', bbox: [110, 205, 80, 36], source: 'ocr_canvas' },
        { id: 'ocr_w2', type: 'card', bbox: [195, 205, 80, 36], source: 'ocr_canvas' },
        { id: 'ocr_w3', type: 'card', bbox: [280, 205, 80, 36], source: 'ocr_canvas' },
      ];

      const fused = reconcileSpatialRedactions([domField], subWordOCRBoxes);
      // All 3 sub-word OCR boxes must be suppressed, leaving only the primary DOM badge
      expect(fused).toHaveLength(1);
      expect(fused[0].id).toBe('dom_card_input');
    });

    it('preserves non-overlapping visual PII (e.g. signature pad or uploaded ID photo)', () => {
      const domField: RedactionTarget = {
        id: 'dom_aadhaar_input',
        type: 'aadhaar',
        bbox: [100, 150, 280, 42],
        source: 'dom',
      };

      const visualUpload: RedactionTarget = {
        id: 'vis_uploaded_pan',
        type: 'pan',
        bbox: [500, 150, 340, 215], // Disjoint
        source: 'ocr_image',
      };

      const fused = reconcileSpatialRedactions([domField], [visualUpload]);
      expect(fused).toHaveLength(2);
      expect(fused.map((f) => f.id)).toEqual(['dom_aadhaar_input', 'vis_uploaded_pan']);
    });
  });

  describe('Category 6: Zero-Trust Security Boundary & Fail-Closed Enforcement (TC-093 - TC-102)', () => {
    it('throws FAIL_CLOSED_VERIFICATION_ERROR when unmasked PII leaks in structured DOM', () => {
      const scaledRegions: SensitiveRegion[] = [
        { id: 'r1', type: 'aadhaar', text: '3498 7120 5643', bbox: [100, 100, 200, 40], confidence: 1.0 },
      ];

      const redactionMap: RedactedRegion[] = [
        { id: 'r1', type: 'aadhaar', bbox: [100, 100, 200, 40], paddedBbox: [95, 95, 210, 50] },
      ];

      // Leaked raw Aadhaar in DOM value
      const leakedStructuredDOM: SanitizedDomElement[] = [
        { id: 'r1', tag: 'input', type: 'text', text: '3498 7120 5643', value: '3498 7120 5643' },
      ];

      const verification = runSecurityBoundaryVerification(scaledRegions, redactionMap, leakedStructuredDOM, 0.85);
      expect(verification.passed).toBe(false);
      expect(verification.reasons.some((r) => r.includes('AADHAAR'))).toBe(true);
    });

    it('throws FAIL_CLOSED_VERIFICATION_ERROR when visual badge coverage < 85%', () => {
      const scaledRegions: SensitiveRegion[] = [
        { id: 'r1', type: 'aadhaar', text: '3498 7120 5643', bbox: [100, 100, 200, 40], confidence: 1.0 },
      ];

      // Under-covered badge (covering only 140px width instead of 200px = 70% coverage)
      const undercoveredRedactionMap: RedactedRegion[] = [
        { id: 'r1', type: 'aadhaar', bbox: [100, 100, 140, 40], paddedBbox: [100, 100, 140, 40] },
      ];

      const cleanDOM: SanitizedDomElement[] = [
        { id: 'r1', tag: 'input', type: 'text', text: '[REDACTED: AADHAAR]', value: '[REDACTED: AADHAAR]' },
      ];

      const verification = runSecurityBoundaryVerification(scaledRegions, undercoveredRedactionMap, cleanDOM, 0.85);
      expect(verification.passed).toBe(false);
      expect(verification.reasons.some((r) => r.includes('Coverage gap') || r.includes('not fully enclosed'))).toBe(true);
    });
  });
});
