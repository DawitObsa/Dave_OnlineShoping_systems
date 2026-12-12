import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AdminSellerApplicationsPage() { return <main className="mx-auto max-w-5xl px-5 py-12 lg:px-8 lg:py-16"><Link href="/admin/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft size={16} /> Admin dashboard</Link><h1 className="mt-6 text-4xl font-black text-[#142D4E]">Seller applications</h1><p className="mt-3 text-slate-500">This protected queue loads submitted applications from MongoDB for authorized administrators.</p><div className="mt-8 rounded-3xl bg-white p-8 text-center text-sm text-slate-500">Connect MongoDB and sign in with an admin role to load the moderation queue.</div></main>; }
