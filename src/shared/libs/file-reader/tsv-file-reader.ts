import EventEmitter from 'node:events';
import {createReadStream} from 'node:fs';
import { FileReader } from './index.js';

const CHUNK_SIZE = 16384;

export class TSVFileReader extends EventEmitter implements FileReader {
  constructor(private readonly filePath: string) {
    super();
  }

  private async emitLine(line: string): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      this.emit('line', line, resolve, reject);
    });
  }

  public async read(): Promise<void> {
    const readStream = createReadStream(this.filePath, {
      highWaterMark: CHUNK_SIZE,
      encoding: 'utf8'
    });

    let remainingData = '';
    let importedRowCount = 0;

    for await (const chunk of readStream) {
      remainingData += chunk.toString();

      let nextLinePosition = remainingData.indexOf('\n');
      while (nextLinePosition >= 0) {
        const completedRow = remainingData.slice(0, nextLinePosition).replace(/\r$/, '');
        remainingData = remainingData.slice(nextLinePosition + 1);
        await this.emitLine(completedRow);
        importedRowCount++;
        nextLinePosition = remainingData.indexOf('\n');
      }
    }

    if (remainingData.length > 0) {
      await this.emitLine(remainingData);
      importedRowCount++;
    }

    this.emit('end', importedRowCount);
  }
}
