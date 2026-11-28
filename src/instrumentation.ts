/**
 * Used to store whether the cron jobs have been started on `globalThis`
 * so they are not started twice when the dev server reloads this file
 */
const globalStore = globalThis as typeof globalThis & {
  hasStartedJobs?: boolean;
};

/**
 * Used to initialise the database and start
 * the footage indexing cron jobs
 */
export const register = async (): Promise<void> => {
  if (process.env.NEXT_RUNTIME === 'nodejs' && globalStore.hasStartedJobs !== true) {
    globalStore.hasStartedJobs = true;

    // Import the database code and
    // initialise the database client
    const { getDatabase } = await import('./server/database');
    getDatabase();

    // Import the cron job functions
    // and start each one
    const { scanCron, thumbnailCron } = await import('./server/cron');

    scanCron.start();
    thumbnailCron.start();

    // Run both jobs straight away so the footage is indexed on startup
    // rather than waiting for the first minute to pass
    void (async (): Promise<void> => {
      await scanCron.fireOnTick();
      await thumbnailCron.fireOnTick();
    })();
  }
};
