import { describe, expect, it } from 'vitest';
import { unreadablePage } from '../../src/panel/runner';

describe('unreadablePage', () => {
  it.each(['chrome://newtab/', 'chrome://settings', 'edge://newtab/', 'about:blank', 'chrome-extension://abc/x.html', 'https://chromewebstore.google.com/detail/x', 'view-source:https://a.example'])(
    'refuses %s with a plain instruction',
    (url) => expect(unreadablePage(url)).toMatch(/^Open a website in this tab first/),
  );
  it.each(['https://www.amazon.in/', 'http://localhost:5173/kyc/', undefined])('allows %s', (url) => expect(unreadablePage(url)).toBeNull());
});
