"use client";

import Link from "next/link";
import type { IconType } from "react-icons";
import { FaHandHoldingHeart, FaSignInAlt } from "react-icons/fa";

type Variant = "ghost" | "outline" | "solid";

const navLinks: { href: string; label: string; variant: Variant; icon?: IconType }[] = [
  {
    href: "/login",
    label: "Login",
    variant: "ghost",
    icon: FaSignInAlt,
  },
  {
    href: "/agendar",
    label: "Faça sua doação",
    variant: "solid",
    icon: FaHandHoldingHeart,
  },
];

const baseClass =
  "inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-sm font-semibold transition-all duration-300 active:translate-y-0";

const variantClass: Record<Variant, string> = {
  ghost:
    "border border-slate-200 bg-white !text-slate-800 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50",
  outline:
    "border-2 border-emerald-600 bg-white !text-emerald-700 hover:-translate-y-0.5 hover:bg-emerald-50",
  solid:
    "bg-gradient-to-r from-emerald-600 to-teal-500 !text-white shadow-md shadow-emerald-600/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-600/35",
};

export default function HeaderRight() {
  return (
    <>
      <nav
        className="hidden items-center gap-6 lg:flex"
        aria-label="Navegação principal"
      >
        {navLinks.map(({ href, label, variant, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`${baseClass} ${variantClass[variant]}`}
          >
            {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
            {label}
          </Link>
        ))}
      </nav>

      <nav
        className="flex flex-col gap-3 lg:hidden"
        aria-label="Navegação mobile"
      >
        {navLinks.map(({ href, label, variant, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`${baseClass} ${variantClass[variant]} py-4 text-base`}
          >
            {Icon && <Icon className="h-5 w-5" aria-hidden="true" />}
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
