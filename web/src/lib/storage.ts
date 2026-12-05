import type { SupabaseClient } from "@supabase/supabase-js";
import { StorageUploadError } from "@/lib/db-error";

export const ASSETS_BUCKET = "assets";
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MANAGED_IMAGE_PATH =
  /^[a-z0-9-]+\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(webp|jpe?g|png)$/i;

export function getPublicAssetUrl(
  path: string,
  bucket = ASSETS_BUCKET,
) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!base) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL não está definida.");
  }

  const cleaned = path.replace(/^\/+/, "");
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${cleaned}`;
}

/**
 * Resolve o valor da coluna "imagem" para uma URL exibível:
 * - URL completa (http/https) é usada como está;
 * - caminho começando com "/" aponta para web/public (imagens do protótipo);
 * - qualquer outro valor é um caminho dentro do bucket "assets".
 */
export function resolveImageUrl(value: string | null | undefined) {
  const path = value?.trim();
  if (!path) return undefined;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
    return path;
  }
  return getPublicAssetUrl(path);
}

export function readUploadedFile(formData: FormData, field: string) {
  const value = formData.get(field);
  if (!(value instanceof File) || value.size === 0) return null;
  return value;
}

export function readImageFile(formData: FormData, field = "imagem") {
  return readUploadedFile(formData, field);
}

export function validateImageFile(file: File) {
  if (!IMAGE_TYPES.has(file.type)) {
    return "Envie uma imagem JPG, PNG ou WebP.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "A imagem otimizada passou de 2 MB. Escolha outra foto.";
  }

  return null;
}

export async function uploadImage(
  supabase: SupabaseClient,
  folder: string,
  file: File,
) {
  if (!/^[a-z0-9-]+$/.test(folder)) {
    throw new Error("Pasta de upload inválida.");
  }

  const extension =
    file.type === "image/webp" ? "webp" : file.type === "image/png" ? "png" : "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(ASSETS_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new StorageUploadError(error);
  }

  return path;
}

export async function removeImage(supabase: SupabaseClient, path: string) {
  const cleaned = path.replace(/^\/+/, "");
  if (!MANAGED_IMAGE_PATH.test(cleaned)) return;

  await supabase.storage.from(ASSETS_BUCKET).remove([cleaned]);
}

export const MAX_AUDIO_BYTES = 8 * 1024 * 1024;

const AUDIO_EXTENSIONS: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/webm": "webm",
};

const AUDIO_BY_EXTENSION = new Set(Object.values(AUDIO_EXTENSIONS));

const MANAGED_AUDIO_PATH =
  /^[a-z0-9-]+\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(mp3|m4a|wav|ogg|webm)$/i;

/** Extensão aceita a partir do tipo ou, quando o navegador não informa o tipo, do nome. */
export function audioExtension(file: File) {
  const fromType = AUDIO_EXTENSIONS[file.type];
  if (fromType) return fromType;
  const fromName = file.name.split(".").pop()?.toLowerCase() ?? "";
  return AUDIO_BY_EXTENSION.has(fromName) ? fromName : null;
}

export function validateAudioFile(file: File) {
  if (!audioExtension(file)) {
    return "Envie um áudio MP3, M4A, WAV, OGG ou WebM.";
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return "O áudio passou de 8 MB. Envie um arquivo menor.";
  }
  return null;
}

export async function uploadAudio(supabase: SupabaseClient, folder: string, file: File) {
  if (!/^[a-z0-9-]+$/.test(folder)) {
    throw new Error("Pasta de upload inválida.");
  }

  const extension = audioExtension(file);
  if (!extension) throw new Error("Envie um áudio MP3, M4A, WAV, OGG ou WebM.");

  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const contentType =
    file.type ||
    (extension === "mp3" ? "audio/mpeg" : extension === "m4a" ? "audio/mp4" : `audio/${extension}`);
  const { error } = await supabase.storage.from(ASSETS_BUCKET).upload(path, file, {
    contentType,
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) throw new StorageUploadError(error, "áudio");
  return path;
}

export async function removeAudio(supabase: SupabaseClient, path: string) {
  const cleaned = path.replace(/^\/+/, "");
  if (!MANAGED_AUDIO_PATH.test(cleaned)) return;
  await supabase.storage.from(ASSETS_BUCKET).remove([cleaned]);
}
