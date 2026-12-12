"use client";

import Link from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setLoading(true); setError("");
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const result = await response.json(); setLoading(false);
    if (!response.ok) { setError(result.message ?? "Login could not be completed."); return; }
    window.location.href = "/account";
  }
  return <main className="mx-auto max-w-md px-5 py-16 lg:py-24"><div className="rounded-3xl bg-white p-6 sm:p-8"><h1 className="text-3xl font-black text-[#142D4E]">Welcome back</h1><p className="mt-2 text-sm text-slate-500">Sign in to your BALINA account.</p><form onSubmit={submit} className="mt-7 space-y-4"><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required placeholder="Email address" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" /><input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required placeholder="Password" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />{error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<Button type="submit" disabled={loading} className="w-full">{loading ? <LoaderCircle className="mr-2 animate-spin" size={17} /> : null}Sign in</Button></form><p className="mt-5 text-center text-sm text-slate-500">New to BALINA? <Link href="/register" className="font-bold text-[#142D4E]">Create an account <ArrowRight size={14} className="inline" /></Link></p></div></main>;
}
