# Build stage: Node is only needed to build the static files
FROM node:22-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Run stage: Caddy serves the files; Compose mounts the Caddyfile
FROM caddy:2-alpine
COPY --from=build /src/build/client /srv
