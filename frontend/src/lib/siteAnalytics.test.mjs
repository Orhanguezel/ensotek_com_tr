import { expect, test } from 'bun:test';
import { setLeadAnalyticsContext } from '../../../../packages/shared-ui/public/lib/lead-tracking';
import { savedRequest } from './siteAnalytics';

test('only consented and persisted resource requests are counted once without contact data', () => {
  const events = [];
  globalThis.window = { dataLayer: { push: args => events.push(Array.from(args)) } };
  globalThis.location = { pathname: '/tr', search: '?email=private@example.com' };
  const saved = { id: 'secret-id', email: 'private@example.com', status: 'failed' };
  setLeadAnalyticsContext();
  savedRequest('catalog_request', 201, saved);
  expect(events).toHaveLength(0);
  setLeadAnalyticsContext({ measurementId: 'G-TEST123', locale: 'tr' });
  savedRequest('catalog_request', 200, saved);
  savedRequest('catalog_request', 201, {});
  savedRequest('catalog_request', 201, { ...saved, is_test: true });
  savedRequest('catalog_request', 201, saved);
  savedRequest('catalog_request', 201, saved);
  savedRequest('datasheet_request', 201, { id: 'other-id' });
  setLeadAnalyticsContext();
  savedRequest('datasheet_request', 201, { id: 'after' });
  expect(events.map(e => e[1])).toEqual(['catalog_request','datasheet_request']);
  expect(JSON.stringify(events)).not.toMatch(/secret-id|other-id|private|@/);
});
