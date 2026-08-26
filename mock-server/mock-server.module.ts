import { Module } from '@nestjs/common';
import { WebSocketServerService } from './websocket-server.service';

@Module({
  imports: [],
  controllers: [],
  providers: [WebSocketServerService],
})
export class MockServerModule {}
