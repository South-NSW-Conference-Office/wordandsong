#!/usr/bin/env node
// ---------------------------------------------------------------------------
// wordandsong — post a build report to Kolaboreyt on every push.
//
// Runs from .github/workflows/kolaboreyt-report.yml. The API token comes from
// the KOLABOREYT_API_TOKEN repo secret and is never written to the repo, the
// image, or the logs.
//
// The Kolaboreyt write API is not publicly documented, so this script does not
// assume a mutation shape. It tries the plausible candidates in order, logs
// exactly what it sent and what came back, and remembers nothing between runs.
// Once we have seen a real success in the Actions log we can delete the
// candidates that lost and keep the one that won.
//
//   node scripts/kolaboreyt-report.mjs           # post a report
//   node scripts/kolaboreyt-report.mjs --probe   # describe the API, post nothing
// ---------------------------------------------------------------------------

const ENDPOINT = process.env.KOLABOREYT_ENDPOINT ?? 'https://api.kolaboreyt.com/api/v2';
const API_VERSION = process.env.KOLABOREYT_API_VERSION ?? '2026-07';
const TOKEN = process.env.KOLABOREYT_API_TOKEN;
const BOARD_ID = process.env.KOLABOREYT_BOARD_ID;

const PROBE = process.argv.includes('--probe');

if (!TOKEN) {
  console.error('KOLABOREYT_API_TOKEN is not set — is the repo secret configured?');
  process.exit(1);
}
if (!BOARD_ID) {
  console.error('KOLABOREYT_BOARD_ID is not set — check the workflow env block.');
  process.exit(1);
}

async function gql(query, variables = {}) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'API-Version': API_VERSION,
      Authorization: TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  const text = await res.text();
  try {
    return { ok: res.ok, status: res.status, ...JSON.parse(text) };
  } catch {
    return { ok: res.ok, status: res.status, raw: text.slice(0, 2000) };
  }
}

// A GraphQL 200 with an `errors` array is still a failure. Treat it as one.
const failed = (r) => !r.ok || (Array.isArray(r.errors) && r.errors.length > 0);

// --- what we are reporting -------------------------------------------------

function buildReport() {
  const sha = process.env.GITHUB_SHA ?? 'local';
  const repo = process.env.GITHUB_REPOSITORY ?? 'South-NSW-Conference-Office/wordandsong';
  const ref = (process.env.GITHUB_REF_NAME ?? 'unknown').trim();
  const actor = process.env.GITHUB_ACTOR ?? 'unknown';
  const runId = process.env.GITHUB_RUN_ID;
  const msg = (process.env.COMMIT_MESSAGE ?? '').split('\n')[0].trim() || '(no message)';
  const short = sha.slice(0, 7);

  return {
    name: `${short} — ${msg}`.slice(0, 200),
    body: [
      `**Commit** [\`${short}\`](https://github.com/${repo}/commit/${sha})`,
      `**Message** ${msg}`,
      `**Branch** ${ref}`,
      `**Author** ${actor}`,
      runId ? `**Run** https://github.com/${repo}/actions/runs/${runId}` : null,
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

// --- describe the API ------------------------------------------------------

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

// --- create the item -------------------------------------------------------

// Ordered guesses at the mutation shape. The first that returns without errors
// wins; every attempt is logged so the Actions output tells us which is real.
function candidates({ name, body }) {
  return [
    {
      label: 'create_item(board_id, item_name)',
      query: `mutation ($board: ID!, $name: String!) {
                create_item(board_id: $board, item_name: $name) { id name }
              }`,
      variables: { board: BOARD_ID, name },
    },
    {
      label: 'createItem(boardId, name)',
      query: `mutation ($board: ID!, $name: String!) {
                createItem(boardId: $board, name: $name) { id name }
              }`,
      variables: { board: BOARD_ID, name },
    },
    {
      label: 'createItem(input:{boardId,name,description})',
      query: `mutation ($input: CreateItemInput!) {
                createItem(input: $input) { id name }
              }`,
      variables: { input: { boardId: BOARD_ID, name, description: body } },
    },
  ];
}

async function report() {
  const item = buildReport();
  console.log(`Reporting "${item.name}" to board ${BOARD_ID}`);

  for (const c of candidates(item)) {
    const res = await gql(c.query, c.variables);
    if (!failed(res)) {
      console.log(`✅ ${c.label} succeeded`);
      console.log(JSON.stringify(res.data, null, 2));
      return;
    }
    const why = res.errors?.map((e) => e.message).join('; ') ?? res.raw ?? `HTTP ${res.status}`;
    console.log(`✗ ${c.label} — ${why}`);
  }

  // Nothing worked. Fail loudly: a reporting step that quietly does nothing is
  // worse than no reporting step, because the board looks up to date.
  console.error('\nNo candidate mutation succeeded. Run with --probe to see the real schema.');
  process.exit(1);
}

await (PROBE ? probe() : report());
