"use client";

import { ArrowLeft, ArrowRight, Bookmark, RotateCcw, ShoppingBag, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { formatETB, products } from "@/lib/data";

const storageKey = "balina-discovery-interactions";
type Action = { productId: string; action: "save" | "skip" };

export function DiscoverDeck() {
  const { add } = useCart();
  const [index, setIndex] = useState(0);
  const [actions, setActions] = useState<Action[]>(() => {
    if (typeof window === "undefined") return [];
    const stored = window.localStorage.getItem(storageKey);
    return stored ? JSON.parse(stored) as Action[] : [];
  });
  const [notice, setNotice] = useState("");
  const product = products[index % products.length];
  const saveActions = (next: Action[]) => { setActions(next); window.localStorage.setItem(storageKey, JSON.stringify(next)); };
  const decide = (action: Action["action"]) => { saveActions([...actions.filter((item) => item.productId !== product.id), { productId: product.id, action }]); setIndex((current) => current + 1); setNotice(action === "save" ? "Saved to your discovery list." : "Skipped for now."); };
  const undo = () => { if (!actions.length) return; const previous = actions.at(-1)!; saveActions(actions.slice(0, -1)); setIndex(Math.max(0, index - 1)); setNotice(`Undid ${previous.action} for ${products.find((item) => item.id === previous.productId)?.name ?? "product"}.`); };
  const savedCount = useMemo(() => actions.filter((item) => item.action === "save").length, [actions]);
  return <div className="grid gap-8 lg:grid-cols-[1fr_360px]"><section className="rounded-[2rem] bg-[#142D4E] p-5 text-white sm:p-8"><div className="flex items-center justify-between"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F2B84B]"><Sparkles size={15} /> Personalized discovery</p><span className="text-xs text-white/60">{savedCount} saved</span></div><div className="mx-auto mt-8 max-w-md overflow-hidden rounded-3xl bg-white text-[#202938] shadow-2xl"><img src={product.image} alt={product.name} className="aspect-[4/3] w-full object-cover" /><div className="p-5"><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#23845B]">{product.category}</p><h2 className="mt-2 text-2xl font-black text-[#142D4E]">{product.name}</h2><p className="mt-2 text-sm text-slate-500">{product.seller} · {product.location}</p><p className="mt-4 text-xl font-black text-[#142D4E]">{formatETB(product.price)}</p><Link href={`/products/${product.id}`} className="mt-4 inline-block text-sm font-bold text-[#23845B]">Open product details →</Link></div></div><div className="mx-auto mt-6 flex max-w-md items-center justify-center gap-3"><button onClick={() => decide("skip")} className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10" aria-label="Skip product"><X /></button><button onClick={() => undo()} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 hover:bg-white/10" aria-label="Undo last decision"><RotateCcw size={17} /></button><button onClick={() => decide("save")} className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F2B84B] text-[#142D4E] hover:bg-[#f6c86e]" aria-label="Save product"><Bookmark /></button></div><div className="mx-auto mt-4 flex max-w-md justify-between text-xs text-white/50"><span>← Skip</span><span>Save →</span></div></section><aside className="space-y-4"><div className="rounded-3xl bg-white p-6"><h2 className="text-xl font-black text-[#142D4E]">Shop with intention.</h2><p className="mt-3 text-sm leading-6 text-slate-500">Your choices are stored in this browser for now. Future recommendations will use your explicit interests and real product availability—not sensitive personal traits.</p><div className="mt-5 space-y-2 text-sm text-slate-600"><p>✓ Real BALINA products only</p><p>✓ Keyboard and button controls</p><p>✓ No automatic purchase</p></div></div>{notice && <div className="rounded-2xl bg-[#F2B84B]/25 p-4 text-sm text-[#142D4E]">{notice}</div>}<Button variant="ghost" onClick={() => { add(product); setNotice(`${product.name} added to your cart.`); }} className="w-full"><ShoppingBag size={16} className="mr-2" /> Add current product to cart</Button><div className="flex gap-2"><button onClick={() => decide("skip")} className="flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#142D4E]"><ArrowLeft size={15} /> Skip</button><button onClick={() => decide("save")} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#142D4E] px-4 py-3 text-sm font-semibold text-white">Save <ArrowRight size={15} /></button></div></aside></div>;
}
