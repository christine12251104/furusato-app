"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeftIcon,
  CloseIcon,
  GiftIcon,
  HomeIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  UserIcon,
} from "@/components/icons";
import { Logo } from "@/components/ui";
import { useApp } from "@/lib/app-context";

const APP_NAV = [
  { href: "/home", label: "ホーム", icon: HomeIcon },
  { href: "/donations", label: "寄附一覧", icon: GiftIcon },
];

function isActive(pathname: string, href: string) {
  if (href === "/home") return pathname === "/home";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function nicknameFromMetadata(metadata: unknown): string {
  if (typeof metadata !== "object" || metadata === null || !("nickname" in metadata)) return "";
  const nickname: unknown = metadata.nickname;
  return typeof nickname === "string" ? nickname.trim() : "";
}

function chromeFor(pathname: string) {
  if (pathname === "/home") {
    return {
      title: "ホーム",
      menu: true,
      back: null as string | null,
      edit: null as string | null,
      fab: true,
    };
  }
  if (pathname === "/donations") {
    return { title: "寄附一覧", menu: true, back: null, edit: null, fab: true };
  }
  if (pathname === "/donations/create") {
    return { title: "寄附登録", menu: false, back: "/donations", edit: null, fab: false };
  }
  if (pathname.endsWith("/edit")) {
    const id = pathname.split("/")[2];
    return { title: "寄附編集", menu: false, back: `/donations/${id}`, edit: null, fab: false };
  }
  if (pathname.startsWith("/donations/")) {
    const id = pathname.split("/")[2];
    return {
      title: "寄附詳細",
      menu: false,
      back: "/donations",
      edit: `/donations/${id}/edit`,
      fab: false,
    };
  }
  return { title: "設定", menu: true, back: null, edit: null, fab: false };
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authReady, authUser, signOut } = useApp();
  const nickname = nicknameFromMetadata(authUser?.user_metadata) || "アカウント";
  const chrome = chromeFor(pathname);
  const mobileDetailHeader = Boolean(chrome.back && chrome.edit);
  const mobileMenu = chrome.menu || mobileDetailHeader;
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const signingOutRef = useRef(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const mobileAccountRef = useRef<HTMLDivElement>(null);

  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
    setAccountMenuOpen(false);
  }

  useEffect(() => {
    if (authReady && !authUser) router.replace("/signin");
  }, [authReady, authUser, router]);

  useEffect(() => {
    if (!accountMenuOpen) return;
    function closeOnOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (accountMenuRef.current?.contains(target) || mobileAccountRef.current?.contains(target))
        return;
      setAccountMenuOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [accountMenuOpen]);

  async function handleSignOut() {
    if (signingOutRef.current) return;
    signingOutRef.current = true;
    setSigningOut(true);
    setSignOutError("");
    const result = await signOut();
    if (!result.ok) {
      setSignOutError(result.message);
      signingOutRef.current = false;
      setSigningOut(false);
      return;
    }
    router.replace("/signin");
  }

  const accountMenu = (className: string) => (
    <div role="menu" className={className}>
      <Link
        href="/settings"
        role="menuitem"
        className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-ink hover:bg-blush"
      >
        <SettingsIcon className="size-4" />
        設定
      </Link>
      <button
        type="button"
        role="menuitem"
        disabled={signingOut}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm font-bold text-ink hover:bg-blush disabled:cursor-not-allowed disabled:opacity-60"
        onClick={handleSignOut}
      >
        <LogOutIcon className="size-4" />
        ログアウト
      </button>
      {signOutError ? <p className="px-4 py-2 text-xs text-danger">{signOutError}</p> : null}
    </div>
  );

  if (!authReady || !authUser) {
    return <div className="min-h-dvh bg-canvas" />;
  }

  return (
    <div className="min-h-dvh bg-canvas md:flex">
      <aside className="hidden w-[260px] shrink-0 flex-col justify-between border-r border-line bg-white px-5 py-8 md:sticky md:top-0 md:flex md:h-dvh">
        <div>
          <Link href="/home" className="mb-10 flex items-center gap-2 pl-4">
            <Logo size="sm" />
            <span>
              <span className="block text-lg font-extrabold leading-none text-ink">ふるログ</span>
              <span className="mt-1 block text-[10px] font-medium text-muted">
                ふるさと納税管理
              </span>
            </span>
          </Link>
          <nav className="flex flex-col gap-2">
            {APP_NAV.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${
                    active
                      ? "bg-blush font-bold text-accent"
                      : "font-medium text-ink hover:bg-canvas"
                  }`}
                >
                  <Icon className="size-4" />
                  <span className="flex-1">{item.label}</span>
                  {active ? <span className="h-4 w-1 rounded-sm bg-accent" /> : null}
                </Link>
              );
            })}
          </nav>
        </div>
        <div ref={accountMenuRef} className="relative border-t border-line pt-4">
          {accountMenuOpen
            ? accountMenu(
                "absolute right-0 bottom-full left-0 mb-2 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-card",
              )
            : null}
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={accountMenuOpen}
            onClick={() => setAccountMenuOpen((open) => !open)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors duration-200 hover:bg-blush"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blush text-accent">
              <UserIcon className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{nickname}</span>
            <span aria-hidden="true" className="text-xs text-muted">
              {accountMenuOpen ? "▴" : "▾"}
            </span>
          </button>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="relative z-40 bg-gradient-to-b from-accent-soft to-accent text-white md:hidden">
          <div className="flex h-14 items-center gap-2 px-3">
            {mobileMenu ? (
              <button
                type="button"
                aria-label={menuOpen ? "メニューを閉じる" : "メニューを開く"}
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                onClick={() => {
                  setMenuOpen((open) => !open);
                  setAccountMenuOpen(false);
                }}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15"
              >
                {menuOpen ? <CloseIcon className="size-4" /> : <MenuIcon className="size-[18px]" />}
              </button>
            ) : chrome.back ? (
              <Link
                href={chrome.back}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/15 py-1.5 pr-3.5 pl-3 text-[13px] font-bold"
              >
                <ChevronLeftIcon className="size-3.5" />
                戻る
              </Link>
            ) : (
              <span className="size-9 shrink-0" />
            )}
            <h1 className="min-w-0 flex-1 truncate text-center text-lg font-bold">
              {chrome.title}
            </h1>
            <div ref={mobileAccountRef} className="relative">
              <button
                type="button"
                aria-label="アカウントメニュー"
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                onClick={() => {
                  setAccountMenuOpen((open) => !open);
                  setMenuOpen(false);
                }}
                className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/15"
              >
                <UserIcon className="size-4" />
              </button>
              {accountMenuOpen
                ? accountMenu(
                    mobileDetailHeader
                      ? "absolute top-[7.25rem] right-0 z-50 w-40 overflow-hidden rounded-xl border border-line bg-white py-1 text-ink shadow-card"
                      : "absolute top-full right-0 z-50 mt-2 w-40 overflow-hidden rounded-xl border border-line bg-white py-1 text-ink shadow-card",
                  )
                : null}
            </div>
          </div>
          {mobileDetailHeader ? (
            <div className="flex items-center justify-between gap-4 border-t border-white/15 px-3 pt-2.5 pb-3">
              <Link
                href={chrome.back ?? "/donations"}
                className="inline-flex h-9 items-center gap-1 rounded-full bg-white/15 px-4 text-[13px] font-bold"
              >
                <ChevronLeftIcon className="size-3.5" />
                戻る
              </Link>
              <Link
                href={chrome.edit ?? "/donations"}
                className="inline-flex h-9 items-center justify-center rounded-full bg-white/15 px-5 text-[13px] font-bold"
              >
                編集
              </Link>
            </div>
          ) : null}
          {mobileMenu && menuOpen ? (
            <>
              <button
                type="button"
                aria-label="メニューを閉じる"
                className={`fixed inset-0 bg-ink/40 ${mobileDetailHeader ? "top-[115px]" : "top-14"}`}
                onClick={() => setMenuOpen(false)}
              />
              <nav
                id="mobile-nav"
                className="absolute inset-x-0 top-full border-b border-line bg-white px-4 py-4 text-ink shadow-card"
              >
                <div className="flex flex-col gap-2">
                  {APP_NAV.map((item) => {
                    const active = isActive(pathname, item.href);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${
                          active ? "bg-blush font-bold text-accent" : "font-medium text-ink"
                        }`}
                      >
                        <Icon className="size-4" />
                        <span className="flex-1">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </nav>
            </>
          ) : null}
        </header>
        <main className="flex-1">{children}</main>
        {chrome.fab ? (
          <Link
            href="/donations/create"
            className="fixed right-4 bottom-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-bold text-white shadow-button md:hidden"
          >
            ＋ 新規寄附を登録
          </Link>
        ) : null}
      </div>
    </div>
  );
}
