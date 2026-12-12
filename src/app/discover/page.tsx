import { Compass } from "lucide-react";
import { DiscoverDeck } from "@/features/discover/discover-deck";

export default function DiscoverPage() { return <main className="mx-auto max-w-6xl px-5 py-12 lg:px-8 lg:py-16"><div className="mb-10 max-w-2xl"><p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-[#23845B]"><Compass size={16} /> Swipe to discover</p><h1 className="mt-3 text-4xl font-black tracking-tight text-[#142D4E] sm:text-5xl">Find your next favorite.</h1><p className="mt-4 text-lg leading-8 text-slate-600">Save what catches your eye, skip what does not, and keep shopping from real marketplace inventory.</p></div><DiscoverDeck /></main>; }
