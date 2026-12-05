// Writes the GitHub release notes for a version to stdout. Used by .github/workflows/docker-publish.yml.
//
//   node scripts/release-notes.ts <version> [previous tag]
//
// The notes hold the "What's new" entry from src/changelog.ts for the version's x.y series (in English),
// the commits since the previous version, and how to update. Needs Node 22.18 or newer (runs TypeScript).
import { execFileSync } from 'node:child_process';
import { CHANGELOG, compareVersions } from '../src/changelog.ts';

const REPO = 'https://github.com/Emigrante/guiderr';
const IMAGE = 'ghcr.io/emigrante/guiderr:latest';

const [version, previousTag] = process.argv.slice(2);
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('Usage: node scripts/release-notes.ts <x.y.z> [previous tag]');
  process.exit(1);
}

const series = version.split('.').slice(0, 2).join('.');
const entry = CHANGELOG.find((e) => e.version.split('.').slice(0, 2).join('.') === series);

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const commits = previousTag
  ? git('log', '--no-merges', '--format=- %s', `${previousTag}..v${version}`)
      .split('\n')
      .filter(Boolean)
  : [];

const out: string[] = [];
out.push('```bash', `docker pull ${IMAGE}`, '```', '');
if (entry) {
  // The series' own news, then that of its patch releases up to this version.
  const updates = (entry.updates || []).filter((u) => compareVersions(u.version, version) <= 0);
  const items = [...entry.items.en, ...updates.flatMap((u) => u.items.en)];
  out.push(`## What's new in ${series}`, '', ...items.map((item) => `- ${item}`), '');
}
if (commits.length) {
  out.push(previousTag ? `## Changes since ${previousTag.replace(/^v/, '')}` : '## Changes', '', ...commits, '');
}
out.push(
  '## Updating',
  '',
  '```bash',
  'docker compose pull',
  'docker compose up -d',
  '```',
  '',
  'Your data is kept and upgraded automatically. The administrator sees what is new the first time they sign in.',
  ''
);
if (previousTag) out.push(`**Full changelog:** ${REPO}/compare/${previousTag}...v${version}`);

process.stdout.write(out.join('\n') + '\n');
