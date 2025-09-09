import fp from 'fastify-plugin';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';

/**
 * This plugin adds some utilities to handle http errors
 *
 * @see https://github.com/fastify/fastify-sensible
 */
const sensiblePlugin: FastifyPluginAsync = async (fastify: FastifyInstance, opts) => {
  await fastify.register(require('@fastify/sensible'), {
    errorHandler: false
  });
};

export default fp(sensiblePlugin);
