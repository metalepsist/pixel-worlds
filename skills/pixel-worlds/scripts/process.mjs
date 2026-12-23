import { execFileSync, execSync } from 'node:child_process';

const options = (cwd) => ({ cwd, encoding: 'utf8', maxBuffer: 1e8 });
const FIXED_SHELL_COMMANDS = new Set(['npm outdated --json', 'npm install', 'npm run build', 'npm run app']);

// User and project values belong in argv. The shell runner below is only for fixed commands.
export function runNode(script, args = [], { cwd, quiet = false } = {}) {
  const t = execFileSync(process.execPath, [script, ...args], options(cwd));
  if (!quiet) console.log(t.trimEnd());
  return t;
}

export function runFixedShell(command, { cwd, quiet = false } = {}, execute = execSync) {
  if (!FIXED_SHELL_COMMANDS.has(command)) throw new Error(`not a fixed shell command: ${command}`);
  const t = execute(command, options(cwd));
  if (!quiet) console.log(t.trimEnd());
  return t;
}
