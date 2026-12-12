import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SellerProductForm } from "@/features/seller/product-form";

export default function NewSellerProductPage() { return <main className="mx-auto max-w-4xl px-5 py-12 lg:px-8 lg:py-16"><Link href="/seller/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft size={16} /> Back to dashboard</Link><div className="mt-6 mb-8"><p className="text-sm font-bold uppercase tracking-[0.18em] text-[#23845B]">Seller product listing</p><h1 className="mt-2 text-4xl font-black tracking-tight text-[#142D4E]">Create a product</h1><p className="mt-3 text-slate-500">Save a draft or submit the listing for admin review.</p></div><SellerProductForm /></main>; }
