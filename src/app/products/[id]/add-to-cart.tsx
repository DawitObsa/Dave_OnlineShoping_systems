"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import type { Product } from "@/lib/types";

export function AddToCart({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return <Button onClick={() => { add(product); setAdded(true); }} className="mt-8 w-full sm:w-auto">{added ? <><Check size={18} className="mr-2" /> Added to cart</> : <><ShoppingBag size={18} className="mr-2" /> Add to cart</>}</Button>;
}
