import { expect, test } from 'bun:test';
import { catalogResult } from './catalogRequest';

const id = 'a0927d04-54ae-4a43-807b-4258bfb6f4f9';
test('only a persisted request with a verification attempt confirms the mail', () => {
  const saved = { id, status: 'new', last_attempt_at: '2027-01-01T10:00:00Z' };
  expect(catalogResult(201, saved)).toBe('success');
  expect(catalogResult(201, { ...saved, status: 'failed' })).toBe('mailFailed');
  expect(catalogResult(201, { id, status: 'new' })).toBe('unconfirmed');
  expect(catalogResult(201, { ...saved, status: 'unknown' })).toBe('unconfirmed');
  for (const body of [null, {}, { ok: true }, { ...saved, id: '' }]) {
    expect(catalogResult(201, body)).toBe('error');
  }
  expect(catalogResult(200, { ok: true })).toBe('error');
  expect(catalogResult(500, saved)).toBe('error');
});
