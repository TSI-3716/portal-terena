"use client";

import { useState, type ChangeEvent } from "react";
import { AudioPlayer } from "@/components/audio-player";
import { avisarResultado } from "@/components/aviso";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { validateAudioFile } from "@/lib/storage";

export function AudioField({
  name = "audio",
  currentUrl,
}: {
  name?: string;
  currentUrl?: string | null;
}) {
  const [preview, setPreview] = useState(currentUrl ?? "");
  const [novo, setNovo] = useState(false);

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) {
      setNovo(false);
      setPreview(currentUrl ?? "");
      return;
    }

    const error = validateAudioFile(file);
    if (error) {
      input.value = "";
      setNovo(false);
      setPreview(currentUrl ?? "");
      avisarResultado(error);
      return;
    }

    setPreview((current) => {
      if (current.startsWith("blob:")) URL.revokeObjectURL(current);
      return URL.createObjectURL(file);
    });
    setNovo(true);
  }

  return (
    <Field>
      <FieldLabel htmlFor={name}>Audiodescrição</FieldLabel>
      {preview ? <AudioPlayer src={preview} label="Prévia da audiodescrição" /> : null}
      <Input id={name} name={name} type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm" onChange={onChange} />
      <FieldDescription>Opcional. MP3, M4A, WAV, OGG ou WebM, até 8 MB.</FieldDescription>
      {currentUrl && !novo ? (
        <label className="flex items-center gap-2 text-sm">
          <Checkbox name={`${name}_remover`} value="on" />
          Remover audiodescrição
        </label>
      ) : null}
    </Field>
  );
}
