import { execSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const serverRoot = resolve(scriptDir, '..');

const CANDIDATE_ENV_KEYS = [
  'DIRECT_URL',
  'POSTGRES_URL_NON_POOLING',
  'DATABASE_URL',
  'POSTGRES_URL',
  'DATABASE_URL_POOLED',
  'POSTGRES_PRISMA_URL',
  'PRISMA_DATABASE_URL',
];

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

function isDirectPostgresUrl(url) {
  return url.startsWith('postgres://') || url.startsWith('postgresql://');
}

function resolveMigrationDatabaseUrl(env) {
  const candidates = CANDIDATE_ENV_KEYS.map((key) => ({
    key,
    value: env[key]?.trim(),
  })).filter((entry) => Boolean(entry.value));

  const directMatch = candidates.find((entry) => isDirectPostgresUrl(entry.value));
  if (directMatch) {
    return directMatch;
  }

  return candidates.find((entry) => entry.value.startsWith('prisma+postgres://')) ?? null;
}

runCommand('npx prisma generate');
runCommand('npx tsc');

const migrationTarget = resolveMigrationDatabaseUrl(process.env);
if (migrationTarget) {
  console.log(
    `[vercel-build] Found PostgreSQL URL in ${migrationTarget.key}; syncing schema and seeding core data...`
  );
  runCommand('npx prisma db push --skip-generate', {
    DATABASE_URL: migrationTarget.value,
  });
  runCommand('npx tsx prisma/seed.ts', {
    DATABASE_URL: migrationTarget.value,
  });
  console.log('[vercel-build] Schema push and database seed completed.');
} else {
  console.log(
    '[vercel-build] Skipping prisma db push and seed (no PostgreSQL connection string found at build time).'
  );
}
