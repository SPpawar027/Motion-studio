import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PlayerRef } from '@remotion/player';
import type { VideoSceneDefinition } from '../types/video';
import { clamp } from '../utils/animation';
import { STUDIO_FPS } from '../utils/canvasTheme';

export interface SceneOffset {
  index: number;
  startTime: number;
  endTime: number;
  duration: number;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
}

export interface UsePlaybackOptions {
  videoId: string;
  scenes: VideoSceneDefinition[];
  initialSceneIndex?: number;
  onSceneIndexChange?: (index: number) => void;
}

export interface PlaybackController {
  isPlaying: boolean;
  currentFrame: number;
  totalFrames: number;
  fps: number;
  sceneIndex: number;
  sceneTime: number;
  sceneProgress: number;
  globalTime: number;
  totalDuration: number;
  globalProgress: number;
  activeScene: VideoSceneDefinition;
  sceneOffsets: SceneOffset[];
  initialFrame: number;
  setPlayerRef: (instance: PlayerRef | null) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  restart: (autoPlay?: boolean) => void;
  replayScene: (autoPlay?: boolean) => void;
  selectScene: (index: number, autoPlay?: boolean) => void;
  prevScene: () => void;
  nextScene: () => void;
  seekGlobal: (seconds: number) => void;
  seekFrame: (frame: number) => void;
}

function resolveSceneFromFrame(
  frame: number,
  offsets: SceneOffset[],
): { sceneIndex: number; sceneFrame: number } {
  if (offsets.length === 0) {
    return { sceneIndex: 0, sceneFrame: 0 };
  }

  const clamped = Math.max(0, frame);
  for (let i = 0; i < offsets.length; i++) {
    const offset = offsets[i];
    if (clamped < offset.endFrame || i === offsets.length - 1) {
      return {
        sceneIndex: i,
        sceneFrame: clamp(
          clamped - offset.startFrame,
          0,
          Math.max(0, offset.durationInFrames - 1),
        ),
      };
    }
  }

  const last = offsets[offsets.length - 1];
  return {
    sceneIndex: last.index,
    sceneFrame: Math.max(0, last.durationInFrames - 1),
  };
}

export function usePlayback({
  videoId,
  scenes,
  initialSceneIndex = 0,
  onSceneIndexChange,
}: UsePlaybackOptions): PlaybackController {
  const fps = STUDIO_FPS;

  const sceneOffsets = useMemo<SceneOffset[]>(() => {
    return scenes.reduce<SceneOffset[]>((acc, scene, index) => {
      const startTime = index === 0 ? 0 : acc[index - 1].endTime;
      const endTime = startTime + scene.duration;
      const startFrame = index === 0 ? 0 : acc[index - 1].endFrame;
      const durationInFrames = Math.max(1, Math.round(scene.duration * fps));
      const endFrame = startFrame + durationInFrames;

      acc.push({
        index,
        startTime,
        endTime,
        duration: scene.duration,
        startFrame,
        endFrame,
        durationInFrames,
      });
      return acc;
    }, []);
  }, [scenes, fps]);

  const totalDuration = useMemo(
    () =>
      sceneOffsets.length > 0
        ? sceneOffsets[sceneOffsets.length - 1].endTime
        : 0,
    [sceneOffsets],
  );

  const totalFrames = useMemo(
    () =>
      sceneOffsets.length > 0
        ? sceneOffsets[sceneOffsets.length - 1].endFrame
        : 1,
    [sceneOffsets],
  );

  const safeInitialIndex = clamp(
    initialSceneIndex,
    0,
    Math.max(0, scenes.length - 1),
  );
  const initialFrame = sceneOffsets[safeInitialIndex]?.startFrame ?? 0;

  const [player, setPlayer] = useState<PlayerRef | null>(null);
  const [currentFrame, setCurrentFrame] = useState<number>(initialFrame);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const playerRef = useRef<PlayerRef | null>(null);
  const lastReportedSceneRef = useRef<number>(safeInitialIndex);
  const prevVideoIdRef = useRef<string>(videoId);

  const setPlayerRef = useCallback((instance: PlayerRef | null) => {
    playerRef.current = instance;
    setPlayer(instance);
  }, []);

  // Reset frame state when switching videos
  useEffect(() => {
    if (prevVideoIdRef.current !== videoId) {
      prevVideoIdRef.current = videoId;
      const nextFrame = sceneOffsets[safeInitialIndex]?.startFrame ?? 0;
      setCurrentFrame(nextFrame);
      setIsPlaying(false);
    }
  }, [videoId, sceneOffsets, safeInitialIndex]);

  // Attach Remotion Player listeners
  useEffect(() => {
    if (!player) return;

    const handleFrameUpdate = ({ detail }: { detail: { frame: number } }) => {
      setCurrentFrame(detail.frame);
    };
    const handleSeeked = ({ detail }: { detail: { frame: number } }) => {
      setCurrentFrame(detail.frame);
    };
    const handlePlay = () => {
      setIsPlaying(true);
    };
    const handlePause = () => {
      setIsPlaying(false);
    };
    const handleEnded = () => {
      setIsPlaying(false);
    };

    player.addEventListener('frameupdate', handleFrameUpdate);
    player.addEventListener('seeked', handleSeeked);
    player.addEventListener('play', handlePlay);
    player.addEventListener('pause', handlePause);
    player.addEventListener('ended', handleEnded);

    return () => {
      player.removeEventListener('frameupdate', handleFrameUpdate);
      player.removeEventListener('seeked', handleSeeked);
      player.removeEventListener('play', handlePlay);
      player.removeEventListener('pause', handlePause);
      player.removeEventListener('ended', handleEnded);
    };
  }, [player]);

  const { sceneIndex, sceneFrame } = useMemo(
    () => resolveSceneFromFrame(currentFrame, sceneOffsets),
    [currentFrame, sceneOffsets],
  );

  useEffect(() => {
    if (sceneIndex !== lastReportedSceneRef.current) {
      lastReportedSceneRef.current = sceneIndex;
      onSceneIndexChange?.(sceneIndex);
    }
  }, [sceneIndex, onSceneIndexChange]);

  const seekFrame = useCallback(
    (frame: number) => {
      const clamped = clamp(Math.round(frame), 0, Math.max(0, totalFrames - 1));
      setCurrentFrame(clamped);
      playerRef.current?.seekTo(clamped);
    },
    [totalFrames],
  );

  const seekGlobal = useCallback(
    (seconds: number) => {
      const clampedSec = clamp(seconds, 0, totalDuration);
      seekFrame(Math.round(clampedSec * fps));
    },
    [fps, seekFrame, totalDuration],
  );

  const play = useCallback(() => {
    if (!playerRef.current) return;
    const current = playerRef.current.getCurrentFrame();
    if (current >= totalFrames - 1) {
      playerRef.current.seekTo(0);
      setCurrentFrame(0);
    }
    playerRef.current.play();
  }, [totalFrames]);

  const pause = useCallback(() => {
    playerRef.current?.pause();
  }, []);

  const togglePlay = useCallback(() => {
    if (!playerRef.current) return;
    if (playerRef.current.isPlaying()) {
      pause();
    } else {
      play();
    }
  }, [pause, play]);

  const restart = useCallback(
    (autoPlay = true) => {
      seekFrame(0);
      if (autoPlay) {
        playerRef.current?.play();
      } else {
        playerRef.current?.pause();
      }
    },
    [seekFrame],
  );

  const replayScene = useCallback(
    (autoPlay = true) => {
      const offset = sceneOffsets[sceneIndex];
      if (!offset) return;
      seekFrame(offset.startFrame);
      if (autoPlay) {
        playerRef.current?.play();
      } else {
        playerRef.current?.pause();
      }
    },
    [sceneIndex, sceneOffsets, seekFrame],
  );

  const selectScene = useCallback(
    (index: number, autoPlay?: boolean) => {
      const clampedIndex = clamp(index, 0, Math.max(0, scenes.length - 1));
      const offset = sceneOffsets[clampedIndex];
      if (!offset) return;
      seekFrame(offset.startFrame);
      if (autoPlay === true) {
        playerRef.current?.play();
      } else if (autoPlay === false) {
        playerRef.current?.pause();
      }
    },
    [scenes.length, sceneOffsets, seekFrame],
  );

  const prevScene = useCallback(() => {
    selectScene(Math.max(0, sceneIndex - 1));
  }, [sceneIndex, selectScene]);

  const nextScene = useCallback(() => {
    selectScene(Math.min(scenes.length - 1, sceneIndex + 1));
  }, [sceneIndex, scenes.length, selectScene]);

  const activeScene = scenes[sceneIndex] ?? scenes[0];
  const activeOffset = sceneOffsets[sceneIndex];
  const sceneTime = sceneFrame / fps;
  const sceneProgress =
    activeOffset && activeOffset.durationInFrames > 1
      ? clamp(sceneFrame / (activeOffset.durationInFrames - 1), 0, 1)
      : 0;
  const globalTime = currentFrame / fps;
  const globalProgress =
    totalFrames > 1 ? clamp(currentFrame / (totalFrames - 1), 0, 1) : 0;

  return {
    isPlaying,
    currentFrame,
    totalFrames,
    fps,
    sceneIndex,
    sceneTime,
    sceneProgress,
    globalTime,
    totalDuration,
    globalProgress,
    activeScene,
    sceneOffsets,
    initialFrame,
    setPlayerRef,
    play,
    pause,
    togglePlay,
    restart,
    replayScene,
    selectScene,
    prevScene,
    nextScene,
    seekGlobal,
    seekFrame,
  };
}
