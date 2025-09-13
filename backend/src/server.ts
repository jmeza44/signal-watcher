import Fastify from 'fastify';
import path from 'path';
import app from './app';

const isDevelopment = process.env.NODE_ENV === 'development';
const logLevel = process.env.LOG_LEVEL || 'info';
const enableFileLogging = process.env.ENABLE_FILE_LOGGING !== 'false'; // Default to true

// Create log file paths
const logsDir = path.join(__dirname, '../logs');
const logFilePath = path.join(logsDir, isDevelopment ? 'app-dev.log' : 'app.log');
const errorLogFilePath = path.join(logsDir, isDevelopment ? 'error-dev.log' : 'error.log');

// Configure logging based on environment
const loggerConfig = (() => {
  const targets = [];

  if (isDevelopment) {
    // Development: Always show pretty console output
    targets.push({
      target: 'pino-pretty',
      level: logLevel,
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
        colorize: true,
      },
    });
  } else {
    // Production: JSON output to console
    targets.push({
      target: 'pino/file',
      level: logLevel,
      options: {
        destination: 1, // stdout
      },
    });
  }

  // Add file logging if enabled
  if (enableFileLogging) {
    // Main log file with rotation
    targets.push({
      target: 'pino-roll',
      level: logLevel,
      options: {
        file: logFilePath,
        frequency: 'daily',
        size: '10m', // 10MB max size
        limit: {
          count: 7, // Keep 7 files
        },
        mkdir: true,
      },
    });

    // Separate error log file
    targets.push({
      target: 'pino-roll',
      level: 'error',
      options: {
        file: errorLogFilePath,
        frequency: 'daily',
        size: '10m',
        limit: {
          count: 30, // Keep error logs longer
        },
        mkdir: true,
      },
    });
  }

  return {
    level: logLevel,
    transport: {
      targets,
    },
  };
})();

const server = Fastify({
  logger: loggerConfig,
});

// Register main app
server.register(app);

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001', 10);
    const host = process.env.HOST || '0.0.0.0';
    
    await server.listen({ port, host });
    
    server.log.info({
      port,
      host,
      environment: process.env.NODE_ENV || 'development',
      logLevel,
      fileLoggingEnabled: enableFileLogging,
      logDirectory: enableFileLogging ? logsDir : 'disabled',
    }, 'Server started successfully');
    
    console.log(`🚀 Server running at http://${host}:${port}`);
    
    if (enableFileLogging) {
      console.log(`📝 Logs being written to: ${logsDir}`);
    }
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
