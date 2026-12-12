import type { Metadata } from "next";
import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = { title: "BALINA — Discover. Shop. Sell.", description: "A thoughtful marketplace for Ethiopian makers and modern shoppers." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><CartProvider><SiteHeader />{children}<footer className="mt-20 border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-10 text-sm text-slate-500 lg:flex-row lg:items-center lg:justify-between lg:px-8"><span className="font-black tracking-[0.18em] text-[#142D4E]">BALINA</span><span>Discover. Shop. Sell. — Made for Ethiopia.</span><span>© 2026 BALINA Marketplace</span></div></footer></CartProvider></body></html>;
}
