import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
let commit = 'development';
let releaseNotes = [];

try {
  commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
  const log = execFileSync('git', ['log', '-n', '3', '--pretty=format:%s'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  releaseNotes = log
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 2 && !/^merge\s/i.test(line));
} catch {
  /* git unavailable */
}

const builtAt = new Date().toISOString();
const buildId = `${pkg.version}-${builtAt.replace(/\D/g, '').slice(0, 14)}-${commit}`;
const info = { version: pkg.version, buildId, commit, builtAt };

mkdirSync('src/app/core/version', { recursive: true });
writeFileSync('src/app/core/version/build-info.ts', `export const BUILD_INFO = ${JSON.stringify(info)} as const;\n`);
writeFileSync(
  'public/version.json',
  JSON.stringify(
    {
      ...info,
      releasedAt: builtAt,
      forceLogout: true,
      releaseNotes,
    },
    null,
    2,
  ) + '\n',
);
