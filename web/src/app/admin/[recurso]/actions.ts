"use server";

import { revalidatePath } from "next/cache";
import { revalidateConteudoPublico } from "@/lib/cache-publico";
import { redirect } from "next/navigation";
import type { ResourceFormState } from "@/lib/admin/fields";
import { parseFormData } from "@/lib/admin/parse";
import { getResource } from "@/lib/admin/resources";
import { requireUser } from "@/lib/auth";
import { dbErrorCode, describeDbError } from "@/lib/db-error";
import { listGaleria, readGaleriaFiles, removerArquivos, salvarGaleria } from "@/lib/galeria";
import { registrarErroDb } from "@/lib/log-erro";
import {
  readImageFile,
  readUploadedFile,
  removeAudio,
  removeImage,
  uploadAudio,
  uploadImage,
  validateAudioFile,
  validateImageFile,
} from "@/lib/storage";

export async function salvarRegistro(
  slug: string,
  id: number | null,
  prev: ResourceFormState,
  formData: FormData,
): Promise<ResourceFormState> {
  const resource = getResource(slug);
  const attempt = (prev?.attempt ?? 0) + 1;
  if (!resource) {
    return { error: "Cadastro inválido.", fieldErrors: {}, values: {}, attempt };
  }

  const { supabase, user } = await requireUser();
  const { data, errors, values } = parseFormData(resource.fields, formData);

  const imageField = resource.fields.find((field) => field.type === "image");
  const file = imageField ? readImageFile(formData, imageField.name) : null;
  if (imageField && file) {
    const imageError = validateImageFile(file);
    if (imageError) errors[imageField.name] = imageError;
  }
  if (resource.validate && Object.keys(errors).length === 0) {
    Object.assign(errors, resource.validate(data));
  }
  const audioField = resource.fields.find((field) => field.type === "audio");
  const audioFile = audioField ? readUploadedFile(formData, audioField.name) : null;
  if (audioField && audioFile) {
    const audioError = validateAudioFile(audioFile);
    if (audioError) errors[audioField.name] = audioError;
  }
  const removerAudio = Boolean(
    audioField && !audioFile && formData.get(`${audioField.name}_remover`) === "on",
  );
  const galeria = resource.galeria ? readGaleriaFiles(formData) : { error: null, files: [] };
  if (galeria.error) errors.galeria = galeria.error;

  if (Object.keys(errors).length > 0) {
    return { error: "Verifique os campos destacados.", fieldErrors: errors, values, attempt };
  }

  let uploaded: string | null = null;
  let uploadedAudio: string | null = null;
  let savedId: number;

  try {
    let payload = resource.prepare
      ? await resource.prepare({ supabase, user, data, isNew: id === null })
      : data;

    if (imageField && file) {
      uploaded = await uploadImage(supabase, resource.imageFolder ?? slug, file);
      payload = { ...payload, [imageField.name]: uploaded };
    }
    if (audioField && audioFile) {
      uploadedAudio = await uploadAudio(
        supabase,
        resource.audioFolder ?? `${resource.imageFolder ?? slug}-audio`,
        audioFile,
      );
      payload = { ...payload, [audioField.name]: uploadedAudio };
    } else if (audioField && removerAudio) {
      payload = { ...payload, [audioField.name]: null };
    }

    if (id !== null) {
      const { data: current, error: currentError } = await supabase
        .from(resource.table)
        .select("*")
        .eq(resource.idColumn, id)
        .maybeSingle();
      if (currentError || !current) throw new Error("Registro não encontrado.");

      const { error } = await supabase
        .from(resource.table)
        .update(payload)
        .eq(resource.idColumn, id);
      if (error) throw error;

      const previousImage = imageField ? current[imageField.name] : null;
      if (uploaded && typeof previousImage === "string" && previousImage !== uploaded) {
        await removeImage(supabase, previousImage);
      }
      const previousAudio = audioField ? current[audioField.name] : null;
      if (
        (uploadedAudio || removerAudio) &&
        typeof previousAudio === "string" &&
        previousAudio !== uploadedAudio
      ) {
        await removeAudio(supabase, previousAudio);
      }
      savedId = id;
    } else {
      const { data: inserted, error } = await supabase
        .from(resource.table)
        .insert(payload)
        .select(resource.idColumn)
        .single();
      if (error) throw error;
      savedId = (inserted as unknown as Record<string, number>)[resource.idColumn];
    }

    if (resource.galeria) {
      await salvarGaleria(supabase, resource.galeria, savedId, formData, galeria.files);
    }
  } catch (error) {
    if (uploaded) await removeImage(supabase, uploaded);
    if (uploadedAudio) await removeAudio(supabase, uploadedAudio);
    await registrarErroDb(`salvar ${resource.table}${id !== null ? ` #${id}` : ""}`, error, {
      tabela: resource.table,
      registroId: id,
    });
    return { error: describeDbError(error), fieldErrors: {}, values, attempt };
  }

  revalidateConteudoPublico();
  revalidatePath("/", "layout");
  redirect(`/admin/${slug}?ok=salvo`);
}

export async function excluirRegistro(slug: string, id: number) {
  const resource = getResource(slug);
  if (!resource) redirect("/admin");

  const { supabase } = await requireUser();
  const imageField = resource.fields.find((field) => field.type === "image");

  const [{ data: current }, imagens] = await Promise.all([
    supabase.from(resource.table).select("*").eq(resource.idColumn, id).maybeSingle(),
    resource.galeria ? listGaleria(resource.galeria, id, supabase) : Promise.resolve([]),
  ]);

  // .select() devolve as linhas apagadas: sem linha, nada foi excluído (ex.: RLS
  // barrou em silêncio). Antes isso era tratado como sucesso e o registro
  // "voltava" nas listas (itens 06 e 12 do relatório).
  const { data: apagados, error } = await supabase
    .from(resource.table)
    .delete()
    .eq(resource.idColumn, id)
    .select(resource.idColumn);

  if (error || !apagados?.length) {
    await registrarErroDb(
      `excluir ${resource.table} #${id}`,
      error ?? new Error("Nenhuma linha excluída (permissão ou registro inexistente)."),
      { tabela: resource.table, registroId: id },
    );
    const motivo = error && dbErrorCode(error) === "23503" ? "em-uso" : "falha";
    redirect(`/admin/${slug}/${id}?erro=${motivo}`);
  }

  const image = imageField && current ? current[imageField.name] : null;
  if (typeof image === "string") await removeImage(supabase, image);
  const audioField = resource.fields.find((field) => field.type === "audio");
  const audio = audioField && current ? current[audioField.name] : null;
  if (typeof audio === "string") await removeAudio(supabase, audio);
  await removerArquivos(supabase, imagens);

  revalidateConteudoPublico();
  revalidatePath("/", "layout");
  redirect(`/admin/${slug}?ok=excluido`);
}
