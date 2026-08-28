import { Injectable } from '@nestjs/common';
import { Config, JsonDB } from 'node-json-db';
import path from 'node:path';

@Injectable()
export class NodeJsonDbService {
  private readonly db: JsonDB;
  constructor() {
    const dataFile = process.env.DATA_FILE ?? './data/db.json';
    const dbPath = path.resolve(dataFile);

    this.db = new JsonDB(
      new Config(
        dbPath,
        true, // saveOnPush
        true, // humanReadable
        '/', // path separator
      ),
    );
  }

  async get<T>(path: string): Promise<T | null> {
    try {
      return (await this.db.getData(path)) as T;
    } catch {
      return null;
    }
  }

  async set<T>(path: string, data: T, override = true) {
    await this.db.push(path, data, override);
  }

  async remove(path: string) {
    await this.db.delete(path);
  }
}
