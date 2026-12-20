import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

/**
 * Increments the patch version in package.json (major.minor.patch -> major.minor.(patch+1)).
 * Used by .githooks/pre-commit so every new commit gets a higher version automatically.
 * Set SKIP_VERSION_BUMP=1 to skip bumping for a specific commit.
 */
if (process.env.SKIP_VERSION_BUMP === '1') {
  process.exit(0);
}

const args = new Set(process.argv.slice(2));
const stagePackage = args.has('--stage');

// If running from pre-commit and package.json already has a staged version bump, don't double-bump.
if (stagePackage) {
  try {
    const diff = execFileSync('git', ['diff', '--cached', '--', 'package.json'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    if (/^\+\s*"version"\s*:/m.test(diff)) {
      process.exit(0);
    }
  } catch {
    /* ignore */
  }
}

const raw = readFileSync('package.json', 'utf8');
const pkg = JSON.parse(raw);
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(pkg.version ?? '1.0.0'));
const [major, minor, patch] = match ? match.slice(1).map(Number) : [1, 0, 0];
const nextVersion = `${major}.${minor}.${patch + 1}`;

pkg.version = nextVersion;
writeFileSync('package.json', `${JSON.stringify(pkg, null, 2)}\n`);

if (stagePackage) {
  execFileSync('git', ['add', 'package.json'], { stdio: 'inherit' });
}

console.log(`[odivon-version] ${major}.${minor}.${patch} -> ${nextVersion}`);
