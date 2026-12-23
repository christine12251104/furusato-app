import Image from "next/image";
import Link from "next/link";
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";

export function Logo({ size = "lg" }: { size?: "sm" | "lg" }) {
  const dimension = size === "sm" ? 32 : 72;
  return (
    <span
      className={
        size === "sm"
          ? "relative inline-flex size-8 overflow-hidden rounded-2xl bg-blush-soft"
          : "relative inline-flex size-[72px] overflow-hidden rounded-full bg-blush-soft"
      }
    >
      <Image
        src="/logo.png"
        alt=""
        width={dimension}
        height={dimension}
        priority
        className="size-full scale-110 object-cover"
      />
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[20px] border border-line bg-white shadow-card ${className}`}>
      {children}
    </section>
  );
}

export function PrimaryButton({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full bg-accent px-6 py-3.5 text-base font-bold text-white shadow-button transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

export function GhostButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full border border-line bg-white px-6 py-3 text-sm font-bold text-ink ${className}`}
      {...props}
    />
  );
}

export function TextField({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-[10px] border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none placeholder:text-muted focus:border-accent disabled:cursor-not-allowed disabled:border-[#e6e6e6] disabled:bg-[#f0f0f0] disabled:text-[#b3b3b3] disabled:placeholder:text-[#c8c8c8] ${className}`}
      {...props}
    />
  );
}

export function TextArea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full resize-none rounded-[10px] border border-line bg-white px-3.5 py-3 text-sm leading-relaxed text-ink outline-none placeholder:text-muted focus:border-accent ${className}`}
      {...props}
    />
  );
}

export function FieldLabel({
  children,
  required,
  optional,
  muted,
}: {
  children: ReactNode;
  required?: boolean;
  optional?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="mb-2 flex items-center gap-1.5">
      <span className={`text-[13px] font-bold ${muted ? "text-[#b3b3b3]" : "text-ink"}`}>
        {children}
      </span>
      {required ? (
        <span className="rounded bg-blush px-1.5 py-0.5 text-[10px] font-bold text-accent">
          必須
        </span>
      ) : null}
      {optional ? (
        <span className="rounded bg-canvas px-1.5 py-0.5 text-[10px] font-bold text-muted">
          任意
        </span>
      ) : null}
    </div>
  );
}

export function DetailLink({ href, children = "詳細へ" }: { href: string; children?: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-accent"
    >
      {children}
      <span aria-hidden="true">›</span>
    </Link>
  );
}

export function PageIntro({
  title,
  extra,
  action,
}: {
  title: string;
  extra?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 hidden items-center justify-between gap-4 md:flex">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
        {extra}
      </div>
      {action}
    </div>
  );
}
