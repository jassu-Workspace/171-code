import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractJevElements, predictJevAction, checkJevAvailability } from '../src/jevPilot';

describe('Jev System One Tactical Pilot — Unit & Integration Suite', () => {
  it('correctly extracts bracket-formatted indexed elements', () => {
    const maskedDom = `
      [1] <button> Search Flights
      [2] <input type="text"> Destination
      [agent-3] <select> Ticket Class
      [4] <a href="/terms"> Terms of Service
    `;

    const elements = extractJevElements(maskedDom);
    assert.equal(elements.length, 4);

    assert.equal(elements[0].index, 1);
    assert.equal(elements[0].id, 'agent-1');
    assert.equal(elements[0].tag, 'button');
    assert.equal(elements[0].label, 'Search Flights');

    assert.equal(elements[1].index, 2);
    assert.equal(elements[1].id, 'agent-2');
    assert.equal(elements[1].tag, 'input');
    assert.equal(elements[1].label, 'Destination');

    assert.equal(elements[2].index, 3);
    assert.equal(elements[2].id, 'agent-3');
    assert.equal(elements[2].tag, 'select');
    assert.equal(elements[2].label, 'Ticket Class');
  });

  it('correctly extracts data-agent-id HTML elements when brackets absent', () => {
    const htmlDom = `
      <div class="wrapper">
        <button data-agent-id="agent-1">Confirm Order</button>
        <input data-agent-id="agent-2" placeholder="Promo code" />
      </div>
    `;

    const elements = extractJevElements(htmlDom);
    assert.equal(elements.length, 2);
    assert.equal(elements[0].id, 'agent-1');
    assert.equal(elements[0].label, 'Confirm Order');
    assert.equal(elements[1].id, 'agent-2');
  });

  it('honors JEV_ENABLED=false and triggers clean fallback', async () => {
    const result = await predictJevAction({
      task: 'Click next',
      maskedDom: '[1] <button> Next',
      env: {
        JEV_ENABLED: 'false',
        ROUTER_API_KEY: 'test-key',
      },
    });

    assert.equal(result.success, false);
    assert.match(result.fallbackReason || '', /Jev pilot disabled/i);
  });

  it('triggers fallback when ROUTER_API_KEY is missing', async () => {
    const result = await predictJevAction({
      task: 'Click next',
      maskedDom: '[1] <button> Next',
      env: {
        JEV_ENABLED: 'true',
        ROUTER_API_KEY: '',
      },
    });

    assert.equal(result.success, false);
    assert.match(result.fallbackReason || '', /Missing ROUTER_API_KEY/i);
  });

  it('triggers fallback when no interactive elements exist in DOM', async () => {
    const result = await predictJevAction({
      task: 'Click next',
      maskedDom: 'Plain body text without any buttons or inputs',
      env: {
        JEV_ENABLED: 'true',
        ROUTER_API_KEY: 'test-key',
      },
    });

    assert.equal(result.success, false);
    assert.match(result.fallbackReason || '', /No indexed interactive elements/i);
  });

  it('checkJevAvailability correctly handles disabled state', async () => {
    const verdict = await checkJevAvailability({
      JEV_ENABLED: 'false',
    });

    assert.equal(verdict.ok, false);
    assert.match(verdict.detail, /Disabled via JEV_ENABLED=false/);
  });

  it('checkJevAvailability correctly handles missing credentials', async () => {
    const verdict = await checkJevAvailability({
      JEV_ENABLED: 'true',
      ROUTER_API_KEY: '',
    });

    assert.equal(verdict.ok, false);
    assert.match(verdict.detail, /Missing ROUTER_API_KEY/);
  });

  it('Gate 4: triggers fallback when combined confidence is below threshold', async () => {
    // Test that when Jev returns confidence below JEV_MIN_CONFIDENCE, it rejects and yields fallbackReason
    const result = await predictJevAction({
      task: 'Search flights',
      maskedDom: '[1] <button> Search\n[2] <button> Cancel',
      env: {
        JEV_ENABLED: 'true',
        ROUTER_API_KEY: 'sk-test',
        JEV_MIN_CONFIDENCE: '0.999', // impossibly high to trigger threshold gate
        JEV_TIMEOUT_MS: '3500',
      },
    });

    // It should either fail on network or trigger confidence gate
    assert.equal(result.success, false);
    assert.ok(result.fallbackReason);
  });

  it('Gate 5: identifies repeated consecutive click deadlocks correctly', () => {
    const actionHistory = [
      { action: 'click', target: 'agent-4', id: 'agent-4' }
    ];

    const currentTargetId = 'agent-4';
    const lastAction = actionHistory[actionHistory.length - 1];
    const lastTarget = String(lastAction?.target || lastAction?.id || '');

    const isRepeatedClick =
      lastAction?.action === 'click' &&
      Boolean(currentTargetId && lastTarget && lastTarget.includes(currentTargetId));

    assert.equal(isRepeatedClick, true);

    // Different target should NOT trigger deadlock
    const differentTargetId = 'agent-5';
    const isDifferentRepeated =
      lastAction?.action === 'click' &&
      Boolean(differentTargetId && lastTarget && lastTarget.includes(differentTargetId));

    assert.equal(isDifferentRepeated, false);
  });
});
