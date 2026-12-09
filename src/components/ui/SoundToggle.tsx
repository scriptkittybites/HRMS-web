"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";

const STORAGE_KEY = "daffodil-sound";
const SOUND_EVENT = "daffodil-sound-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SOUND_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SOUND_EVENT, callback);
  };
}

function getSnapshot(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== "muted";
}

function getServerSnapshot(): boolean {
  return true;
}

export function SoundToggle() {
  const soundOn = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggleSound() {
    const next = soundOn ? "muted" : "on";
    localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event(SOUND_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggleSound}
      title={soundOn ? "Mute ambient audio cues" : "Enable ambient audio cues"}
      aria-label={soundOn ? "Mute sound" : "Enable sound"}
      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-border bg-surface/85 hover:border-gold/60 text-xs font-mono uppercase tracking-[0.16em] text-muted hover:text-ink transition-colors cursor-pointer"
    >
      {soundOn ? (
        <>
          <Volume2 className="w-4 h-4 text-gold" />
          <span className="hidden sm:inline">Sound</span>
        </>
      ) : (
        <>
          <VolumeX className="w-4 h-4 text-muted" />
          <span className="hidden sm:inline">Muted</span>
        </>
      )}
    </button>
  );
}
