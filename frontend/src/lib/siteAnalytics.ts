import { trackResourceRequest } from '../../../../packages/shared-ui/public/lib/lead-tracking';
import { catalogResult } from './catalogRequest';

export function savedRequest(name: 'catalog_request' | 'datasheet_request', status: number, row: unknown) {
  if (!row || typeof row !== 'object' || !('id' in row) || typeof row.id !== 'string' ||
      ('is_test' in row && row.is_test) || catalogResult(status, row) === 'error') return;
  trackResourceRequest(name, row.id);
}
