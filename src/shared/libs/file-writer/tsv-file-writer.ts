import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { FileWriter } from './file-writer.interface.js';

export class TSVFileWriter implements FileWriter {
  constructor(private readonly fileName: string) {}

  private static *formatRows(rows: Iterable<string>): Generator<string> {
    for (const row of rows) {
      yield `${row}\n`;
    }
  }

  public async write(rows: Iterable<string>): Promise<void> {
    await pipeline(TSVFileWriter.formatRows(rows), createWriteStream(this.fileName, { encoding: 'utf8' }));
  }
}
