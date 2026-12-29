// Promotes the current release candidate to a stable release.
//
//   node .github/scripts/release-stable.mjs promote
//     Reads the rc version from the release-please manifest (e.g. 8.1.0-rc.3),
//     sets the manifest and package.json to the stable version (8.1.0) and adds
//     a CHANGELOG section that merges every rc since the previous stable
//     release. Writes `version=<stable>` to $GITHUB_OUTPUT when set.
//
//   node .github/scripts/release-stable.mjs notes <version>
//     Prints the CHANGELOG section of <version> (without its heading), used as
//     the GitHub release notes.
//
// release-please cannot do this itself: it skips the release PR when there are
// no new user-facing commits since the last rc, which is the normal case when
// a tested rc is promoted.

import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const MANIFEST = '.release-please-manifest.json';
const PACKAGE = 'package.json';
const CHANGELOG = 'CHANGELOG.md';
const REPO_URL = `https://github.com/${process.env.GITHUB_REPOSITORY ?? 'Vizzuality/mangrove-atlas'}`;

const VERSION_HEADING = /^## \[?v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)\]?/;
const RC_VERSION = /^(\d+\.\d+\.\d+)-rc\.\d+$/;
const SECTION_ORDER = [
  '⚠ BREAKING CHANGES',
  'Features',
  'Bug Fixes',
  'Performance Improvements',
  'Reverts',
  'Code Refactoring',
  'Documentation',
  'Miscellaneous Chores',
];

function fail(message) {
  console.error(`::error::${message}`);
  process.exit(1);
}

/** Splits the changelog into the preamble and one entry per `## ` heading. */
function parseChangelog(text) {
  const lines = text.split('\n');
  const firstHeading = lines.findIndex((line) => line.startsWith('## '));
  const preamble = firstHeading === -1 ? lines : lines.slice(0, firstHeading);
  const entries = [];
  for (const line of firstHeading === -1 ? [] : lines.slice(firstHeading)) {
    if (line.startsWith('## ')) {
      entries.push({ version: VERSION_HEADING.exec(line)?.[1] ?? null, heading: line, body: [] });
    } else {
      entries.at(-1).body.push(line);
    }
  }
  return { preamble, entries };
}

/** Groups an entry's bullets by their `### ` section; continuation lines stay with their bullet. */
function collectBullets(body, sections) {
  let section = null;
  let bullet = null;
  for (const line of body) {
    if (line.startsWith('### ')) {
      section = line.slice(4).trim();
      if (!sections.has(section)) sections.set(section, []);
      bullet = null;
    } else if (section && line.startsWith('* ')) {
      bullet = [line];
      sections.get(section).push(bullet);
    } else if (bullet && line.trim() !== '') {
      bullet.push(line);
    } else {
      bullet = null;
    }
  }
}

function promote() {
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const current = manifest['.'];
  const stable = RC_VERSION.exec(current)?.[1];
  if (!stable) fail(`Current version ${current} is not a release candidate: nothing to promote.`);

  const { preamble, entries } = parseChangelog(readFileSync(CHANGELOG, 'utf8'));
  if (entries[0]?.version !== current) {
    fail(`CHANGELOG starts with ${entries[0]?.version ?? 'no release'}, expected ${current}.`);
  }

  // Every rc entry above the previous stable release goes into the stable notes.
  const sections = new Map();
  let previous = null;
  for (const entry of entries) {
    if (entry.version && !entry.version.includes('-')) {
      previous = entry.version;
      break;
    }
    collectBullets(entry.body, sections);
  }

  const ordered = [
    ...SECTION_ORDER.filter((name) => sections.has(name)),
    ...[...sections.keys()].filter((name) => !SECTION_ORDER.includes(name)),
  ];
  const seen = new Set();
  const notes = [
    `Promotes [${current}](${REPO_URL}/releases/tag/v${current}) to stable.`,
    ...ordered.flatMap((name) => {
      const bullets = sections
        .get(name)
        .map((bullet) => bullet.join('\n'))
        .filter((bullet) => !seen.has(bullet) && seen.add(bullet));
      return bullets.length ? ['', '', `### ${name}`, '', ...bullets] : [];
    }),
    '',
  ];

  const date = new Date().toISOString().slice(0, 10);
  const link = previous
    ? `${REPO_URL}/compare/v${previous}...v${stable}`
    : `${REPO_URL}/releases/tag/v${stable}`;
  const section = [`## [${stable}](${link}) (${date})`, '', ...notes];

  const changelog = [...preamble, ...section, ...entries.flatMap((e) => [e.heading, ...e.body])];
  writeFileSync(CHANGELOG, changelog.join('\n'));

  manifest['.'] = stable;
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

  const pkg = readFileSync(PACKAGE, 'utf8');
  writeFileSync(PACKAGE, pkg.replace(/("version":\s*")[^"]+(")/, `$1${stable}$2`));

  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `version=${stable}\n`);
  console.log(
    `Promoted ${current} to ${stable}${previous ? ` (previous stable: ${previous})` : ''}.`
  );
}

function notes(version) {
  if (!version) fail('Usage: release-stable.mjs notes <version>');
  const { entries } = parseChangelog(readFileSync(CHANGELOG, 'utf8'));
  const entry = entries.find((e) => e.version === version);
  if (!entry) fail(`No CHANGELOG section for ${version}.`);
  console.log(entry.body.join('\n').trim());
}

const [command, arg] = process.argv.slice(2);
if (command === 'promote') promote();
else if (command === 'notes') notes(arg);
else fail('Usage: release-stable.mjs promote | notes <version>');
