// Runs a bash script with Git Bash. PowerShell and cmd have no `bash`, so the
// npm scripts go through this:  node platform/android/run-bash.js <script>
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const candidates = process.platform === 'win32'
  ? ['C:/Program Files/Git/bin/bash.exe', 'C:/Program Files (x86)/Git/bin/bash.exe', `${process.env.LOCALAPPDATA}/Programs/Git/bin/bash.exe`]
  : ['/bin/bash', '/usr/bin/bash'];
const bash = candidates.find(existsSync);
if (!bash) {
  console.error('Git Bash not found. Install Git for Windows from https://git-scm.com and try again.');
  process.exit(1);
}
const result = spawnSync(bash, process.argv.slice(2), { stdio: 'inherit' });
process.exit(result.status ?? 1);
