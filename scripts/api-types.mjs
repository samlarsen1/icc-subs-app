// Writes src/api/schema.ts from the contract in ../icc-subs-contract. Run by
// `npm run api:types`. The first line records the version, which wait-for-api.mjs relies on.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const contract = '../icc-subs-contract/openapi.yaml';
const version = /^ {2}version: (\d+\.\d+\.\d+)$/m.exec(readFileSync(contract, 'utf8'))?.[1];
if (!version) throw new Error('No version in the contract');
const types = execFileSync('npx', ['--yes', 'openapi-typescript@7', contract], {
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'ignore'],
});
const note = `// Generated from icc-subs-contract, contract ${version}, by \`npm run api:types\`. Do not edit by hand.`;
writeFileSync('src/api/schema.ts', `${note}\n${types}`);
execFileSync('npx', ['prettier', '--write', 'src/api/schema.ts']);
