/* eslint-disable @typescript-eslint/naming-convention -- The OpenAPI document keys, such as `$ref`, `application/json` and the schema names, are defined by the OpenAPI spec */

import packageJson from '../../package.json';
import { clipParamsSchema, renameCameraSchema, reorderCamerasSchema, settingsSchema } from '../schemas';
import { defaultSettings, eventGapTolerance, thumbnailBatchSize } from '../constants';
import { toJsonSchema } from './helpers';

/**
 * Used to reference a schema defined
 * in the OpenAPI document components
 *
 * @param name The schema name
 * @returns The schema reference
 */
const schemaRef = (name: string): object => {
  return {
    $ref: `#/components/schemas/${name}`,
  };
};

/**
 * Used to reference a param defined
 * in the OpenAPI document components
 *
 * _Note — Params must be referenced by each operation rather than the path,
 * as Swagger UI only resolves the references within the operation being viewed_
 *
 * @param name The param name
 * @returns The param reference
 */
const paramRef = (name: string): object => {
  return {
    $ref: `#/components/parameters/${name}`,
  };
};

/**
 * Used to describe a JSON response
 *
 * @param description The response description
 * @param schema The response schema
 * @param example An example response body
 * @returns The response object
 */
const jsonResponse = (description: string, schema: object, example: unknown): object => {
  return {
    description: description,
    content: {
      'application/json': {
        schema: schema,
        example: example,
      },
    },
  };
};

/**
 * Used to describe an error response, which
 * includes an example of each error message
 *
 * @param description The response description
 * @param messages The error messages the response can include
 * @returns The response object
 */
const errorResponse = (description: string, messages: string[]): object => {
  const examples = messages.map((message) => {
    return [
      message,
      {
        value: {
          error: message,
        },
      },
    ];
  });

  return {
    description: description,
    content: {
      'application/json': {
        schema: schemaRef('Error'),
        examples: Object.fromEntries(examples),
      },
    },
  };
};

/**
 * Used to describe a response which contains a file
 *
 * @param description The response description
 * @param contentType The file content type
 * @param headers The response headers
 * @returns The response object
 */
const fileResponse = (description: string, contentType: string, headers?: object): object => {
  return {
    description: description,
    headers: headers,
    content: {
      [contentType]: {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  };
};

/**
 * The example responses, which use the same
 * cameras and clips as the `demo-nas` footage
 */
const examples = {
  camera: {
    id: 'lumi3.a2bec7bc9f18b672',
    name: 'Back Garden',
  },
  cameras: [
    {
      id: 'lumi3.b0bbf63164a56aa4',
      name: 'Driveway',
    },
    {
      id: 'lumi3.a2bec7bc9f18b672',
      name: 'Back Garden',
    },
  ],
  days: [
    {
      day: '20260829',
      eventCount: 14,
    },
    {
      day: '20260830',
      eventCount: 9,
    },
  ],
  day: {
    day: '20260830',
    cameras: [
      {
        cameraId: 'lumi3.a2bec7bc9f18b672',
        events: [
          {
            id: '20260830-001255',
            start: 775,
            end: 787,
            clips: [
              {
                time: '001255',
                start: 775,
                duration: 12,
                hasThumbnail: true,
              },
            ],
          },
          {
            id: '20260830-004705',
            start: 2825,
            end: 2915,
            clips: [
              {
                time: '004705',
                start: 2825,
                duration: 30,
                hasThumbnail: true,
              },
              {
                time: '004735',
                start: 2855,
                duration: 30,
                hasThumbnail: true,
              },
              {
                time: '004805',
                start: 2885,
                duration: 30,
                hasThumbnail: false,
              },
            ],
          },
        ],
      },
    ],
  },
  status: {
    isScanning: false,
    hasScanned: true,
    isGeneratingThumbnails: false,
    isThumbnailBatchRunning: false,
    scannedAt: 1795884405853,
    thumbnailsGeneratedAt: 1795884414924,
  },
};

/**
 * The OpenAPI document which describes every API endpoint, used to
 * render the Swagger UI API docs served from `/api/docs`.
 *
 * _Note — The params and request bodies are generated from the same Zod
 * schemas the API route handlers use to validate them, so they stay in sync_
 */
export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Aqara Cam Replay API',
    version: packageJson.version,
    description: [
      'The API used by the web app to load its data, which can also be used for other integrations.',
      '> ⚠️ **WARNING** — The API has no authentication, the same as the web app, so it should only be accessible from the local network',
    ].join('\n\n'),
  },
  tags: [
    {
      name: 'Status',
      description: 'The status of the footage indexing',
    },
    {
      name: 'Settings',
      description: 'How often the cron jobs run and whether thumbnails are generated',
    },
    {
      name: 'Jobs',
      description: 'Run the cron jobs straight away rather than waiting for the next tick',
    },
    {
      name: 'Cameras',
      description: 'The cameras found in the footage directory',
    },
    {
      name: 'Days',
      description: 'The events recorded by the cameras each day',
    },
    {
      name: 'Footage',
      description: 'The clip videos, thumbnails and event downloads',
    },
  ],
  paths: {
    '/api/status': {
      get: {
        tags: ['Status'],
        operationId: 'getStatus',
        summary: 'Get the status of the footage indexing',
        description: 'Whether the footage is being scanned or thumbnails are being generated right now, poll this to see when a job has finished. The `scannedAt` and `thumbnailsGeneratedAt` timestamps, in milliseconds, are when each job last finished.',
        responses: {
          200: jsonResponse('The index status', schemaRef('Status'), examples.status),
        },
      },
    },
    '/api/settings': {
      get: {
        tags: ['Settings'],
        operationId: 'getSettings',
        summary: 'Get the settings',
        description: 'Any setting that has not been changed uses its default value.',
        responses: {
          200: jsonResponse('The settings', schemaRef('Settings'), defaultSettings),
        },
      },
      patch: {
        tags: ['Settings'],
        operationId: 'updateSettings',
        summary: 'Change one or more of the settings',
        description: 'Only the given settings are changed and all of the settings are returned. The cron jobs switch to the new intervals straight away without a restart, and turning thumbnails back on starts generating them straight away.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: toJsonSchema(settingsSchema.partial(), 'input'),
              example: {
                scanInterval: 15,
              },
            },
          },
        },
        responses: {
          200: jsonResponse('The updated settings', schemaRef('Settings'), {
            ...defaultSettings,
            scanInterval: 15,
          }),
          400: errorResponse('The settings are invalid', [
            'Invalid settings, expected the intervals to be one of 1, 5, 15, 30 or 60 minutes',
          ]),
        },
      },
    },
    '/api/jobs/scan': {
      post: {
        tags: ['Jobs'],
        operationId: 'scanNow',
        summary: 'Scan the footage straight away',
        description: 'Starts a scan of the footage, followed by generating thumbnails for any new clips, unless a scan is already running. The status is returned straight away rather than waiting for the scan to finish, poll `/api/status` to see when it has.',
        responses: {
          200: jsonResponse('The index status', schemaRef('Status'), {
            ...examples.status,
            isScanning: true,
          }),
        },
      },
    },
    '/api/jobs/thumbnails': {
      post: {
        tags: ['Jobs'],
        operationId: 'generateThumbnailsNow',
        summary: 'Generate the next batch of thumbnails straight away',
        description: `Starts generating thumbnails for the next ${thumbnailBatchSize} clips that do not have one, newest first, unless thumbnails are turned off or a batch is already running. If there are clips waiting for a thumbnail then the status is returned straight away rather than waiting for the batch to finish, poll \`/api/status\` to see when it has.`,
        responses: {
          200: jsonResponse('The index status', schemaRef('Status'), {
            ...examples.status,
            isGeneratingThumbnails: true,
            isThumbnailBatchRunning: true,
          }),
        },
      },
    },
    '/api/cameras': {
      get: {
        tags: ['Cameras'],
        operationId: 'getCameras',
        summary: 'Get every camera',
        description: 'Every camera found in the footage directory, in the order they have been arranged in.',
        responses: {
          200: jsonResponse('The cameras', {
            type: 'array',
            items: schemaRef('Camera'),
          }, examples.cameras),
        },
      },
    },
    '/api/cameras/{cameraId}': {
      get: {
        tags: ['Cameras'],
        operationId: 'getCamera',
        summary: 'Get a single camera',
        parameters: [
          paramRef('cameraId'),
        ],
        responses: {
          200: jsonResponse('The camera', schemaRef('Camera'), examples.camera),
          400: errorResponse('The camera ID is invalid', [
            'Invalid camera',
          ]),
          404: errorResponse('The camera was not found', [
            'Camera not found',
          ]),
        },
      },
      patch: {
        tags: ['Cameras'],
        operationId: 'renameCamera',
        summary: 'Rename a camera',
        description: 'Assigns a name to the camera, an empty name removes the name.',
        parameters: [
          paramRef('cameraId'),
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: toJsonSchema(renameCameraSchema.pick({
                name: true,
              }), 'input'),
              example: {
                name: examples.camera.name,
              },
            },
          },
        },
        responses: {
          200: jsonResponse('The renamed camera', schemaRef('Camera'), examples.camera),
          400: errorResponse('The camera ID or name is invalid', [
            'Invalid camera',
            'Invalid name, expected a string of up to 64 characters',
          ]),
          404: errorResponse('The camera was not found', [
            'Camera not found',
          ]),
        },
      },
    },
    '/api/cameras/order': {
      put: {
        tags: ['Cameras'],
        operationId: 'reorderCameras',
        summary: 'Reorder the cameras',
        description: 'Takes the camera IDs in their new order, which must be unique, and returns every camera in that order. Any cameras that are not given are put after them and keep their current order. This is also the order the cameras are listed in by `/api/cameras` and `/api/days/{day}`, and the order of the timeline lanes in the web app.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: toJsonSchema(reorderCamerasSchema, 'input'),
              example: {
                cameraIds: examples.cameras.map((camera) => camera.id),
              },
            },
          },
        },
        responses: {
          200: jsonResponse('The cameras in their new order', {
            type: 'array',
            items: schemaRef('Camera'),
          }, examples.cameras),
          400: errorResponse('The camera IDs are invalid', [
            'Invalid order, expected "cameraIds" to be an array of unique camera IDs',
          ]),
          404: errorResponse('One of the cameras was not found', [
            'Camera not found',
          ]),
        },
      },
    },
    '/api/days': {
      get: {
        tags: ['Days'],
        operationId: 'getDays',
        summary: 'Get every day that has footage',
        description: 'Every day that has footage and the total number of events recorded across every camera, sorted by day.',
        responses: {
          200: jsonResponse('The day summaries', {
            type: 'array',
            items: schemaRef('DaySummary'),
          }, examples.days),
        },
      },
    },
    '/api/days/{day}': {
      get: {
        tags: ['Days'],
        operationId: 'getDay',
        summary: 'Get the events recorded on a single day',
        description: `The events recorded by every camera on the day, in the order the cameras have been arranged in. Every camera is listed, even if it has no events on the day.\n\nEach event is made up of one or more clips, where each clip starts within ${eventGapTolerance} seconds of the previous clip ending. The \`start\` and \`end\` times are the number of seconds into the day, and the clip \`time\` is used to build the video, thumbnail and download URLs.`,
        parameters: [
          paramRef('day'),
        ],
        responses: {
          200: jsonResponse('The day', schemaRef('Day'), examples.day),
          400: errorResponse('The day is invalid', [
            'Invalid day, expected the YYYYMMDD format',
          ]),
        },
      },
    },
    '/api/video/{cameraId}/{day}/{time}': {
      get: {
        tags: ['Footage'],
        operationId: 'getVideo',
        summary: 'Get a single clip video',
        description: 'Streams the clip video file straight from the footage directory, with support for HTTP range requests so the browser can seek within the video.',
        parameters: [
          paramRef('cameraId'),
          paramRef('day'),
          paramRef('time'),
          {
            name: 'Range',
            in: 'header',
            required: false,
            description: 'The range of bytes to return, for example `bytes=0-1023`',
            schema: {
              type: 'string',
            },
          },
        ],
        responses: {
          200: fileResponse('The clip video', 'video/mp4', {
            'Accept-Ranges': {
              description: 'Always `bytes`, as range requests are supported',
              schema: {
                type: 'string',
              },
            },
          }),
          206: fileResponse('The requested range of the clip video', 'video/mp4', {
            'Content-Range': {
              description: 'The range of bytes returned and the size of the file, for example `bytes 0-1023/1843200`',
              schema: {
                type: 'string',
              },
            },
          }),
          400: errorResponse('The camera ID, day or time is invalid', [
            'Invalid clip',
          ]),
          404: errorResponse('The clip was not found', [
            'Clip not found',
          ]),
          416: {
            description: 'The requested range is invalid',
            headers: {
              'Content-Range': {
                description: 'The size of the file, for example `bytes */1843200`',
                schema: {
                  type: 'string',
                },
              },
            },
          },
        },
      },
    },
    '/api/thumbnail/{cameraId}/{day}/{time}': {
      get: {
        tags: ['Footage'],
        operationId: 'getThumbnail',
        summary: 'Get a single clip thumbnail',
        description: 'The thumbnail is only available once it has been generated, which is when the clip `hasThumbnail` is `true`.',
        parameters: [
          paramRef('cameraId'),
          paramRef('day'),
          paramRef('time'),
        ],
        responses: {
          200: fileResponse('The clip thumbnail', 'image/jpeg'),
          400: errorResponse('The camera ID, day or time is invalid', [
            'Invalid clip',
          ]),
          404: errorResponse('The thumbnail was not found, or has not been generated yet', [
            'Thumbnail not found',
          ]),
        },
      },
    },
    '/api/download/{cameraId}/{day}/{time}': {
      get: {
        tags: ['Footage'],
        operationId: 'downloadEvent',
        summary: 'Download the event that contains a clip',
        description: 'Downloads the whole event that contains the clip as a single MP4 file, named after the camera and the time the event starts. Events made up of multiple clips are joined together using FFmpeg, so they are only available when FFmpeg is installed.\n\nThe clips are joined without re-encoding, so the download is the same quality as the clips. They are joined before the response starts, so larger events can take a few seconds to respond. Range requests are supported, so requesting `bytes=0-` returns the whole file with its size in the `Content-Range` header.',
        parameters: [
          paramRef('cameraId'),
          paramRef('day'),
          paramRef('time'),
        ],
        responses: {
          200: fileResponse('The event video', 'video/mp4', {
            'Content-Disposition': {
              description: 'The file name of the download, for example `attachment; filename="Back Garden 2026-08-30 00-12-55.mp4"`',
              schema: {
                type: 'string',
              },
            },
          }),
          206: fileResponse('The requested range of the event video', 'video/mp4', {
            'Content-Range': {
              description: 'The range of bytes returned and the size of the file, for example `bytes 0-193013520/193013521`',
              schema: {
                type: 'string',
              },
            },
          }),
          400: errorResponse('The camera ID, day or time is invalid', [
            'Invalid clip',
          ]),
          404: errorResponse('The event or clip was not found', [
            'Event not found',
            'Clip not found',
          ]),
          500: errorResponse('The event clips could not be joined, for example when FFmpeg is not installed', [
            'Failed to join clips',
          ]),
        },
      },
    },
  },
  components: {
    parameters: {
      cameraId: {
        name: 'cameraId',
        in: 'path',
        required: true,
        description: clipParamsSchema.shape.cameraId.description,
        schema: toJsonSchema(clipParamsSchema.shape.cameraId),
        example: 'lumi3.a2bec7bc9f18b672',
      },
      day: {
        name: 'day',
        in: 'path',
        required: true,
        description: clipParamsSchema.shape.day.description,
        schema: toJsonSchema(clipParamsSchema.shape.day),
        example: '20260830',
      },
      time: {
        name: 'time',
        in: 'path',
        required: true,
        description: clipParamsSchema.shape.time.description,
        schema: toJsonSchema(clipParamsSchema.shape.time),
        example: '001255',
      },
    },
    schemas: {
      Camera: {
        type: 'object',
        description: 'A single camera found in the footage directory',
        required: ['id'],
        properties: {
          id: toJsonSchema(clipParamsSchema.shape.cameraId),
          name: {
            type: 'string',
            description: 'The name assigned to the camera, not included until the camera has been named',
          },
        },
      },
      Clip: {
        type: 'object',
        description: 'A single video file recorded by a camera',
        required: ['time', 'start', 'duration', 'hasThumbnail'],
        properties: {
          time: toJsonSchema(clipParamsSchema.shape.time),
          start: {
            type: 'number',
            description: 'The number of seconds into the day the clip starts',
          },
          duration: {
            type: 'number',
            description: 'The length of the clip in seconds',
          },
          hasThumbnail: {
            type: 'boolean',
            description: 'Whether the clip thumbnail has been generated',
          },
        },
      },
      Event: {
        type: 'object',
        description: `One or more clips, where each clip starts within ${eventGapTolerance} seconds of the previous clip ending`,
        required: ['id', 'start', 'end', 'clips'],
        properties: {
          id: {
            type: 'string',
            description: 'The day and time of the first clip, for example "20260830-001255"',
          },
          start: {
            type: 'number',
            description: 'The number of seconds into the day the event starts',
          },
          end: {
            type: 'number',
            description: 'The number of seconds into the day the event ends',
          },
          clips: {
            type: 'array',
            description: 'The clips that make up the event, in the order they were recorded',
            items: schemaRef('Clip'),
          },
        },
      },
      CameraDay: {
        type: 'object',
        description: 'The events recorded by a camera on a single day',
        required: ['cameraId', 'events'],
        properties: {
          cameraId: toJsonSchema(clipParamsSchema.shape.cameraId),
          events: {
            type: 'array',
            description: 'The events in the order they were recorded',
            items: schemaRef('Event'),
          },
        },
      },
      Day: {
        type: 'object',
        description: 'The events recorded by every camera on a single day',
        required: ['day', 'cameras'],
        properties: {
          day: toJsonSchema(clipParamsSchema.shape.day),
          cameras: {
            type: 'array',
            description: 'Every camera, in the order they have been arranged in',
            items: schemaRef('CameraDay'),
          },
        },
      },
      DaySummary: {
        type: 'object',
        description: 'A summary of a single day that has footage',
        required: ['day', 'eventCount'],
        properties: {
          day: toJsonSchema(clipParamsSchema.shape.day),
          eventCount: {
            type: 'integer',
            description: 'The total number of events recorded across every camera',
          },
        },
      },
      Status: {
        type: 'object',
        description: 'The status of the footage indexing',
        required: ['isScanning', 'hasScanned', 'isGeneratingThumbnails', 'isThumbnailBatchRunning'],
        properties: {
          isScanning: {
            type: 'boolean',
            description: 'Whether the footage is being scanned right now',
          },
          hasScanned: {
            type: 'boolean',
            description: 'Whether the footage has been scanned since the server started',
          },
          isGeneratingThumbnails: {
            type: 'boolean',
            description: 'Whether there are clips waiting for a thumbnail, stays `true` between batches',
          },
          isThumbnailBatchRunning: {
            type: 'boolean',
            description: 'Whether a batch of thumbnails is being generated right now',
          },
          scannedAt: {
            type: 'integer',
            description: 'The timestamp, in milliseconds, the last scan finished',
          },
          thumbnailsGeneratedAt: {
            type: 'integer',
            description: 'The timestamp, in milliseconds, the last thumbnail batch finished',
          },
          error: {
            type: 'string',
            description: 'The error message if the last scan failed',
          },
        },
      },
      Settings: toJsonSchema(settingsSchema),
      Error: {
        type: 'object',
        description: 'The error returned when a request fails',
        required: ['error'],
        properties: {
          error: {
            type: 'string',
            description: 'The error message',
          },
        },
      },
    },
  },
};
