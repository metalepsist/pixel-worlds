// Ends a round of work: refreshes stale menu pictures, checks every world, and notes the change in the project's notes/changelog.md.
//   node finish.mjs "what changed"  [--project=<folder>] [--desktop] [--quick]     --quick skips the checks; --desktop also rebuilds the exe
import { appendFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { project, needServer } from './common.mjs';
import { runFixedShell, runNode } from './process.mjs';
const note = process.argv.slice(2).find((a) => !a.startsWith('--')), dir = project();
if (!note) { console.error('usage: node finish.mjs "what changed"'); process.exit(1); }
await needServer(dir);
const time = (d) => Math.max(...readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => statSync(join(f.parentPath, f.name)).mtimeMs));
const worlds = readdirSync(join(dir, 'src/worlds')).filter((w) => existsSync(join(dir, 'src/worlds', w, 'meta.js')));
const engine = Math.max(time(join(dir, 'src/engine')), statSync(join(dir, 'src/covers.js')).mtimeMs), old = worlds.filter((w) => { const c = join(dir, `public/covers/${w}-l.webp`); return !existsSync(c) || statSync(c).mtimeMs < Math.max(engine, time(join(dir, 'src/worlds', w))); });
if (old.length) runNode('tools/covers.mjs', old, { cwd: dir });
if (!process.argv.includes('--quick') && /not saved/.test(runNode('tools/analyze.mjs', ['--save'], { cwd: dir }))) { console.error('\nFix this first.'); process.exit(1); }
mkdirSync(join(dir, 'notes'), { recursive: true });
appendFileSync(join(dir, 'notes/changelog.md'), `- ${new Date().toLocaleDateString('sv')} (${worlds.join(', ')}): ${note}\n`);
console.log('\nnoted in notes/changelog.md. Wishes and lessons go into notes/taste.md by hand.');
if (process.argv.includes('--desktop')) runFixedShell('npm run app', { cwd: dir });
