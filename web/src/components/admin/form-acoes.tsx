import type { ReactNode } from "react";

/** Salvar, cancelar e excluir sempre à vista, no fim da área do formulário. */
export function FormAcoes({
  children,
  excluir,
}: {
  children: ReactNode;
  excluir?: ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-10 mt-8 border-t bg-background/95 py-3 backdrop-blur-sm">
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {excluir ? <div className="ml-auto">{excluir}</div> : null}
      </div>
    </div>
  );
}
