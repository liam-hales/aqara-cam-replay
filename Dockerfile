# The Docker image used to run Aqara Cam Replay, see
# the "Docker" section in the README for how to use it
#
# - The app is built as a Next.js standalone server so only the
#   files needed to run it are copied into the final image
# - The footage directory is mounted at `/app/footage` and the
#   database and thumbnails are stored in `/app/data`

# ---------------------------------------------------------------------------
# Build
# ---------------------------------------------------------------------------

FROM node:26-alpine AS build
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0

# Node.js no longer ships with Corepack, so install it to get
# the Yarn version defined by `packageManager` in `package.json`
RUN npm install -g corepack && corepack enable

# Install the dependencies first so this layer is cached
# and only re-run when the dependencies change
COPY package.json yarn.lock .yarnrc.yml ./
RUN yarn install --immutable

# Copy the source code and build the app as
# a standalone server, see `next.config.ts`
COPY . .
RUN NEXT_OUTPUT=standalone yarn build

# ---------------------------------------------------------------------------
# Run
# ---------------------------------------------------------------------------

FROM node:26-alpine AS run
WORKDIR /app

# FFmpeg is used to generate the clip thumbnails and to
# join multi-file events into a single file when downloading
RUN apk add --no-cache ffmpeg

ENV NEXT_TELEMETRY_DISABLED=1
ENV FOOTAGE_DIR=/app/footage
ENV DATA_DIR=/app/data

# Docker sets `HOSTNAME` to the container ID and the server only listens on the
# address of `HOSTNAME`, so set it to listen on every network interface instead
ENV HOSTNAME=0.0.0.0

# Use an uncommon port instead of the Next.js default of `3000`
# so it doesn't clash with other apps running on the same host
ENV PORT=8460

# Copy the standalone server and the static files, which are
# not included in the standalone output by Next.js
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

EXPOSE 8460

CMD ["node", "server.js"]
