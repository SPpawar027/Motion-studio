import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Lightweight standalone audio preview player for auditioning SFX library items
 * and freshly recorded/uploaded takes inside the Audio panel.
 */
export function useAudioPlayback() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const stopPreview = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingId(null);
  }, []);

  const togglePreview = useCallback(
    (id: string, src: string, volume = 0.85) => {
      if (playingId === id && audioRef.current) {
        stopPreview();
        return;
      }

      stopPreview();
      const audio = new Audio(src);
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.onended = () => {
        setPlayingId(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setPlayingId(null);
        audioRef.current = null;
      };
      audioRef.current = audio;
      setPlayingId(id);
      audio.play().catch(() => {
        setPlayingId(null);
        audioRef.current = null;
      });
    },
    [playingId, stopPreview],
  );

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return {
    playingId,
    togglePreview,
    stopPreview,
  };
}
