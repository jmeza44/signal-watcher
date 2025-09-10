import { FastifyInstance, FastifyPluginAsync, FastifyError } from 'fastify';
import fp from 'fastify-plugin';

// Custom error classes
export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code || 'INTERNAL_SERVER_ERROR';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
    this.name = 'ConflictError';
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500, 'DATABASE_ERROR');
    this.name = 'DatabaseError';
  }
}

// Global error handler plugin
const errorHandlerPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Set error handler
  fastify.setErrorHandler(async (error: FastifyError | AppError, request, reply) => {
    const correlationId = request.correlationId || 'unknown';
    
    // Log the error
    request.log.error({
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
        statusCode: (error as AppError).statusCode || 500,
        code: (error as AppError).code || 'INTERNAL_SERVER_ERROR'
      },
      correlationId,
      url: request.url,
      method: request.method,
      ip: request.ip,
      userAgent: request.headers['user-agent']
    }, 'Request error occurred');

    // Handle known application errors
    if (error instanceof AppError) {
      return reply.code(error.statusCode).send({
        success: false,
        error: {
          code: error.code,
          message: error.message
        },
        meta: {
          correlationId,
          timestamp: new Date().toISOString()
        }
      });
    }

    // Handle Fastify validation errors
    if (error.validation) {
      return reply.code(400).send({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: error.validation
        },
        meta: {
          correlationId,
          timestamp: new Date().toISOString()
        }
      });
    }

    // Handle other Fastify errors
    if (error.statusCode) {
      return reply.code(error.statusCode).send({
        success: false,
        error: {
          code: error.code || 'FASTIFY_ERROR',
          message: error.message
        },
        meta: {
          correlationId,
          timestamp: new Date().toISOString()
        }
      });
    }

    // Handle unexpected errors
    return reply.code(500).send({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred'
      },
      meta: {
        correlationId,
        timestamp: new Date().toISOString()
      }
    });
  });

  // Set not found handler
  fastify.setNotFoundHandler(async (request, reply) => {
    const correlationId = request.correlationId || 'unknown';
    
    request.log.warn({
      correlationId,
      url: request.url,
      method: request.method,
      ip: request.ip
    }, 'Route not found');

    return reply.code(404).send({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: `Route ${request.method} ${request.url} not found`
      },
      meta: {
        correlationId,
        timestamp: new Date().toISOString()
      }
    });
  });
};

export default fp(errorHandlerPlugin, {
  name: 'error-handler'
});
