import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: { url: process.env.DATABASE_URL ?? "postgresql://wedography_user:wedography_pass_2026@localhost:5432/wedography_photos" },
    },
  })

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
