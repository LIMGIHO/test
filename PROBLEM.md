# 모의 과제: Reservation Relay Service

> 이 문서는 사전 연습을 위해 만든 문제입니다. 실제 토스 Preview Test 문제가 아닙니다.

외부 예약 제공자(provider)에 예약을 전달하고 처리 결과를 파일 DB에 보존하는 HTTP API를 구현하세요.

## 제약 사항

- TypeScript와 NestJS를 사용합니다.
- 외부 provider 통신에는 Axios를 사용합니다.
- 데이터는 `node-json-db`에 영속화합니다.
- 테스트는 Vitest를 사용합니다.
- 제공된 라이브러리를 우선 사용하되, 필요하다면 의존성을 추가할 수 있습니다.

## 환경 변수

| 이름 | 기본값 | 설명 |
| --- | --- | --- |
| `PORT` | `3000` | API 서버 포트 |
| `PROVIDER_BASE_URL` | `http://localhost:4000` | 외부 provider 주소 |
| `DATA_FILE` | `./data/db.json` | 파일 DB 경로 |

## 1. 예약 생성

`POST /reservations`

요청 본문:

```ts
interface CreateReservationRequest {
  requestId: string;
  resourceId: string;
  userId: string;
  startsAt: string;
  endsAt: string;
}
```

검증 규칙:

- 모든 필드는 비어 있지 않은 문자열이어야 합니다.
- `startsAt`, `endsAt`은 유효한 ISO 8601 날짜·시간 문자열이어야 합니다.
- `startsAt`은 `endsAt`보다 빨라야 합니다.
- 검증 실패 시 provider를 호출하거나 데이터를 저장하지 않고 `400 Bad Request`를 반환합니다.

유효한 새 요청은 다음 순서로 처리합니다.

1. 상태가 `PENDING`인 예약을 먼저 파일 DB에 저장합니다.
2. `POST {PROVIDER_BASE_URL}/reservations`를 호출합니다.
3. provider의 응답에 맞춰 최종 상태를 저장합니다.
4. 최종 예약 객체와 `201 Created`를 반환합니다.

provider에는 생성 요청과 같은 다섯 필드를 그대로 전달하며, 요청 제한 시간은 1,000ms입니다.

provider 응답 처리:

| 상황 | 최종 상태 | 오류 코드 |
| --- | --- | --- |
| 2xx와 비어 있지 않은 `{ reservationId: string }` | `CONFIRMED` | 없음 |
| HTTP 409 | `REJECTED` | `PROVIDER_REJECTED` |
| 409 이외의 비-2xx 응답 | `FAILED` | `PROVIDER_HTTP_ERROR` |
| 제한 시간 초과 | `FAILED` | `PROVIDER_TIMEOUT` |
| 응답을 받지 못한 네트워크 오류 | `FAILED` | `PROVIDER_NETWORK_ERROR` |
| 2xx이지만 `reservationId`가 없거나 빈 문자열 | `FAILED` | `INVALID_PROVIDER_RESPONSE` |

## 2. 예약 조회

`GET /reservations/:requestId`

- 예약이 있으면 예약 객체와 `200 OK`를 반환합니다.
- 예약이 없으면 `404 Not Found`를 반환합니다.

예약 객체의 계약은 다음과 같습니다.

```ts
type ReservationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'FAILED';

type LastErrorCode =
  | 'PROVIDER_REJECTED'
  | 'PROVIDER_HTTP_ERROR'
  | 'PROVIDER_TIMEOUT'
  | 'PROVIDER_NETWORK_ERROR'
  | 'INVALID_PROVIDER_RESPONSE';

interface ReservationResponse {
  requestId: string;
  resourceId: string;
  userId: string;
  startsAt: string;
  endsAt: string;
  status: ReservationStatus;
  providerReservationId: string | null;
  attemptCount: number;
  lastError: {
    code: LastErrorCode;
    message: string;
    providerStatus: number | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}
```

객체 불변 조건:

- `PENDING`: `providerReservationId === null`, `lastError === null`
- `CONFIRMED`: `providerReservationId`가 비어 있지 않은 문자열, `lastError === null`
- `REJECTED`: `providerReservationId === null`, 오류 코드는 `PROVIDER_REJECTED`
- `FAILED`: `providerReservationId === null`, `lastError !== null`
- 최초 `PENDING` 객체를 저장할 때 `attemptCount`는 이미 `1`이어야 합니다. 이후 provider 호출을 새로 시작할 때마다 1씩 증가합니다.
- 최초 저장 시 `createdAt`과 `updatedAt`은 같은 값입니다. `createdAt`은 이후 바뀌지 않고, `updatedAt`은 상태를 새로 저장할 때마다 갱신합니다.
- 기존 예약을 중복 반환할 때는 상태를 저장하지 않으므로 `updatedAt`도 바뀌지 않습니다.
- `createdAt`, `updatedAt`은 UTC ISO 문자열입니다.
- `lastError.message`는 원인을 설명하는 비어 있지 않은 문자열입니다. 정확한 문구는 자유입니다.
- `lastError.providerStatus`는 HTTP 응답을 받은 경우 그 상태 코드이며, 타임아웃·네트워크 오류는 `null`입니다. 잘못된 2xx 응답은 해당 2xx 상태 코드를 기록합니다.

## 3. 멱등성과 동시 요청

`requestId`를 멱등성 키로 사용합니다.

- 이미 저장된 `requestId`로 생성 요청이 오면 provider를 다시 호출하지 않습니다.
- 기존 예약 객체와 `200 OK`를 그대로 반환하며 `attemptCount`도 증가시키지 않습니다.
- 같은 `requestId`의 생성 요청이 동시에 여러 개 들어오면, 실행 중인 단일 Node.js 프로세스에서는 provider를 정확히 한 번만 호출해야 합니다.
- 첫 요청은 처리를 시작하고 `201 Created`를 반환합니다. 함께 들어온 후속 요청은 같은 진행 중 작업의 완료를 기다린 뒤, 동일한 최종 예약 객체와 `200 OK`를 반환합니다. 후속 요청에 중간 `PENDING` 객체를 즉시 반환하지 않습니다.
- 이 과제에서는 동일한 `requestId`에 서로 다른 본문이 들어오는 충돌 상황은 다루지 않습니다.

## 4. 실패 예약 재시도

`POST /reservations/:requestId/retry`

- 상태가 `FAILED`인 예약만 재시도할 수 있습니다.
- 예약이 없으면 `404 Not Found`를 반환합니다.
- `PENDING`, `CONFIRMED`, `REJECTED` 상태라면 provider를 호출하지 않고 `409 Conflict`를 반환합니다. 단, 같은 프로세스에서 해당 예약의 재시도가 이미 진행 중인 경우는 아래 동시 재시도 규칙을 따릅니다.
- 재시도할 때 기존 요청 정보와 `createdAt`은 유지합니다.
- provider 호출 전에 `attemptCount`를 증가시키고 `PENDING` 상태를 저장한 뒤, 생성과 같은 규칙으로 최종 상태를 반영합니다.
- 처리된 예약 객체와 `200 OK`를 반환합니다.
- 같은 실패 예약에 대한 재시도 요청이 동시에 들어오면 첫 요청만 provider 호출을 시작합니다. 후속 요청은 같은 진행 중 작업을 기다린 뒤, 모든 요청이 동일한 최종 예약 객체와 `200 OK`를 반환해야 합니다.

## 5. 영속성

- 모든 예약은 `DATA_FILE`이 가리키는 파일에 저장합니다.
- 서버 인스턴스를 새로 만들어도 이전에 저장한 예약을 조회할 수 있어야 합니다.
- 테스트끼리 같은 DB 파일을 공유하지 않도록 격리합니다.
- 프로세스가 `PENDING` 저장 직후 중단된 상황의 자동 복구는 이번 과제 범위에 포함하지 않습니다.

## 권장 검증 항목

- 요청 DTO의 정상·경계·오류 입력
- provider 성공, 거절, 기타 HTTP 오류, 타임아웃, 네트워크 오류, 잘못된 성공 응답
- 순차 중복 요청과 동시 중복 요청에서 provider 호출 횟수
- 모든 상태의 저장 객체 불변 조건
- 서버 인스턴스를 새로 만든 뒤 조회
- 실패 후 성공/실패 재시도와 재시도 불가 상태
- 존재하지 않는 예약 조회·재시도

오류 응답 본문의 세부 형식과 내부 모듈 구조는 자유롭게 결정하세요.
