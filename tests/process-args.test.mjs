import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { setDirectVersion } from '../skills/pixel-worlds/scripts/dependencies.mjs';
import { runFixedShell, runNode } from '../skills/pixel-worlds/scripts/process.mjs';

const root = resolve(import.meta.dirname, '..');

test('runNode passes harmless special values as literal argv', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pixel-worlds-argv-'));
  try {
    const recorder = join(dir, 'record.mjs');
    writeFileSync(recorder, 'process.stdout.write(JSON.stringify(process.argv.slice(2)))\n');
    const values = ['Moon & Tea', 'two words', '-leading', "artist's note", '庭の世界'];
    assert.deepEqual(JSON.parse(runNode(recorder, values, { cwd: dir, quiet: true })), values);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the Windows-compatible shell path accepts only a fixed command', () => {
  const calls = [];
  const output = runFixedShell('npm run app', { cwd: 'project', quiet: true }, (command, options) => {
    calls.push([command, options.cwd]);
    return 'ok';
  });
  assert.equal(output, 'ok');
  assert.deepEqual(calls, [['npm run app', 'project']]);
  assert.throws(() => runFixedShell('npm run preview', { quiet: true }, () => 'unexpected'), /not a fixed shell command/);
});

test('upgrade keeps exact pins exact and preserves existing range styles', () => {
  const manifest = { dependencies: { exact: '1.0.0', caret: '^1.0.0' }, devDependencies: { tilde: '~1.0.0' } };
  setDirectVersion(manifest, 'exact', '1.1.0');
  setDirectVersion(manifest, 'caret', '1.1.0');
  setDirectVersion(manifest, 'tilde', '1.1.0');
  assert.deepEqual(manifest, { dependencies: { exact: '1.1.0', caret: '^1.1.0' }, devDependencies: { tilde: '~1.1.0' } });
});

test('new-project keeps package and lock names in sync for a Unicode name', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pixel-worlds-project-'));
  const target = join(dir, 'two words');
  try {
    runNode(join(root, 'skills/pixel-worlds/scripts/new-project.mjs'), [target, "München – Night's Sky", '--empty'], { cwd: root, quiet: true });
    const manifest = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'));
    const lock = JSON.parse(readFileSync(join(target, 'package-lock.json'), 'utf8'));
    assert.equal(manifest.name, 'munchen-nights-sky');
    assert.equal(lock.name, manifest.name);
    assert.equal(lock.packages[''].name, manifest.name);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
