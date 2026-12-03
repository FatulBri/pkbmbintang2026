import { spawn } from 'node:child_process';
import path from 'node:path';

const [, , subcommand = 'dev', ...rawArgs] = process.argv;

const forwardedArgs = [];
let hasPort = false;
let hasHost = false;

for (let i = 0; i < rawArgs.length; i += 1) {
  const arg = rawArgs[i];

  if (arg === '--host') {
    hasHost = true;
    const nextArg = rawArgs[i + 1];
    if (nextArg && !nextArg.startsWith('-')) {
      forwardedArgs.push('-H', nextArg);
      i += 1;
    } else {
      forwardedArgs.push('-H', '0.0.0.0');
    }
    continue;
  }

  if (arg.startsWith('--host=')) {
    hasHost = true;
    const hostVal = arg.slice('--host='.length).trim() || '0.0.0.0';
    forwardedArgs.push('-H', hostVal);
    continue;
  }

  if (arg === '-H' || arg === '--hostname') {
    hasHost = true;
    forwardedArgs.push(arg);
    continue;
  }

  if (arg.startsWith('--hostname=')) {
    hasHost = true;
    const hostVal = arg.slice('--hostname='.length).trim() || '0.0.0.0';
    forwardedArgs.push('-H', hostVal);
    continue;
  }

  if (arg === '-p' || arg === '--port') {
    hasPort = true;
    forwardedArgs.push(arg);
    continue;
  }

  if (arg.startsWith('--port=')) {
    hasPort = true;
    const portVal = arg.slice('--port='.length).trim() || '3000';
    forwardedArgs.push('-p', portVal);
    continue;
  }

  forwardedArgs.push(arg);
}

if (!hasPort) {
  forwardedArgs.push('-p', process.env.PORT || '3000');
}

if (!hasHost) {
  forwardedArgs.push('-H', '0.0.0.0');
}

const nextBin = path.resolve(process.cwd(), 'node_modules', '.bin', 'next');
const child = spawn(nextBin, [subcommand, ...forwardedArgs], {
  stdio: 'inherit',
  env: process.env,
});

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal);
    }
  });
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
