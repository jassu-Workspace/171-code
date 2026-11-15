declare const __EXT_ROOT__: string;

/** Dev-server URLs for ORT runtime files and fetched models in browser-mode tests. */
export const ORT_BASE = `${location.origin}/@fs/${__EXT_ROOT__}/node_modules/onnxruntime-web/dist/`;
export const MODEL_BASE = `${location.origin}/@fs/${__EXT_ROOT__}/public/models/`;
