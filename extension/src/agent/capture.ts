import { api } from '../platform/browser';

/** Screenshot of the visible tab area as a bitmap. PNG (lossless) so detectors see exact pixels. */
export async function captureFrame(windowId: number): Promise<ImageBitmap> {
  const dataUrl = await api.tabs.captureVisibleTab(windowId, { format: 'png' });
  const blob = await (await fetch(dataUrl)).blob();
  return createImageBitmap(blob);
}
