import Fastify from 'fastify';
import app from './app';

const isDevelopment = process.env.NODE_ENV === 'development';

const server = Fastify({
  logger: isDevelopment ? {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    }
  } : {
    level: process.env.LOG_LEVEL || 'info'
  }
});

// Register main app
server.register(app);

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001', 10);
    const host = process.env.HOST || '0.0.0.0';
    
    await server.listen({ port, host });
    console.log(`🚀 Server running at http://${host}:${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Graceful shutdown initiated...');
  await server.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Graceful shutdown initiated...');
  await server.close();
  process.exit(0);
});

if (require.main === module) {
  start();
}

export default server;
