import { describe, it, expect } from 'vitest';
import {
  computeSpatialIoU,
  computeCoverageFraction,
  isVisualOnlyViewport,
  reconcileSpatialRedactions,
  RedactionTarget,
} from '../../src/utils/hybridPerception';

describe('hybridPerception — Spatial Fusion & Collision Engine', () => {
  describe('computeSpatialIoU', () => {
    it('returns 1.0 for identical bounding boxes', () => {
      const box: [number, number, number, number] = [100, 100, 200, 50];
      expect(computeSpatialIoU(box, box)).toBeCloseTo(1.0);
    });

    it('returns 0.0 for completely disjoint bounding boxes', () => {
      const boxA: [number, number, number, number] = [0, 0, 50, 50];
      const boxB: [number, number, number, number] = [100, 100, 50, 50];
      expect(computeSpatialIoU(boxA, boxB)).toBe(0);
    });

    it('returns 0.0 for adjacent touching bounding boxes with no area overlap', () => {
      const boxA: [number, number, number, number] = [0, 0, 50, 50];
      const boxB: [number, number, number, number] = [50, 0, 50, 50];
      expect(computeSpatialIoU(boxA, boxB)).toBe(0);
    });

    it('calculates correct partial IoU for overlapping boxes', () => {
      const boxA: [number, number, number, number] = [0, 0, 100, 100];
      const boxB: [number, number, number, number] = [50, 0, 100, 100];
      expect(computeSpatialIoU(boxA, boxB)).toBeCloseTo(1 / 3);
    });
  });

  describe('computeCoverageFraction', () => {
    it('returns 1.0 when target box is completely inside container box', () => {
      const target: [number, number, number, number] = [20, 20, 40, 20];
      const container: [number, number, number, number] = [0, 0, 100, 100];
      expect(computeCoverageFraction(target, container)).toBe(1.0);
    });

    it('returns 0.0 when target is completely outside container', () => {
      const target: [number, number, number, number] = [150, 150, 30, 30];
      const container: [number, number, number, number] = [0, 0, 100, 100];
      expect(computeCoverageFraction(target, container)).toBe(0);
    });

    it('returns 0.5 when target is half-covered by container', () => {
      const target: [number, number, number, number] = [80, 0, 40, 100]; // area = 4000, x from 80 to 120
      const container: [number, number, number, number] = [0, 0, 100, 100]; // x from 0 to 100
      // Overlap: x from 80 to 100 = 20 width * 100 height = 2000
      // Target area = 4000. Fraction = 2000 / 4000 = 0.5
      expect(computeCoverageFraction(target, container)).toBeCloseTo(0.5);
    });
  });

  describe('isVisualOnlyViewport', () => {
    it('classifies 0 DOM interactive/text elements as visual-only', () => {
      expect(isVisualOnlyViewport(0)).toBe(true);
    });

    it('classifies 4 DOM elements as visual-only under default threshold 5', () => {
      expect(isVisualOnlyViewport(4)).toBe(true);
    });

    it('classifies 5 or more DOM elements as standard hybrid viewport', () => {
      expect(isVisualOnlyViewport(5)).toBe(false);
      expect(isVisualOnlyViewport(50)).toBe(false);
    });

    it('honors custom threshold parameter', () => {
      expect(isVisualOnlyViewport(8, 10)).toBe(true);
      expect(isVisualOnlyViewport(12, 10)).toBe(false);
    });
  });

  describe('reconcileSpatialRedactions', () => {
    const domTarget: RedactionTarget = {
      id: 'dom_1',
      type: 'aadhaar',
      bbox: [100, 200, 300, 40],
      source: 'dom',
    };

    it('preserves all DOM ground truth redactions', () => {
      const domRedactions: RedactionTarget[] = [domTarget];
      const visualRedactions: RedactionTarget[] = [];
      const fused = reconcileSpatialRedactions(domRedactions, visualRedactions);
      expect(fused).toHaveLength(1);
      expect(fused[0].id).toBe('dom_1');
      expect(fused[0].source).toBe('dom');
    });

    it('deduplicates visual OCR box enclosed inside an existing DOM input', () => {
      // Visual OCR detected word box inside the DOM input field
      const visualInsideDom: RedactionTarget = {
        id: 'ocr_1',
        type: 'pii_image',
        bbox: [120, 205, 100, 30], // enclosed in [100, 200, 300, 40]
        source: 'ocr_canvas',
      };

      const fused = reconcileSpatialRedactions([domTarget], [visualInsideDom]);
      // Should NOT duplicate — only DOM badge remains
      expect(fused).toHaveLength(1);
      expect(fused[0].id).toBe('dom_1');
    });

    it('deduplicates visual OCR box with significant IoU overlap', () => {
      const visualOverlap: RedactionTarget = {
        id: 'ocr_2',
        type: 'pii_image',
        bbox: [110, 200, 280, 40],
        source: 'ocr_image',
      };

      const fused = reconcileSpatialRedactions([domTarget], [visualOverlap], { iouThreshold: 0.3 });
      expect(fused).toHaveLength(1);
      expect(fused[0].id).toBe('dom_1');
    });

    it('preserves visual OCR box when outside DOM boundaries (e.g. uploaded ID card or canvas)', () => {
      const visualIdCard: RedactionTarget = {
        id: 'ocr_card',
        type: 'pan',
        bbox: [500, 300, 350, 220], // completely distinct region
        source: 'ocr_image',
      };

      const visualCanvas: RedactionTarget = {
        id: 'ocr_sig',
        type: 'signature',
        bbox: [50, 600, 200, 80],
        source: 'ocr_canvas',
      };

      const fused = reconcileSpatialRedactions([domTarget], [visualIdCard, visualCanvas]);
      expect(fused).toHaveLength(3);
      expect(fused.map((f) => f.id)).toEqual(['dom_1', 'ocr_card', 'ocr_sig']);
    });

    it('allows custom collision threshold overrides', () => {
      // Small 20% overlap
      const visualSlightOverlap: RedactionTarget = {
        id: 'ocr_edge',
        type: 'pii_image',
        bbox: [380, 200, 100, 40], // intersects [100, 200, 300, 40] at [380, 400] -> width 20, height 40 -> 800 area
        source: 'ocr_image',
      };

      // With default threshold (IoU 0.3, coverage 0.4), slight overlap is kept
      const fusedDefault = reconcileSpatialRedactions([domTarget], [visualSlightOverlap]);
      expect(fusedDefault).toHaveLength(2);

      // With strict low threshold (coverage 0.15), it gets deduplicated
      const fusedStrict = reconcileSpatialRedactions([domTarget], [visualSlightOverlap], {
        coverageThreshold: 0.15,
      });
      expect(fusedStrict).toHaveLength(1);
    });
  });
});
