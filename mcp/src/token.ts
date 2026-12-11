import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

// A per-user folder, not the temp folder: on Linux /tmp is shared, and a file or symlink planted there by another user would reach the agent.
export const CACHE_DIR = join(homedir(), '.cache', 'meloduo');
export const tokenFile = (port: number | string) => join(CACHE_DIR, `agent-${port}.token`);
// The daemon may restart with a new token: read right before each connect. No file yet means no token.
export const readToken = (port: number | string) => {
  try {
    return readFileSync(tokenFile(port), 'utf8').trim() || undefined;
  } catch {
    return undefined;
  }
};
