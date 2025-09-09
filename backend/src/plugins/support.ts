import fp from 'fastify-plugin';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';

// The use of fastify-plugin is required to be able
// to export the decorators to the outer scope

declare module 'fastify' {
  interface FastifyInstance {
    someSupport(): string;
  }
}

const supportPlugin: FastifyPluginAsync = async (fastify: FastifyInstance, opts) => {
  fastify.decorate('someSupport', function () {
    return 'hugs';
  });
};

export default fp(supportPlugin);
