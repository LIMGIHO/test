# 실행 방법

## 요구 환경

- Node.js: `^22.13.0 || >=24`
- pnpm: `11.23.0`

```bash
# 의존성 설치
pnpm install

# API와 Provider Mock 동시 실행
pnpm start:all

# API만 개발 모드로 실행
pnpm start:dev

# 테스트
pnpm test

# 린트
pnpm lint

# 타입 검사
pnpm typecheck
```

기본 포트:

- API: `3000`
- Provider Mock: `4000`

# 요구사항 해석

- `requestId`를 멱등성 키로 사용합니다.
- 저장된 예약이 있으면 상태와 관계없이 provider를 다시 호출하지 않고 기존 객체를 반환합니다.
- 동시 생성 요청의 첫 요청은 `201`, 후속 요청은 동일한 작업 완료를 기다린 후 `200`을 반환합니다.
- 실패 예약 재시도는 별도 API에서만 수행하며 `FAILED` 상태만 허용합니다.
- 잘못된 2xx 응답도 provider 실패로 처리합니다.
- 다중 프로세스와 PENDING 상태의 자동 복구는 과제 범위에서 제외했습니다.

# 설계

## 책임 분리

- Controller: 요청·응답 및 HTTP 상태 코드 처리
- ReservationService: 멱등성, 동시성, 저장과 provider 호출 흐름 조정
- Reservation: 상태 변경과 시간·시도 횟수 관리
- ReservationRepository: JSON DB 저장·조회 및 Entity 복원
- ReservationProviderService: provider 계약과 오류 변환
- HttpClientService: Axios 호출 및 HTTP·네트워크·타임아웃 오류 분류

## 핵심 데이터 흐름

```text
요청 검증
→ 기존 예약 확인
→ PENDING 저장
→ Provider 호출
→ 최종 상태 저장
→ 예약 반환
```

외부 HTTP 통신과 파일 DB 접근은 각각 Provider Service와 Repository 경계로 분리했습니다.

# 에러 및 동시성 정책

- 잘못된 요청: `400 Bad Request`
- 존재하지 않는 예약: `404 Not Found`
- 재시도할 수 없는 상태: `409 Conflict`
- Provider 409: `REJECTED`
- 기타 Provider HTTP 오류: `FAILED`
- 타임아웃·네트워크 오류·잘못된 응답: `FAILED`

동일한 `requestId`의 요청은 메모리 Map에 진행 중인 Promise를 저장해 provider가 한 번만 호출되도록 했습니다. 생성과 재시도의 Lock은 별도로 관리합니다.

파일 DB와 외부 API를 하나의 트랜잭션으로 묶을 수 없으므로 DB 트랜잭션은 사용하지 않았습니다. 대신 provider 호출 전에 PENDING을 저장하고 호출 후 최종 상태를 다시 저장합니다.

# 테스트

테스트한 항목:

- 정상 예약 생성
- Provider 성공·409·기타 HTTP 오류·타임아웃·네트워크 오류
- 잘못된 Provider 성공 응답
- 동시 생성 시 provider 단일 호출
- 동시 재시도 시 provider 단일 호출
- 재시도 횟수와 상태 변경
- 예약 없음 및 재시도 불가 상태
- 예약 기간 검증

제외한 항목:

- 실제 외부 Provider 통합 테스트
- 다중 프로세스 동시성
- 프로세스 중단 후 PENDING 자동 복구
- 실제 파일 DB 기반 E2E 및 재시작 테스트

# Trade-offs

과제 범위에서는 분산 Lock 대신 단일 프로세스 메모리 Lock을 사용했습니다. JSON DB 특성상 복잡한 트랜잭션이나 복구 로직은 추가하지 않았고, 생성과 재시도 흐름을 명확히 보기 위해 일부 Lock 코드를 중복했습니다.

Production 환경에서는 다음을 추가할 수 있습니다.

- DB Unique Constraint 또는 Redis 기반 분산 Lock
- 원자적인 상태 전환
- Queue·Outbox 기반 외부 호출
- 재시도 및 백오프 정책
- 구조화된 로그와 모니터링
- 실제 DB 통합 및 E2E 테스트
