import { FastifyInstance, FastifyPluginAsync } from 'fastify';

const exampleRoute: FastifyPluginAsync = async (fastify: FastifyInstance, opts) => {
  fastify.get('/', async function (request, reply) {
    return 'this is an example';
  });
};

export default exampleRoute;
