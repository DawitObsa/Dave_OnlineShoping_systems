"use client";

import { Check, Plus, RefreshCw, ShoppingBag, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { formatETB, products } from "@/lib/data";
import type { Product } from "@/lib/types";

const slots = ["Top", "Bottom", "Layer", "Accessory"] as const;
type Slot = (typeof slots)[number];

function productForSlot(slot: Slot, pool: Product[], offset = 0) {
  const candidates = slot === "Top" ? pool.filter((item) => item.category === "Fashion") : slot === "Bottom" ? pool.filter((item) => item.category === "Fashion") : slot === "Layer" ? pool.filter((item) => item.category === "Crafts") : pool.filter((item) => item.category === "Home & Living" || item.category === "Beauty");
  return candidates[(offset % Math.max(candidates.length, 1))] ?? pool[0];
}

export function LookBuilder() {
  const { add } = useCart();
  const [look, setLook] = useState<Record<Slot, Product | undefined>>(() => ({ Top: productForSlot("Top", products), Bottom: productForSlot("Bottom", products, 1), Layer: productForSlot("Layer", products), Accessory: productForSlot("Accessory", products) }));
  const [saved, setSaved] = useState(false);
  const total = useMemo(() => Object.values(look).reduce((sum, item) => sum + (item?.price ?? 0), 0), [look]);
  const replace = (slot: Slot) => setLook((current) => ({ ...current, [slot]: productForSlot(slot, products, products.indexOf(current[slot] ?? products[0]) + 1) }));
  const items = Object.values(look).filter((item): item is Product => Boolean(item));
  return <section className="rounded-[2rem] bg-[#142D4E] p-5 text-white sm:p-8"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F2B84B]"><Sparkles size={15} /> Look builder</p><h2 className="mt-2 text-2xl font-black">Build a look that feels like you.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/65">Start with real BALINA products, replace pieces, and add the complete outfit to your cart.</p></div><span className="rounded-full bg-white/10 px-3 py-2 text-xs text-white/70">{items.length} pieces · {formatETB(total)}</span></div><div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{slots.map((slot) => { const item = look[slot]; return <div key={slot} className="overflow-hidden rounded-2xl bg-white/10"><div className="aspect-[4/3] bg-[#e9e2d8]"><img src={item?.image} alt={item?.name ?? slot} className="h-full w-full object-cover" /></div><div className="p-3"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#F2B84B]">{slot}</p><p className="mt-1 truncate text-sm font-bold">{item?.name}</p><p className="mt-1 text-xs text-white/60">{item?.seller}</p><button onClick={() => replace(slot)} className="mt-3 flex items-center gap-1 text-xs font-semibold text-white/80 hover:text-white"><RefreshCw size={13} /> Replace</button></div></div>; })}</div><div className="mt-7 flex flex-wrap gap-3"><Button variant="secondary" onClick={() => { items.forEach(add); }}><ShoppingBag size={16} className="mr-2" /> Add complete look</Button><Button variant="ghost" className="border-white/25 bg-transparent text-white hover:bg-white/10" onClick={() => setSaved(true)}>{saved ? <><Check size={16} className="mr-2" /> Look saved</> : <><Plus size={16} className="mr-2" /> Save this look</>}</Button></div></section>;
}
