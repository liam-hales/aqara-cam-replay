/**
 * Used to store whether the cron jobs have been started on `globalThis`
 * so they are not started twice when the dev server reloads this file
 */
const globalStore = globalThis as typeof globalThis & {
  hasStartedJobs?: boolean;
};

/**
 * Used to initialise the database and start
 * the footage scan and thumbnail cron jobs
 */
export const register = async (): Promise<void> => {
  if (process.env.NEXT_RUNTIME === 'nodejs' && globalStore.hasStartedJobs !== true) {
    globalStore.hasStartedJobs = true;

    // Import the database code and
    // initialise the database client
    const { getDatabase } = await import('./server/database');
    getDatabase();

    // Import the cron job functions, schedule them using
    // the saved intervals and start each one
    const { scanCron, thumbnailCron, scheduleCronJobs } = await import('./server/cron');
    const { findSettings } = await import('./server/helpers');

    scheduleCronJobs(await findSettings());

    scanCron.start();
    thumbnailCron.start();

    // Run both jobs straight away so the footage is indexed on
    // startup rather than waiting for the first tick
    void (async (): Promise<void> => {
      await scanCron.fireOnTick();
      await thumbnailCron.fireOnTick();
    })();
  }
};
