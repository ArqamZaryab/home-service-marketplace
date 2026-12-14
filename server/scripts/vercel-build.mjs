import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const serverRoot = resolve(scriptDir, '..');
const distDir = join(serverRoot, 'dist');
const require = createRequire(import.meta.url);

const CANDIDATE_ENV_KEYS = [
  'DIRECT_URL',
  'POSTGRES_URL_NON_POOLING',
  'DATABASE_URL',
  'POSTGRES_URL',
  'DATABASE_URL_POOLED',
  'POSTGRES_PRISMA_URL',
  'PRISMA_DATABASE_URL',
];

const CANDIDATE_ENV_SUFFIXES = [
  '_DIRECT_URL',
  '_POSTGRES_URL_NON_POOLING',
  '_DATABASE_URL',
  '_POSTGRES_URL',
  '_DATABASE_URL_POOLED',
  '_POSTGRES_PRISMA_URL',
  '_PRISMA_DATABASE_URL',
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
  const seenKeys = new Set();
  const candidates = [];

  for (const key of CANDIDATE_ENV_KEYS) {
    const value = env[key]?.trim();
    if (value) {
      seenKeys.add(key);
      candidates.push({ key, value });
    }
  }

  for (const suffix of CANDIDATE_ENV_SUFFIXES) {
    for (const [key, rawValue] of Object.entries(env)) {
      if (seenKeys.has(key)) {
        continue;
      }
      const value = rawValue?.trim();
      if (value && key.toUpperCase().endsWith(suffix)) {
        seenKeys.add(key);
        candidates.push({ key, value });
      }
    }
  }

  const directMatch = candidates.find((entry) => isDirectPostgresUrl(entry.value));
  if (directMatch) {
    return directMatch;
  }

  return candidates.find((entry) => entry.value.startsWith('prisma+postgres://')) ?? null;
}

function copyPrismaRuntimeAssets() {
  const prismaClientDir = join(serverRoot, 'node_modules', '.prisma', 'client');
  if (!existsSync(prismaClientDir)) {
    return;
  }

  for (const entry of readdirSync(prismaClientDir)) {
    if (entry.includes('.tmp')) {
      continue;
    }
    if (
      entry.endsWith('.node') ||
      entry.endsWith('.wasm') ||
      entry === 'schema.prisma'
    ) {
      copyFileSync(join(prismaClientDir, entry), join(distDir, entry));
    }
  }
}

async function bundleServerForVercel() {
  const esbuild = require('esbuild');
  rmSync(distDir, { recursive: true, force: true });
  mkdirSync(distDir, { recursive: true });

  await esbuild.build({
    entryPoints: [join(serverRoot, 'src', 'app.ts'), join(serverRoot, 'src', 'index.ts')],
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    outdir: distDir,
    sourcemap: false,
  });

  copyPrismaRuntimeAssets();
  console.log('[vercel-build] Bundled standalone dist/app.js and dist/index.js with Prisma engines.');
}

async function main() {
  runCommand('npx prisma generate');
  runCommand('npx tsc --noEmit');
  await bundleServerForVercel();

  const migrationTarget = resolveMigrationDatabaseUrl(process.env);
  if (migrationTarget) {
    console.log(
      `[vercel-build] Found PostgreSQL URL in ${migrationTarget.key}; syncing schema and seeding core data...`
    );
    try {
      runCommand('npx prisma db push --skip-generate', {
        DATABASE_URL: migrationTarget.value,
      });
      runCommand('npx tsx prisma/seed.ts', {
        DATABASE_URL: migrationTarget.value,
      });
      console.log('[vercel-build] Schema push and database seed completed.');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[vercel-build] Schema push/seed failed (${migrationTarget.key}): ${message}`);
    }
  } else {
    console.log(
      '[vercel-build] Skipping prisma db push and seed (no PostgreSQL connection string found at build time).'
    );
  }
}

main().catch((error) => {
  console.error('[vercel-build] Build failed:', error);
  process.exit(1);
});
