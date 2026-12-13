import { execSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const serverRoot = resolve(scriptDir, '..');

function runCommand(command, extraEnv = {}) {
  execSync(command, {
    cwd: serverRoot,
    env: {
      ...process.env,
      ...extraEnv,
    },
    stdio: 'inherit',
  });
}

function resolveMigrationDatabaseUrl(env) {
  const candidates = [
    env.DIRECT_URL,
    env.POSTGRES_URL_NON_POOLING,
    env.DATABASE_URL,
    env.POSTGRES_URL,
    env.DATABASE_URL_POOLED,
    env.POSTGRES_PRISMA_URL,
  ];
  return candidates.map((value) => value?.trim()).find(Boolean);
}

function isPostgresUrl(url) {
  return (
    url.startsWith('postgres://') ||
    url.startsWith('postgresql://') ||
    url.startsWith('prisma+postgres://')
  );
}

runCommand('npx prisma generate');
runCommand('npx tsc');

const migrationUrl = resolveMigrationDatabaseUrl(process.env);
if (migrationUrl && isPostgresUrl(migrationUrl)) {
  console.log('[vercel-build] Syncing PostgreSQL schema and seeding core data...');
  runCommand('npx prisma db push --skip-generate', {
    DATABASE_URL: migrationUrl,
  });
  runCommand('npx tsx prisma/seed.ts', {
    DATABASE_URL: migrationUrl,
  });
} else {
  console.log(
    '[vercel-build] Skipping prisma db push and seed (no PostgreSQL connection string found at build time).'
  );
}
