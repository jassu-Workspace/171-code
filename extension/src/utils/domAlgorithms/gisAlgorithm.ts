/**
 * gisAlgorithm.ts — Geospatial Map Viewport, Layer Controller & Telemetry Anchor.
 *
 * Specializes in GIS and satellite portals (ISRO Bhuvan, MOSDAC, Google Maps):
 * 1. Identifies canvas map viewports and maps zoom-in, zoom-out, pan, and home controls.
 * 2. Indexes thematic layers and satellite sensor selectors.
 */

export interface GisContext {
  isMapElement: boolean;
  mapType?: 'openlayers' | 'leaflet' | 'mapbox' | 'canvas';
  controlType?: 'zoom-in' | 'zoom-out' | 'layer' | 'home' | 'pan';
  layerName?: string;
  telemetryMetric?: string;
}

export function extractGisContext(el: Element): GisContext | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const tag = el.tagName.toLowerCase();
  const cls = (el.className && typeof el.className === 'string') ? el.className.toLowerCase() : '';
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();
  const title = (el.getAttribute('title') || '').toLowerCase();

  const isOl = cls.includes('ol-');
  const isLeaflet = cls.includes('leaflet-');
  const isMapbox = cls.includes('mapboxgl-');
  const isCanvas = tag === 'canvas';
  const hasLayer = cls.includes('layer') || (typeof el.hasAttribute === 'function' && el.hasAttribute('data-layer'));

  if (!isOl && !isLeaflet && !isMapbox && !isCanvas && !cls.includes('map') && !cls.includes('telemetry') && !hasLayer) {
    return null;
  }

  let mapType: 'openlayers' | 'leaflet' | 'mapbox' | 'canvas' = 'canvas';
  if (isOl) mapType = 'openlayers';
  else if (isLeaflet) mapType = 'leaflet';
  else if (isMapbox) mapType = 'mapbox';

  let controlType: 'zoom-in' | 'zoom-out' | 'layer' | 'home' | 'pan' | undefined;
  if (cls.includes('zoom-in') || aria.includes('zoom in') || title.includes('zoom in')) {
    controlType = 'zoom-in';
  } else if (cls.includes('zoom-out') || aria.includes('zoom out') || title.includes('zoom out')) {
    controlType = 'zoom-out';
  } else if (cls.includes('layer') || el.getAttribute('role') === 'treeitem') {
    controlType = 'layer';
  }

  let layerName: string | undefined;
  if (controlType === 'layer') {
    layerName = (el.textContent || el.getAttribute('data-layer') || '').trim().slice(0, 40);
  }

  let telemetryMetric: string | undefined;
  const hasTelem = typeof el.hasAttribute === 'function' && el.hasAttribute('data-telemetry');
  if (cls.includes('telemetry') || hasTelem) {
    telemetryMetric = (el.textContent || (typeof el.getAttribute === 'function' ? el.getAttribute('data-telemetry') : null) || '').trim().slice(0, 40);
  }

  return {
    isMapElement: true,
    mapType,
    controlType,
    layerName: layerName || undefined,
    telemetryMetric: telemetryMetric || undefined,
  };
}
