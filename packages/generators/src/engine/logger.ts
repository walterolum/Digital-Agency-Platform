export const logger = {
  info: (...args: unknown[]) => console.log('[Generators]', ...args),
  error: (...args: unknown[]) => console.error('[Generators]', ...args),
  warn: (...args: unknown[]) => console.warn('[Generators]', ...args),
  debug: (...args: unknown[]) => console.debug('[Generators]', ...args),
};
