import { UsersRound } from "lucide-react";
import { RoomBuilder } from "@/features/shopping-room/room-builder";

export default function ShopTogetherPage() { return <main className="mx-auto max-w-6xl px-5 py-12 lg:px-8 lg:py-16"><div className="mb-10 max-w-2xl"><p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-[#23845B]"><UsersRound size={16} /> Shop together</p><h1 className="mt-3 text-4xl font-black tracking-tight text-[#142D4E] sm:text-5xl">Make the decision together.</h1><p className="mt-4 text-lg leading-8 text-slate-600">Create a private room, collect real product picks, and let everyone add their choices to their own cart.</p></div><RoomBuilder /></main>; }
