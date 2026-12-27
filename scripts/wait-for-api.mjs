// Holds back a deploy until the live API is new enough for this app, so that the two can be
// merged in any order. Run by .github/workflows/deploy.yml.
//
//   node scripts/wait-for-api.mjs <https://host> [minutes to wait]
import { readFileSync } from 'node:fs';

const EVERY_MS = 10_000;
const [site, minutes = '12'] = process.argv.slice(2);
if (!site) throw new Error('usage: wait-for-api.mjs <https://host> [minutes to wait]');

const parse = (text) =>
  /^(\d+)\.(\d+)\.(\d+)$/
    .exec(text ?? '')
    ?.slice(1)
    .map(Number);

// `npm run api:types` writes the contract's version on the first line.
const [firstLine] = readFileSync(new URL('../src/api/schema.ts', import.meta.url), 'utf8').split(
  '\n',
);
const needed = / contract (\d+\.\d+\.\d+)/.exec(firstLine)?.[1];
if (!needed) throw new Error('src/api/schema.ts does not say which contract version it is from');

/** Whether `live` is the same as `wanted` or newer. */
function isEnough(live, wanted) {
  const [a, b] = [parse(live), parse(wanted)];
  if (!a) return false;
  const index = a.findIndex((part, i) => part !== b[i]);
  return index === -1 || a[index] > b[index];
}

async function liveVersion() {
  try {
    const response = await fetch(`${site}/api/health`, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return { note: `answered ${response.status}` };
    const version = response.headers.get('subs-contract-version');
    return version ? { version, note: `has ${version}` } : { note: 'does not say its version' };
  } catch {
    return { note: 'did not answer' };
  }
}

const giveUpAt = Date.now() + Number(minutes) * 60_000;
for (;;) {
  const { version, note } = await liveVersion();
  if (isEnough(version, needed)) {
    console.log(`The live API ${note}, and this app needs ${needed}.`);
    break;
  }
  if (Date.now() + EVERY_MS > giveUpAt) {
    console.error(
      `error: this app needs an API with contract ${needed}, but the live one ${note}.`,
    );
    console.error('Nothing was deployed. Deploy icc-subs-api, then run this again.');
    process.exit(1);
  }
  console.log(`Waiting for contract ${needed}. The live API ${note}.`);
  await new Promise((resolve) => setTimeout(resolve, EVERY_MS));
}
