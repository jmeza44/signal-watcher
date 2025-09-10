# Signal Watcher Frontend

A Next.js application for monitoring and managing signal events.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.local.example .env.local
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```txt
src/
├── app/                 # Next.js App Router pages
├── components/          # Reusable React components
│   ├── ui/             # Basic UI components
│   ├── features/       # Feature-specific components
│   └── layout/         # Layout components
├── lib/                # Utility functions and API clients
│   ├── api-client.ts   # Backend API client
│   └── utils.ts        # Common utilities
└── types/              # TypeScript type definitions
    └── api.ts          # API-related types
```

## Environment Variables

- `NEXT_PUBLIC_API_URL`: Backend API URL (default: <http://localhost:3001>)

## Scripts

- `npm run dev`: Start development server with Turbopack
- `npm run build`: Build the application for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint
