/**
 * hybridPerception.ts — Enterprise Hybrid DOM-Vision Spatial Fusion & Reconciliation Engine.
 *
 * Unifies the browser's native C++ Blink DOM layout engine (100% precision, 0% error)
 * with on-device neural vision models (PP-OCRv4 + MediaPipe).
 *
 * Key Capabilities:
 * 1. Spatial Intersection & IoU calculation between DOM rects and OCR bounding boxes.
 * 2. Deduplication: prevents double-badging when OCR detects text inside an already-masked DOM element.
 * 3. Non-DOM Discovery: preserves and badges visual PII inside <canvas>, <img>, and PDF readers.
 * 4. Zero-DOM Detection: identifies purely visual viewports (scanned PDFs, VNC/Citrix canvases).
 *
 * Pure functions — no browser APIs. Safe for unit testing.
 */

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RedactionTarget {
  id: string;
  type: string;
  bbox: [number, number, number, number]; // [x, y, width, height]
  source: 'dom' | 'ocr_image' | 'ocr_canvas' | 'ocr_fullframe' | 'face';
}

import { computeIoU } from './nms';

/**
 * Computes intersection over union (IoU) of two axis-aligned bounding boxes.
 * Re-exported from nms.ts as computeSpatialIoU for spatial collision disambiguation.
 */
export const computeSpatialIoU = computeIoU;

/**
 * Computes what fraction of boxTarget is covered by boxContainer.
 * Useful when an OCR word box is enclosed inside a larger DOM input or card element.
 */
export function computeCoverageFraction(
  boxTarget: [number, number, number, number],
  boxContainer: [number, number, number, number]
): number {
  const [tx, ty, tw, th] = boxTarget;
  const [cx, cy, cw, ch] = boxContainer;

  const ix1 = Math.max(tx, cx);
  const iy1 = Math.max(ty, cy);
  const ix2 = Math.min(tx + tw, cx + cw);
  const iy2 = Math.min(ty + th, cy + ch);

  if (ix2 <= ix1 || iy2 <= iy1) return 0;

  const interArea = (ix2 - ix1) * (iy2 - iy1);
  const targetArea = tw * th;

  return targetArea > 0 ? interArea / targetArea : 0;
}

/**
 * Checks whether a viewport is purely visual or document-scanned
 * (i.e. has fewer than threshold DOM interactive / text elements).
 */
export function isVisualOnlyViewport(domElementsCount: number, threshold = 5): boolean {
  return domElementsCount < threshold;
}

/**
 * Reconciles and fuses DOM sensitive regions with Visual OCR sensitive regions.
 *
 * Rules:
 * 1. DOM regions are the primary ground truth — they are always kept.
 * 2. Visual OCR regions that overlap significantly (IoU > 0.3 or coverage > 0.4)
 *    with an existing DOM region are deduplicated to avoid visual double-badging.
 * 3. Visual OCR regions outside existing DOM boundaries (e.g. inside an uploaded ID card,
 *    canvas signature pad, or PDF viewer) are added as newly discovered visual PII.
 */
export function reconcileSpatialRedactions(
  domRedactions: RedactionTarget[],
  visualRedactions: RedactionTarget[],
  options: { iouThreshold?: number; coverageThreshold?: number } = {}
): RedactionTarget[] {
  const iouThreshold = options.iouThreshold ?? 0.3;
  const coverageThreshold = options.coverageThreshold ?? 0.4;

  const fused: RedactionTarget[] = [...domRedactions];

  for (const visual of visualRedactions) {
    let isCoveredByDom = false;

    for (const dom of domRedactions) {
      const iou = computeIoU(visual.bbox, dom.bbox);
      const coverage = computeCoverageFraction(visual.bbox, dom.bbox);

      if (iou >= iouThreshold || coverage >= coverageThreshold) {
        isCoveredByDom = true;
        break;
      }
    }

    if (!isCoveredByDom) {
      fused.push(visual);
    }
  }

  return fused;
}
