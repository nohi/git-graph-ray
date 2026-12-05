import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** Errors that mean "this process may not write to the system temp directory". */
const UNWRITABLE_TEMP = new Set(['EPERM', 'EACCES', 'EROFS']);

let fallbackBase: string | undefined;

/** Repository-local base directory used only when the system temp directory is not writable. */
function fallbackDir(): string {
  if (!fallbackBase) {
    fallbackBase = join(process.cwd(), 'tmp', 'vitest-tmp');
    mkdirSync(fallbackBase, { recursive: true });
  }
  return fallbackBase;
}

/**
 * Creates a temporary directory for tests. Uses the system temp directory, but
 * falls back to a repository-local directory (which `tmp/` keeps out of Git)
 * when the system temp directory is not writable, for example inside a sandbox
 * that denies temp writes. `prefix` follows the `mkdtempSync` naming rules.
 */
export function makeTempDir(prefix: string): string {
  try {
    return mkdtempSync(join(tmpdir(), prefix));
  } catch (error) {
    if (error instanceof Error && 'code' in error && UNWRITABLE_TEMP.has((error as NodeJS.ErrnoException).code ?? '')) {
      return mkdtempSync(join(fallbackDir(), prefix));
    }
    throw error;
  }
}
