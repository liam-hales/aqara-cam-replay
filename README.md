> ### AI Generated 🤖
>
> This project has been built using AI and was created as a proof of concept, none of the code has been written by me. My involvement has been limited to the high level design and tech decisions, unlike my other projects which have been built either by hand or alongside AI keeping me close to the code

<br/>
<br/>

# Aqara Cam Replay

Self-hosted web app used to replay Aqara camera event footage backed up to a NAS — designed to run on a Raspberry Pi so it can be accessed from anywhere on the local network.

- Assign a name to each camera and drag them into any order, which is also the order of the timeline lanes
- Scrub through an entire day timeline, with a lane for each camera and the gaps between events
- Plays straight through events that are split across multiple files and jumps over the gaps between events
- Hover over the timeline to preview each clip with a thumbnail
- Change the playback speed and download an event as a single `.mp4` file
- Keyboard shortcuts for playback, events and cameras

<br/>
<br/>

# How It Works ⚙️

The Aqara cameras back up their event footage to the NAS using the below directory structure, where each camera has its own directory, each day is named `YYYYMMDD` and each clip is named after the time of day the footage starts, `HHmmss`.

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

- **Scan** — Indexes the footage into a [LokiJS] database, only re-scanning the day directories that have changed. The duration of each clip is read straight from the MP4 header so no `ffprobe` process is needed.
- **Thumbnails** — Generates a thumbnail for each clip using `ffmpeg`, newest first, one at a time to keep the CPU usage low on the Pi.

The cameras split activity into multiple short files with gaps between them while they re-trigger, so clips that start within 60 seconds of the previous clip ending are grouped into a single event. This tolerance is defined by `eventGapTolerance` in [`constants.ts`](/src/constants.ts).

> 📝 _**NOTE** — The footage on the NAS is only ever read, the database and thumbnails are stored in the `DATA_DIR`_

<br/>
<br/>

# API 🔌

All of the data is available from a JSON API at `http://<pi-address>:3000/api`, so it can be used by other apps such as Home Assistant. The web app uses this same API to load its data in the browser, there are no server actions.

| Method  | Endpoint                                       | Description                                              |
| ------- | ---------------------------------------------- | -------------------------------------------------------- |
| `GET`   | `/api/status`                                  | The status of the footage indexing                       |
| `GET`   | `/api/settings`                                | The indexing and thumbnail settings                      |
| `PATCH` | `/api/settings`                                | Change one or more of the settings, see below            |
| `POST`  | `/api/jobs/scan`                               | Scan the footage straight away                           |
| `POST`  | `/api/jobs/thumbnails`                         | Generate the next batch of thumbnails straight away      |
| `GET`   | `/api/cameras`                                 | Every camera found in the footage directory              |
| `GET`   | `/api/cameras/:cameraId`                       | A single camera                                          |
| `PATCH` | `/api/cameras/:cameraId`                       | Rename a camera, using the body `{ "name": "Driveway" }` |
| `PUT`   | `/api/cameras/order`                           | Reorder the cameras, see below                           |
| `GET`   | `/api/days`                                    | Every day that has footage and its total event count     |
| `GET`   | `/api/days/:day`                               | The events recorded by every camera on a single day      |
| `GET`   | `/api/video/:cameraId/:day/:time`              | A single clip video, supports HTTP range requests        |
| `GET`   | `/api/thumbnail/:cameraId/:day/:time`          | A single clip thumbnail                                  |
| `GET`   | `/api/download/:cameraId/:day/:time`           | The whole event that contains the clip as one `.mp4`     |

- `cameraId` is the camera directory name, for example `lumi3.a2bec7bc9f18b672`
- `day` is the day directory name in the `YYYYMMDD` format, for example `20260830`
- `time` is the clip file name without the extension in the `HHmmss` format, for example `001255`

Each event in `/api/days/:day` is made up of one or more clips, where `start` and `end` are the number of seconds into the day. Use the clip `time` to build the video, thumbnail and download URLs.

```sh
$ curl http://<pi-address>:3000/api/days/20260830
{
  "day": "20260830",
  "cameras": [
    {
      "cameraId": "lumi3.a2bec7bc9f18b672",
      "events": [
        {
          "id": "20260830-001255",
          "start": 775,
          "end": 787,
          "clips": [
            {
              "time": "001255",
              "start": 775,
              "duration": 12,
              "hasThumbnail": true
            }
          ]
        }
      ]
    }
  ]
}
```

Renaming a camera with an empty name removes the name.

```sh
$ curl -X PATCH http://<pi-address>:3000/api/cameras/lumi3.a2bec7bc9f18b672 -d '{ "name": "Back Garden" }'
{ "id": "lumi3.a2bec7bc9f18b672", "name": "Back Garden" }
```

Reordering the cameras takes the camera IDs in their new order and returns the cameras in that order, any cameras that are not given are put after them. Both `/api/cameras` and `/api/days/:day` list the cameras in this order.

```sh
$ curl -X PUT http://<pi-address>:3000/api/cameras/order -d '{ "cameraIds": ["lumi3.b0bbf63164a56aa4", "lumi3.a2bec7bc9f18b672"] }'
[{ "id": "lumi3.b0bbf63164a56aa4", "name": "Driveway" }, { "id": "lumi3.a2bec7bc9f18b672", "name": "Back Garden" }]
```

Changing the settings takes any of `scanInterval`, `thumbnailInterval` and `isThumbnailsEnabled`, and returns all of the settings. The intervals are in minutes and must be one of `1`, `5`, `15`, `30` or `60`, the cron jobs switch to the new intervals straight away without a restart.

```sh
$ curl -X PATCH http://<pi-address>:3000/api/settings -d '{ "scanInterval": 15 }'
{ "scanInterval": 15, "thumbnailInterval": 1, "isThumbnailsEnabled": true }
```

Running a job straight away returns the status rather than waiting for a long scan or thumbnail batch to finish, poll `/api/status` to see when it has. The `scannedAt` and `thumbnailsGeneratedAt` timestamps, in milliseconds, are when each job last finished.

```sh
$ curl -X POST http://<pi-address>:3000/api/jobs/scan
{ "isScanning": true, "hasScanned": true, "isGeneratingThumbnails": false, "isThumbnailBatchRunning": false, "scannedAt": 1795884405853, "thumbnailsGeneratedAt": 1795884414924 }
```

Errors are returned with the relevant status code, such as `400` for invalid params and `404` when something is not found.

```json
{ "error": "Camera not found" }
```

> ⚠️ _**WARNING** — The API has no authentication, the same as the web app, so it should only be accessible from the local network_

<br/>
<br/>

# Docker 🐳

The [`Dockerfile`](/Dockerfile) builds the app into an image that includes FFmpeg, so neither Node.js nor FFmpeg need to be installed on the host. It can be run however suits your setup, such as `docker run` or Docker Compose.

```sh
$ docker build -t aqara-cam-replay .
```

| Container         | Description                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| Port `3000`       | The web app and API                                                                              |
| Volume `/footage` | The Aqara footage directory which contains a directory for each camera, it can be read-only      |
| Volume `/data`    | The database and thumbnails, mount a volume here so they are kept when the container is replaced |

> ⚠️ _**WARNING** — Node.js 26 requires a 64-bit OS, so on a Raspberry Pi use a 64-bit OS such as Raspberry Pi OS (64-bit)_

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
[`yarn up`]: https://yarnpkg.com/cli/up
[`yarn upgrade-interactive`]: https://yarnpkg.com/cli/upgrade-interactive
