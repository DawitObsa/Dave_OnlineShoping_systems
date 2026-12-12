import Link from "next/link";
import { Heart, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatETB } from "@/lib/data";

export function ProductCard({ product }: { product: Product }) {
  return <article className="group relative">
    <Link href={`/products/${product.id}`} className="block overflow-hidden rounded-2xl bg-[#eee9e2]">
      <div className="relative aspect-[4/4.4] overflow-hidden"><img src={product.image} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><div className="absolute left-3 top-3 flex gap-2">{product.badge && <span className="rounded-full bg-[#F2B84B] px-3 py-1 text-[11px] font-bold text-[#142D4E]">{product.badge}</span>}</div></div>
    </Link>
    <button className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-[#142D4E] shadow-sm" aria-label={`Add ${product.name} to wishlist`}><Heart size={16} /></button>
    <div className="px-1 pt-4"><p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">{product.category}</p><Link href={`/products/${product.id}`} className="mt-1 block font-semibold text-[#202938] hover:text-[#142D4E]">{product.name}</Link><div className="mt-2 flex items-center gap-2"><span className="flex items-center gap-1 text-xs text-[#142D4E]"><Star size={13} fill="currentColor" /> {product.rating}</span><span className="text-xs text-slate-400">({product.reviews})</span><span className="ml-auto font-bold text-[#142D4E]">{formatETB(product.price)}</span></div></div>
  </article>;
}
