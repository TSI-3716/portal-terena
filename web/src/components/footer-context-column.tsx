"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { inamatyFooterLinks } from "@/lib/nav";

/** Atalhos da Inamaty Kaxé. No restante do portal essa coluna não aparece. */
export function FooterContextColumn() {
  const pathname = usePathname();
  if (!pathname.startsWith("/aldeias/inamaty-kaxe")) return null;

  return (
    <div className="footer-inamaty space-y-2">
      <h3 className="text-sm font-semibold tracking-wide text-primary">INAMATY KAXÉ</h3>
      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {inamatyFooterLinks.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="hover:text-foreground">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
