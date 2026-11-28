/**
 * Used to format a duration in seconds into
 * a human readable string, for example `1m 24s`
 *
 * @param seconds The duration in seconds
 * @returns The formatted duration
 */
const formatDuration = (seconds: number): string => {
  const total = Math.max(Math.round(seconds), 0);

  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const remainder = total % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m ${remainder}s`;
  }

  return `${remainder}s`;
};

export default formatDuration;
