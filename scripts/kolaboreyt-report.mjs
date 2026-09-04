#!/usr/bin/env node
// ---------------------------------------------------------------------------
// wordandsong — post build reports to Kolaboreyt.
//
// Runs from .github/workflows/kolaboreyt-report.yml. The API token comes from
// the KOLABOREYT_API_TOKEN repo secret and is never written to the repo, the
// image, or the logs.
//
//   node scripts/kolaboreyt-report.mjs            # report the current commit
//   node scripts/kolaboreyt-report.mjs --probe    # describe the API, post nothing
//   node scripts/kolaboreyt-report.mjs --backfill # post the whole history
//
// Backfill flags:
//   --limit=N     stop after N new items (default: all)
//   --delay=MS    pause between items (default: 1500)
//   --dry-run     print what would be posted, post nothing
//
// The Kolaboreyt write API is not publicly documented, so this script does not
// assume a mutation shape. It tries the plausible candidates in order, keeps
// the first that works, and logs every attempt. Once a real success shows up
// in the Actions log we can delete the candidates that lost.
// ---------------------------------------------------------------------------

import { execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const ENDPOINT = process.env.KOLABOREYT_ENDPOINT ?? 'https://api.kolaboreyt.com/api/v2';
const API_VERSION = process.env.KOLABOREYT_API_VERSION ?? '2026-07';
const TOKEN = process.env.KOLABOREYT_API_TOKEN;
const BOARD_ID = process.env.KOLABOREYT_BOARD_ID;
// Which section of the board to write into, matched by title. Resolved to an
// id at runtime, because group ids are not surfaced anywhere in the web app.
const GROUP_NAME = process.env.KOLABOREYT_GROUP_NAME ?? 'CLING';
const REPO = process.env.GITHUB_REPOSITORY ?? 'South-NSW-Conference-Office/wordandsong';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split('=')[1] : fallback;
};
const has = (name) => process.argv.includes(`--${name}`);

const PROBE = has('probe');
const BACKFILL = has('backfill');
const DRY_RUN = has('dry-run');
const LIMIT = Number(arg('limit', Infinity));
const DELAY = Number(arg('delay', 1500));

if (!TOKEN) {
  console.error('KOLABOREYT_API_TOKEN is not set — is the repo secret configured?');
  process.exit(1);
}
if (!BOARD_ID) {
  console.error('KOLABOREYT_BOARD_ID is not set — check the workflow env block.');
  process.exit(1);
}

async function gql(query, variables = {}) {
  let res;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'API-Version': API_VERSION,
        Authorization: TOKEN,
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch (err) {
    // DNS failure, connection refused, TLS error. Surface it as a normal
    // failed result so callers report it like any other error instead of
    // dying with a stack trace mid-backfill.
    return { ok: false, status: 0, raw: `network error: ${err.cause?.message ?? err.message}` };
  }

  const text = await res.text();
  try {
    return { ok: res.ok, status: res.status, ...JSON.parse(text) };
  } catch {
    return { ok: res.ok, status: res.status, raw: text.slice(0, 2000) };
  }
}

// A GraphQL 200 with an `errors` array is still a failure. Treat it as one.
const failed = (r) => !r.ok || (Array.isArray(r.errors) && r.errors.length > 0);
const reason = (r) =>
  r.errors?.map((e) => e.message).join('; ') ?? r.raw ?? `HTTP ${r.status}`;

// --- creating items --------------------------------------------------------

// Ordered guesses at the mutation shape. The winner is cached after the first
// success so a long backfill doesn't re-try the losing shapes 88 times.
let winner = null;

function candidates(name, body, groupId) {
  return [
    {
      label: 'create_item(board_id, group_id, item_name)',
      query: `mutation ($board: ID!, $group: ID!, $name: String!) {
                create_item(board_id: $board, group_id: $group, item_name: $name) { id name }
              }`,
      variables: { board: BOARD_ID, group: groupId, name },
    },
    {
      label: 'createItem(boardId, groupId, name)',
      query: `mutation ($board: ID!, $group: ID!, $name: String!) {
                createItem(boardId: $board, groupId: $group, name: $name) { id name }
              }`,
      variables: { board: BOARD_ID, group: groupId, name },
    },
    {
      label: 'createItem(input:{boardId,groupId,name,description})',
      query: `mutation ($input: CreateItemInput!) {
                createItem(input: $input) { id name }
              }`,
      variables: {
        input: { boardId: BOARD_ID, groupId, name, description: body },
      },
    },
  ];
}

// Returns the created item, or throws with every error the server gave us.
async function createItem(name, body, groupId) {
  const tries = candidates(name, body, groupId);
  const ordered = winner ? tries.filter((c) => c.label === winner) : tries;
  const errors = [];

  for (const c of ordered) {
    const res = await gql(c.query, c.variables);
    if (!failed(res)) {
      if (!winner) console.log(`✅ mutation shape confirmed: ${c.label}`);
      winner = c.label;
      return res.data;
    }
    errors.push(`${c.label} — ${reason(res)}`);
  }
  throw new Error(errors.join('\n  '));
}

// --- reading the board -----------------------------------------------------

// Used to make backfill resumable: anything already on the board is skipped.
async function existingItemNames() {
  const res = await gql(
    `query ($ids: [ID!]) { boards(ids: $ids) { items { id name } } }`,
    { ids: [BOARD_ID] },
  );
  if (failed(res)) {
    throw new Error(`could not read existing items: ${reason(res)}`);
  }
  const items = res.data?.boards?.[0]?.items ?? [];
  return new Set(items.map((i) => i.name));
}

// Find the section to write into by title. Refuse to guess: writing 88 items
// into the wrong section of a board three people share is not something to
// recover from by hand.
async function resolveGroupId() {
  const res = await gql(
    `query ($ids: [ID!]) { boards(ids: $ids) { groups { id title } } }`,
    { ids: [BOARD_ID] },
  );
  if (failed(res)) {
    throw new Error(`could not read board sections: ${reason(res)}`);
  }
  const groups = res.data?.boards?.[0]?.groups ?? [];
  const match = groups.find(
    (g) => g.title?.trim().toLowerCase() === GROUP_NAME.trim().toLowerCase(),
  );
  if (!match) {
    const titles = groups.map((g) => `"${g.title}"`).join(', ') || '(none)';
    throw new Error(`no section titled "${GROUP_NAME}" on this board. Found: ${titles}`);
  }
  console.log(`Writing into section "${match.title}" (${match.id})`);
  return match.id;
}

// --- the commits -----------------------------------------------------------

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function itemFor({ sha, subject, date, author }) {
  const short = sha.slice(0, 7);
  return {
    // The short SHA leads the name so dedupe is exact and the board sorts
    // sensibly. Kolaboreyt truncates long names, so keep it bounded.
    name: `${short} — ${subject}`.slice(0, 200),
    body: [
      `**Commit** [\`${short}\`](https://github.com/${REPO}/commit/${sha})`,
      `**Subject** ${subject}`,
      `**Date** ${date}`,
      `**Author** ${author}`,
    ].join('\n'),
  };
}

function historicCommits() {
  // Oldest first, so the board reads chronologically as it fills.
  const log = git(
    'log',
    'origin/main',
    '--reverse',
    '--format=%H\x1f%s\x1f%ad\x1f%an',
    '--date=short',
  );
  return log
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [sha, subject, date, author] = line.split('\x1f');
      return { sha, subject, date, author };
    });
}

function currentCommit() {
  const sha = process.env.GITHUB_SHA ?? git('rev-parse', 'HEAD');
  const subject =
    (process.env.COMMIT_MESSAGE ?? '').split('\n')[0].trim() ||
    git('log', '-1', '--format=%s', sha);
  return {
    sha,
    subject,
    date: git('log', '-1', '--format=%ad', '--date=short', sha),
    author: process.env.GITHUB_ACTOR ?? git('log', '-1', '--format=%an', sha),
  };
}

// --- modes -----------------------------------------------------------------

async function probe() {
  console.log('--- auth ---');
  console.log(JSON.stringify(await gql('query { me { id name email } }'), null, 2));

  console.log('\n--- target board ---');
  console.log(
    JSON.stringify(
      await gql(
        `query ($ids: [ID!]) {
           boards(ids: $ids) {
             id
             name
             groups { id title }
             columns { id title type }
           }
         }`,
        { ids: [BOARD_ID] },
      ),
      null,
      2,
    ),
  );

  console.log('\n--- mutations ---');
  const schema = await gql(`
    query {
      __schema {
        mutationType {
          fields { name args { name type { name kind ofType { name kind } } } }
        }
      }
    }
  `);
  const fields = schema.data?.__schema?.mutationType?.fields;
  if (!fields) {
    console.log('introspection unavailable (normal on production APIs):');
    console.log(JSON.stringify(schema, null, 2));
    return;
  }
  for (const f of fields) {
    const args = f.args
      .map((a) => `${a.name}: ${a.type.name ?? a.type.ofType?.name ?? a.type.kind}`)
      .join(', ');
    console.log(`${f.name}(${args})`);
  }
}

async function report() {
  const item = itemFor(currentCommit());
  console.log(`Reporting "${item.name}" to board ${BOARD_ID}`);
  try {
    const groupId = await resolveGroupId();
    console.log(JSON.stringify(await createItem(item.name, item.body, groupId), null, 2));
  } catch (err) {
    // Fail loudly: a reporting step that quietly does nothing is worse than no
    // reporting step, because the board then looks current when it isn't.
    console.error(`\nNo candidate mutation succeeded:\n  ${err.message}`);
    console.error('Run the workflow with mode=probe to see the real schema.');
    process.exit(1);
  }
}

async function backfill() {
  const commits = historicCommits();
  console.log(`${commits.length} commits on origin/main`);

  // A dry run should be inspectable without a working API, so tolerate the
  // board read failing here — it only costs us dedupe against what's already
  // posted, which a dry run isn't going to act on anyway.
  let seen = new Set();
  try {
    seen = await existingItemNames();
    console.log(`${seen.size} items already on the board`);
  } catch (err) {
    if (!DRY_RUN) throw err;
    console.log(`(could not read the board: ${err.message} — listing everything)`);
  }

  const todo = commits.map(itemFor).filter((i) => !seen.has(i.name));
  console.log(`${todo.length} to post` + (Number.isFinite(LIMIT) ? ` (limit ${LIMIT})` : ''));

  if (DRY_RUN) {
    todo.slice(0, LIMIT).forEach((i) => console.log(`  would post: ${i.name}`));
    return;
  }

  const groupId = await resolveGroupId();

  let posted = 0;
  for (const item of todo) {
    if (posted >= LIMIT) {
      console.log(`\nReached limit of ${LIMIT}. Re-run to continue where this left off.`);
      break;
    }
    try {
      await createItem(item.name, item.body, groupId);
      posted += 1;
      console.log(`[${posted}/${Math.min(todo.length, LIMIT)}] ${item.name}`);
    } catch (err) {
      // Stop on the first failure rather than hammering the API 80 more times.
      // Everything already posted stays; re-running skips it and resumes.
      console.error(`\nFailed on ${item.name}:\n  ${err.message}`);
      console.error(`\nPosted ${posted} before stopping. Re-run to resume.`);
      process.exit(1);
    }
    await sleep(DELAY);
  }
  console.log(`\nDone. Posted ${posted} item(s).`);
}

try {
  await (PROBE ? probe() : BACKFILL ? backfill() : report());
} catch (err) {
  // One clear line in the Actions log beats a stack trace through undici.
  console.error(`\n${err.message}`);
  process.exit(1);
}
