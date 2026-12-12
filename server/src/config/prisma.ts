import { PrismaClient } from '@prisma/client';
import { withPostgresConnectionTimeouts } from '../utils/databaseUrl';
import { env } from './env';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: withPostgresConnectionTimeouts(env.DATABASE_URL),
      },
    },
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

// Persist singleton across warm serverless / Fluid Compute invocations in all environments.
globalForPrisma.prisma = prisma;

if (env.DATABASE_URL.startsWith('file:')) {
  void prisma.$queryRawUnsafe('PRAGMA busy_timeout = 5000;').catch(() => undefined);
}
