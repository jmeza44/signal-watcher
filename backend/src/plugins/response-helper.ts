import { FastifyInstance, FastifyPluginAsync, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';

// Response helper interfaces
interface SuccessResponseOptions<T = unknown> {
  data?: T;
  message?: string;
  statusCode?: number;
  meta?: Record<string, unknown>;
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface PaginatedResponseOptions<T = unknown> {
  data: T[];
  pagination: PaginationMeta;
  message?: string;
}

// Extend FastifyReply interface
declare module 'fastify' {
  interface FastifyReply {
    success<T = unknown>(options?: SuccessResponseOptions<T>): FastifyReply;
    paginated<T = unknown>(options: PaginatedResponseOptions<T>): FastifyReply;
    created<T = unknown>(data?: T, message?: string): FastifyReply;
    noContent(): FastifyReply;
  }
}

const responseHelperPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Add response helper methods to FastifyReply
  fastify.decorateReply('success', function<T = unknown>(
    this: FastifyReply,
    options: SuccessResponseOptions<T> = {}
  ) {
    const {
      data,
      message,
      statusCode = 200,
      meta = {}
    } = options;

    const correlationId = this.request.correlationId || 'unknown';

    const response = {
      success: true,
      ...(data !== undefined && { data }),
      ...(message && { message }),
      meta: {
        correlationId,
        timestamp: new Date().toISOString(),
        ...meta
      }
    };

    return this.code(statusCode).send(response);
  });

  fastify.decorateReply('paginated', function<T = unknown>(
    this: FastifyReply,
    options: PaginatedResponseOptions<T>
  ) {
    const { data, pagination, message } = options;
    const correlationId = this.request.correlationId || 'unknown';

    const response = {
      success: true,
      data,
      ...(message && { message }),
      meta: {
        correlationId,
        timestamp: new Date().toISOString(),
        pagination
      }
    };

    return this.code(200).send(response);
  });

  fastify.decorateReply('created', function<T = unknown>(
    this: FastifyReply,
    data?: T,
    message?: string
  ) {
    return this.success({
      data,
      message: message || 'Resource created successfully',
      statusCode: 201
    });
  });

  fastify.decorateReply('noContent', function(this: FastifyReply) {
    return this.code(204).send();
  });
};

export default fp(responseHelperPlugin, {
  name: 'response-helper'
});
