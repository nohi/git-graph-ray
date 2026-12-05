import { mkdirSync, mkdtempSync, realpathSync } from 'node:fs';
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
 * Resolves a path the way Git reports it. On Windows the `.native` variant
 * also expands 8.3 short names (for example `RUNNER~1`), which plain
 * `realpathSync` leaves untouched. Falls back to the input when resolving fails.
 */
function canonicalize(dir: string): string {
  try {
    return realpathSync.native(dir);
  } catch {
    return dir;
  }
}

/**
 * Creates a temporary directory for tests. Uses the system temp directory, but
 * falls back to a repository-local directory (which `tmp/` keeps out of Git)
 * when the system temp directory is not writable, for example inside a sandbox
 * that denies temp writes. `prefix` follows the `mkdtempSync` naming rules.
 * The returned path is canonicalized so it can be compared with paths that
 * Git reports.
 */
export function makeTempDir(prefix: string): string {
  try {
    return canonicalize(mkdtempSync(join(tmpdir(), prefix)));
  } catch (error) {
    if (error instanceof Error && 'code' in error && UNWRITABLE_TEMP.has((error as NodeJS.ErrnoException).code ?? '')) {
      return canonicalize(mkdtempSync(join(fallbackDir(), prefix)));
    }
    throw error;
  }
}
