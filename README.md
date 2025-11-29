# Kytte

Kytte is a real-time communication and meeting application built with Next.js, Stream Video (video calls), Socket.io (realtime messaging & presence), and MongoDB. It provides user authentication (NextAuth), persistent conversations/messages, and a modern React UI using Tailwind CSS.

This README provides a professional, end-to-end reference for contributors and operators: how the project is organized, how to run it locally, what environment variables are required, how the realtime and video systems are wired, and troubleshooting tips.

--

## Table of contents

- Project overview
- Key technologies
- Architecture & folder layout
- Local setup (development)
- Environment variables
- Scripts
- Running the app (dev / production)
- Testing & linting
- Deployment notes
- Troubleshooting

--

## Project overview

Kytte is designed as a small-scale, production-minded communication platform that supports:

- User authentication and sessions (NextAuth)
- Persistent conversations and messages stored in MongoDB
- Real-time messaging, typing indicators, and online presence via Socket.io
- Video/voice calls and recordings using Stream Video SDK
- A client-side React UI (Next.js App Router) with server-side API routes for business logic

The codebase is structured to separate concerns: UI components under `src/app`, server/trpc/api logic under `src/server`, and shared models under `src/lib`.

## Key technologies

- Next.js (App Router)
- React + TypeScript
- Stream Video SDK (`@stream-io/video-react-sdk`, `@stream-io/node-sdk`)
- Socket.io (server + client)
- MongoDB (Mongoose)
- NextAuth (authentication)
- tRPC (optional server/client API glue)
- Tailwind CSS
- Sonner (toasts)

## Architecture & folder highlights

Top-level layout (important paths):

- `src/app` — Next.js pages, UI components and client code
  - `_components` — reusable UI pieces (Meeting UI, Call UI, Chat, etc.)
  - `(main)` — main app routes like contacts, meetings, profile
  - `api` — API route handlers used by client-side pages
  - `context` — client-side React contexts (e.g. `SocketContext`)
- `src/server` — server-only code used by the custom server in development or special server processes
  - `api/handlers`, `api/services` — request handlers and domain services
  - `server.mts` — combined Next.js + Socket.io server used in custom dev run
- `src/lib` — Mongoose models (User, Message, Conversation)
- `providers` — client provider components (e.g. Stream client provider)

The real-time flow (high level):

1. Client connects to Socket.io (path: `/api/socket`).
2. Client emits `register-user` with its userId after session is established.
3. Server maps connected sockets to userIds and joins sockets to conversation rooms.
4. Messages are sent via `private-message` events and broadcast to `conversation_<id>` rooms and persisted to MongoDB.

## Local setup (development)

Prerequisites

- Node.js 18+ (project uses modern Node + ESM)
- npm 10+ (or yarn / pnpm)
- MongoDB instance (local or cloud)

Install dependencies

```powershell
cd e:\MERN\kytte
npm install
```

Environment

Create a `.env.local` file at the repository root containing the variables below in the "Environment variables" section.

Run the app

There are a few scripts in package.json. For local development the project ships with a custom server entry used by the author.

- Start Next.js and Socket.io combined dev server (custom):

```powershell
npm run dev
```

- Standard Next.js dev (if you prefer fast refresh only in Next):

```powershell
npm run deva
```

Notes: `npm run dev` in this project starts a Node script that prepares Next.js and also attaches Socket.io to the same HTTP server. If you change to using Next's built-in `next dev`, ensure Socket.io is started separately or adjust the `path` used by the client.

## Environment variables

Required (minimum):

- `MONGODB_URI` — MongoDB connection string
- `NEXT_PUBLIC_STREAM_API_KEY` — Stream Video API key for the client
- `STREAM_SECRET_KEY` — Stream secret used on the server to mint tokens
- `NEXTAUTH_URL` — App URL for NextAuth
- `NEXTAUTH_SECRET` — NextAuth encryption secret

Recommended / optional:

- `NEXT_PUBLIC_SOCKET_URL` — Custom Socket.io URL if not running same origin (defaults to `http://localhost:3000`)
- `PORT` — Server port (defaults to 3000)

Example `.env.local` (DO NOT commit secrets)

```
MONGODB_URI=mongodb://localhost:27017/kytte
NEXT_PUBLIC_STREAM_API_KEY=your_stream_api_key
STREAM_SECRET_KEY=your_stream_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

## Scripts

Key scripts from `package.json`:

- `npm run dev` — starts the custom Node + Next.js server for development (server.mts)
- `npm run deva` — runs `next dev --turbo` (pure Next dev server)
- `npm run build` — build for production
- `npm run start` — start Next.js production server
- `npm run lint` / `npm run lint:fix` — ESLint
- `npm run format:write` / `format:check` — Prettier

## Running in production

1. Build the app:

```powershell
npm run build
```

2. Start Next.js production server:

```powershell
npm run start
```

If you rely on the custom server (Socket.io attached directly to the HTTP server) you may need to run the custom Node entry used for development in a production-ready process manager (PM2, systemd) or container where environment variables are provided. Make sure `server.mts` is adapted for production (error handling, logging, CORS restrictions, HTTPS).

## Testing & quality

- Run TypeScript type-checking: `npm run typecheck`
- Lint: `npm run lint` (fix: `npm run lint:fix`)
- Formatting: `npm run format:write`

If you add tests, consider using Jest or Vitest and add scripts for `test` and `test:watch`.

## Deployment notes

- Ensure database, Stream credentials, and NextAuth secrets are provisioned in the target environment.
- If deploying to Vercel: Vercel runs Next as a managed platform and does not support long-running custom servers in the same way — you will need to run Socket.io as a separate service (serverless sockets require a provider) or use a managed websocket provider. Alternatively deploy the custom server to a VPS, Docker container, or a platform that supports Node processes.
- If deploying as a Docker container, expose the `PORT` and ensure TLS termination is handled by a reverse proxy.

## Troubleshooting

- Socket.io connection issues:
  - Verify `NEXT_PUBLIC_SOCKET_URL` and `path` (`/api/socket`) match between client and server.
  - Check browser console for CORS or transport errors. Use `transports: ["websocket"]` when possible.
- Stream auth failures:
  - Ensure `STREAM_SECRET_KEY` and `NEXT_PUBLIC_STREAM_API_KEY` are correct and the server-side token minting uses the secret.
- MongoDB connection errors:
  - Confirm `MONGODB_URI` is set and reachable. Check firewall and authentication.
- NextAuth login issues:
  - Check `NEXTAUTH_URL` and `NEXTAUTH_SECRET`. Verify provider configuration in `src/server/auth` or similar.
