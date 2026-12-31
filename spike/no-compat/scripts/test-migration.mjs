// Builds ember-engines 0.15.0 (packages/ember-engines) and 1.0.0 (runtime/),
// packs them and the engines, and tests the same engine packages in one app per
// stage of a migration. The apps are installed from the tarballs, so peer
// dependencies resolve as they would from npm.
//
// Needs `pnpm install` in the repo's root and here first.
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const spike = fileURLToPath(new URL('..', import.meta.url));
const out = join(spike, 'migration-apps');
const tarballs = join(out, 'tarballs');
const engines = ['blog', 'comments', 'shop', 'widget', 'ui-kit'];
const apps = {
  'mid-migration': { from: 'host-compat', version: '0.15.0', v1Engine: true },
  'all-converted': { from: 'host-compat', version: '1.0.0' },
  'no-compat': { from: 'host', version: '1.0.0' },
};

const tarball = (name, version = '0.0.0') => `file:../tarballs/${name}-${version}.tgz`;

function run(cwd, command, ...args) {
  return new Promise((resolve, reject) => {
    let output = '';
    let child = spawn(command, args, { cwd });
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve(output);
      else reject(new Error(`${command} ${args.join(' ')} failed in ${cwd}\n${output.slice(-4000)}`));
    });
  });
}

function edit(file, change) {
  writeFileSync(file, change(readFileSync(file, 'utf8')));
}

function createApp(name, { from, version, v1Engine }) {
  let dir = join(out, name);
  cpSync(join(spike, from), dir, {
    recursive: true,
    filter: (source) => !/[/\\](node_modules|dist)$/.test(source),
  });
  cpSync(join(spike, 'host/tests/acceptance'), join(dir, 'tests/acceptance'), { recursive: true });
  cpSync(join(spike, 'host/tests/integration'), join(dir, 'tests/integration'), { recursive: true });

  let local = v1Engine ? [...engines, 'classic'] : engines;
  edit(join(dir, 'package.json'), (source) => {
    let manifest = JSON.parse(source);
    delete manifest.devDependencies.classic;
    for (let dep of local) manifest.devDependencies[dep] = tarball(dep);
    manifest.devDependencies['ember-engines'] = tarball('ember-engines', version);
    return JSON.stringify(manifest, null, 2);
  });
  let overrides = local.map((dep) => `  ${dep}: ${tarball(dep)}`);
  if (v1Engine) overrides.push(`  classic>ember-engines: ${tarball('ember-engines', version)}`);
  writeFileSync(
    join(dir, 'pnpm-workspace.yaml'),
    `packages: ['.']\noverrides:\n${overrides.join('\n')}\nallowBuilds: { "@parcel/watcher": false, core-js: false }\n`,
  );

  if (from === 'host-compat' && !v1Engine) {
    rmSync(join(dir, 'tests/acceptance/mixed-engines-test.js'));
    edit(join(dir, 'app/router.js'), (s) => s.replace(/\n.*\n.*this\.mount\('classic'.*/, ''));
    edit(join(dir, 'app/templates/application.gjs'), (s) => s.replace(/\n.*@route="classic".*/, ''));
    edit(join(dir, 'app/app.js'), (s) => s.replace(/  engines = \{[\s\S]*?\n  \};/, '  engines = engines;'));
  }
  return dir;
}

async function testApp(name, options) {
  let dir = createApp(name, options);
  await run(dir, 'pnpm', 'install', '--no-frozen-lockfile');
  await run(dir, 'pnpm', 'exec', 'vite', 'build', '--mode', 'development');
  let output = await run(dir, 'pnpm', 'exec', 'testem', 'ci', '--file', 'testem.cjs', '--port', '0');
  let count = (kind) => output.match(new RegExp(`^# ${kind} +(\\d+)`, 'm'))[1];
  return `${name} (ember-engines ${options.version}): ${count('pass')} of ${count('tests')} pass`;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(tarballs, { recursive: true });
await run(spike, 'node', 'scripts/copy-runtime-to-v1.mjs');
await run(spike, 'pnpm', 'build:addons');
await Promise.all(
  ['runtime', 'classic', '../../packages/ember-engines', ...engines].map((dir) =>
    run(join(spike, dir), 'pnpm', 'pack', '--pack-destination', tarballs),
  ),
);

let results = await Promise.allSettled(Object.entries(apps).map(([name, options]) => testApp(name, options)));
for (let { value, reason } of results) console.log(value ?? reason.message);
if (results.some(({ status }) => status === 'rejected')) process.exitCode = 1;
