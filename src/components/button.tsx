import { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const variants = {
    primary: "bg-ink text-cream shadow-brutal hover:-translate-y-0.5",
    secondary: "bg-acid text-ink border-2 border-ink shadow-brutal hover:-translate-y-0.5",
    ghost: "bg-transparent text-ink border-2 border-ink hover:bg-fog",
    danger: "bg-ember text-cream border-2 border-ink hover:bg-clay"
  };

  return (
    <button
      {...props}
      className={`rounded-2xl px-5 py-3 font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    />
  );
}
