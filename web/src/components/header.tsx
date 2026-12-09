"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Container } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navLinks } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function Header({
  account,
  menuAccount,
}: {
  account: ReactNode;
  menuAccount: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur-sm">
      <Container className="grid h-20 grid-cols-[1fr_auto_1fr] items-center">
        <Link href="/" className="col-start-1 flex w-fit items-center gap-2.5">
          <span className="flex size-[54px] items-center justify-center rounded-[14px] bg-primary text-[26px] leading-none text-primary-foreground shadow-[inset_0_0_0_2px] shadow-gold">
            🏠
          </span>
          <span className="leading-none">
            <span className="block text-[13px] tracking-[0.8px] text-muted-foreground">
              PORTAL
            </span>
            <span className="block text-[26px] font-semibold tracking-[1px]">
              TERENA
            </span>
          </span>
        </Link>

        <nav className="col-start-2 hidden items-center justify-center xl:flex">
          {navLinks.map((link) => (
            <Button
              key={link.href}
              variant="ghost"
              size="sm"
              asChild
              className={cn(
                isActive(link.href) && "bg-accent text-accent-foreground"
              )}
            >
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </nav>

        <div className="col-start-3 flex items-center justify-end gap-2">
          {account}

          <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="xl:hidden"
              aria-label="Abrir menu"
            >
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription>Navegue pelo Portal Terena</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-4">
              <nav className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Button
                    key={link.href}
                    variant="ghost"
                    className={cn(
                      "justify-start",
                      isActive(link.href) && "bg-accent text-accent-foreground"
                    )}
                    asChild
                  >
                    <Link href={link.href} onClick={() => setOpen(false)}>
                      {link.label}
                    </Link>
                  </Button>
                ))}
              </nav>
              <div onClick={() => setOpen(false)}>{menuAccount}</div>
            </div>
          </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
