import Link from "next/link";
import { ArrowLeft, Heart, MapPin, ShieldCheck, Star, Truck } from "lucide-react";
import { notFound } from "next/navigation";
import { AddToCart } from "./add-to-cart";
import { formatETB } from "@/lib/data";
import { getPublishedProduct } from "@/server/catalog";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let product = null;
  try { product = await getPublishedProduct(id); } catch (error) { console.error("product unavailable", error); }
  if (!product) notFound();
  return <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-16"><Link href="/products" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#142D4E]"><ArrowLeft size={16} /> Back to marketplace</Link><div className="grid gap-10 lg:grid-cols-2 lg:gap-16"><div className="overflow-hidden rounded-[2rem] bg-[#e9e2d8]"><img src={product.image} alt={product.name} className="aspect-square h-full w-full object-cover" /></div><div className="flex flex-col justify-center"><p className="text-sm font-bold uppercase tracking-[0.18em] text-[#23845B]">{product.category}</p><h1 className="mt-3 text-4xl font-black tracking-tight text-[#142D4E] sm:text-5xl">{product.name}</h1><div className="mt-5 flex items-center gap-3"><span className="flex items-center gap-1 text-sm font-bold text-[#142D4E]"><Star size={17} fill="currentColor" /> {product.rating}</span><span className="text-sm text-slate-400">{product.reviews} verified reviews</span></div><p className="mt-6 text-3xl font-black text-[#142D4E]">{formatETB(product.price)}</p><p className="mt-6 max-w-xl leading-7 text-slate-600">{product.description}</p><div className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-4"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F2B84B] font-black text-[#142D4E]">{product.seller.charAt(0)}</div><div><p className="font-bold text-[#142D4E]">{product.seller}</p><p className="flex items-center gap-1 text-xs text-slate-500"><MapPin size={13} /> {product.location}</p></div><Heart className="ml-auto text-slate-400" size={19} /></div><AddToCart product={product} /><div className="mt-7 grid gap-3 border-t border-slate-200 pt-6 text-sm text-slate-600 sm:grid-cols-3"><span className="flex items-center gap-2"><Truck size={17} className="text-[#23845B]" /> Local delivery</span><span className="flex items-center gap-2"><ShieldCheck size={17} className="text-[#23845B]" /> Secure checkout</span><span className="text-[#23845B]">{product.stock} in stock</span></div></div></div></main>;
}
