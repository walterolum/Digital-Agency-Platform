#!/usr/bin/env node
// One-click launcher for Digital Agency Platform
// Double-click this file or run: node start.mjs

import { execSync, spawn } from 'child_process';
import { existsSync, copyFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;

function run(cmd, opts = {}) {
  console.log(`\n> ${cmd}`);
  const defaults = { cwd: ROOT, stdio: 'inherit', ...opts };
  return execSync(cmd, defaults);
}

function runAsync(cmd, args, opts = {}) {
  const defaults = { cwd: ROOT, stdio: 'inherit', shell: true, ...opts };
  return spawn(cmd, args, defaults);
}

async function main() {
  console.log(`
╔═══════════════════════════════════════════════╗
║     Digital Agency Platform - Launcher        ║
╚═══════════════════════════════════════════════╝
`);

  // Step 1: Create .env if missing
  if (!existsSync(resolve(ROOT, '.env'))) {
    console.log('[1/6] Creating .env from .env.example...');
    copyFileSync(resolve(ROOT, '.env.example'), resolve(ROOT, '.env'));
  } else {
    console.log('[1/6] .env exists');
  }

  // Step 2: Install dependencies
  if (!existsSync(resolve(ROOT, 'node_modules'))) {
    console.log('[2/6] Installing dependencies...');
    run('npm install');
  } else {
    console.log('[2/6] Dependencies installed');
  }

  // Build shared package so imports resolve properly
  console.log('       Building shared package...');
  try {
    run('npm run build -w packages/shared', { stdio: 'pipe' });
  } catch {
    console.log('       Shared package source will be used directly');
  }

  // Step 3: Start Docker services
  console.log('[3/6] Starting PostgreSQL and Redis...');
  try {
    run('docker-compose up -d postgres redis', { stdio: 'pipe' });
    console.log('       Containers started');
  } catch (e) {
    console.log('       Docker not available, assuming PostgreSQL is running externally');
  }

  // Step 4: Wait for PostgreSQL
  console.log('[4/6] Waiting for PostgreSQL...');
  let pgReady = false;
  for (let i = 0; i < 30; i++) {
    try {
      execSync('docker exec da-postgres pg_isready -U user -d digital_agency', {
        cwd: ROOT, stdio: 'pipe'
      });
      pgReady = true;
      console.log('       PostgreSQL is ready');
      break;
    } catch {
      process.stdout.write('.');
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  if (!pgReady) {
    console.log('\n       Could not verify PostgreSQL. Continuing anyway...');
  }

  // Step 5: Run migrations
  console.log('\n[5/6] Running database migrations...');
  try {
    run('npm run db:migrate');
  } catch {
    console.log('       Migration failed, retrying...');
    await new Promise(r => setTimeout(r, 3000));
    run('npm run db:migrate');
  }

  // Step 6: Seed data
  try {
    run('npm run db:seed');
  } catch {
    console.log('       Seed step skipped (may already have data)');
  }

  // Done
  console.log(`
╔═══════════════════════════════════════════════╗
║  ALL SYSTEMS READY                            ║
║                                               ║
║  Frontend: http://localhost:5173              ║
║  Backend:  http://localhost:4000              ║
║                                               ║
║  Demo:  demo@digitalagency.com / Admin@123    ║
║  Admin: admin@digitalagency.com / Admin@123   ║
╚═══════════════════════════════════════════════╝
`);

  // Launch dev servers
  console.log('Starting development servers...\n');
  const child = runAsync('npm', ['run', 'dev']);

  child.on('exit', (code) => {
    console.log(`\nServers stopped (exit code: ${code})`);
    process.exit(code);
  });

  // Open browser after a short delay
  setTimeout(() => {
    try {
      const { platform } = process;
      if (platform === 'win32') {
        execSync('start http://localhost:5173', { stdio: 'pipe' });
      } else if (platform === 'darwin') {
        execSync('open http://localhost:5173');
      } else {
        execSync('xdg-open http://localhost:5173');
      }
    } catch {}
  }, 5000);

  // Keep process alive
  process.on('SIGINT', () => {
    child.kill();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error('\n[FATAL ERROR]', err.message);
  console.log('\nPress any key to exit...');
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('data', () => process.exit(1));
});
