# Marcelina's Adventure

## Overview

A romantic birthday gift game where a pony explores a Van Gogh-inspired stylized map of Kraków, Poland. The app features a gift box opening sequence (6 taps), 8 romantic hotspots with personalized messages, collectible hearts (28 total), and a celebration ending with confetti. Mobile-first design with joystick controls and keyboard support. Static HTML/CSS/JS - no backend required for the game.

## Recent Changes (Feb 2026)
- Added strict style system with Playfair Display + Nunito fonts
- Added color palette CSS variables (cream, blush, lavender, sky, cocoa, gold, night)
- Added paper grain texture overlay to gift screen and modals
- Simplified gift opening to 6 taps with scale/glow effects
- Added asset preloader before showing gift screen
- Generated Van Gogh-style assets with consistent outline color (#7A4A3A)

## Style System

### Color Palette (CSS Variables)
- `--cream`: #FFF4E6 (backgrounds)
- `--blush`: #F2A7B5 (pink accent)
- `--lavender`: #C9B6E4 (purple accent)
- `--sky`: #7DA7C6 (blue accent)
- `--cocoa`: #7A4A3A (brown, borders, outlines)
- `--gold`: #F2C94C (highlights)
- `--night`: #2F3E5C (dark text)

### Typography
- **Titles**: Playfair Display (via `--font-display`)
- **UI Text**: Nunito (via `--font-ui`)

### Paper Grain Texture
Applied via CSS ::before pseudo-element with inline SVG noise filter on:
- Gift screen (#gift-screen)
- Modal content (.modal-content)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state synchronization with 1-second polling for real-time updates
- **Styling**: Tailwind CSS with CSS custom properties for theming (playful "Unicorn Candy" palette)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Animations**: Framer Motion for smooth pony movement and UI transitions
- **Special Effects**: canvas-confetti for celebration effects on customization

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Build Process**: esbuild for server bundling, Vite for client bundling

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` - defines `ponies` table with id, name, x, y, color, gender, accessory fields
- **Migrations**: Drizzle Kit with migrations output to `./migrations`

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components including Playground, Customizer, PonyAvatar
    pages/        # Route pages (Home, not-found)
    hooks/        # Custom hooks (use-ponies, use-toast)
    lib/          # Utilities and query client
server/           # Express backend
  index.ts        # Server entry point
  routes.ts       # API route handlers
  storage.ts      # Database access layer
  db.ts           # Database connection
shared/           # Shared code between client and server
  schema.ts       # Drizzle database schema
  routes.ts       # API route definitions with Zod schemas
```

### Key Design Patterns
- **Shared Types**: Database schema and API contracts defined in `shared/` directory, imported by both frontend and backend
- **Storage Abstraction**: `IStorage` interface in `server/storage.ts` allows swapping storage implementations
- **Optimistic Updates**: Frontend uses local state for immediate responsiveness while syncing with backend
- **Auto-seeding**: Server creates initial pony data if database is empty

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management
- **connect-pg-simple**: PostgreSQL session store (available but not currently used for sessions)

### Frontend Libraries
- **@tanstack/react-query**: Server state management with caching and refetching
- **framer-motion**: Animation library for pony movement and UI transitions
- **canvas-confetti**: Celebration particle effects
- **Radix UI**: Accessible component primitives (dialog, radio-group, label, etc.)
- **wouter**: Lightweight React router

### Build Tools
- **Vite**: Frontend dev server and bundler with HMR
- **esbuild**: Fast server bundling for production
- **TypeScript**: Type checking across the entire codebase

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Error overlay in development
- **@replit/vite-plugin-cartographer**: Development tooling (dev only)
- **@replit/vite-plugin-dev-banner**: Development banner (dev only)