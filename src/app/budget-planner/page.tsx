import { Calculator } from "lucide-react";
import { BudgetPlanner } from "@/features/budget/budget-planner";

export default function BudgetPlannerPage() { return <main className="mx-auto max-w-6xl px-5 py-12 lg:px-8 lg:py-16"><div className="mb-10 max-w-2xl"><p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-[#23845B]"><Calculator size={16} /> Smart budget planner</p><h1 className="mt-3 text-4xl font-black tracking-tight text-[#142D4E] sm:text-5xl">Plan your next purchase with confidence.</h1><p className="mt-4 text-lg leading-8 text-slate-600">Build a plan from real BALINA products, compare the total, and keep your spending clear in ETB.</p></div><BudgetPlanner /></main>; }
