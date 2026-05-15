"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/components/auth/auth-card";
import { useAuth } from "@/hooks/useAuth";

export default function SignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signup, loading, error, token, ready } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const returnTo = searchParams.get("returnTo") || "/dashboard";

  useEffect(() => {
    if (ready && token) {
      router.replace(returnTo);
    }
  }, [ready, token, router, returnTo]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await signup(username, email, password);
    router.push(returnTo);
  }

  return (
    <main className="arena-grid min-h-screen px-6 py-12">
      <div className="mx-auto flex w-full max-w-6xl justify-center">
        <AuthCard title="Create your account" subtitle="Join the arena and start competing.">
          <form className="space-y-4" onSubmit={handleSubmit}>
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              placeholder="Username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              placeholder="Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <input
              className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-slate-200"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {error ? <p className="text-sm text-neon-pink">{error}</p> : null}
            <Button size="lg" className="w-full" disabled={loading}>
              {loading ? "Creating" : "Create account"}
            </Button>
          </form>
          <p className="text-sm text-slate-300">
            Already have an account?{" "}
            <Link className="text-neon-cyan" href="/auth/login">
              Sign in
            </Link>
          </p>
        </AuthCard>
      </div>
    </main>
  );
}
