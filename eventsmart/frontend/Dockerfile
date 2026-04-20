# 1. Builder Stage
FROM node:18-alpine AS builder
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
# NOTE: Assumes package.json exists. For Next.js to compile standalone, next.config.js must contain `output: 'standalone'`
COPY package.json package-lock.json* ./
RUN npm ci

# Copy full source and build
COPY . .
ENV NEXT_TELEMETRY_DISABLED 1
# Disable type checking locally during build if needed, typically standard
RUN npm run build

# 2. Production Stage
FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy over Next.js build output. Next.js standalone output optimizes exactly what to ship.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

# Note: The server.js is automatically created by Next.js inside the standalone folder
CMD ["node", "server.js"]
