// Extend fastify type definitions for custom decorators and plugins

import { FastifyInstance } from 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    // Custom decorators will be added here as we build Signal Watcher functionality
  }

  interface FastifyRequest {
    // Add custom request properties here
    correlationId?: string;
    user?: {
      id: string;
      email: string;
    };
  }

  interface FastifyReply {
    // Add custom reply methods here
  }
}

// Environment variables type definitions
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: 'development' | 'production' | 'test';
      PORT?: string;
      HOST?: string;
      LOG_LEVEL?: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';
      DATABASE_URL: string;
      REDIS_URL?: string;
      OPENAI_API_KEY?: string;
      OPENAI_MODEL?: string;
      AI_PROVIDER?: 'openai' | 'azure' | 'mock';
      JWT_SECRET?: string;
      API_RATE_LIMIT?: string;
      CORS_ORIGIN?: string;
      ENABLE_METRICS?: string;
      ENABLE_TRACING?: string;
    }
  }
}

export {};
