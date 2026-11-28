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
    readonly day: string;
  }>;
}

/**
 * Describes the context passed to the API route
 * handlers which are used to serve a single clip
 */
export interface ClipRouteContext {
  readonly params: Promise<{
    readonly cameraId: string;
    readonly day: string;
    readonly time: string;
  }>;
}
