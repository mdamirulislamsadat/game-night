// Runs every test: each game's rules test (games/<id>/test.js) and the relay.
//   npm test
import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const tests = [
  ...readdirSync(path.join(root, 'games'))
    .map(id => path.join(root, 'games', id, 'test.js'))
    .filter(existsSync),
  path.join(root, 'platform', 'test', 'relay.test.js'),
];

let failed = 0;
for (const file of tests) {
  const r = spawnSync(process.execPath, [file], { stdio: 'inherit' });
  if (r.status !== 0) {
    failed++;
    console.error(`FAILED: ${path.relative(root, file)}`);
  }
}
console.log(failed ? `\n${failed} test file(s) failed` : `\nAll ${tests.length} test files passed`);
process.exit(failed ? 1 : 0);
