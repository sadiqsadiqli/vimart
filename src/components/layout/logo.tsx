import Link from "next/link";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

/** Loqo: deşikli qiymət etiketi üzərində V hərfi. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${site.name}, ana səhifə`} className={cn("flex shrink-0 items-center gap-2", className)}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <path d="M4 10 10 3h12l6 7v16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" fill="#FFB020" />
        <circle cx="16" cy="8" r="2" fill="#071D42" />
        <path d="m10 14 6 11 6-11" fill="none" stroke="#071D42" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-xl font-extrabold tracking-tight">{site.name}</span>
    </Link>
  );
}
