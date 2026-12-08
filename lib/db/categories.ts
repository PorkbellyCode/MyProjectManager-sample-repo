import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories, memos } from "@/lib/db/schema";
import { DEFAULT_CATEGORY_NAME } from "@/lib/category";

// 관리 팝업의 삭제 확인이 "메모 N건도 함께 삭제됩니다"를 보여줘야 해서
// 목록에 메모 건수를 같이 실어 보낸다.
export async function listCategories(userId: string) {
  return db
    .select({
      id: categories.id,
      name: categories.name,
      memoCount: sql<number>`count(${memos.id})::int`,
    })
    .from(categories)
    .leftJoin(memos, eq(memos.categoryId, categories.id))
    .where(eq(categories.userId, userId))
    .groupBy(categories.id, categories.name, categories.createdAt)
    .orderBy(asc(categories.createdAt));
}

// memo.category_id가 NOT NULL이라 카테고리가 없으면 대시보드에서 메모를 아예 쓸 수 없다.
// 사용을 시작하는 시점(승인, 시연용 계정의 로그인)에 기본 카테고리를 만들어 빈 상태를 없앤다.
// 이미 하나라도 있으면 건너뛴다.
export async function ensureDefaultCategory(userId: string) {
  const existing = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.userId, userId))
    .limit(1);

  if (existing.length > 0) return;

  await db.insert(categories).values({ userId, name: DEFAULT_CATEGORY_NAME });
}
