"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Loader2, Mic, Sparkles, type LucideIcon } from "lucide-react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import WordmarkIntro from "@/components/wordmark-intro";

// 로그인 화면은 처음 오는 사람이 서비스를 알게 되는 유일한 화면이기도 하다. 그래서 폼만 두지 않고, iOS 앱의 첫 실행
// 안내처럼 무엇을 하는 서비스인지 세 줄로 보여준다. 세 줄은 실제 사용 흐름
// (말하기 → 쌓이기 → 요약) 순서다.
const FEATURES: { icon: LucideIcon; title: string; detail: string }[] = [
  {
    icon: Mic,
    title: "말로 남기면 받아 적어요",
    detail: "작업하다 떠오른 일을 버튼 하나로 짧게 기록해요.",
  },
  {
    icon: CalendarDays,
    title: "날짜와 업무별로 쌓여요",
    detail: "업무 탭을 나눠 두면 섞이지 않고 모여요.",
  },
  {
    icon: Sparkles,
    title: "하루를 한 번에 정리해요",
    detail: "고른 메모만 요약하고, 복사하거나 공유해요.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      username: String(form.get("username") ?? ""),
      password: String(form.get("password") ?? ""),
      redirect: false,
    });
    if (!res || res.error) {
      setLoading(false);
      setError("아이디나 비밀번호가 맞지 않아요.");
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    // 모바일에서는 버튼을 화면 아래(엄지가 닿는 자리)에 붙이고, 넓은 화면에서는
    // 전체를 가운데에 모은다.
    <div className="relative mx-auto flex min-h-dvh w-full max-w-sm flex-col px-6 pt-16 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:justify-center sm:py-10">
      {/* 흐름에서 빼야 본문이 화면 가운데에 온다. 상단 우측은 앱 안(TopNav)과 같은 자리다. */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <main className="flex flex-1 flex-col justify-center gap-10 sm:flex-none">
        {/* 워드마크는 TopNav와 같은 규칙 — 모노톤 중 "Wrap"에만 오렌지. 여기서만 열릴 때 한 번 움직인다. */}
        <header className="flex flex-col items-center gap-2 text-center">
          <WordmarkIntro />
          <p className="text-[15px] text-balance text-muted-foreground">
            작업 중 남긴 음성 메모를 모아 하루를 요약해요.
          </p>
        </header>

        <ul className="flex flex-col gap-5">
          {FEATURES.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="flex items-start gap-4">
              <Icon aria-hidden className="mt-0.5 size-7 shrink-0 text-brand" strokeWidth={1.75} />
              <div className="flex flex-col gap-0.5">
                <p className="text-[15px] font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </main>

      {/* 시연용: 미리 받은 계정으로 로그인한다(가입·승인 없음). */}
      <form onSubmit={onSubmit} className="mt-10 flex flex-col gap-3" noValidate>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          아이디
          <Input name="username" autoComplete="username" autoCapitalize="none" required className="h-12 rounded-xl text-base" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          비밀번호
          <Input name="password" type="password" autoComplete="current-password" required className="h-12 rounded-xl text-base" />
        </label>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="mt-1 h-12 w-full gap-2 rounded-xl text-base" disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin" />}
          로그인
        </Button>
        <p className="text-center text-[13px] text-balance text-muted-foreground">시연용 계정으로 로그인해요.</p>
      </form>
    </div>
  );
}
