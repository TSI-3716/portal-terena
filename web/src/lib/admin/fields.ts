/**
 * Descrição serializável dos campos de um cadastro. Este arquivo não importa
 * nada do servidor, porque as definições também vão para o formulário (cliente).
 */

export type Option = { value: string; label: string };

type FieldBase = {
  name: string;
  label: string;
  required?: boolean;
  maxLength?: number;
  description?: string;
  placeholder?: string;
  /** Ocupa a largura toda no formulário. */
  wide?: boolean;
  /** Agrupa o campo num bloco com título. Campos seguidos com o mesmo título ficam juntos. */
  section?: string;
};

export type FieldDef =
  | (FieldBase & {
      type: "text" | "email" | "tel" | "url" | "textarea" | "date" | "datetime" | "money" | "image" | "audio";
    })
  | (FieldBase & { type: "boolean"; defaultValue?: boolean })
  | (FieldBase & { type: "select"; options: readonly Option[] })
  | (FieldBase & {
      type: "reference";
      table: string;
      valueColumn: string;
      labelColumn: string;
    })
  | (FieldBase & { type: "point"; latitude: string; longitude: string });

export type FormValues = Record<string, string>;

export type ResourceFormState = {
  error: string;
  fieldErrors: Record<string, string>;
  values: FormValues;
  attempt: number;
} | null;

/** Converte um valor vindo do banco para o texto exibido no campo. */
export function toFormValue(field: FieldDef, value: unknown): string {
  if (value === null || value === undefined) return "";
  if (field.type === "boolean") return value ? "on" : "";
  if (field.type === "date") return String(value).slice(0, 10);
  if (field.type === "datetime") return String(value).slice(0, 16);
  if (field.type === "money") return String(value).replace(".", ",");
  return String(value);
}

function textoCoordenada(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "string" && value.trim()) return value.trim();
  return "";
}

/** Valores iniciais do formulário, inclusive latitude e longitude de um ponto. */
export function valoresIniciais(
  fields: readonly FieldDef[],
  row: Record<string, unknown>,
): FormValues {
  const values: FormValues = {};
  for (const field of fields) {
    if (field.type === "image" || field.type === "audio") continue;
    if (field.type === "point") {
      values[field.latitude] = textoCoordenada(row[field.latitude]);
      values[field.longitude] = textoCoordenada(row[field.longitude]);
      continue;
    }
    values[field.name] = toFormValue(field, row[field.name]);
  }
  return values;
}
