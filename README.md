# Aqara Cam Replay

Self-hosted web app used to replay Aqara camera event footage from NAS storage — designed to run on a Raspberry Pi so it can be accessed from anywhere on the local network.

<br/>

![Player Overview](/img/player-overview.webp)

<br/>

![Timeline Preview](/img/timeline-preview.webp)

<br/>
<br/>

# Features ✨

- 🎞️ **Timeline** — Scrub through an entire day, with a lane for each camera
- ▶️ **Continuous Playback** — Plays straight through multi-file events and skips the gaps between them
- 🖼️ **Thumbnails** — Generates a thumbnail for each clip, shown when hovering over the timeline
- 📷 **Cameras** — Name each camera and drag them into any order, which also reorders the timeline lanes
- 📅 **Calendar** — Pick any day with footage and see the number of events recorded that day
- ⏩ **Playback Speed** — Change the playback speed and mute or unmute the audio
- ⬇️ **Download** — Download an event as a single `.mp4` file, even when it is split across multiple files
- ⌨️ **Keyboard Shortcuts** — Shortcuts for playback, events and cameras
- 🔄 **Footage Scan** — Automatically scans for new footage in the background at an interval of your choosing
- 🎨 **Customise** — Set the appearance, default playback speed and whether the audio starts muted
- 🔌 **API** — All of the data is available from a documented API, so it can be used for other integrations
- 🏠 **Self-Hosted** — Runs on the local network and only ever reads the footage on the NAS

<br/>
<br/>

> ### AI Generated 🤖
>
> _This project has been built using AI and was created as a proof of concept, none of the code has been written by me. My involvement has been limited to the high level design and tech decisions, unlike my other projects which have been built either by hand or alongside AI keeping me close to the code_

<br/>
<br/>

# Installation 🛠️

There are two ways to install and run the app on the host, such as a Raspberry Pi, depending on your specific needs. Either way the app is available at `http://<pi-address>:8460` once it has started.

- [Docker](#docker-) — Runs the app in a container which includes Node.js and FFmpeg, so nothing else needs to be installed on the host
- [Manual](#manual) — Runs the app directly on the host, which requires Node.js and FFmpeg to be installed

> ⚠️ _**WARNING** — Node.js 26 requires a 64-bit OS, so on a Raspberry Pi use a 64-bit OS such as Raspberry Pi OS (64-bit)_

> 📝 _**NOTE** — The NAS footage directory must already be mounted on the host, such as at `/mnt/nas/aqara_video`, the app does not connect to the NAS itself_

## Docker 🐳

The [`Dockerfile`](/Dockerfile) builds the app into an image that includes FFmpeg. Docker can build the image straight from the GitHub repo URL, so the repo does not need to be cloned onto the host. The container can be run using either [Docker Compose](#docker-compose) or the [Docker CLI](#docker-cli), mounting the below port and volumes and setting the `TZ` environment variable.

| Container             | Description                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| Port `8460`           | The web app and API                                                                              |
| Volume `/app/footage` | The Aqara footage directory which contains a directory for each camera, it can be read-only      |
| Volume `/app/data`    | The database and thumbnails, mount a volume here so they are kept when the container is replaced |
| Env `TZ`              | The time zone the cameras are set to, such as `Europe/London`                                    |

> ⚠️ _**WARNING** — Set `TZ` to the time zone the cameras are set to, using its name from the [tz database], the `Europe/London` used below is only an example. The footage is named using the cameras' local time, so `TZ` is used to convert the footage times to UTC, if it is not set the times are treated as UTC and will be out by the time zone offset_

> 📝 _**NOTE** — The image is built from the `main` branch by default, add `#<branch-or-tag>` to the end of the repo URL to build a specific version_

### Docker Compose

1. Create a `compose.yaml` file, replacing `/mnt/nas/aqara_video` with the path to the footage directory on the host and `Europe/London` with the time zone the cameras are set to

```yaml
services:
  aqara-cam-replay:
    build: https://github.com/liam-hales/aqara-cam-replay.git
    container_name: aqara-cam-replay
    restart: unless-stopped
    ports:
      - 8460:8460
    environment:
      - TZ=Europe/London
    volumes:
      - /mnt/nas/aqara_video:/app/footage:ro
      - ./data:/app/data
```

2. Run `docker compose up -d` in the same directory as the `compose.yaml` file to build the image and start the container

```sh
$ docker compose up -d
```

> 📝 _**NOTE** — To update the app, run `docker compose up -d --build` which re-builds the image from the latest commit and re-creates the container_

### Docker CLI

1. Run `docker build` to build the image

```sh
$ docker build -t aqara-cam-replay https://github.com/liam-hales/aqara-cam-replay.git
```

2. Run `docker run` to start the container, replacing `/mnt/nas/aqara_video` with the path to the footage directory on the host and `Europe/London` with the time zone the cameras are set to

```sh
$ docker run -d \
    --name aqara-cam-replay \
    --restart unless-stopped \
    -p 8460:8460 \
    -e TZ=Europe/London \
    -v /mnt/nas/aqara_video:/app/footage:ro \
    -v aqara-cam-replay-data:/app/data \
    aqara-cam-replay
```

> 📝 _**NOTE** — To update the app, re-run `docker build`, then remove the container using `docker rm -f aqara-cam-replay` and re-run `docker run`_

## Manual

1. Clone the repo onto the host

```sh
$ git clone https://github.com/liam-hales/aqara-cam-replay.git
$ cd aqara-cam-replay
```

2. Follow the [Install Node.js](#install-nodejs) and [Install Dependencies](#install-dependencies) steps from the local development section
3. Install [FFmpeg] using the package manager for the host OS

```sh
$ sudo apt install ffmpeg
```

4. Create a `.env` file in the project root, replacing `/mnt/nas/aqara_video` with the path to the footage directory on the host, see [Setup Environment](#setup-environment) for more info

```sh
FOOTAGE_DIR = '/mnt/nas/aqara_video'
DATA_DIR = './data'
```

5. Run `yarn build` to build the app for production
6. Run `yarn start:prod` to start the production server

```sh
$ yarn build
$ yarn start:prod
```

> 📝 _**NOTE** — The server only runs while the terminal is open, so use a process manager such as `systemd` to keep it running in the background and start it when the host boots_

<br/>
<br/>

# How It Works ⚙️

The app relies on the NAS storage feature of the Aqara cameras, which is set up in the Aqara Home app and saves the event footage to a shared folder on the NAS over SMB. Check out the official [Tips and Troubleshooting for Connecting Aqara Camera to NAS](https://forum.aqara.com/t/tips-and-troubleshooting-for-connecting-aqara-camera-to-nas/352469) guide from the Aqara team for more info, which covers the supported SMB versions, which cameras need an SD card and fixes for common connection problems.

The footage is saved to the NAS using the below directory structure, where each camera has its own directory, each day is named `YYYYMMDD` and each clip is named after the time of day the footage starts, `HHmmss`.

```
aqara_video/
├── lumi3.a2bec7bc9f18b672/
│   ├── 20260829/
│   │   ├── 103819.mp4
│   │   └── 105539.mp4
│   └── 20260830/
│       └── 001255.mp4
└── lumi3.b0bbf63164a56aa4/
    └── ...
```

Two cron jobs are started from [`instrumentation.ts`](/src/instrumentation.ts) when the server starts, and then run every minute by default. How often each job runs can be changed in the settings, and each one can be run straight away from there too.

- **Footage Scan** — Scans and indexes the footage into a [LokiJS] database, only re-scanning the day directories that have changed. The duration of each clip is read straight from the MP4 header so no `ffprobe` process is needed.
- **Thumbnails** — Generates a thumbnail for each clip using `ffmpeg`, newest first, one at a time to keep the CPU usage low on the Pi.

The cameras split activity into multiple short files with gaps between them while they re-trigger, so clips that start within 60 seconds of the previous clip ending are grouped into a single event. This tolerance is defined by `eventGapTolerance` in [`constants.ts`](/src/constants.ts).

> 📝 _**NOTE** — The footage on the NAS is only ever read, the database and thumbnails are stored in the `DATA_DIR`_

<br/>
<br/>

# API 🔌

All of the data is available from the API at `http://<pi-address>:8460/api`, so it can be used for other integrations. The web app uses this same API to load its data in the browser, there are no server actions.

The API is documented using [Swagger UI], which lists every endpoint along with its params, request body and responses, and each endpoint can be tried out straight from the docs.

| Endpoint                 | Description                                                                                         |
| ------------------------ | --------------------------------------------------------------------------------------------------- |
| `/api/docs`              | The Swagger UI API docs                                                                             |
| `/api/docs/openapi.json` | The [OpenAPI] spec the docs are built from, which can be imported into other tools such as Postman |

The OpenAPI spec is defined in [`openApi.ts`](/src/server/openApi.ts), where the params and request bodies are generated from the same [Zod] schemas the API uses to validate them, so the docs stay in sync with the API.

> 📝 _**NOTE** — The Swagger UI files are served by the app rather than a CDN, so the docs work without an internet connection_

> ⚠️ _**WARNING** — The API has no authentication, the same as the web app, so it should only be accessible from the local network_

<br/>
<br/>

# Local Development 👨🏻‍💻

To get up and running with local development you must follow all the steps in the below sections.

> ⚠️ _**WARNING** —  You must be running macOS or Linux_

## Install Node.js

Follow the steps below to install Node.js using [`nvm`] (Node Version Manager)

1. Download and install [`nvm`]
2. Install and use Node.js `>= v26.13`

```sh
$ nvm install 26.13
$ nvm use 26.13
```

3. Verify you are running a version of Node.js `>= v26.13`

```sh
$ node --version
v26.13.0

$ npm --version
v11.20.0
```

Check out their official [installation guide](https://nodejs.org/en/download) for more info.

## Install Dependencies

1. Run `npm install -g corepack` to install [Corepack] globally
2. Run `corepack enable` to enable [Corepack]
3. You should now be able to use the [`yarn`] package manager which you **MUST** use for this project

> 📝 _**NOTE** — [Corepack] is the preferred way to install/manage Yarn. Check out their official [installation guide](https://yarnpkg.com/getting-started/install) for more info_

```sh
$ yarn --version
v4.18.1
```

> 📝 _**NOTE** — The current version of Yarn should match the `packageManager` version in the [`package.json`](/package.json)_

4. Run `yarn` in the project root to install dependencies

## Install FFmpeg

[FFmpeg] is used to generate the clip thumbnails and to join multi-file events into a single file when downloading.

```sh
$ brew install ffmpeg
```

> 📝 _**NOTE** — The app still works without FFmpeg, however thumbnails and multi-file event downloads will not be available_

## Setup Environment

1. Create a `.env` file in the project root

```sh
FOOTAGE_DIR = './demo-nas/aqara_video'
DATA_DIR = './data'
```

- `FOOTAGE_DIR` — The path to the Aqara footage directory which contains a directory for each camera
- `DATA_DIR` — The path to the directory used to store the database and thumbnails, defaults to `./data`
- `TZ` — The time zone the cameras are set to, using its name from the [tz database] such as `Europe/London`, only needed when it is different to the time zone of the host

## Start App 🚀

For local development there are two ways to build and start the app depending on your specific needs.

- [Development Build](#development-build) — Should be used when developing the app
- [Production Build](#production-build) — Should be used to simulate how the app will run in production

### Development Build

1. Run `yarn start:dev` to start the development server

```sh
$ yarn start:dev
```

### Production Build

1. Run `yarn build` to build the app for production
2. Run `yarn start:prod` to start the production server

```sh
$ yarn build
$ yarn start:prod
```

## Dependency Management 📦

Dependencies are managed using Yarn's built-in commands which display outdated packages and can upgrade them to a chosen version.

- Use `yarn up` to upgrade a specific dependency
- Use `yarn upgrade-interactive` to list outdated dependencies and upgrade multiple at once

Check out the [`yarn up`] and [`yarn upgrade-interactive`] docs or use the `--help` flag more info.

[`nvm`]: https://github.com/nvm-sh/nvm
[`yarn`]: https://yarnpkg.com
[Corepack]: https://nodejs.org/api/corepack.html
[FFmpeg]: https://ffmpeg.org
[LokiJS]: https://github.com/techfort/LokiJS
[Swagger UI]: https://swagger.io/tools/swagger-ui
[OpenAPI]: https://www.openapis.org
[Zod]: https://zod.dev
[tz database]: https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
[`yarn up`]: https://yarnpkg.com/cli/up
[`yarn upgrade-interactive`]: https://yarnpkg.com/cli/upgrade-interactive
