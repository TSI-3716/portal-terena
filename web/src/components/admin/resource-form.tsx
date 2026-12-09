"use client";

import Link from "next/link";
import { Fragment, useActionState, useState } from "react";
import { FormPendingOverlay } from "@/components/admin/form-pending-overlay";
import { MapaPonto } from "@/components/admin/mapa-ponto";
import { AudioField } from "@/components/admin/audio-field";
import { GaleriaField, type GaleriaItem } from "@/components/admin/galeria-field";
import { ImageField } from "@/components/admin/image-field";
import { useAvisoDeFormulario } from "@/components/aviso";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type {
  FieldDef,
  FormValues,
  Option,
  ResourceFormState,
} from "@/lib/admin/fields";
import { parseFormData } from "@/lib/admin/parse";
import { liveFieldErrors } from "@/lib/schemas";
import { cn } from "@/lib/utils";

const inputTypes = {
  text: "text",
  email: "email",
  tel: "tel",
  url: "url",
  date: "date",
  datetime: "datetime-local",
  money: "text",
} as const;

export function ResourceForm({
  action,
  fields,
  initialValues,
  options,
  imageUrl,
  audioUrl,
  cancelHref,
  galeria,
}: {
  action: (state: ResourceFormState, formData: FormData) => Promise<ResourceFormState>;
  fields: readonly FieldDef[];
  initialValues: FormValues;
  options: Record<string, Option[]>;
  imageUrl?: string | null;
  audioUrl?: string | null;
  cancelHref: string;
  /** Imagens atuais da galeria; undefined quando o cadastro não tem galeria. */
  galeria?: GaleriaItem[];
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [local, setLocal] = useState<FormValues | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const values = local ?? state?.values ?? initialValues;

  function setField(name: string, value: string) {
    setLocal((current) => ({ ...(current ?? values), [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
  }

  function setCoordenadas(
    campo: { name: string; latitude: string; longitude: string },
    latitude: string,
    longitude: string,
  ) {
    setLocal((current) => ({
      ...(current ?? values),
      [campo.latitude]: latitude,
      [campo.longitude]: longitude,
    }));
    setTouched((current) => ({ ...current, [campo.name]: true }));
  }

  const parsed = parseFormData(fields, toFormData(fields, values));
  const showAll = Boolean(state?.error);
  const errors = { ...liveFieldErrors(parsed.errors, touched, showAll) };
  if (showAll && state?.fieldErrors) {
    for (const field of fields) {
      // Imagem e regras entre campos (ex.: término do projeto) só o servidor valida.
      if (state.fieldErrors[field.name] && !errors[field.name]) {
        errors[field.name] = state.fieldErrors[field.name];
      }
    }
  }

  const aviso =
    state?.error &&
    !(
      state.error === "Verifique os campos destacados." &&
      Object.keys(errors).length === 0 &&
      !state.fieldErrors.galeria
    )
      ? state.error
      : null;
  const deCampo =
    typeof aviso === "string" &&
    (aviso === "Verifique os campos destacados." ||
      Object.values(errors).includes(aviso) ||
      Object.values(state?.fieldErrors ?? {}).includes(aviso));
  useAvisoDeFormulario(aviso, state?.attempt ?? 0, deCampo);

  const grupos = gruposDeCampos(fields);
  const comSecoes = grupos.some((grupo) => grupo.titulo);

  function renderCampo(field: FieldDef) {
    const error = errors[field.name];
    const wide =
      field.wide ||
      field.type === "textarea" ||
      field.type === "image" ||
      field.type === "audio" ||
      field.type === "point";
    const className = cn(wide && "sm:col-span-2");

    if (field.type === "image") {
      return (
        <div key={field.name} className={cn(className, "space-y-5")}>
          <ImageField name={field.name} currentUrl={imageUrl} />
          {error ? <FieldError>{error}</FieldError> : null}
          {galeria ? (
            <>
              <GaleriaField imagens={galeria} />
              {showAll && state?.fieldErrors.galeria ? (
                <FieldError>{state.fieldErrors.galeria}</FieldError>
              ) : null}
            </>
          ) : null}
        </div>
      );
    }

    if (field.type === "audio") {
      return (
        <div key={field.name} className={className}>
          <AudioField name={field.name} currentUrl={audioUrl} />
          {error ? <FieldError>{error}</FieldError> : null}
        </div>
      );
    }

    if (field.type === "point") {
      const latitude = values[field.latitude] ?? "";
      const longitude = values[field.longitude] ?? "";
      return (
        <Field
          key={field.name}
          className={className}
          data-invalid={Boolean(error) || undefined}
        >
          {field.section ? null : <FieldLabel>{field.label}</FieldLabel>}
          {field.description ? <FieldDescription>{field.description}</FieldDescription> : null}
          <MapaPonto
            latitude={latitude}
            longitude={longitude}
            onChange={(lat, lng) => setCoordenadas(field, lat, lng)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={field.latitude}>Latitude</FieldLabel>
              <Input
                id={field.latitude}
                name={field.latitude}
                inputMode="decimal"
                autoComplete="off"
                placeholder="-20.469700"
                value={latitude}
                aria-invalid={Boolean(error)}
                onChange={(event) => {
                  setField(field.latitude, event.target.value);
                  setTouched((current) => ({ ...current, [field.name]: true }));
                }}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={field.longitude}>Longitude</FieldLabel>
              <Input
                id={field.longitude}
                name={field.longitude}
                inputMode="decimal"
                autoComplete="off"
                placeholder="-54.620100"
                value={longitude}
                aria-invalid={Boolean(error)}
                onChange={(event) => {
                  setField(field.longitude, event.target.value);
                  setTouched((current) => ({ ...current, [field.name]: true }));
                }}
              />
            </Field>
          </div>
          {latitude || longitude ? (
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() => setCoordenadas(field, "", "")}
              >
                Limpar ponto
              </Button>
            </div>
          ) : null}
          {error ? <FieldError>{error}</FieldError> : null}
        </Field>
      );
    }

    if (field.type === "boolean") {
      const checked =
        field.name in values ? values[field.name] === "on" : (field.defaultValue ?? false);
      return (
        <Field key={field.name} orientation="horizontal" className={className}>
          <Checkbox
            id={field.name}
            name={field.name}
            checked={checked}
            onCheckedChange={(next) => setField(field.name, next === true ? "on" : "")}
          />
          <FieldLabel htmlFor={field.name} className="font-normal">
            {field.label}
          </FieldLabel>
        </Field>
      );
    }

    return (
      <Field key={field.name} className={className} data-invalid={Boolean(error) || undefined}>
        <FieldLabel htmlFor={field.name}>
          {field.label}
          {field.required ? " *" : ""}
        </FieldLabel>
        {field.type === "textarea" ? (
          <Textarea
            id={field.name}
            name={field.name}
            value={values[field.name] ?? ""}
            placeholder={field.placeholder}
            maxLength={field.maxLength}
            aria-invalid={Boolean(error)}
            className={field.name === "conteudo" ? "min-h-56" : "min-h-24"}
            onChange={(event) => setField(field.name, event.target.value)}
          />
        ) : field.type === "select" || field.type === "reference" ? (
          <NativeSelect
            id={field.name}
            name={field.name}
            className="w-full"
            value={values[field.name] ?? ""}
            aria-invalid={Boolean(error)}
            onChange={(event) => setField(field.name, event.target.value)}
          >
            <NativeSelectOption value="">
              {field.required ? "Selecione..." : "Nenhum"}
            </NativeSelectOption>
            {(field.type === "select" ? field.options : (options[field.name] ?? [])).map(
              (option) => (
                <NativeSelectOption key={option.value} value={option.value}>
                  {option.label}
                </NativeSelectOption>
              ),
            )}
          </NativeSelect>
        ) : (
          <Input
            id={field.name}
            name={field.name}
            type={inputTypes[field.type]}
            inputMode={field.type === "money" ? "decimal" : undefined}
            value={values[field.name] ?? ""}
            placeholder={field.placeholder}
            maxLength={field.maxLength}
            aria-invalid={Boolean(error)}
            onChange={(event) => setField(field.name, event.target.value)}
          />
        )}
        {field.type === "reference" && (options[field.name] ?? []).length === 0 ? (
          <FieldDescription>
            Nenhum registro cadastrado ainda. Cadastre antes de continuar.
          </FieldDescription>
        ) : field.description ? (
          <FieldDescription>{field.description}</FieldDescription>
        ) : null}
        {error ? <FieldError>{error}</FieldError> : null}
      </Field>
    );
  }

  function acoes(naGrade: boolean) {
    return (
      <div className={cn("flex flex-wrap gap-2", naGrade && "sm:col-span-2")}>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : "Salvar"}
        </Button>
        <Button variant="outline" asChild>
          <Link href={cancelHref}>Cancelar</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} key={state?.attempt ?? 0} className="max-w-3xl">
      <FormPendingOverlay />
      {comSecoes ? (
        <FieldGroup>
          {grupos.map((grupo, index) => (
            <Fragment key={grupo.titulo ?? index}>
              {index > 0 ? <FieldSeparator /> : null}
              <FieldSet>
                {grupo.titulo ? <FieldLegend>{grupo.titulo}</FieldLegend> : null}
                <FieldGroup className="sm:grid sm:grid-cols-2">
                  {grupo.fields.map((field) => renderCampo(field))}
                </FieldGroup>
              </FieldSet>
            </Fragment>
          ))}
          {acoes(false)}
        </FieldGroup>
      ) : (
        grupos.map((grupo, index) => (
          <FieldGroup key={index} className="gap-5 sm:grid sm:grid-cols-2">
            {grupo.fields.map((field) => renderCampo(field))}
            {index === grupos.length - 1 ? acoes(true) : null}
          </FieldGroup>
        ))
      )}
    </form>
  );
}

function gruposDeCampos(fields: readonly FieldDef[]) {
  const grupos: { titulo?: string; fields: FieldDef[] }[] = [];
  for (const field of fields) {
    const ultimo = grupos.at(-1);
    if (ultimo && ultimo.titulo === field.section) ultimo.fields.push(field);
    else grupos.push({ titulo: field.section, fields: [field] });
  }
  return grupos;
}

function toFormData(fields: readonly FieldDef[], values: FormValues) {
  const data = new FormData();
  for (const field of fields) {
    if (field.type === "image" || field.type === "audio") continue;
    if (field.type === "point") {
      data.set(field.latitude, values[field.latitude] ?? "");
      data.set(field.longitude, values[field.longitude] ?? "");
      continue;
    }
    const value = values[field.name] ?? "";
    if (field.type === "boolean") {
      if (value === "on" || value === "true") data.set(field.name, "on");
      continue;
    }
    data.set(field.name, value);
  }
  return data;
}
