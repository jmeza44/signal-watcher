import { FastifyRequest, FastifyReply } from 'fastify';
import { ValidationError } from '../plugins/error-handler';

// Route handler type
export type RouteHandler = (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;

// Async wrapper to catch errors and pass them to the global error handler
export const asyncHandler = (fn: RouteHandler): RouteHandler => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      return await fn(request, reply);
    } catch (error) {
      // Let the global error handler deal with the error
      throw error;
    }
  };
};

// Validation helper
export const validateRequired = (data: any, fields: string[]): void => {
  const missing = fields.filter(field => !data[field] || (typeof data[field] === 'string' && (data[field] as string).trim().length === 0));
  
  if (missing.length > 0) {
    throw new ValidationError(`Missing required fields: ${missing.join(', ')}`);
  }
};

// Helper to extract and validate route parameters
export const getRouteParam = (request: FastifyRequest, paramName: string): string => {
  const params = request.params as Record<string, string>;
  const value = params[paramName];
  
  if (!value) {
    throw new ValidationError(`Missing required parameter: ${paramName}`);
  }
  
  return value;
};
