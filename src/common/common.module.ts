import { Module } from '@nestjs/common';
import { HttpClientService } from './http/http-client.service';
import { NodeJsonDbService } from './db/node-json-db/node-json-db.service';

@Module({
  imports: [],
  providers: [HttpClientService, NodeJsonDbService],
  exports: [HttpClientService, NodeJsonDbService],
})
export class CommonModule {}
