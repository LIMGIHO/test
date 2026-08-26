import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ERROR_MESSAGE } from 'src/common/constants/message.constant';
import {
  WebSocketClient,
  WebSocketRequest,
} from 'src/common/client/device-websocket.client';

const { mockSend, webSocketConstructor, connectionState } = vi.hoisted(() => ({
  mockSend: vi.fn(),
  webSocketConstructor: vi.fn(),
  connectionState: {
    attempt: 0,
    failUntilAttempt: 0,
  },
}));

vi.mock('ws', () => {
  return {
    default: class MockWebSocket {
      static OPEN = 1;

      readyState = 1;
      send = mockSend;
      private readonly attempt: number;

      constructor(url: string, options: unknown) {
        this.attempt = ++connectionState.attempt;
        webSocketConstructor(url, options);
      }

      once(event: string, callback: (error?: Error) => void) {
        const shouldFail = this.attempt <= connectionState.failUntilAttempt;

        if (event === 'open' && !shouldFail) {
          callback();
        }

        if (event === 'error' && shouldFail) {
          callback(new Error('Connection failed'));
        }

        return this;
      }

      on() {
        return this;
      }
    },
  };
});

describe('WebSocketClient', () => {
  let client: WebSocketClient;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();

    connectionState.attempt = 0;
    connectionState.failUntilAttempt = 0;

    process.env.DEVICE_WEBSOCKET_URL = 'ws://localhost:4001';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('WebSocket 요청이 3초 동안 응답하지 않으면 timeout으로 실패한다', async () => {
    client = new WebSocketClient();

    const requet: WebSocketRequest = {
      jobId: 'JOB_001',
      deviceId: 'DEVICE_001',
      command: 'AUTOMATION',
    };

    const request = client.send(requet);

    const assertion = expect(request).rejects.toThrow(
      'WebSocket request timeout',
    );

    await vi.advanceTimersByTimeAsync(3000);

    await assertion;

    expect(mockSend).toHaveBeenCalledTimes(1);
  });

  it('WebSocket 연결 실패 시 3번 재시도 후 최종 실패한다.', async () => {
    connectionState.failUntilAttempt = 4;

    client = new WebSocketClient();

    const requet: WebSocketRequest = {
      jobId: 'JOB_001',
      deviceId: 'DEVICE_001',
      command: 'AUTOMATION',
    };
    const request = client.send(requet);

    // 먼저 reject를 받아줄 핸들러를 등록
    const assertion = expect(request).rejects.toThrow(
      ERROR_MESSAGE.WEBSOCKET_CONNECTION_FAILED,
    );

    // 그 다음 시간을 진행
    await vi.runAllTimersAsync();

    await assertion;

    expect(webSocketConstructor).toHaveBeenCalledTimes(4);
  });

  it('처음 2번 연결 실패 후 3번째 시도에 성공하면 재시도를 중단한다', async () => {
    connectionState.failUntilAttempt = 2;

    client = new WebSocketClient();
    const requet: WebSocketRequest = {
      jobId: 'JOB_001',
      deviceId: 'DEVICE_001',
      command: 'AUTOMATION',
    };

    const request = client.send(requet);
    const assertion = expect(request).rejects.toThrow(
      ERROR_MESSAGE.WEBSOCKET_TIMEOUT,
    );

    await vi.runAllTimersAsync();

    await assertion;

    // 1,2번째 실패 / 3번째 성공
    expect(webSocketConstructor).toHaveBeenCalledTimes(3);

    // 연결 성공 후 실제 요청 전송까지 갔다는 뜻
    expect(mockSend).toHaveBeenCalledTimes(1);
  });
});
