/**
 * One extension API for Chrome and Firefox. Both expose promise-returning MV3 APIs; Firefox calls the
 * namespace `browser`, Chrome `chrome`. No polyfill needed for the calls we use.
 */
export const api: typeof chrome = (globalThis as { browser?: typeof chrome }).browser ?? globalThis.chrome;
