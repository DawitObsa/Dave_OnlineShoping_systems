"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { Product } from "@/lib/types";

type CartLine = { product: Product; quantity: number };
type CartContextValue = { lines: CartLine[]; add: (product: Product) => void; remove: (id: string) => void; count: number; total: number };
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const add = (product: Product) => setLines((current) => {
    const found = current.find((line) => line.product.id === product.id);
    return found ? current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line) : [...current, { product, quantity: 1 }];
  });
  const remove = (id: string) => setLines((current) => current.filter((line) => line.product.id !== id));
  const value = useMemo(() => ({ lines, add, remove, count: lines.reduce((sum, line) => sum + line.quantity, 0), total: lines.reduce((sum, line) => sum + line.quantity * line.product.price, 0) }), [lines]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
