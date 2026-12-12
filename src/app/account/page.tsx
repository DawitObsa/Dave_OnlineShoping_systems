import Link from "next/link";
import { ArrowRight, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccountPage() { return <main className="mx-auto max-w-2xl px-5 py-16 text-center lg:px-8 lg:py-24"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F2B84B] text-[#142D4E]"><UserRound /></div><h1 className="mt-6 text-4xl font-black tracking-tight text-[#142D4E]">Your BALINA account</h1><p className="mt-3 text-slate-500">Sign in to manage orders, saved items, and delivery addresses.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/login"><Button>Sign in <ArrowRight size={17} className="ml-2" /></Button></Link><Link href="/register"><Button variant="ghost">Create account</Button></Link></div></main>; }
