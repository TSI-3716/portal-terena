"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AccountButton({
  href,
  label,
  menu = false,
}: {
  href: string;
  label: string;
  menu?: boolean;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  if (menu) {
    return (
      <Button asChild className="w-full">
        <Link href={href}>{label}</Link>
      </Button>
    );
  }

  return (
    <Button
      variant={active ? "default" : "outline"}
      size="sm"
      asChild
      className="hidden sm:inline-flex"
    >
      <Link href={href}>{label}</Link>
    </Button>
  );
}
