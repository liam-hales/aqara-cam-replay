import { useRef, useState } from 'react';
import { DownloadState } from '../components/types';

/**
 * Describes the value returned
 * by the `useDownloads` hook
 */
interface Downloads {
  readonly downloads: ReadonlyMap<string, DownloadState>;
  readonly startDownload: (url: string) => void;
  readonly cancelDownload: (url: string) => void;
}

/**
 * The number of milliseconds the failed
 * state is kept before it is cleared
 */
const failedDuration = 3000;

/**
 * Used to save a downloaded file using the browser download
 *
 * @param blob The downloaded file
 * @param fileName The name to save the file as
 */
const saveFile = (blob: Blob, fileName: string): void => {
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  link.click();

  // Give the browser time to start saving
  // the file before the object URL is revoked
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
};

/**
 * Used to download files in the background so the progress of each download
 * can be shown, which would otherwise only be shown by the browser once the
 * server starts responding. The downloads are keyed by their URL and once a
 * file has downloaded it is saved using the browser download, named after
 * the `Content-Disposition` header file name
 *
 * @returns The downloads and the actions to start and cancel them
 */
const useDownloads = (): Downloads => {
  const [downloads, setDownloads] = useState<ReadonlyMap<string, DownloadState>>(new Map());
  const controllersRef = useRef(new Map<string, AbortController>());

  /**
   * Used to set the state of a download, or remove the download if no
   * state is given, as long as the current state passes the `condition`
   *
   * @param url The download URL
   * @param state The new download state
   * @param condition The optional check the current state must pass
   */
  const setDownload = (url: string, state?: DownloadState, condition?: (current?: DownloadState) => boolean): void => {
    setDownloads((current) => {
      if (condition != null && condition(current.get(url)) === false) {
        return current;
      }

      const next = new Map(current);

      if (state == null) {
        next.delete(url);
      }
      else {
        next.set(url, state);
      }

      return next;
    });
  };

  /**
   * Used to download the file, updating
   * the progress as it downloads
   *
   * @param url The download URL
   */
  const download = async (url: string): Promise<void> => {
    const controller = new AbortController();
    controllersRef.current.set(url, controller);

    setDownload(url, {
      status: 'preparing',
    });

    try {
      // Next.js removes the `Content-Length` header from responses, so the whole file is
      // requested as a range instead, which includes the size in the `Content-Range` header
      const response = await fetch(url, {
        cache: 'no-store',
        headers: {
          range: 'bytes=0-',
        },
        signal: controller.signal,
      });

      if (response.ok === false || response.body == null) {
        throw new Error(`Download of "${url}" failed with status ${response.status}`);
      }

      const size = Number(
        /\/(\d+)$/
          .exec(response.headers.get('Content-Range') ?? '')
          ?.at(1),
      );
      const contentType = response.headers.get('Content-Type') ?? '';
      const fileName = /filename="([^"]+)"/
        .exec(response.headers.get('Content-Disposition') ?? '')
        ?.at(1) ?? 'download';

      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];

      let received = 0;
      let progress: number | undefined;

      while (true) {
        const { done, value } = await reader.read();

        if (done === true) {
          break;
        }

        chunks.push(value);
        received += value.length;

        // Only update the progress when the percentage changes so the
        // component does not re-render for every chunk, the progress
        // is unknown if the response does not include the size
        const percentage = Math.floor((received / size) * 100);

        if (size > 0 && percentage !== progress) {
          progress = percentage;
          setDownload(url, {
            status: 'downloading',
            progress: percentage,
          });
        }
      }

      const blob = new Blob(chunks, {
        type: contentType,
      });

      saveFile(blob, fileName);
      setDownload(url);
    }
    catch (error) {
      // If the download was cancelled then the
      // state has already been cleared
      if (controller.signal.aborted === true) {
        return;
      }

      console.error('useDownloads() -> ', error);

      setDownload(url, {
        status: 'failed',
      });

      // Clear the failed state after a moment, unless
      // the download has been started again since
      setTimeout(() => setDownload(url, undefined, (current) => current?.status === 'failed'), failedDuration);
    }
    finally {
      if (controllersRef.current.get(url) === controller) {
        controllersRef.current.delete(url);
      }
    }
  };

  /**
   * Used to start downloading a file,
   * unless it is already downloading
   *
   * @param url The download URL
   */
  const startDownload = (url: string): void => {
    if (controllersRef.current.has(url) === false) {
      void download(url);
    }
  };

  /**
   * Used to cancel a download
   *
   * @param url The download URL
   */
  const cancelDownload = (url: string): void => {
    controllersRef.current.get(url)?.abort();
    controllersRef.current.delete(url);
    setDownload(url);
  };

  return {
    downloads: downloads,
    startDownload: startDownload,
    cancelDownload: cancelDownload,
  };
};

export default useDownloads;
