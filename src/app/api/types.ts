/**
 * Describes the context passed to the API route
 * handlers which are used for a single camera
 */
export interface CameraRouteContext {
  readonly params: Promise<{
    readonly cameraId: string;
  }>;
}

/**
 * Describes the context passed to the API route
 * handlers which are used for a single day
 */
export interface DayRouteContext {
  readonly params: Promise<{
    readonly date: string;
  }>;
}

/**
 * Describes the context passed to the API route
 * handlers which are used to serve a single clip
 */
export interface ClipRouteContext {
  readonly params: Promise<{
    readonly cameraId: string;
    readonly clipId: string;
  }>;
}

/**
 * Describes the context passed to the API route
 * handlers which are used for a single event
 */
export interface EventRouteContext {
  readonly params: Promise<{
    readonly cameraId: string;
    readonly eventId: string;
  }>;
}

/**
 * Describes the context passed to the API route handler
 * which is used to serve the Swagger UI files for the API docs
 */
export interface DocsAssetRouteContext {
  readonly params: Promise<{
    readonly file: string;
  }>;
}
