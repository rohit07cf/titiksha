import { PrismaClient } from "@prisma/client";

// Lazy, cached Prisma client.
//
// We construct it on first use rather than at module load so that importing a
// route that touches the DB (e.g. /api/reflect) doesn't instantiate Prisma —
// and demand DATABASE_URL — during `next build`, when no database is present.
// In dev we cache on globalThis to survive HMR; in prod it's a module singleton.

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function getDb(): PrismaClient {
  const existing = globalForPrisma.prisma;
  if (existing) return existing;
  const client = new PrismaClient();
  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = client;
  return client;
}
