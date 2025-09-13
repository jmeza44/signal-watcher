# Signal Watcher

A comprehensive security monitoring platform that combines real-time threat detection with AI-powered event analysis. Signal Watcher helps organizations monitor security signals, manage watch lists, and respond to potential threats through an intuitive web interface.

## 🚀 Overview

Signal Watcher is a full-stack application consisting of:

- **Backend**: TypeScript-based API service built with Fastify, Prisma, and PostgreSQL
- **Frontend**: Modern Next.js application with React 19, TypeScript, and Tailwind CSS
- **AI Integration**: Multi-provider AI enrichment for intelligent threat analysis
- **Real-time Updates**: WebSocket-powered live event streaming
- **Comprehensive Dashboard**: Real-time metrics, event management, and watch list administration

## ✨ Key Features

### 🛡️ Security Monitoring

- **Watch Lists**: Create and manage security monitoring categories
- **Watch Terms**: Define specific terms, domains, and patterns to monitor
- **Event Detection**: Automated event generation and real-time processing
- **Severity Classification**: AI-powered threat assessment (LOW, MEDIUM, HIGH, CRITICAL)

### 🤖 AI-Powered Analysis

- **Multi-Provider Support**: OpenAI, Local AI, and Mock providers
- **Threat Assessment**: Automatic security implication analysis
- **Actionable Insights**: AI-generated response recommendations
- **Comprehensive Logging**: Complete audit trail of AI interactions

### 📊 Real-time Dashboard

- **Live Metrics**: Real-time event counters and system statistics
- **Event Stream**: WebSocket-powered live updates
- **Performance Insights**: Watch list effectiveness tracking
- **System Health**: Backend connectivity monitoring

### 🎨 Modern User Interface

- **Responsive Design**: Mobile-first with adaptive layouts
- **Dark/Light Theme**: System preference detection with manual override
- **Accessibility**: WCAG compliant with keyboard navigation
- **Type Safety**: Comprehensive TypeScript coverage throughout

## 🏁 Quick Start

### Prerequisites

Before starting, ensure you have:

- **Node.js 18+** - [Download from nodejs.org](https://nodejs.org/)
- **PostgreSQL database** - Local installation or cloud service
- **Git** - For cloning the repository
- **Code editor** - VS Code recommended

### Installation

1. **Clone the repository:**

```bash
git clone <repository-url>
cd signal-watcher
```

2. **Set up the backend:**

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and AI provider settings

# Set up database
npm run db:migrate
npm run db:seed

# Start the backend server
npm run dev
```

The backend will start at [http://localhost:3001](http://localhost:3001).

3. **Set up the frontend (in a new terminal):**

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with backend URL configuration

# Start the frontend server
npm run dev
```

The frontend will start at [http://localhost:3000](http://localhost:3000).

4. **Verify the setup:**

- Visit [http://localhost:3001/health](http://localhost:3001/health) to check backend health
- Navigate to [http://localhost:3000](http://localhost:3000) to access the dashboard

## 📁 Project Structure

```txt
signal-watcher/
├── README.md                    # Main project documentation
├── prueba-técnica-full-stack.md # Technical requirements
├── backend/                     # Backend API service
│   ├── src/
│   │   ├── app.ts              # Fastify application setup
│   │   ├── server.ts           # Server entry point
│   │   ├── plugins/            # Fastify plugins
│   │   ├── routes/             # API endpoints
│   │   ├── services/           # Business logic
│   │   ├── background-tasks/   # Scheduled jobs
│   │   └── types/              # TypeScript definitions
│   ├── prisma/                 # Database schema and migrations
│   ├── logs/                   # Application logs
│   └── package.json            # Backend dependencies
└── frontend/                   # Next.js web application
    ├── src/
    │   ├── app/                # Next.js App Router pages
    │   ├── components/         # React components
    │   ├── hooks/              # Custom React hooks
    │   ├── lib/                # Utility functions
    │   └── types/              # TypeScript definitions
    ├── public/                 # Static assets
    └── package.json            # Frontend dependencies
```

## 🔧 Configuration

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/signal-watcher?schema=public"

# AI Provider Configuration
AI_PROVIDER="openai"                        # Options: "openai", "local", "mock"
OPENAI_API_KEY="your-openai-api-key-here"   # Required for OpenAI
OPENAI_MODEL="gpt-4"                        # OpenAI model to use

# Application Settings
NODE_ENV="development"
PORT=3001
```

### Frontend Environment Variables

Create a `.env.local` file in the `frontend/` directory:

```bash
# Backend API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001

# WebSocket Configuration
NEXT_PUBLIC_WS_URL=ws://localhost:3001

# Environment
NODE_ENV=development
```

## 🛠 Technology Stack

### Backend Technologies

- **Node.js 18+** - JavaScript runtime
- **TypeScript** - Type-safe JavaScript
- **Fastify** - High-performance web framework
- **Prisma** - Type-safe database ORM
- **PostgreSQL** - Relational database
- **OpenAI** - AI integration for threat analysis
- **WebSocket** - Real-time communication
- **Pino** - Structured logging

### Frontend Technologies

- **Next.js 15** - React framework with App Router
- **React 19** - User interface library
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS 4** - Utility-first CSS framework
- **shadcn/ui** - Modern React component library
- **Radix UI** - Accessible UI primitives
- **Lucide React** - Icon library

## 📡 API Endpoints

### Core Endpoints

#### Watch Lists

- `GET /api/watch-lists` - List all watch lists
- `POST /api/watch-lists` - Create new watch list
- `GET /api/watch-lists/:id` - Get specific watch list
- `PUT /api/watch-lists/:id` - Update watch list
- `DELETE /api/watch-lists/:id` - Delete watch list

#### Events

- `GET /api/events` - List events with filtering
- `GET /api/events/:id` - Get specific event
- `POST /api/events/generate` - Generate sample event
- `GET /api/events/:id/enrich` - Trigger AI enrichment

#### Dashboard Metrics

- `GET /api/metrics/dashboard/insights` - Dashboard overview
- `GET /api/metrics/dashboard/real-time` - Real-time metrics
- `GET /api/metrics/dashboard/trending` - Trending insights

#### System Health

- `GET /health` - Basic health check
- `GET /health/detailed` - Detailed system status

## 🧪 Development Commands

### Backend Development

```bash
cd backend

# Development server with hot reload
npm run dev

# Database operations
npm run db:migrate    # Apply migrations
npm run db:seed       # Seed sample data
npm run db:studio     # Open Prisma Studio
npm run db:reset      # Reset and reseed database

# Testing and quality
npm test              # Run tests
npm run type-check    # TypeScript validation
npm run build         # Build for production
```

### Frontend Development

```bash
cd frontend

# Development server
npm run dev           # Start with Turbopack (recommended)
npm run dev -- --no-turbopack  # Start without Turbopack

# Building and testing
npm run build         # Build for production
npm run start         # Start production server
npm run lint          # Run ESLint
npx tsc --noEmit      # Type checking
```

## 🤖 AI Integration

Signal Watcher supports multiple AI providers for threat analysis:

### Supported Providers

1. **OpenAI** (Recommended)
   - Advanced GPT models for sophisticated threat analysis
   - Requires API key and internet connection

2. **Local AI**
   - Self-hosted models for privacy-conscious deployments
   - Suitable for air-gapped environments

3. **Mock Provider**
   - Development and testing fallback
   - Always available when other providers fail

### AI Features

- **Automatic Threat Assessment**: Analyzes events for security implications
- **Severity Classification**: Assigns threat levels based on AI analysis
- **Actionable Recommendations**: Provides suggested response actions
- **Comprehensive Logging**: All AI interactions logged for audit trails
- **Fallback Mechanism**: Graceful degradation when providers are unavailable

## 📱 User Interface

### Dashboard Features

- **Real-time Metrics**: Live event counters and system statistics
- **Event Management**: Browse, filter, and analyze security events
- **Watch List Administration**: Manage monitoring terms and categories
- **Performance Insights**: Track watch list effectiveness
- **System Health**: Monitor backend connectivity and service status

### Design System

- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Theme Support**: Light/dark themes with system preference detection
- **Accessibility**: WCAG compliant with keyboard navigation support
- **Modern UI**: Clean, professional interface using shadcn/ui components

## 🔄 Real-time Features

### WebSocket Integration

- **Live Event Stream**: Real-time event notifications
- **Dashboard Updates**: Live metric updates without page refresh
- **Filtering Support**: Real-time filtering by severity, watch list, or type
- **Connection Management**: Automatic reconnection and error handling

## 📊 Database Schema

The application uses PostgreSQL with Prisma ORM. Key entities include:

- **WatchList**: Security monitoring categories
- **WatchTerm**: Specific terms and patterns to monitor
- **Event**: Generated security events with AI analysis
- **EventMatch**: Links between events and triggering terms
- **AIProcessingLog**: Audit trail of AI interactions

## 🚀 Deployment

### Production Setup

1. **Prepare the environment:**
   - Set up PostgreSQL database
   - Configure environment variables for production
   - Set up AI provider credentials

2. **Build the applications:**

```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

1. **Run in production:**

```bash
# Backend (typically with a process manager like PM2)
cd backend
npm start

# Frontend (can be deployed to Vercel, Netlify, or similar)
cd frontend
npm run start
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the Issues page
2. Review the backend and frontend README files for detailed documentation
3. Ensure all prerequisites are installed and properly configured
4. Verify environment variables are correctly set

For detailed technical documentation, refer to:

- [Backend Documentation](./backend/README.md)
- [Frontend Documentation](./frontend/README.md)