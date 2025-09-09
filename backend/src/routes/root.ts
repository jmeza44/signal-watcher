import { FastifyInstance, FastifyPluginAsync } from 'fastify';

const rootRoute: FastifyPluginAsync = async (fastify: FastifyInstance, opts) => {
  fastify.get('/', async function (request, reply) {
    return { root: true };
  });
};

export default rootRoute;
