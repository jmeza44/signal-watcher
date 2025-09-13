# Signal Watcher Frontend

A modern Next.js application for monitoring and managing security signal events. Built with TypeScript, Tailwind CSS, and shadcn/ui components, providing a responsive and accessible user interface for the Signal Watcher security monitoring platform.

## 🚀 Features

- **Next.js 15**: Latest App Router with React 19 and TypeScript
- **Modern UI**: shadcn/ui components with Tailwind CSS 4
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Dark/Light Theme**: Complete theming system with system preference detection
- **Real-time Updates**: WebSocket integration for live event streaming
- **Type Safety**: Comprehensive TypeScript coverage throughout
- **Accessibility**: WCAG compliant with keyboard navigation and ARIA labels
- **Performance**: Optimized with Turbopack and modern React patterns

## 🏁 First Steps - Initial Setup

### Prerequisites

Before starting, ensure you have:

- **Node.js 18+** - [Download from nodejs.org](https://nodejs.org/)
- **Backend Service** - The Signal Watcher backend running on port 3001
- **Git** - For cloning the repository
- **Code editor** - VS Code recommended

### Quick Start Guide

1. **Clone and navigate to the project:**

```bash
git clone <repository-url>
cd signal-watcher/frontend
```

2. **Install dependencies:**

```bash
npm install
```

3. **Set up environment variables:**

```bash
cp .env.example .env.local
```

Edit the `.env.local` file with your configuration:

```bash
# Backend API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001

# WebSocket Configuration
NEXT_PUBLIC_WS_URL=ws://localhost:3001

# Environment
NODE_ENV=development
```

4. **Start the development server:**

```bash
npm run dev
```

The application will start at [http://localhost:3000](http://localhost:3000).

5. **Verify the setup:**

Navigate to [http://localhost:3000](http://localhost:3000) and ensure the dashboard loads correctly with backend connectivity.

## 📁 Project Structure

```txt
src/
├── app/                          # Next.js App Router pages
│   ├── page.tsx                 # Dashboard homepage
│   ├── layout.tsx               # Root layout with providers
│   ├── loading.tsx              # Global loading UI
│   ├── error.tsx                # Error boundary
│   ├── not-found.tsx            # 404 page
│   ├── events/
│   │   └── page.tsx             # Events management page
│   ├── watch-lists/
│   │   └── page.tsx             # Watch lists management
│   └── settings/
│       └── page.tsx             # Application settings
├── components/                   # Reusable React components
│   ├── ui/                      # shadcn/ui base components
│   │   ├── button.tsx           # Button variants
│   │   ├── card.tsx             # Card containers
│   │   ├── input.tsx            # Form inputs
│   │   ├── badge.tsx            # Status indicators
│   │   └── ...                  # Other UI primitives
│   ├── layout/                  # Layout components
│   │   ├── app-sidebar.tsx      # Main navigation sidebar
│   │   ├── app-header.tsx       # Application header
│   │   └── app-layout.tsx       # Layout wrapper
│   ├── dashboard/               # Dashboard-specific components
│   │   ├── dashboard-overview.tsx   # Main dashboard view
│   │   ├── stats-cards.tsx          # Statistics cards
│   │   ├── recent-events.tsx        # Event list component
│   │   └── watchlist-stats.tsx      # Watch list performance
│   ├── events/                  # Event management components
│   ├── watch-lists/             # Watch list components
│   ├── settings/                # Settings components
│   ├── theme-provider.tsx       # Theme context provider
│   ├── theme-toggle.tsx         # Theme switching component
│   └── simple-theme-toggle.tsx  # Minimal theme toggle
├── hooks/                       # Custom React hooks
│   ├── use-dashboard-data.ts    # Dashboard data fetching
│   ├── use-events-data.ts       # Events data management
│   ├── use-event-filters.ts     # Event filtering logic
│   ├── use-real-time-events.ts  # WebSocket event handling
│   ├── use-websocket.ts         # WebSocket connection
│   ├── use-mobile.ts            # Mobile device detection
│   └── use-theme-toggle.ts      # Theme management
├── lib/                         # Utility functions and clients
│   ├── api-client.ts            # Backend API client
│   ├── websocket-client.ts      # WebSocket client
│   ├── utils.ts                 # Common utilities
│   ├── theme-config.ts          # Theme configuration
│   └── toast-utils.ts           # Toast notification helpers
└── types/                       # TypeScript type definitions
    ├── api.ts                   # API response types
    └── README.md                # Type definitions guide
```

## 🎨 Page Structure

### Core Pages

- **Dashboard (`/`)**: Real-time overview with metrics, recent events, and system status
- **Watch Lists (`/watch-lists`)**: Manage security monitoring terms and categories
- **Events (`/events`)**: Browse, filter, and analyze security events
- **Settings (`/settings`)**: Application configuration and preferences

### Special Pages

- **Loading States**: Global loading UI with skeleton components
- **Error Boundaries**: Comprehensive error handling with recovery options
- **404 Not Found**: Custom 404 page with navigation assistance

## 🛠 Technology Stack

### Core Technologies

- **Next.js 15.5.2** - React framework with App Router
- **React 19.1.0** - User interface library
- **TypeScript 5** - Type-safe JavaScript
- **Tailwind CSS 4** - Utility-first CSS framework

### UI & Design System

- **shadcn/ui** - Modern React component library
- **Radix UI** - Unstyled, accessible UI primitives
- **Lucide React** - Beautiful & consistent icons
- **class-variance-authority** - Component variant management
- **clsx & tailwind-merge** - Conditional styling utilities

### State Management & Data

- **Custom Hooks** - Composable state management
- **Fetch API** - Native HTTP client
- **WebSocket** - Real-time data updates
- **React Context** - Theme and global state

### Development Tools

- **Turbopack** - Ultra-fast bundler for development
- **ESLint** - Code linting and quality
- **PostCSS** - CSS processing
- **next-themes** - Theme management system

## 🔧 Environment Variables

Configure the following environment variables in your `.env.local` file:

### Required Variables

```bash
# Backend API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001    # Backend service URL

# WebSocket Configuration  
NEXT_PUBLIC_WS_URL=ws://localhost:3001       # WebSocket endpoint for real-time updates
```

### Optional Variables

```bash
# Development Environment
NODE_ENV=development                          # Environment mode (development/production)
```

### Variable Details

- **`NEXT_PUBLIC_API_URL`**: The base URL for the Signal Watcher backend API. Must be accessible from the browser.
- **`NEXT_PUBLIC_WS_URL`**: WebSocket endpoint for real-time event streaming. Should match the backend WebSocket server.
- **`NODE_ENV`**: Determines the runtime environment. Automatically set by Next.js build process.

## 🎯 Key Features

### Real-time Dashboard

- **Live Metrics**: Real-time event counters and system statistics
- **Event Stream**: WebSocket-powered live event updates
- **Performance Insights**: Watch list effectiveness and trending data
- **System Health**: Backend connectivity and service status monitoring

### Event Management

- **Event Browser**: Searchable and filterable event listing
- **Event Details**: Comprehensive event information with AI analysis
- **Severity Classification**: Visual severity indicators (LOW, MEDIUM, HIGH, CRITICAL)
- **Real-time Filtering**: Dynamic filtering by severity, watch list, and date range

### Watch List Management

- **CRUD Operations**: Create, read, update, delete watch lists
- **Term Management**: Add and manage monitoring terms per watch list
- **Performance Tracking**: Monitor watch list effectiveness
- **Status Management**: Enable/disable watch lists and terms

### User Experience

- **Responsive Design**: Mobile-first with adaptive layouts
- **Dark/Light Theme**: System preference detection with manual override
- **Accessibility**: WCAG compliant with keyboard navigation
- **Loading States**: Skeleton loaders and progressive enhancement
- **Error Handling**: Graceful error boundaries with recovery options

## 🧩 Component Architecture

### UI Components (`components/ui/`)

Based on shadcn/ui design system:

- **Button**: Multiple variants (default, destructive, outline, ghost)
- **Card**: Content containers with header, content, and footer sections
- **Badge**: Status indicators with color-coded variants
- **Input**: Form inputs with validation states
- **Dialog**: Modal dialogs for forms and confirmations
- **Tooltip**: Contextual help and information

### Layout Components (`components/layout/`)

- **AppSidebar**: Collapsible navigation with main and secondary sections
- **AppHeader**: Header with search, theme toggle, and breadcrumbs
- **AppLayout**: Main layout wrapper combining sidebar and header

### Feature Components

- **Dashboard Components**: Stats cards, event lists, performance charts
- **Event Components**: Event cards, filters, detail views
- **Watch List Components**: List management, term editing, status controls
- **Settings Components**: Theme settings, configuration options

## 🔄 Data Flow & State Management

### API Integration

- **Type-safe API Client**: Complete TypeScript API client with all backend endpoints
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Loading States**: Consistent loading indicators across the application

### Custom Hooks

- **`useDashboardData`**: Dashboard metrics and insights
- **`useEventsData`**: Event fetching with filtering and pagination
- **`useRealTimeEvents`**: WebSocket integration for live updates
- **`useEventFilters`**: Event filtering state management
- **`useWebSocket`**: WebSocket connection management

### Theme Management

- **Theme Provider**: Context-based theme state management
- **System Detection**: Automatic dark/light mode based on system preferences
- **Persistence**: Theme preference saved in localStorage

## 🚀 Development Commands

### Development

```bash
# Start development server with Turbopack (recommended)
npm run dev

# Start development server without Turbopack
npm run dev -- --no-turbopack
```

### Building

```bash
# Build for production
npm run build

# Start production server
npm run start
```

### Code Quality

```bash
# Run ESLint
npm run lint

# Run type checking
npx tsc --noEmit
```

## 📱 Responsive Design

### Breakpoints

- **Mobile**: 0px - 768px (sm)
- **Tablet**: 768px - 1024px (md)
- **Desktop**: 1024px+ (lg, xl, 2xl)

### Features

- **Mobile-first**: Design starts with mobile and scales up
- **Collapsible Sidebar**: Automatically collapses on mobile devices
- **Adaptive Cards**: Card layouts adjust based on screen size
- **Touch-friendly**: Appropriate touch targets for mobile interaction

## 🎨 Theming System

### Theme Configuration

The application supports comprehensive theming:

- **Light Theme**: Clean, professional light color scheme
- **Dark Theme**: Modern dark color scheme with proper contrast
- **System Theme**: Automatic detection of user's system preference

### Theme Components

- **ThemeProvider**: Context provider for theme state
- **ThemeToggle**: Dropdown with Light/Dark/System options
- **SimpleThemeToggle**: Single button toggle between light/dark

### Customization

Themes can be customized in `src/lib/theme-config.ts`:

- Color variables for both light and dark modes
- Typography scales and font families
- Border radius and shadow configurations

## 🔧 Performance Optimizations

### Build Optimizations

- **Turbopack**: Ultra-fast bundler for development
- **Tree Shaking**: Automatic removal of unused code
- **Code Splitting**: Automatic route-based code splitting
- **Image Optimization**: Next.js automatic image optimization

### Runtime Optimizations

- **Server Components**: Default server-side rendering where possible
- **Client Components**: Selective hydration for interactive components
- **Lazy Loading**: Components and images loaded on demand
- **Memoization**: Strategic use of React.memo and useMemo

## 🚀 Production Deployment

### Build Process

1. **Environment Setup:**

```bash
# Set production environment variables
NEXT_PUBLIC_API_URL=https://your-backend-domain.com
NEXT_PUBLIC_WS_URL=wss://your-backend-domain.com
NODE_ENV=production
```

2. **Build the application:**

```bash
npm run build
```

3. **Start production server:**

```bash
npm start
```

### Deployment Considerations

- **Backend Connectivity**: Ensure `NEXT_PUBLIC_API_URL` points to your production backend
- **WebSocket Configuration**: Configure `NEXT_PUBLIC_WS_URL` for real-time features
- **HTTPS**: Use HTTPS in production for security and WebSocket compatibility
- **CORS**: Configure backend CORS settings to allow frontend domain

## 📚 Learn More

### Next.js Resources

- [Next.js Documentation](https://nextjs.org/docs) - Learn about Next.js features and API
- [Next.js App Router](https://nextjs.org/docs/app) - Modern routing and layouts
- [React 19 Features](https://react.dev/blog/2024/04/25/react-19) - Latest React capabilities

### UI & Design Resources

- [shadcn/ui Documentation](https://ui.shadcn.com/) - Component library and examples
- [Tailwind CSS Documentation](https://tailwindcss.com/docs) - Utility-first CSS framework
- [Radix UI Documentation](https://www.radix-ui.com/) - Unstyled, accessible components

### TypeScript Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/) - TypeScript language guide
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/) - React with TypeScript patterns

## 🤝 Contributing

When contributing to the frontend:

1. **Follow TypeScript**: Maintain strict typing throughout
2. **Use shadcn/ui**: Prefer shadcn/ui components over custom implementations
3. **Responsive Design**: Ensure all changes work across device sizes
4. **Accessibility**: Follow WCAG guidelines for accessibility
5. **Theme Support**: Ensure components work in both light and dark themes
6. **Performance**: Consider performance implications of changes
