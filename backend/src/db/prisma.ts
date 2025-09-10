import fp from 'fastify-plugin';
import { PrismaClient } from '../generated/prisma';
import { FastifyInstance } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

/**
 * Prisma database connector plugin
 * 
 * This plugin:
 * - Creates a PrismaClient instance
 * - Decorates Fastify with `fastify.prisma`
 * - Handles graceful shutdown
 */
export default fp(async (fastify: FastifyInstance) => {
  const prisma = new PrismaClient({
    log: ['error', 'warn'],
  });

  try {
    // Test the connection
    await prisma.$connect();
    fastify.log.info('Successfully connected to database');
  } catch (error) {
    fastify.log.error({ error }, 'Failed to connect to database');
    throw error;
  }

  // Expose prisma to Fastify instance
  fastify.decorate('prisma', prisma);

  // Clean up when server closes
  fastify.addHook('onClose', async () => {
    fastify.log.info('Disconnecting from database');
    await prisma.$disconnect();
  });
});
