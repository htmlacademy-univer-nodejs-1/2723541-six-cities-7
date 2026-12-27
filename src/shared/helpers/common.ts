import { ClassConstructor, plainToInstance } from 'class-transformer';
import { ValidationError } from 'class-validator';
import { ApplicationError, ValidationErrorField } from '../libs/rest/index.js';

export function generateRandomValue(min:number, max:number, numAfterDigit = 0) {
  return +((Math.random() * (max - min)) + min).toFixed(numAfterDigit);
}

export function getRandomItems<T>(items: T[]): T[] {
  if (items.length === 0) {
    return [];
  }

  const startIndex = generateRandomValue(0, items.length - 1);
  const endIndex = generateRandomValue(startIndex + 1, items.length);

  return items.slice(startIndex, endIndex);
}

export function getRandomItem<T>(items:T[]):T {
  return items[generateRandomValue(0, items.length - 1)];
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

export function trimText({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export function fillDTO<T, V>(someDto: ClassConstructor<T>, plainObject: V): T {
  return plainToInstance(someDto, plainObject, { excludeExtraneousValues: true });
}

export function createErrorObject(errorType: ApplicationError, error: string, details: ValidationErrorField[] = []) {
  return { errorType, error, details };
}

export function reduceValidationErrors(errors: ValidationError[], prefix = ''): ValidationErrorField[] {
  return errors.flatMap(({ property, value, constraints, children }) => {
    const path = `${prefix}${property}`;
    const fields: ValidationErrorField[] = [];
    if (constraints) {
      fields.push({
        property: path,
        value: property === 'password' ? undefined : value,
        messages: Object.values(constraints),
      });
    }
    return fields.concat(reduceValidationErrors(children ?? [], `${path}.`));
  });
}

export function getFullServerPath(host: string, port: number) {
  return `http://${host}:${port}`;
}
