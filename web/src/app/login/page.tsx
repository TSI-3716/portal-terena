import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/app/login/form";
import { Container } from "@/components/site-layout";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <Container className="flex min-h-[calc(100vh-11rem)] items-center justify-center py-12">
      <div className="grid w-full overflow-hidden rounded-2xl border bg-white shadow-lg md:grid-cols-12">
        {/* Painel esquerdo (identidade do Portal Terena) */}
        <div className="flex flex-col items-center justify-between gap-8 bg-gradient-to-br from-[#0f3c2d] via-[#16533e] to-[#3d2e1e] px-10 py-16 text-center text-white md:col-span-5">
          <div className="flex flex-col items-center">
            <h1 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
              Bem-vindo de volta!
            </h1>
            <p className="mt-4 max-w-sm text-justify text-base leading-relaxed text-white/90">
              Para acessar o painel administrativo do Portal Terena, informe seu
              e-mail e senha cadastrados no sistema.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-white/80 px-9 text-xs font-semibold tracking-wider text-white uppercase transition hover:bg-white hover:text-primary"
          >
            Voltar ao início
          </Link>
        </div>

        {/* Painel direito (formulário) */}
        <div className="flex flex-col justify-center px-8 py-16 sm:px-16 md:col-span-7">
          <div className="mx-auto w-full max-w-md">
            <h2 className="text-center font-heading text-3xl font-bold tracking-tight text-primary md:text-4xl">
              Entrar no Portal
            </h2>
            <p className="mt-2.5 mb-8 text-center text-base text-muted-foreground">
              Use o e-mail e a senha cadastrados:
            </p>
            <LoginForm />
          </div>
        </div>
      </div>
    </Container>
  );
}