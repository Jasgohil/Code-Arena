"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export function TopNav() {
  const { user, token, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (path: string) => pathname === path;

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-xs uppercase tracking-[0.4em] text-slate-300">
          CodeArena
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.3em] text-slate-400">
          <Link className={isActive("/") ? "text-white" : "hover:text-white"} href="/">
            Home
          </Link>
          <Link className={isActive("/tournaments") ? "text-white" : "hover:text-white"} href="/tournaments">
            Tournaments
          </Link>
          <Link className={isActive("/teams") ? "text-white" : "hover:text-white"} href="/teams">
            Teams
          </Link>
          <Link className={isActive("/dashboard") ? "text-white" : "hover:text-white"} href="/dashboard">
            Dashboard
          </Link>
          <Link className={isActive("/match/preview") ? "text-white" : "hover:text-white"} href="/match/preview">
            Match
          </Link>
          {user?.role === "admin" ? (
            <Link className={isActive("/admin") ? "text-white" : "hover:text-white"} href="/admin">
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="flex items-center gap-3">
          {token ? (
            <>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200">
                {user?.username}
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/auth/login?returnTo=${encodeURIComponent(pathname)}`}>Login</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href={`/auth/signup?returnTo=${encodeURIComponent(pathname)}`}>Signup</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
