"use client";

import Link from "next/link";
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "./cart-provider";

export function SiteHeader() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const links = [["Shop", "/products"], ["Style Studio", "/style-studio"], ["Community", "/community"], ["Discover", "/discover"], ["Budget", "/budget-planner"]];
  return <header className="sticky top-0 z-30 border-b border-slate-100 bg-[#F7F8FA]/95 backdrop-blur">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
      <Link href="/" className="flex items-center gap-2" aria-label="BALINA home"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2B84B] text-lg font-black text-[#142D4E]">B</span><span className="text-xl font-black tracking-[0.18em] text-[#142D4E]">BALINA</span></Link>
      <nav className="hidden items-center gap-8 md:flex">{links.map(([label, href]) => <Link key={label} href={href} className="text-sm font-medium text-slate-600 transition hover:text-[#142D4E]">{label}</Link>)}</nav>
      <div className="flex items-center gap-1">
        <Link href="/products" className="rounded-full p-3 text-slate-600 hover:bg-white" aria-label="Search"><Search size={19} /></Link>
        <button className="hidden rounded-full p-3 text-slate-600 hover:bg-white sm:block" aria-label="Wishlist"><Heart size={19} /></button>
        <Link href="/cart" className="relative rounded-full p-3 text-slate-600 hover:bg-white" aria-label={`Cart with ${count} items`}><ShoppingBag size={19} />{count > 0 && <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F2B84B] px-1 text-[10px] font-bold text-[#142D4E]">{count}</span>}</Link>
        <Link href="/account" className="hidden rounded-full p-3 text-slate-600 hover:bg-white sm:block" aria-label="Account"><UserRound size={19} /></Link>
        <button onClick={() => setOpen(!open)} className="rounded-full p-3 text-slate-600 md:hidden" aria-label="Toggle menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div>
    {open && <nav className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">{links.map(([label, href]) => <Link onClick={() => setOpen(false)} key={label} href={href} className="block border-b border-slate-100 py-3 text-sm font-medium text-slate-700">{label}</Link>)}</nav>}
  </header>;
}
