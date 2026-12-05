import { spawn } from 'node:child_process';
import { cp, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const standaloneRoot = join(projectRoot, '.next', 'standalone');

await mkdir(join(standaloneRoot, '.next'), { recursive: true });
await cp(join(projectRoot, 'public'), join(standaloneRoot, 'public'), { recursive: true, force: true });
await cp(join(projectRoot, '.next', 'static'), join(standaloneRoot, '.next', 'static'), { recursive: true, force: true });

const server = spawn(process.execPath, ['server.js'], {
  cwd: standaloneRoot,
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
