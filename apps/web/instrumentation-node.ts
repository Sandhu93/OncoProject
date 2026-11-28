import type { Instrumentation } from 'next';

/**
 * One JSON line on stderr per server error. It is written with process.stderr, not console.error: the
 * production build removes every console call (see next.config.ts), which used to make this do nothing.
 * Kept in its own file because it uses a Node.js API, which the edge runtime does not have.
 */
export const logRequestError = (
  error: unknown,
  request: Parameters<Instrumentation.onRequestError>[1],
  context: Parameters<Instrumentation.onRequestError>[2],
): void => {
  process.stderr.write(
    JSON.stringify({
      level: 'error',
      message: error instanceof Error ? error.message : String(error),
      // Matches the "Reference" shown to the user on the error page.
      digest: error instanceof Error && 'digest' in error ? error.digest : undefined,
      stack: error instanceof Error ? error.stack : undefined,
      method: request.method,
      path: request.path,
      routePath: context.routePath,
      routeType: context.routeType,
      // Request headers are left out on purpose: they include cookies with access tokens.
    }) + '\n',
  );
};
