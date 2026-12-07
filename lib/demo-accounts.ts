import { timingSafeEqual } from "node:crypto";

// 시연용 로그인 계정. 가입·승인 없이 미리 정해 둔 계정으로만 들어온다.
// 계정 목록은 코드에 두지 않고 환경변수 DEMO_ACCOUNTS로 받는다(비밀번호가 레포에 남지 않게).
// 형식: "아이디:비밀번호:표시이름" 을 쉼표로 구분. 표시이름은 생략하면 아이디를 쓴다.
//   예) DEMO_ACCOUNTS="tester1:pw1:테스터 1,tester2:pw2"
export type DemoAccount = { username: string; password: string; name: string };

export function parseDemoAccounts(raw: string | undefined): DemoAccount[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => {
      const [username, password, ...rest] = entry.split(":");
      const name = rest.join(":").trim();
      if (!username?.trim() || !password) return [];
      return [{ username: username.trim(), password, name: name || username.trim() }];
    });
}

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** 아이디·비밀번호가 맞는 계정. 없으면 null. 아이디는 대소문자를 가리지 않는다. */
export function findDemoAccount(accounts: DemoAccount[], username: string, password: string): DemoAccount | null {
  const id = username.trim().toLowerCase();
  const hit = accounts.find((a) => a.username.toLowerCase() === id);
  return hit && same(hit.password, password) ? hit : null;
}

/** 계정마다 고정된 이메일(users.email은 필수·고유라서). 실제로 메일을 보내지는 않는다. */
export const demoEmail = (username: string) => `${username.toLowerCase()}@demo.workwrap`;
