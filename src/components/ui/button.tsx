import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" };

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const styles = {
    primary: "bg-[#142D4E] text-white hover:bg-[#203e64]",
    secondary: "bg-[#F2B84B] text-[#142D4E] hover:bg-[#f6c86e]",
    ghost: "border border-slate-200 bg-white text-[#142D4E] hover:border-[#142D4E]",
  };
  return <button className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition ${styles[variant]} ${className}`} {...props} />;
}
