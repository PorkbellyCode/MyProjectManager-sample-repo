import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { ensureDefaultCategory } from "@/lib/db/categories";
import { demoEmail, findDemoAccount, parseDemoAccounts } from "@/lib/demo-accounts";

// 시연용: Google 로그인 대신 미리 정해 둔 계정(DEMO_ACCOUNTS)으로만 로그인한다.
// 아이디·비밀번호 로그인은 DB 세션과 함께 쓸 수 없어서 세션은 JWT로 둔다.
// 처음 로그인한 계정은 바로 쓸 수 있게 'active'로 만든다(관리자 승인 단계 없음).
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize(credentials) {
        const username = typeof credentials?.username === "string" ? credentials.username : "";
        const password = typeof credentials?.password === "string" ? credentials.password : "";
        const account = findDemoAccount(parseDemoAccounts(process.env.DEMO_ACCOUNTS), username, password);
        if (!account) return null;
        const [user] = await db
          .insert(users)
          .values({ email: demoEmail(account.username), name: account.name, status: "active" })
          .onConflictDoUpdate({ target: users.email, set: { name: account.name } })
          .returning({ id: users.id, name: users.name, email: users.email, image: users.image });
        // 승인 단계가 없으니, 원래 승인할 때 만들던 기본 카테고리를 여기서 만든다.
        await ensureDefaultCategory(user.id);
        return user;
      },
    }),
  ],
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    // API 라우트에서 session.user.id로 소유자를 판별할 수 있도록 id를 채워 준다.
    async session({ session, token }) {
      return {
        ...session,
        user: {
          id: token.sub!,
          name: session.user?.name ?? null,
          email: session.user?.email ?? "",
          image: session.user?.image ?? null,
        },
      };
    },
  },
});
