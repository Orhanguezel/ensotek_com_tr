export type CatalogResult = 'success' | 'mailFailed' | 'unconfirmed' | 'error';

export function catalogResult(status: number, body: unknown): CatalogResult {
  // The spam filter acknowledges the request without creating a record.
  if (status !== 201 || !body || typeof body !== 'object' ||
      !('id' in body) || typeof body.id !== 'string' || !body.id.trim()) return 'error';
  if (!('status' in body)) return 'unconfirmed';
  if (body.status === 'failed') return 'mailFailed';
  if (body.status !== 'new' || !('last_attempt_at' in body) ||
      typeof body.last_attempt_at !== 'string' || !Number.isFinite(Date.parse(body.last_attempt_at))) {
    return 'unconfirmed';
  }
  return 'success';
}
