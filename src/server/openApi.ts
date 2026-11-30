/* eslint-disable @typescript-eslint/naming-convention -- The OpenAPI document keys, such as `$ref`, `application/json` and the schema names, are defined by the OpenAPI spec */

import packageJson from '../../package.json';
import { renameCameraSchema, reorderCamerasSchema, routeParamsSchema, settingsSchema } from '../schemas';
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
 * Used to describe a date property, which
 * is always an ISO 8601 date in UTC
 *
 * @param description The property description
 * @param isNullable Whether the property can be `null`
 * @returns The property schema
 */
const dateProperty = (description: string, isNullable: boolean = false): object => {
  return {
    type: (isNullable === true) ? ['string', 'null'] : 'string',
    format: 'date-time',
    description: description,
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
      date: '2026-08-29',
      eventCount: 72,
    },
    {
      date: '2026-08-30',
      eventCount: 112,
    },
  ],
  events: [
    {
      id: '20260830-001255',
      cameraId: 'lumi3.a2bec7bc9f18b672',
      startDate: '2026-08-29T23:12:55.000Z',
      endDate: '2026-08-29T23:13:07.000Z',
      duration: 12,
      clips: [
        {
          id: '20260830-001255',
          startDate: '2026-08-29T23:12:55.000Z',
          endDate: '2026-08-29T23:13:07.000Z',
          duration: 12,
          hasThumbnail: true,
        },
      ],
    },
    {
      id: '20260830-004705',
      cameraId: 'lumi3.a2bec7bc9f18b672',
      startDate: '2026-08-29T23:47:05.000Z',
      endDate: '2026-08-29T23:48:23.000Z',
      duration: 78,
      clips: [
        {
          id: '20260830-004705',
          startDate: '2026-08-29T23:47:05.000Z',
          endDate: '2026-08-29T23:47:35.000Z',
          duration: 30,
          hasThumbnail: true,
        },
        {
          id: '20260830-004735',
          startDate: '2026-08-29T23:47:35.000Z',
          endDate: '2026-08-29T23:48:05.000Z',
          duration: 30,
          hasThumbnail: true,
        },
        {
          id: '20260830-004805',
          startDate: '2026-08-29T23:48:05.000Z',
          endDate: '2026-08-29T23:48:23.000Z',
          duration: 18,
          hasThumbnail: false,
        },
      ],
    },
  ],
  status: {
    scan: {
      isRunning: false,
      nextRunDate: '2026-11-28T16:47:00.000Z',
      lastRun: {
        finishDate: '2026-11-28T16:46:45.853Z',
        addedCount: 3,
        removedCount: 0,
        error: null,
      },
    },
    thumbnails: {
      isRunning: false,
      isPending: false,
      nextRunDate: '2026-11-28T16:47:00.000Z',
      lastRun: {
        finishDate: '2026-11-28T16:46:54.924Z',
        generatedCount: 3,
        error: null,
      },
    },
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
      'Every date is an ISO 8601 date in UTC, apart from the `date` of a day, which is the day the footage was recorded in the cameras\' local time. The footage times are converted to UTC using the time zone set by the `TZ` environment variable, which must match the time zone the cameras are set to.',
      '> ⚠️ **WARNING** — The API has no authentication, the same as the web app, so it should only be accessible from the local network',
    ].join('\n\n'),
  },
  tags: [
    {
      name: 'Status',
      description: 'The status of the footage scan and thumbnail jobs',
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
      description: 'The days that have footage and the events recorded on them',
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
        summary: 'Get the status of the footage scan and thumbnail jobs',
        description: 'Whether each job is running right now, when it is next due to run and the result of its last run, poll this to see when a job has finished. The `lastRun` of each job is `null` until it has run once since the server started.',
        responses: {
          200: jsonResponse('The job status', schemaRef('Status'), examples.status),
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
          200: jsonResponse('The job status', schemaRef('Status'), {
            ...examples.status,
            scan: {
              ...examples.status.scan,
              isRunning: true,
            },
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
          200: jsonResponse('The job status', schemaRef('Status'), {
            ...examples.status,
            thumbnails: {
              ...examples.status.thumbnails,
              isRunning: true,
              isPending: true,
            },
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
        description: 'Takes the camera IDs in their new order, which must be unique, and returns every camera in that order. Any cameras that are not given are put after them and keep their current order. This is also the order the cameras are listed in by `/api/cameras`, and the order of the timeline lanes in the web app.',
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
        description: 'Every day that has footage, sorted by date, along with the number of events recorded on the day by every camera.',
        responses: {
          200: jsonResponse('The days', {
            type: 'array',
            items: schemaRef('Day'),
          }, examples.days),
        },
      },
    },
    '/api/days/{date}': {
      get: {
        tags: ['Days'],
        operationId: 'getDay',
        summary: 'Get a single day',
        description: 'The day along with the number of events recorded on the day by every camera, the events themselves are returned by `/api/days/{date}/events`.',
        parameters: [
          paramRef('date'),
        ],
        responses: {
          200: jsonResponse('The day', schemaRef('Day'), examples.days[1]),
          400: errorResponse('The date is invalid', [
            'Invalid date, expected the YYYY-MM-DD format',
          ]),
          404: errorResponse('There is no footage on the day', [
            'Day not found',
          ]),
        },
      },
    },
    '/api/days/{date}/events': {
      get: {
        tags: ['Days'],
        operationId: 'getEvents',
        summary: 'Get the events recorded on a single day',
        description: `The events recorded on the day by every camera, or a single camera when \`cameraId\` is given, sorted by the time they start. An empty array is returned when there is no footage on the day.\n\nEach event is made up of one or more clips, where each clip starts within ${eventGapTolerance} seconds of the previous clip ending. Event and clip IDs are only unique within a camera, so use the \`cameraId\` and \`id\` together to tell the events apart.`,
        parameters: [
          paramRef('date'),
          paramRef('cameraIdQuery'),
        ],
        responses: {
          200: jsonResponse('The events', {
            type: 'array',
            items: schemaRef('Event'),
          }, examples.events),
          400: errorResponse('The date or camera ID is invalid', [
            'Invalid date, expected the YYYY-MM-DD format',
            'Invalid camera',
          ]),
        },
      },
    },
    '/api/cameras/{cameraId}/clips/{clipId}/video': {
      get: {
        tags: ['Footage'],
        operationId: 'getClipVideo',
        summary: 'Get a single clip video',
        description: 'Streams the clip video file straight from the footage directory, with support for HTTP range requests so the browser can seek within the video.',
        parameters: [
          paramRef('cameraId'),
          paramRef('clipId'),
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
          400: errorResponse('The camera ID or clip ID is invalid', [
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
    '/api/cameras/{cameraId}/clips/{clipId}/thumbnail': {
      get: {
        tags: ['Footage'],
        operationId: 'getClipThumbnail',
        summary: 'Get a single clip thumbnail',
        description: 'The thumbnail is only available once it has been generated, which is when the clip `hasThumbnail` is `true`.',
        parameters: [
          paramRef('cameraId'),
          paramRef('clipId'),
        ],
        responses: {
          200: fileResponse('The clip thumbnail', 'image/jpeg'),
          400: errorResponse('The camera ID or clip ID is invalid', [
            'Invalid clip',
          ]),
          404: errorResponse('The thumbnail was not found, or has not been generated yet', [
            'Thumbnail not found',
          ]),
        },
      },
    },
    '/api/cameras/{cameraId}/events/{eventId}/download': {
      get: {
        tags: ['Footage'],
        operationId: 'downloadEvent',
        summary: 'Download an event',
        description: 'Downloads the whole event as a single MP4 file, named after the camera and the time the event starts in the cameras\' local time. Events made up of multiple clips are joined together using FFmpeg, so they are only available when FFmpeg is installed.\n\nThe clips are joined without re-encoding, so the download is the same quality as the clips. They are joined before the response starts, so larger events can take a few seconds to respond. Range requests are supported, so requesting `bytes=0-` returns the whole file with its size in the `Content-Range` header.',
        parameters: [
          paramRef('cameraId'),
          paramRef('eventId'),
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
          400: errorResponse('The camera ID or event ID is invalid', [
            'Invalid event',
          ]),
          404: errorResponse('The event or one of its clips was not found', [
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
        description: routeParamsSchema.shape.cameraId.description,
        schema: toJsonSchema(routeParamsSchema.shape.cameraId),
        example: 'lumi3.a2bec7bc9f18b672',
      },
      cameraIdQuery: {
        name: 'cameraId',
        in: 'query',
        required: false,
        description: 'Only return the events recorded by this camera, for example "lumi3.a2bec7bc9f18b672"',
        schema: toJsonSchema(routeParamsSchema.shape.cameraId),
      },
      date: {
        name: 'date',
        in: 'path',
        required: true,
        description: routeParamsSchema.shape.date.description,
        schema: toJsonSchema(routeParamsSchema.shape.date),
        example: '2026-08-30',
      },
      clipId: {
        name: 'clipId',
        in: 'path',
        required: true,
        description: routeParamsSchema.shape.clipId.description,
        schema: toJsonSchema(routeParamsSchema.shape.clipId),
        example: '20260830-001255',
      },
      eventId: {
        name: 'eventId',
        in: 'path',
        required: true,
        description: routeParamsSchema.shape.eventId.description,
        schema: toJsonSchema(routeParamsSchema.shape.eventId),
        example: '20260830-001255',
      },
    },
    schemas: {
      Camera: {
        type: 'object',
        description: 'A single camera found in the footage directory',
        required: ['id', 'name'],
        properties: {
          id: toJsonSchema(routeParamsSchema.shape.cameraId),
          name: {
            type: ['string', 'null'],
            description: 'The name assigned to the camera, `null` until the camera has been named',
          },
        },
      },
      Clip: {
        type: 'object',
        description: 'A single video file recorded by a camera',
        required: ['id', 'startDate', 'endDate', 'duration', 'hasThumbnail'],
        properties: {
          id: toJsonSchema(routeParamsSchema.shape.clipId),
          startDate: dateProperty('The date the clip starts'),
          endDate: dateProperty('The date the clip ends'),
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
        description: `One or more clips recorded by a camera, where each clip starts within ${eventGapTolerance} seconds of the previous clip ending`,
        required: ['id', 'cameraId', 'startDate', 'endDate', 'duration', 'clips'],
        properties: {
          id: {
            ...toJsonSchema(routeParamsSchema.shape.eventId),
            description: 'The ID of the first clip in the event, for example "20260830-001255"',
          },
          cameraId: toJsonSchema(routeParamsSchema.shape.cameraId),
          startDate: dateProperty('The date the event starts'),
          endDate: dateProperty('The date the event ends'),
          duration: {
            type: 'number',
            description: 'The length of the event in seconds, including any gaps between the clips',
          },
          clips: {
            type: 'array',
            description: 'The clips that make up the event, in the order they were recorded',
            items: schemaRef('Clip'),
          },
        },
      },
      Day: {
        type: 'object',
        description: 'A single day that has footage',
        required: ['date', 'eventCount'],
        properties: {
          date: toJsonSchema(routeParamsSchema.shape.date),
          eventCount: {
            type: 'integer',
            description: 'The number of events recorded on the day by every camera',
          },
        },
      },
      ScanRun: {
        type: 'object',
        description: 'The result of the last footage scan',
        required: ['finishDate', 'addedCount', 'removedCount', 'error'],
        properties: {
          finishDate: dateProperty('The date the scan finished'),
          addedCount: {
            type: 'integer',
            description: 'The number of clips added by the scan, `0` if the scan failed',
          },
          removedCount: {
            type: 'integer',
            description: 'The number of clips removed by the scan, `0` if the scan failed',
          },
          error: {
            type: ['string', 'null'],
            description: 'The error message if the scan failed',
          },
        },
      },
      ThumbnailRun: {
        type: 'object',
        description: 'The result of the last thumbnail batch',
        required: ['finishDate', 'generatedCount', 'error'],
        properties: {
          finishDate: dateProperty('The date the batch finished'),
          generatedCount: {
            type: 'integer',
            description: 'The number of thumbnails generated by the batch',
          },
          error: {
            type: ['string', 'null'],
            description: 'The error message if the batch failed, for example when FFmpeg is not installed',
          },
        },
      },
      ScanStatus: {
        type: 'object',
        description: 'The status of the footage scan job',
        required: ['isRunning', 'nextRunDate', 'lastRun'],
        properties: {
          isRunning: {
            type: 'boolean',
            description: 'Whether the footage is being scanned right now',
          },
          nextRunDate: dateProperty('The date the next scan is due', true),
          lastRun: {
            description: 'The result of the last scan, `null` until the first scan has finished',
            oneOf: [
              schemaRef('ScanRun'),
              {
                type: 'null',
              },
            ],
          },
        },
      },
      ThumbnailStatus: {
        type: 'object',
        description: 'The status of the thumbnail job',
        required: ['isRunning', 'isPending', 'nextRunDate', 'lastRun'],
        properties: {
          isRunning: {
            type: 'boolean',
            description: 'Whether a batch of thumbnails is being generated right now',
          },
          isPending: {
            type: 'boolean',
            description: 'Whether there are clips waiting for a thumbnail, stays `true` between batches',
          },
          nextRunDate: dateProperty('The date the next batch is due, `null` while thumbnails are turned off', true),
          lastRun: {
            description: 'The result of the last batch, `null` until the first batch has finished',
            oneOf: [
              schemaRef('ThumbnailRun'),
              {
                type: 'null',
              },
            ],
          },
        },
      },
      Status: {
        type: 'object',
        description: 'The status of the footage scan and thumbnail jobs',
        required: ['scan', 'thumbnails'],
        properties: {
          scan: schemaRef('ScanStatus'),
          thumbnails: schemaRef('ThumbnailStatus'),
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
