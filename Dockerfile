# Stage 1: Base with Yarn (Node 26 images no longer bundle Yarn)
FROM node:26-alpine AS base

WORKDIR /app

RUN npm install -g yarn@1.22.22

# Stage 2: Production dependencies
FROM base AS prod-deps

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production --ignore-scripts && yarn cache clean

# Stage 3: Build
FROM base AS builder

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --ignore-scripts

COPY . .

RUN yarn build

# Stage 4: Production runtime
FROM node:26-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/dist ./dist

USER node

EXPOSE 3000

CMD ["node", "dist/root.js"]
