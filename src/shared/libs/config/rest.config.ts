import { Config } from './config.interface.js';
import { Logger } from '../logger/index.js';
import { config } from 'dotenv';
import { configRestSchema, RestSchema } from './rest.schema.js';
import { inject, injectable } from 'inversify';
import { Component } from '../../types/index.js';

@injectable()
export class RestConfig implements Config<RestSchema> {
  private readonly config: RestSchema;

  constructor(
    @inject(Component.Logger) private readonly logger: Logger
  ) {
    config();
    const missing = Object.keys(configRestSchema.getProperties())
      .filter((key) => !process.env[key]?.trim());
    if (missing.length) {
      throw new Error(`Missing environment variables: ${missing.join(', ')}`);
    }
    configRestSchema.load({});
    configRestSchema.validate({allowed: 'strict', output: this.logger.info });

    this.config = configRestSchema.getProperties();
    this.logger.info('Environment configuration validated.');
  }

  public get<T extends keyof RestSchema>(key: T): RestSchema[T] {
    return this.config[key];
  }
}
