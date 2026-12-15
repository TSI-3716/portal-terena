"use client";

import { useState } from "react";
import { useActionState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { login } from "@/app/login/actions";
import { useAvisoDeFormulario } from "@/components/aviso";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  const [showPassword, setShowPassword] = useState(false);
  useAvisoDeFormulario(state?.error, state?.attempt ?? 0);

  return (
    <form action={action} key={state?.attempt ?? 0}>
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="email" className="sr-only">
            E-mail
          </FieldLabel>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="E-mail"
              className="h-11 rounded-lg border-transparent bg-muted/70 pl-10 focus-visible:border-primary/40 focus-visible:bg-white"
              defaultValue={state?.email ?? ""}
              required
            />
          </div>
        </Field>

        <Field>
          <FieldLabel htmlFor="senha" className="sr-only">
            Senha
          </FieldLabel>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="senha"
              name="senha"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Senha"
              className="h-11 rounded-lg border-transparent bg-muted/70 pr-10 pl-10 focus-visible:border-primary/40 focus-visible:bg-white"
              defaultValue={state?.senha ?? ""}
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-1 h-8 w-8 -translate-y-1/2 text-muted-foreground hover:bg-transparent hover:text-foreground"
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </div>
        </Field>

        <div className="pt-2 text-center">
          <Button
            type="submit"
            disabled={pending}
            className="h-11 min-w-44 rounded-full px-10 text-xs font-semibold tracking-wider uppercase"
          >
            {pending ? "Entrando..." : "Entrar"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}