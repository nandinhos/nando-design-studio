# Builds the static site and serves it with Caddy. Build context: the repository root.
FROM node:22-alpine AS build
WORKDIR /repo
COPY plugin ./plugin
COPY site/package.json site/package-lock.json ./site/
RUN cd site && npm ci --omit=dev --no-audit --no-fund
COPY site ./site
# The build fetches a snapshot of the repo numbers from the public GitHub API (no token needed).
RUN cd site && npx astro build

FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/site/dist /srv/site
COPY examples/antigravity-world/design /srv/site/exemplos/antigravity-world
COPY site/api /srv/api
