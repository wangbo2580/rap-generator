"use client";

import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { useEffect, useRef, useState } from "react";

import { trackEvent } from "@/lib/analytics";
import type { SampleTrack } from "@/lib/sample-tracks";

const playerRegistry = new Map<string, HTMLAudioElement>();

export function SamplePlayer({ track, compact = false }: { track: SampleTrack; compact?: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const trackedRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    playerRegistry.set(track.id, audio);
    return () => {
      if (playerRegistry.get(track.id) === audio) playerRegistry.delete(track.id);
    };
  }, [track.id]);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      for (const [id, activeAudio] of playerRegistry) {
        if (id !== track.id) activeAudio.pause();
      }
      try {
        await audio.play();
        if (!trackedRef.current) {
          trackEvent("sample_audio_play", { sample_id: track.id, placement: compact ? "hero" : "showcase" });
          trackedRef.current = true;
        }
      } catch {
        setPlaying(false);
      }
      return;
    }

    audio.pause();
    setPlaying(false);
  }

  function updateProgress() {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    setProgress((audio.currentTime / audio.duration) * 100);
  }

  return (
    <div className={`sample-player${compact ? " compact" : ""}`}>
      <button className="sample-play-button" type="button" onClick={togglePlayback} aria-label={`${playing ? "Pause" : "Play"} ${track.title}`}>
        {playing ? <PauseIcon size={compact ? 17 : 20} weight="fill" aria-hidden="true" /> : <PlayIcon size={compact ? 17 : 20} weight="fill" aria-hidden="true" />}
      </button>
      <div className="sample-player-copy">
        <div className="sample-player-meta"><strong>{track.title}</strong><span>{compact ? "Play sample" : track.style}</span></div>
        <div className="sample-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      </div>
      <audio
        ref={audioRef}
        src={track.src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={updateProgress}
        onEnded={() => { setPlaying(false); setProgress(0); }}
      />
    </div>
  );
}
