# Reservation Relay Practice

NestJS, TypeScript, Vitest로 풀어보는 예약 중계 서비스 모의 과제입니다.

이 저장소에는 실제 토스 과제 내용이나 풀이 코드가 들어 있지 않습니다. [`PROBLEM.md`](./PROBLEM.md)에 정리된 별도의 연습 문제와 실행 가능한 최소 프로젝트 설정만 제공합니다.

## 시작하기

```bash
pnpm install
cp .env.example .env
pnpm start:dev
```

현재 `AppModule`은 비어 있습니다. 서버가 뜨면 404를 반환하는 것이 정상이며, 예약 기능의 모듈 구조와 구현 방식은 직접 결정하면 됩니다.

## 사용할 수 있는 명령

```bash
pnpm start:dev   # 개발 서버
pnpm typecheck   # TypeScript 검사
pnpm test        # Vitest 전체 실행
pnpm test:watch  # Vitest watch 모드
pnpm build       # Nest 빌드
pnpm lint        # ESLint 검사
pnpm format      # src 아래 TypeScript 포맷
```

기본 의존성에는 NestJS, Axios, `node-json-db`, class-validator, Vitest, Supertest, Nock이 포함되어 있습니다.
