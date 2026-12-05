"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";

const sucesso = {
  salvo: "Registro salvo.",
  excluido: "Registro excluído.",
} as const;

const falha = {
  excluir: "Não foi possível excluir. Tente novamente.",
  salvar: "Não foi possível salvar. Tente novamente.",
  falha:
    "Não foi possível excluir. O registro continua cadastrado; tente novamente ou veja os logs.",
} as const;

export function avisarSucesso(mensagem: string, id?: string) {
  toast.success(mensagem, { id });
}

export function avisarErro(mensagem: string, id?: string) {
  toast.error(mensagem, { id });
}

export function avisarValidacao(mensagem: string, id?: string) {
  toast.warning(mensagem, { id });
}

export function ehValidacao(mensagem: string) {
  return (
    mensagem === "Verifique os campos destacados." ||
    mensagem === "Cadastro inválido." ||
    mensagem === "Verifique os campos." ||
    mensagem === "Informe e-mail e senha." ||
    mensagem === "Selecione a categoria" ||
    mensagem.startsWith("Informe ") ||
    mensagem.startsWith("Selecione ") ||
    mensagem.startsWith("Use apenas ") ||
    mensagem.startsWith("Envie ") ||
    mensagem.startsWith("A imagem ")
  );
}

export function avisarResultado(mensagem: string, id?: string) {
  if (ehValidacao(mensagem)) avisarValidacao(mensagem, id);
  else avisarErro(mensagem, id);
}

/** Toast depois de salvar ou excluir, quando a tela abre com ?ok= ou ?erro=. */
export function AvisoDaRota({
  ok,
  erro,
  erroEmUso,
}: {
  ok?: string;
  erro?: string;
  erroEmUso?: string;
}) {
  const pathname = usePathname();
  const mostrado = useRef("");

  useEffect(() => {
    const chave = `${ok ?? ""}|${erro ?? ""}`;
    if (chave === "|" || mostrado.current === chave) return;
    mostrado.current = chave;

    if (ok && ok in sucesso) {
      avisarSucesso(sucesso[ok as keyof typeof sucesso], `ok-${ok}`);
    } else if (erro === "em-uso") {
      avisarErro(
        erroEmUso ??
          "Este registro está vinculado a outros cadastros e não pode ser excluído.",
        "erro-em-uso",
      );
    } else if (erro && erro in falha) {
      avisarErro(falha[erro as keyof typeof falha], `erro-${erro}`);
    } else if (erro) {
      avisarErro("Não foi possível concluir a ação.", `erro-${erro}`);
    }

    const params = new URLSearchParams(window.location.search);
    if (!params.has("ok") && !params.has("erro")) return;
    params.delete("ok");
    params.delete("erro");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  }, [ok, erro, erroEmUso, pathname]);

  return null;
}

/** Toast de uma tentativa de formulário. Mensagem de campo vira aviso amarelo. */
export function useAvisoDeFormulario(
  mensagem: string | null | undefined,
  chave: number,
  deCampo = false,
) {
  const visto = useRef(0);

  useEffect(() => {
    if (!mensagem || chave === 0 || visto.current === chave) return;
    visto.current = chave;
    if (deCampo) avisarValidacao("Verifique os campos destacados.", `acao-${chave}`);
    else avisarResultado(mensagem, `acao-${chave}`);
  }, [mensagem, chave, deCampo]);
}
