# Signal Watcher Backend

A TypeScript-based backend service built with Fastify for the Signal Watcher security monitoring application. This service provides comprehensive API endpoints for managing watch lists, monitoring events, and performing AI-powered threat analysis.

## 🚀 Features

- **TypeScript**: Fully typed codebase with strict configuration
- **Fastify**: High-performance web framework with plugin architecture
- **Prisma**: Type-safe database ORM with PostgreSQL
- **AI Integration**: Multi-provider AI enrichment (OpenAI, Local AI, Mock)
- **Real-time Updates**: WebSocket support for live event streaming
- **Structured Logging**: JSON logging with correlation IDs and specialized AI prompting logs
- **Background Processing**: Automated event generation and processing
- **Comprehensive API**: RESTful endpoints with input validation
- **Auto-reload**: Development server with hot reloading
- **Type Safety**: Comprehensive type definitions throughout
- **Testing**: Node.js test runner with TypeScript support

## 🏁 First Steps - Initial Setup

### Prerequisites

Before starting, ensure you have:

- **Node.js 18+** - [Download from nodejs.org](https://nodejs.org/)
- **PostgreSQL database** - Local installation or cloud service
- **Git** - For cloning the repository
- **Code editor** - VS Code recommended

### Quick Start Guide

1. **Clone and navigate to the project:**

```bash
git clone <repository-url>
cd signal-watcher/backend
```

2. **Install dependencies:**

```bash
npm install
```

> **Note**: The Prisma client is automatically generated during installation via the `postinstall` script.

3. **Set up environment variables:**

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```bash
# Database - Replace with your PostgreSQL connection string
DATABASE_URL="postgresql://username:password@localhost:5432/signal-watcher?schema=public"

# AI Configuration - Choose your AI provider
AI_PROVIDER="openai"                        # Options: "openai", "local", "mock"
OPENAI_API_KEY="your-openai-api-key-here"   # Required if using OpenAI
OPENAI_MODEL="gpt-4"                        # OpenAI model to use

# Application
NODE_ENV="development"
PORT=3001
```

4. **Set up the database:**

```bash
# Create and apply database migrations
npm run db:migrate

# Seed with sample data
npm run db:seed
```

5. **Start the development server:**

```bash
npm run dev
```

The server will start at [http://localhost:3001](http://localhost:3001).

6. **Verify the setup:**

Visit [http://localhost:3001/health](http://localhost:3001/health) to check if everything is working correctly.

## 📁 Project Structure

```txt
src/
├── app.ts                      # Main Fastify application setup
├── server.ts                   # Server entry point
├── types/                      # TypeScript type definitions
│   ├── fastify.d.ts           # Fastify module augmentation
│   └── common.ts              # Common application types
├── plugins/                    # Fastify plugins
│   ├── correlation.ts         # Request correlation tracking
│   ├── error-handler.ts       # Global error handling
│   ├── event-emitter.ts       # Event system for real-time updates
│   ├── prisma.ts              # Database client plugin
│   └── response-helper.ts     # Standardized API responses
├── routes/                     # API route handlers
│   ├── index.ts               # Route registration
│   ├── api/                   # REST API endpoints
│   │   ├── events/            # Events management
│   │   ├── watch-lists/       # Watch lists CRUD
│   │   ├── watch-term/        # Watch terms management
│   │   └── metrics/           # Dashboard and analytics
│   └── health/                # Health check endpoints
├── services/                   # Business logic layer
│   ├── AIEnrichmentService.ts     # AI-powered event analysis
│   ├── AIPromptingLoggerService.ts # AI interaction logging
│   ├── DashboardService.ts        # Dashboard metrics
│   ├── EventService.ts            # Event management
│   ├── EventGenerationService.ts  # Background event generation
│   ├── WatchListService.ts        # Watch list operations
│   ├── WatchTermService.ts        # Watch term operations
│   └── enrichment/                # AI enrichment handlers
│       ├── IEnrichmentHandler.ts      # Handler interface
│       ├── OpenAIEnrichmentHandler.ts # OpenAI integration
│       ├── LocalAIEnrichmentHandler.ts # Local AI integration
│       └── MockEnrichmentHandler.ts   # Mock/testing handler
├── background-tasks/           # Scheduled and background jobs
│   └── events-generation.ts   # Automated event generation
├── utils/                      # Utility functions
│   └── route-helpers.ts       # Route helper functions
└── test/                       # Test files
    ├── helper.ts              # Test utilities
    ├── plugins/               # Plugin tests
    ├── routes/                # Route tests
    └── services/              # Service tests
```

## � API Endpoints

### Core API Routes

#### Watch Lists Management
- `GET /api/watch-lists` - List all watch lists
- `POST /api/watch-lists` - Create new watch list
- `GET /api/watch-lists/:id` - Get specific watch list
- `PUT /api/watch-lists/:id` - Update watch list
- `DELETE /api/watch-lists/:id` - Delete watch list

#### Watch Terms Management
- `GET /api/watch-term` - List all watch terms
- `POST /api/watch-term` - Create new watch term
- `GET /api/watch-term/:id` - Get specific watch term
- `PUT /api/watch-term/:id` - Update watch term
- `DELETE /api/watch-term/:id` - Delete watch term

#### Events Management
- `GET /api/events` - List events with filtering options
  - Query params: `watchListId`, `severity`, `limit`, `offset`
- `GET /api/events/:id` - Get specific event
- `GET /api/events/:id/matches` - Get event with matching terms
- `POST /api/events/generate` - Generate new sample event
- `GET /api/events/:id/enrich` - Trigger AI enrichment for event

#### Dashboard & Metrics
- `GET /api/metrics/dashboard/insights` - Dashboard overview data
- `GET /api/metrics/dashboard/real-time` - Real-time event metrics
- `GET /api/metrics/dashboard/trending` - Trending insights
- `GET /api/metrics/dashboard/alerts` - Alert-worthy metrics

#### System Health
- `GET /health` - Basic health check
- `GET /health/detailed` - Detailed system health with database status

### WebSocket Support

Real-time event updates available at `/` with filtering options:
- Connect to receive live event notifications
- Filter by severity, watch list, or event type

## 🛠 Development Setup

After completing the initial setup above, you can use these commands for development:

### Database Commands

```bash
# Generate Prisma client (should run automatically after npm install)
npm run db:generate

# Create and apply migrations
npm run db:migrate

# Seed the database with sample data
npm run db:seed

# Reset database and reseed
npm run db:reset

# Open Prisma Studio (database browser)
npm run db:studio
```

## 🤖 AI Enrichment System

The backend features a sophisticated AI enrichment system that analyzes security events using multiple AI providers.

### Supported AI Providers

1. **OpenAI** (Default)
   - Uses GPT models for advanced threat analysis
   - Requires `OPENAI_API_KEY` in environment variables
   - Configurable model selection

2. **Local AI**
   - Self-hosted AI models for privacy-conscious deployments
   - Configurable endpoint and model
   - Suitable for air-gapped environments

3. **Mock Provider**
   - Fallback for development and testing
   - Generates realistic mock responses
   - Always available when other providers fail

### AI Configuration

Configure your AI provider in the `.env` file:

```bash
# AI Provider Selection
AI_PROVIDER="openai"                        # Options: "openai", "local", "mock"

# OpenAI Configuration
OPENAI_API_KEY="your-openai-api-key-here"
OPENAI_MODEL="gpt-4"                        # Model to use

# Local AI Configuration (when AI_PROVIDER="local")
LOCAL_AI_URL="http://localhost:12434/engines/llama.cpp/v1/chat/completions"
LOCAL_AI_MODEL="ai/smollm2"
```

### AI Enrichment Features

- **Automatic Threat Assessment**: Analyzes events for security implications
- **Severity Classification**: Assigns LOW, MEDIUM, HIGH, or CRITICAL ratings
- **Actionable Suggestions**: Provides recommended response actions
- **Comprehensive Logging**: All AI interactions are logged for audit trails
- **Fallback Mechanism**: Automatically falls back to mock provider on errors

### Development Commands

```bash
# Start development server with hot reload
npm run dev

# Build TypeScript to JavaScript
npm run build

# Start production server
npm start

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Type check without emitting files
npm run type-check

# Clean build directory
npm run clean
```

## � Technology Stack

### Core Technologies

- **Node.js 18+** - JavaScript runtime
- **TypeScript** - Type-safe JavaScript
- **Fastify** - High-performance web framework
- **Prisma** - Type-safe database ORM
- **PostgreSQL** - Relational database

### Key Libraries

- **@fastify/cors** - Cross-origin resource sharing
- **@fastify/websocket** - Real-time WebSocket support
- **@fastify/schedule** - Task scheduling
- **OpenAI** - AI integration
- **Pino** - Structured logging
- **Toad Scheduler** - Background job processing

### Development Tools

- **ts-node-dev** - TypeScript development server
- **Prisma Studio** - Database browser
- **Node.js Test Runner** - Built-in testing framework
- **ESLint** - Code linting

## �🗄 Database Seeding

The database seed script (`prisma/seed.ts`) populates the database with sample data for development and testing:

### Sample Data Included

- **2 Watch Lists**:
  - Brand Protection (for monitoring brand-related terms)
  - Domain Monitoring (for tracking suspicious domains)

- **8 Watch Terms**:
  - Brand terms: "Example Corp", "ExampleCorp", example.com, support@example.com
  - Domain terms: "bank", "secure", "login", regex pattern for bank domains

- **2 Sample Events**:
  - Suspicious domain registration (typosquatting example)
  - Banking-related domain alert

- **AI Processing Logs**: Sample AI analysis results
- **Term Matches**: Links between events and the terms that triggered them

### Smart Seeding

The seed script includes duplicate prevention:

- Checks if data already exists before seeding
- Uses unique constraints to prevent duplicate entries
- Safe to run multiple times without creating duplicates

### Running Seeds

```bash
# Seed the database
npm run db:seed

# Reset and reseed (WARNING: This deletes all data)
npm run db:reset
```

### First-time Setup

For a complete database setup from scratch:

```bash
# 1. Install dependencies (Prisma client generates automatically)
npm install

# 2. Create and apply database migrations
npm run db:migrate

# 3. Seed with sample data
npm run db:seed
```

Or use the reset command to do it all at once:

```bash
# Complete database reset and setup
npm run db:reset
```

To start the app in dev mode.\
Open [http://localhost:3001](http://localhost:3001) to view it in the browser.

## 📋 Logging & Monitoring

### Structured Logging

The application uses **Pino** for high-performance JSON logging:

- **Correlation IDs**: Track requests across services
- **Log Levels**: Configurable from `trace` to `fatal`
- **File Logging**: Automatic log rotation with `pino-roll`
- **Pretty Printing**: Human-readable logs in development

### Log Configuration

```bash
# Logging settings in .env
LOG_LEVEL="info"                    # Options: trace, debug, info, warn, error, fatal
ENABLE_FILE_LOGGING="true"          # Set to "false" to disable file logging
```

### AI Interaction Logging

Specialized logging for AI operations:

- **AIPromptingLoggerService**: Dedicated AI interaction logger
- **Token Usage Tracking**: Monitor AI API consumption
- **Error Logging**: Detailed AI provider error tracking
- **Audit Trail**: Complete history of AI enrichment requests

## 🔧 Error Handling

### Global Error Handler

Centralized error handling with:

- **Custom Error Types**: `ValidationError`, `NotFoundError`, `DatabaseError`
- **HTTP Status Mapping**: Automatic status code assignment
- **Error Correlation**: Linked to request correlation IDs
- **Structured Responses**: Consistent error response format

### Error Types

```typescript
// Custom error classes available
ValidationError    // 400 - Invalid input data
NotFoundError     // 404 - Resource not found
DatabaseError     // 500 - Database operation failed
```

## 🧪 Testing

### Test Structure

```bash
test/
├── helper.ts           # Test utilities and setup
├── plugins/            # Plugin unit tests
├── routes/             # API endpoint tests
└── services/           # Business logic tests
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Type checking only
npm run type-check
```

### Test Features

- **TypeScript Support**: Full TypeScript testing environment
- **Isolated Testing**: Each test runs in isolation
- **Mock Services**: Comprehensive mocking for external dependencies
- **Database Testing**: Test database integration with cleanup

## 🚀 Production Deployment

### Build Commands

```bash
# Build for production
npm run build

# Start production server
npm start

# Clean build artifacts
npm run clean
```

### Environment Considerations

- Set `NODE_ENV=production` for production builds
- Configure proper `DATABASE_URL` for production database
- Ensure `AI_PROVIDER` and related keys are properly configured
- Set appropriate `LOG_LEVEL` for production (typically `info` or `warn`)

## 📚 Learn More

- [Fastify Documentation](https://fastify.dev/docs/latest/) - Web framework
- [Prisma Documentation](https://www.prisma.io/docs/) - Database ORM
- [TypeScript Handbook](https://www.typescriptlang.org/docs/) - TypeScript guide
- [Pino Documentation](https://github.com/pinojs/pino) - Logging library
