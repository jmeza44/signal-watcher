# Signal Watcher Backend

A TypeScript-based backend service built with Fastify for the Signal Watcher security monitoring application.

## 🚀 Features

- **TypeScript**: Fully typed codebase with strict configuration
- **Fastify**: High-performance web framework
- **Prisma**: Type-safe database ORM
- **Auto-reload**: Development server with hot reloading
- **Structured Logging**: JSON logging with correlation IDs
- **Type Safety**: Comprehensive type definitions
- **Testing**: Node.js test runner with TypeScript support

## 📁 Project Structure

```txt
src/
├── app.ts              # Main Fastify application
├── server.ts           # Server entry point
├── types/              # TypeScript type definitions
│   ├── fastify.d.ts    # Fastify module augmentation
│   └── common.ts       # Common application types
├── plugins/            # Fastify plugins
│   ├── sensible.ts     # HTTP utilities plugin
│   └── support.ts      # Custom decorators plugin
├── routes/             # API route handlers
│   ├── root.ts         # Root route
│   └── example/        # Example routes
└── test/               # Test files
    ├── helper.ts       # Test utilities
    ├── plugins/        # Plugin tests
    └── routes/         # Route tests
```

## 🛠 Development Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

> **Note**: The Prisma client is automatically generated during installation via the `postinstall` script.

2. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Set up the database:

```bash
npm run db:migrate
npm run db:seed
```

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

## 🗄 Database Seeding

The database seed script (`prisma/seed.ts`) populates the database with sample data for development and testing:

### Sample Data Included

- **2 Watch Lists**:
  - Brand Protection (for monitoring brand-related terms)
  - Domain Monitoring (for tracking suspicious domains)

- **8 Watch Terms**:
  - Brand terms: "Example Corp", "ExampleCorp", "example.com", "support@example.com"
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
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### `npm start`

For production mode

### `npm run test`

Run the test cases.

## Learn More

To learn Fastify, check out the [Fastify documentation](https://fastify.dev/docs/latest/).
