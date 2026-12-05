"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

/** Cobre a tela enquanto o formulário pai está enviando. */
export function FormPendingOverlay({ label = "Salvando..." }: { label?: string }) {
  const { pending } = useFormStatus();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!pending) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [pending]);

  if (!pending || !mounted) return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-[2px]"
    >
      <div className="flex items-center gap-3 rounded-xl border bg-card px-5 py-4 text-sm font-medium shadow-lg">
        <Loader2 className="size-5 animate-spin text-primary" />
        {label}
      </div>
    </div>,
    document.body,
  );
}
