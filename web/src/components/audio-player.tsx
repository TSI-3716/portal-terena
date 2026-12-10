"use client";

import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";

/** Player de áudio, sem rótulo nem fundo. */
export function AudioPlayer({
  src,
  label = "Audiodescrição",
}: {
  src?: string | null;
  label?: string;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  if (!src) return null;

  const progresso = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setPlaying(false);
      }
    } else {
      audio.pause();
    }
  }

  function seek(value: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setTime(value);
  }

  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        className="sr-only"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onDurationChange={(event) => setDuration(event.currentTarget.duration)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pausar ${label}` : `Reproduzir ${label}`}
        className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-green2 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
      >
        {playing ? (
          <Pause className="size-3.5 fill-current" />
        ) : (
          <Play className="size-3.5 translate-x-px fill-current" />
        )}
      </button>
      <input
        type="range"
        className="audio-range min-w-0 flex-1 cursor-pointer"
        min={0}
        max={duration || 0}
        step={0.1}
        value={duration ? Math.min(time, duration) : 0}
        disabled={!duration}
        aria-label="Posição do áudio"
        style={{ ["--audio-progress" as string]: `${progresso}%` }}
        onChange={(event) => seek(Number(event.target.value))}
      />
    </div>
  );
}
