export type Variant = "primary" | "navy" | "outline" | "ghost" | "danger";
const variants: Record<Variant, string> = {
  primary: "bg-brand-yellow text-navy-dark hover:bg-brand-yellow-dark shadow-soft",
  navy: "bg-navy text-white hover:bg-navy-dark shadow-soft",
  outline: "border border-navy-100 bg-white text-navy hover:border-navy hover:bg-light",
  ghost: "text-navy hover:bg-light",
  danger: "bg-red-600 text-white hover:bg-red-700",
};
const sizes = { sm: "h-9 px-3.5 text-sm", md: "h-11 px-5 text-sm", lg: "h-12 px-6 text-[15px]" };

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${extra}`;
}


export type Size = keyof typeof sizes;
