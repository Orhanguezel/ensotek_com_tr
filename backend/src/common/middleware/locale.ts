// src/common/middleware/locale.ts
import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  resolveLocaleFromHeaders,
  fallbackChain,
  ensureLocalesLoadedFromSettings,
  type Locale,
} from '@/core/i18n';
import { resolveRequestLocale } from '@ensotek/shared-backend/core/requestedLocale';

export async function localeMiddleware(req: FastifyRequest, _reply: FastifyReply) {
  await ensureLocalesLoadedFromSettings();
  const { locale } = resolveRequestLocale(req, resolveLocaleFromHeaders);
  (req as any).locale = locale as Locale;
  (req as any).localeFallbacks = fallbackChain(locale as Locale);
}
