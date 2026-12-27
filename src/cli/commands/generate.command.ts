import got from 'got';
import { TSVOfferGenerator } from '../../shared/libs/offer-generator/tsv-offer-generator.js';
import { MockServerData } from '../../shared/types/mock-server-data.type.js';
import { Command } from './command.interface.js';
import { TSVFileWriter } from '../../shared/libs/file-writer/tsv-file-writer.js';


export class GenerateCommand implements Command {
  public getName(): string {
    return '--generate';
  }

  private static async load(url: string): Promise<MockServerData> {
    try {
      return await got.get(url).json<MockServerData>();
    } catch (error) {
      throw new Error('Не удалось загрузить данные для генерации предложений');
    }
  }

  private static *generateRows(data: MockServerData, offerCount: number): Generator<string> {
    const tsvOfferGenerator = new TSVOfferGenerator(data);
    for (let i = 0; i < offerCount; i++) {
      yield tsvOfferGenerator.generate();
    }
  }

  public async execute(...parameters: string[]): Promise<void> {
    const [count, filePath, url] = parameters;

    if (!count || !filePath || !url) {
      throw new Error('Использование: cli.js --generate <count> <filePath> <url>');
    }

    const offerCount = Number(count);

    if (!/^\d+$/.test(count) || !Number.isSafeInteger(offerCount) || offerCount <= 0) {
      throw new Error('Количество предложений должно быть положительным целым числом');
    }

    const data = await GenerateCommand.load(url);
    const writer = new TSVFileWriter(filePath);
    await writer.write(GenerateCommand.generateRows(data, offerCount));
    console.info(`Файл ${filePath} успешно создан с ${offerCount} предложениями`);
  }
}
