# Zapier-like Automation Platform

A complete production-ready automation platform.

## Features
- **Authentication**: JWT-based login/signup system.
- **Workflow Builder**: Connect triggers (like Webhooks) to actions (like HTTP Requests, Emails).
- **Integrations Framework**: Easily pluggable architecture to add new apps.
- **Background Execution**: Reliable, asynchronous worker system managed by BullMQ and Redis.
- **Execution History**: View step-by-step logs of your workflows.

## Prerequisites
- Docker & Docker Compose
- Node.js 20+

## Local Development
1. **Environment Variables**: Rename `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. **Start Services**: Start PostgreSQL and Redis:
   ```bash
   docker-compose up -d
   ```
3. **Database Setup**: Apply the Prisma schema:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   ```
4. **Run the Next.js Web App**:
   ```bash
   npm run dev
   ```
5. **Run the Background Worker**:
   ```bash
   npm run worker
   ```

## Production Deployment (Docker)
1. Build the Web App: `docker build -t zapier-web -f Dockerfile.web .`
2. Build the Worker: `docker build -t zapier-worker -f Dockerfile.worker .`
3. Ensure `.env` contains the correct production `DATABASE_URL` and `REDIS_URL`.
