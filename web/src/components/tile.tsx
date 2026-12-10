import type { ReactNode } from "react";
import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function Tile({
  icon,
  title,
  description,
  href,
  variant = "card",
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  href?: string;
  /** `square`: ícone e título centralizados, como os atalhos da Cultura. */
  variant?: "card" | "square";
}) {
  const content =
    variant === "square" ? (
      <div className="flex h-full min-h-40 flex-col items-center justify-center gap-3 rounded-xl bg-secondary px-3 py-6 text-center transition-colors hover:bg-accent">
        <div className="text-primary">{icon}</div>
        <p className="font-heading text-sm leading-snug font-semibold text-primary sm:text-base">
          {title}
        </p>
      </div>
    ) : (
      <Card className="h-full transition-colors hover:bg-accent/40">
        <CardHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
            {icon}
          </div>
          <CardTitle className="text-primary">{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeader>
      </Card>
    );

  if (href) {
    return (
      <Link
        href={href}
        className={
          variant === "square"
            ? "block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
            : undefined
        }
      >
        {content}
      </Link>
    );
  }

  return content;
}
