"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { excluirArtesanato, salvarArtesanato } from "@/app/admin/artesanato/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { FormAcoes } from "@/components/admin/form-acoes";
import { FormPendingOverlay } from "@/components/admin/form-pending-overlay";
import { useAvisoDeFormulario } from "@/components/aviso";
import { GaleriaField, type GaleriaItem } from "@/components/admin/galeria-field";
import { ImageField } from "@/components/admin/image-field";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Artesanato } from "@/lib/artesanato";
import { artesanatoSchema, fieldErrorsFrom, liveFieldErrors } from "@/lib/schemas";
import { getPublicAssetUrl } from "@/lib/storage";

const categorias = [
  "Cerâmica",
  "Tecido",
  "Madeira",
  "Trançado",
  "Pintura",
  "Bijuteria",
  "Outro",
] as const;

export function ArtesanatoForm({
  artesanato,
  galeria = [],
}: {
  artesanato?: Artesanato;
  galeria?: GaleriaItem[];
}) {
  const formId = useId();
  const [state, action, pending] = useActionState(salvarArtesanato, null);
  const [values, setValues] = useState({
    nome: artesanato?.nome ?? "",
    descricao: artesanato?.descricao ?? "",
    categoria: artesanato?.categoria ?? "",
    fonte: artesanato?.fonte ?? "",
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  function change(name: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
  }

  const parsed = artesanatoSchema.safeParse(values);
  const allErrors = parsed.success ? {} : fieldErrorsFrom(parsed.error);
  const errors = liveFieldErrors(allErrors, touched, Boolean(state?.error));
  const attempt = state?.attempt ?? 0;
  const [trackedAttempt, setTrackedAttempt] = useState(0);
  const [serverIsField, setServerIsField] = useState(false);
  const serverIsFieldNow =
    attempt === trackedAttempt
      ? serverIsField
      : Boolean(state?.error && Object.values(allErrors).includes(state.error));
  if (attempt !== trackedAttempt) {
    setTrackedAttempt(attempt);
    setServerIsField(serverIsFieldNow);
  }
  const general = state?.error && !serverIsFieldNow ? state.error : null;
  useAvisoDeFormulario(state?.error, state?.attempt ?? 0, Boolean(state?.error) && !general);

  return (
    <div className="max-w-2xl">
      <form id={formId} action={action}>
        <FormPendingOverlay />
        <input type="hidden" name="id_artesanato" value={artesanato?.id_artesanato ?? ""} />
        <FieldGroup>
          <Field data-invalid={Boolean(errors.nome) || undefined}>
            <FieldLabel htmlFor="nome">Nome</FieldLabel>
            <Input
              id="nome"
              name="nome"
              value={values.nome}
              aria-invalid={Boolean(errors.nome)}
              onChange={(event) => change("nome", event.target.value)}
              required
            />
            {errors.nome ? <FieldError>{errors.nome}</FieldError> : null}
          </Field>
          <Field data-invalid={Boolean(errors.descricao) || undefined}>
            <FieldLabel htmlFor="descricao">Descrição</FieldLabel>
            <Textarea
              id="descricao"
              name="descricao"
              value={values.descricao}
              aria-invalid={Boolean(errors.descricao)}
              onChange={(event) => change("descricao", event.target.value)}
              required
            />
            {errors.descricao ? <FieldError>{errors.descricao}</FieldError> : null}
          </Field>
          <Field data-invalid={Boolean(errors.categoria) || undefined}>
            <FieldLabel htmlFor="categoria">Categoria</FieldLabel>
            <NativeSelect
              id="categoria"
              name="categoria"
              className="w-full"
              value={values.categoria}
              aria-invalid={Boolean(errors.categoria)}
              onChange={(event) => change("categoria", event.target.value)}
            >
              <NativeSelectOption value="" disabled>
                Selecione uma categoria
              </NativeSelectOption>
              {categorias.map((cat) => (
                <NativeSelectOption key={cat} value={cat}>
                  {cat}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {errors.categoria ? <FieldError>{errors.categoria}</FieldError> : null}
          </Field>
          <Field data-invalid={Boolean(errors.fonte) || undefined}>
            <FieldLabel htmlFor="fonte">Fonte</FieldLabel>
            <Input
              id="fonte"
              name="fonte"
              value={values.fonte}
              maxLength={500}
              placeholder="https://... ou nome da artesã / artesão"
              aria-invalid={Boolean(errors.fonte)}
              onChange={(event) => change("fonte", event.target.value)}
            />
            <FieldDescription>Origem da informação. Link ou referência em texto.</FieldDescription>
            {errors.fonte ? <FieldError>{errors.fonte}</FieldError> : null}
          </Field>
          <ImageField
            currentUrl={
              artesanato?.imagem ? getPublicAssetUrl(artesanato.imagem) : null
            }
          />
          <GaleriaField imagens={galeria} />
        </FieldGroup>
      </form>
      <FormAcoes
        excluir={
          artesanato ? (
            <ConfirmButton
              action={excluirArtesanato.bind(null, artesanato.id_artesanato)}
              message="Excluir este artesanato?"
            >
              Excluir
            </ConfirmButton>
          ) : undefined
        }
      >
        <Button type="submit" form={formId} disabled={pending}>
          {pending ? "Salvando..." : "Salvar"}
        </Button>
        <Button variant="outline" asChild>
          <Link href="/admin/artesanato">Cancelar</Link>
        </Button>
      </FormAcoes>
    </div>
  );
}
