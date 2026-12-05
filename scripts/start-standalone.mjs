import { execFileSync, spawn } from 'node:child_process';
import { cp, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const standaloneRoot = join(projectRoot, '.next', 'standalone');
const dockerRuntime = await import('node:fs/promises').then(({ access }) => access(join(projectRoot, 'server.js')).then(() => true).catch(() => false));
let serverRoot = projectRoot;

if (!dockerRuntime) {
  await mkdir(join(standaloneRoot, '.next'), { recursive: true });
  await cp(join(projectRoot, 'public'), join(standaloneRoot, 'public'), { recursive: true, force: true });
  await cp(join(projectRoot, '.next', 'static'), join(standaloneRoot, '.next', 'static'), { recursive: true, force: true });
  serverRoot = standaloneRoot;
}

execFileSync(process.execPath, [join(projectRoot, 'scripts', 'migrate.mjs')], { cwd: projectRoot, env: process.env, stdio: 'inherit' });

const server = spawn(process.execPath, ['server.js'], {
  cwd: serverRoot,
  env: process.env,
  stdio: 'inherit',
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal));
}

server.on('error', (error) => {
  console.error('Não foi possível iniciar o servidor standalone:', error.message);
  process.exitCode = 1;
});

server.on('exit', (code, signal) => {
  process.exitCode = signal ? 1 : (code ?? 0);
});
