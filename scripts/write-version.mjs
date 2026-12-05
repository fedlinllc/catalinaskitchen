// Writes public/version.json at build time: the commit being built, its tag if any, and the build time.
// Public file: no secrets, no environment values, no hostnames.
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const git = (cmd) => execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

// Hosts that build without a .git directory (Vercel) or from a bare checkout (Cloudflare Pages) expose the commit in the environment.
const envSha = process.env.VERSION_SHA || process.env.VERCEL_GIT_COMMIT_SHA || process.env.CF_PAGES_COMMIT_SHA;
const sha = (envSha || git('git rev-parse HEAD')).toLowerCase();
if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error('version.json: not a 40-character commit SHA');

let tag = null;
try { tag = git('git describe --tags --exact-match'); } catch { /* untagged build */ }

mkdirSync('public', { recursive: true });
writeFileSync(
  'public/version.json',
  JSON.stringify({ sha, tag, built_at: new Date().toISOString() }, null, 2) + '\n',
);
