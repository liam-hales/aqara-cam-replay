import { open } from 'node:fs/promises';

/**
 * Used to find the `mvhd` (movie header) box within the `moov`
 * box data and read the duration of the video from it
 *
 * @param moov The `moov` box data, excluding its header
 * @returns The video duration in seconds
 */
const parseMovieHeader = (moov: Buffer): number => {
  let offset = 0;

  // Loop through each child box
  // until the `mvhd` box is found
  while (offset + 8 <= moov.length) {
    const size = moov.readUInt32BE(offset);
    const type = moov.toString('latin1', offset + 4, offset + 8);

    if (type === 'mvhd') {
      // The `mvhd` box version determines whether the time
      // fields are stored as 32-bit or 64-bit integers
      const version = moov.readUInt8(offset + 8);
      const fields = offset + 12;

      const timescale = (version === 1)
        ? moov.readUInt32BE(fields + 16)
        : moov.readUInt32BE(fields + 8);

      const duration = (version === 1)
        ? Number(moov.readBigUInt64BE(fields + 20))
        : moov.readUInt32BE(fields + 12);

      if (timescale === 0) {
        throw new Error('Invalid "mvhd" timescale');
      }

      return duration / timescale;
    }

    if (size < 8) {
      break;
    }

    offset += size;
  }

  throw new Error('No "mvhd" box found');
};

/**
 * Used to read the duration of an MP4 file by walking its top level boxes
 * and reading the `mvhd` box, without needing to spawn `ffprobe`.
 *
 * The Aqara footage has the `moov` box at the end of the file, so this will
 * throw if the file is still being copied to the NAS and is incomplete.
 *
 * @param filePath The absolute path to the MP4 file
 * @returns The video duration in seconds
 */
const readDuration = async (filePath: string): Promise<number> => {
  const file = await open(filePath, 'r');

  try {
    const { size } = await file.stat();
    const header = Buffer.alloc(16);

    let offset = 0;

    // Loop through each top level box
    // until the `moov` box is found
    while (offset + 8 <= size) {
      await file.read(header, 0, 16, offset);

      const type = header.toString('latin1', 4, 8);
      let boxSize = header.readUInt32BE(0);
      let headerSize = 8;

      // A box size of `1` means the size is stored as a 64-bit integer after
      // the type and a size of `0` means the box extends to the end of the file
      if (boxSize === 1) {
        boxSize = Number(header.readBigUInt64BE(8));
        headerSize = 16;
      }
      else if (boxSize === 0) {
        boxSize = size - offset;
      }

      if (boxSize < headerSize) {
        throw new Error(`Invalid "${type}" box size`);
      }

      if (type === 'moov') {
        const length = Math.min(boxSize, size - offset) - headerSize;
        const moov = Buffer.alloc(length);

        await file.read(moov, 0, length, offset + headerSize);
        return parseMovieHeader(moov);
      }

      offset += boxSize;
    }

    throw new Error('No "moov" box found, the file may be incomplete');
  }
  finally {
    await file.close();
  }
};

export default readDuration;
