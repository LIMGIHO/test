import { Injectable } from '@nestjs/common';
import { Config, JsonDB } from 'node-json-db';
import path from 'node:path';

@Injectable()
export class NodeJsonDbService {
  private readonly db: JsonDB;
  constructor() {
    const dbPath = path.join(process.cwd(), 'data', 'db');

    this.db = new JsonDB(
      new Config(
        dbPath,
        true, // saveOnPush
        true, // humanReadable
        '/', // path separator
      ),
    );
  }
}
