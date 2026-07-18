# moonchild

이별 이후를 지나는 사람들의 익명 커뮤니티. 기획 배경은 `이별-커뮤니티-기획서 (1).md` 참고.

## 스택

- Next.js (App Router) + TypeScript + Tailwind v4
- Supabase (Auth, Postgres, RLS)

## 로컬 개발 시작하기

### 1. Supabase 프로젝트 만들기

1. [supabase.com](https://supabase.com) 에서 새 프로젝트 생성 (무료 티어)
2. 프로젝트 설정 → API 메뉴에서 **Project URL** 과 **anon public key** 복사
3. 저장소 루트에 `.env.local` 생성:

   ```
   cp .env.local.example .env.local
   ```

   복사한 값을 채워 넣는다.

### 2. DB 스키마 적용

`supabase/migrations/0001_init.sql` 내용을 Supabase 대시보드 → SQL Editor에 붙여넣고 실행한다.
(Supabase CLI를 쓴다면 `supabase db push`.)

이 마이그레이션이 하는 일:

- `profiles`, `breakups`, `posts`, `comments`, `reactions`, `contact_streaks`, `reports`, `flagged_keywords` 테이블 + RLS 정책
- 익명성 보호: `posts`/`comments`의 `user_id` 컬럼은 어떤 role에도 SELECT 권한을 주지 않는다. 서버 트리거가 댓글마다 글 단위로 "글쓴이" / "익명1", "익명2" 를 배정한다.
- `d_day`는 항상 서버가 `breakups.breakup_date` 기준으로 계산 — 클라이언트가 조작 불가능.

### 3. Supabase Auth 설정

이메일 매직링크 로그인을 쓴다 (비밀번호 없음). Supabase 대시보드 → Authentication → URL Configuration에서
Site URL을 `http://localhost:3000` (배포 후에는 실제 도메인)으로 맞춰야 매직링크가 올바른 곳으로 돌아온다.

### 4. 실행

```
npm run dev
```

## 프로젝트 구조

```
src/
  app/            Next.js App Router 페이지
  components/     공용 UI 컴포넌트
  lib/
    boards.ts     방(게시판) 메타데이터 — 이름/대상/댓글 규칙
    moon.ts       D+n → 달 위상 매핑
    supabase/     Supabase client (browser/server/middleware) + DB 타입
supabase/
  migrations/     SQL 마이그레이션
```

## 빌드 순서 (기획서 §8)

1. ✅ Supabase 스키마 + RLS
2. ✅ 인증 + 이별 날짜 등록 플로우
3. ✅ 게시판 목록/글쓰기/댓글
4. ✅ D+n 뱃지 + 달 위상 컴포넌트
5. ✅ 연락 참기 스트릭
6. 자기 위해 키워드 배너 + 신고 기능 (배너는 §4-1, 신고 테이블/RLS는 완료)
7. 달빛 상담소 (타로) — 별도 페이지, 외부 API 의존 없음
8. 배포 (Vercel)

각 단계는 독립적으로 배포 가능. 1~3까지만 있어도 사이트는 굴러간다.
