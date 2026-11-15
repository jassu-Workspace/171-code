import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findLeaks } from '../../src/redact/leak-gate';

const fixtures = join(import.meta.dirname, '../../../shared/fixtures');
const read = (p: string) => readFileSync(join(fixtures, p), 'utf8');

describe('findLeaks', () => {
  it('flags a raw email left in element text', () => {
    const hits = findLeaks(read('leak/request_raw_email_in_text.json'), []);
    expect(hits).toContainEqual(expect.objectContaining({ path: '$.elements[1].text', type: 'EMAIL' }));
  });

  it('passes a fully tokenized request', () => {
    expect(findLeaks(read('valid/step_request_full.json'), ['priya@example.in', 'Priya Sharma'])).toEqual([]);
  });

  it('finds a numeric secret even when re-formatted', () => {
    const json = JSON.stringify({ goal: 'call 98765 43210 please', screenshot_jpeg_b64: 'AAAA' });
    expect(findLeaks(json, ['9876543210'])).toContainEqual(expect.objectContaining({ path: '$.goal', type: 'SECRET' }));
  });

  it('finds a text secret case-insensitively', () => {
    const json = JSON.stringify({ elements: [{ label: 'Hello PRIYA SHARMA' }] });
    expect(findLeaks(json, ['Priya Sharma'])).toContainEqual(expect.objectContaining({ path: '$.elements[0].label', type: 'SECRET' }));
  });

  it('ignores the screenshot field and masks samples', () => {
    const json = JSON.stringify({ screenshot_jpeg_b64: 'priya@example.in', goal: 'mail priya@example.in' });
    const hits = findLeaks(json, []);
    expect(hits.map((h) => h.path)).toEqual(['$.goal']);
    expect(hits[0]!.sample).not.toContain('priya');
    expect(hits[0]!.sample.endsWith('in')).toBe(true);
  });

  it('ignores structural fields (token names, enum types, ids, roles) when matching secrets', () => {
    const json = JSON.stringify({
      redactions: [{ token: 'PERSON_3', type: 'PERSON', source: 'dom', bbox: [0, 0, 1, 1] }],
      elements: [{ id: 'e1', role: 'textbox', label: 'Name', text: '⟦PERSON_3⟧' }],
      history: [{ action: { type: 'type', element_id: 'e1', text: '⟦VAULT.NAME⟧' }, result: 'ok' }],
      vault_keys: ['VAULT.PERSON'],
    });
    expect(findLeaks(json, ['Person', 'textbox'])).toEqual([]);
    // …but the same secret in real text is still caught.
    const leaky = JSON.stringify({ elements: [{ id: 'e1', role: 'textbox', label: 'Person', text: '' }] });
    expect(findLeaks(leaky, ['Person'])).toHaveLength(1);
  });

  it('does not treat the page origin or session id as PII', () => {
    const json = JSON.stringify({ session_id: '0b6d3f1e-5c2a-4e7b-9d1f-2a3b4c5d6e7f', page: { url_origin: 'http://192.168.1.20:8080' } });
    expect(findLeaks(json, [])).toEqual([]);
  });
});
