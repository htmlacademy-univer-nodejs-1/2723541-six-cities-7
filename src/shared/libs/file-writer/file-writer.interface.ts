export interface FileWriter {
  write(rows: Iterable<string>): Promise<void>;
}
