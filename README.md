# Marcelina's Adventure

A romantic birthday gift game where a pony explores a Van Gogh-inspired stylized map of Kraków, Poland.

## Prerequisites

- **Node.js** (v20 or higher recommended)
- **npm** (comes with Node.js)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Run the Development Server

Start the development server:

```bash
PORT=3000 npm run dev
```

The server will:
- Start the Express backend API
- Start the Vite dev server for the React frontend
- Serve both on `http://localhost:5000` (or the port specified in `PORT` env var)

The app will automatically open in your browser, or you can navigate to `http://localhost:5000`.

## Available Scripts

- `npm run dev` - Start development server (backend + frontend with hot reload)
- `npm run build` - Build the project for production
- `npm run start` - Run the production build
- `npm run check` - Type-check the TypeScript code

## Project Structure

- `client/` - React frontend application
- `server/` - Express.js backend API
- `shared/` - Shared TypeScript types and schemas
- `dist/` - Production build output

## Troubleshooting

### Port Already in Use

If port 5000 is already in use, you can change it by setting the `PORT` environment variable:
```bash
PORT=3000 npm run dev
```

### Type Errors

Run the type checker:
```bash
npm run check
```

## Deployment

This app is ready to deploy to free hosting platforms! Since it uses in-memory storage (no database), deployment is simple.

**Quick Deploy Options:**
- **Render** (easiest): Connect GitHub repo → Deploy (see [DEPLOYMENT.md](./DEPLOYMENT.md))
- **Railway**: Connect repo → Auto-deploys
- **Fly.io**: `fly deploy` (see [fly.toml](./fly.toml))
- **Vercel**: Import repo → Deploy

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions for each platform.

**Note**: Heroku no longer offers a free tier (discontinued 2022). The platforms above are better alternatives.

## Development Notes

- The server uses Vite's dev server in development mode for hot module replacement
- In production mode, it serves static files from the `dist/` directory
- The backend API endpoints are defined in `shared/routes.ts` and implemented in `server/routes.ts`
- Data is stored in-memory (no database required)
- Type schemas are defined in `shared/schema.ts`
