"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo, PrimaryButton, TextField } from "@/components/ui";
import { useApp } from "@/lib/app-context";

export function SignInScreen() {
  const router = useRouter();
  const { hydrated, authReady, authUser, signIn } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (authReady && authUser) router.replace("/home");
  }, [authReady, authUser, router]);

  return (
    <AuthLayout title="ログイン">
      <AuthBrand subtitle="ふるさと納税管理アプリ" />
      <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <form
          className="flex flex-col gap-5"
          onSubmit={async (event) => {
            event.preventDefault();
            if (submittingRef.current) return;
            submittingRef.current = true;
            setSubmitting(true);
            const message = await signIn(email, password);
            if (message) {
              setError(message);
              submittingRef.current = false;
              setSubmitting(false);
              return;
            }
            router.push("/home");
          }}
        >
          <label className="block">
            <span className="mb-2 block text-[13px] font-bold text-ink">メールアドレス</span>
            <TextField
              type="email"
              required
              autoComplete="email"
              placeholder="example@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-[13px] font-bold text-ink">パスワード</span>
            <TextField
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <PrimaryButton type="submit" disabled={!hydrated || submitting}>
            ログインする
          </PrimaryButton>
        </form>
      </div>
      <AuthFooter
        href="/signup"
        label="新規登録はこちら"
        note="※タップすると新規登録画面に移動します"
      />
    </AuthLayout>
  );
}

export function SignUpScreen() {
  const router = useRouter();
  const { hydrated, authReady, authUser, signUp } = useApp();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (authReady && authUser) router.replace("/home");
  }, [authReady, authUser, router]);

  return (
    <AuthLayout title="新規登録">
      <AuthBrand subtitle="新規登録" />
      <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <form
          className="flex flex-col gap-[18px]"
          onSubmit={async (event) => {
            event.preventDefault();
            if (submittingRef.current) return;
            const trimmedNickname = nickname.trim();
            if (!trimmedNickname) {
              setNotice("");
              setError("ニックネームを入力してください");
              return;
            }
            if (trimmedNickname.length > 20) {
              setNotice("");
              setError("ニックネームは20文字以内で入力してください");
              return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
              setNotice("");
              setError("メールアドレスの形式を確認してください");
              return;
            }
            if (!/^[A-Za-z0-9]{8,}$/.test(password)) {
              setNotice("");
              setError("パスワードは半角英数字8文字以上で入力してください");
              return;
            }
            if (password !== confirm) {
              setNotice("");
              setError("パスワード（確認）が一致しません");
              return;
            }
            submittingRef.current = true;
            setSubmitting(true);
            setError("");
            setNotice("");
            const result = await signUp(email, password, trimmedNickname);
            if (result.status === "error") {
              setError(result.message);
              submittingRef.current = false;
              setSubmitting(false);
              return;
            }
            if (result.status === "confirm-email") {
              setNotice(
                "確認メールを送信しました。メール内のリンクを開いて、メールアドレスの確認を完了してください。",
              );
              submittingRef.current = false;
              setSubmitting(false);
              return;
            }
            router.push("/home");
          }}
        >
          <label className="block">
            <span className="mb-2 block text-[13px] font-bold text-ink">ニックネーム</span>
            <TextField
              required
              maxLength={20}
              autoComplete="nickname"
              placeholder="ふるさと太郎"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-[13px] font-bold text-ink">メールアドレス</span>
            <TextField
              type="email"
              required
              autoComplete="email"
              placeholder="example@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-[13px] font-bold text-ink">パスワード</span>
            <TextField
              type="password"
              required
              autoComplete="new-password"
              placeholder="半角英数字8文字以上"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-[13px] font-bold text-ink">パスワード（確認）</span>
            <TextField
              type="password"
              required
              autoComplete="new-password"
              placeholder="もう一度入力してください"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </label>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          {notice ? <p className="text-sm font-medium text-accent">{notice}</p> : null}
          <PrimaryButton type="submit" disabled={!hydrated || submitting}>
            新規登録する
          </PrimaryButton>
        </form>
      </div>
      <AuthFooter href="/signin" label="ログインはこちら" note="※既にアカウントをお持ちの方" />
    </AuthLayout>
  );
}

function AuthLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="bg-gradient-to-b from-accent-soft to-accent text-white">
        <div className="flex h-14 items-center justify-center px-4">
          <h1 className="text-lg font-bold">{title}</h1>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-md flex-col gap-7 px-6 pt-8 pb-12">{children}</div>
    </div>
  );
}

function AuthFooter({ href, label, note }: { href: string; label: string; note: string }) {
  return (
    <div className="mt-7 flex flex-col items-center gap-2">
      <Link href={href} className="text-sm font-bold text-accent underline">
        {label}
      </Link>
      <p className="text-[11px] font-medium text-muted">{note}</p>
    </div>
  );
}

export function AuthBrand({ subtitle }: { subtitle: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <Logo />
      <div className="text-center">
        <p className="text-[28px] font-extrabold tracking-wide text-ink">ふるログ</p>
        <p className="mt-1 text-xs font-medium tracking-wide text-muted">{subtitle}</p>
      </div>
    </div>
  );
}
