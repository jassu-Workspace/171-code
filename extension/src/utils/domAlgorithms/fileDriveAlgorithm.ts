/**
 * fileDriveAlgorithm.ts — Cloud Drives, File Managers & Document Storage.
 *
 * Specializes in storage interfaces (Google Drive, Dropbox, OneDrive, Box, S3 Console):
 * 1. Parses breadcrumb navigation paths (e.g. My Drive > Projects > Reports).
 * 2. Distinguishes folder rows from file rows with extension types (.pdf, .png, .docx).
 * 3. Maps multi-select checkboxes to toolbar actions (Download, Share, Move, Rename, Delete).
 */

export interface FileItemCluster {
  fileName?: string;
  isFolder?: boolean;
  extension?: string;
  fileSize?: string;
  modifiedDate?: string;
  action?: 'download' | 'share' | 'delete' | 'rename' | 'upload' | 'open';
}

export function extractFileDriveContext(el: Element): FileItemCluster | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const row = typeof el.closest === 'function'
    ? el.closest(
        '[data-id], [role="row"], .file-row, [class*="drive-item" i], tr.item, [class*="file-card" i]'
      )
    : null;

  const text = (el.textContent || '').trim().toLowerCase();
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();

  let action: 'download' | 'share' | 'delete' | 'rename' | 'upload' | 'open' | undefined;
  if (aria.includes('download') || text.includes('download')) action = 'download';
  else if (aria.includes('share') || text.includes('share')) action = 'share';
  else if (aria.includes('delete') || aria.includes('trash') || text.includes('delete')) action = 'delete';
  else if (aria.includes('rename') || text.includes('rename')) action = 'rename';
  else if (aria.includes('upload') || text.includes('upload')) action = 'upload';

  let fileName: string | undefined;
  let isFolder = false;
  let extension: string | undefined;

  if (row) {
    const nameEl = row.querySelector('[class*="name" i], [data-target="name"], a, .title');
    if (nameEl) {
      fileName = (nameEl.textContent || '').trim().slice(0, 60);
      const extMatch = fileName.match(/\.([a-zA-Z0-9]{2,5})$/);
      if (extMatch) {
        extension = extMatch[1].toLowerCase();
      } else {
        isFolder = true;
      }
    }
  }

  if (fileName || action) {
    return {
      fileName: fileName || undefined,
      isFolder,
      extension: extension || undefined,
      action,
    };
  }

  return null;
}

export function extractBreadcrumbPath(root: Document | Element = document): string | null {
  if (!root || typeof (root as any).querySelectorAll !== 'function') return null;

  const isNav =
    typeof (root as any).matches === 'function' &&
    ((root as any).matches('[class*="breadcrumb" i], nav.breadcrumb, ol.breadcrumb') ||
      ((root as any).className && String((root as any).className).toLowerCase().includes('breadcrumb')));

  const crumbs = isNav
    ? root.querySelectorAll('a, li, button, span')
    : root.querySelectorAll(
        'nav.breadcrumb a, [class*="breadcrumb" i] a, ol.breadcrumb li, [aria-label*="breadcrumb" i] button'
      );

  const parts: string[] = [];
  crumbs.forEach((c, idx) => {
    if (idx < 6) {
      const txt = (c.textContent || '').trim();
      if (txt) parts.push(txt);
    }
  });

  return parts.length > 0 ? parts.join(' > ') : null;
}
