import { defineConfig } from "drizzle-kit";

import { existsSync } from "node:fs";

// Next.js는 .env.local을 자동으로 읽지만, drizzle-kit CLI는 별도 프로세스라
// 직접 로드해줘야 한다(.env.local은 drizzle-kit이 기본으로 보는 .env가 아님).
// Vercel 빌드에는 이 파일이 없고 환경변수가 이미 들어 있으니, 있을 때만 읽는다.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // 마이그레이션은 풀러를 거치지 않는 직접 연결이 안전하다(Vercel Neon 연동이 넣어 주는 값). 없으면 기본 URL.
    url: (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)!,
  },
});
