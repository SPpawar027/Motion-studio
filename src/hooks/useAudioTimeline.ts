import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BALANCED_TRACK_DEFAULTS,
  buildPresetSfxClips,
  buildPresetVoiceoverClips,
  decodeAudioAndExtractPeaks,
  DEFAULT_DUCKING_SETTINGS,
  DEFAULT_MASTER_MIXER,
  getClipPlayableDuration,
  resolveEffectiveScenes,
} from '../services/audio/audioProcessing';
import {
  analyzeVoiceAudioBuffer,
  decodeAudioSource,
  processVoiceoverAudioBuffer,
  remapTimeThroughSegmentMap,
} from '../services/audio/voiceEnhancement';
import {
  deleteAudioAsset,
  getAudioAssetsForVideo,
  loadVideoAudioProject,
  saveAudioAsset,
  saveVideoAudioProject,
} from '../services/audio/audioStorage';
import {
  BUILTIN_MUSIC_LIBRARY,
  BUILTIN_MUSIC_TRACK,
  getSfxById,
} from '../services/audio/sfxCatalog';
import type {
  AudioAssetRecord,
  AudioDuckingSettings,
  AudioTrackId,
  AudioTrackSettings,
  BackgroundMusicClip,
  MasterMixerSettings,
  SoundEffectClip,
  VideoAudioProject,
  VoiceEnhancementSettings,
  VoiceoverClip,
} from '../types/audio';
import type { VideoDefinition, VideoSceneDefinition } from '../types/video';

const MAX_HISTORY = 40;

function createDefaultProject(video: VideoDefinition): VideoAudioProject {
  return {
    videoId: video.id,
    master: { ...DEFAULT_MASTER_MIXER },
    ducking: { ...DEFAULT_DUCKING_SETTINGS },
    tracks: {
      voiceover: {
        volume: BALANCED_TRACK_DEFAULTS.voiceover,
        muted: false,
        solo: false,
        visible: true,
      },
      sfx: {
        volume: BALANCED_TRACK_DEFAULTS.sfx,
        muted: false,
        solo: false,
        visible: true,
      },
      music: {
        volume: BALANCED_TRACK_DEFAULTS.music,
        muted: false,
        solo: false,
        visible: true,
      },
    },
    voiceoverClips: buildPresetVoiceoverClips(video.id, video.presetVoiceover),
    sfxClips: buildPresetSfxClips(
      video.id,
      video.scenes,
      video.presetSfx ?? [],
    ),
    musicClip: null,
    musicEnabled: false,
    sceneDurationOverrides: {},
    presetSeeded: true,
    presetRevision: video.presetRevision ?? 1,
  };
}

export interface SelectedAudioClipRef {
  track: AudioTrackId;
  clipId: string;
}

export function useAudioTimeline(video: VideoDefinition) {
  const [project, setProject] = useState<VideoAudioProject>(() =>
    createDefaultProject(video),
  );
  const [assets, setAssets] = useState<Record<string, AudioAssetRecord>>({});
  const [assetUrls, setAssetUrls] = useState<Record<string, string>>({});
  const [loadedVideoId, setLoadedVideoId] = useState<string>('');
  const isLoaded = loadedVideoId === video.id;
  const [selectedClip, setSelectedClip] = useState<SelectedAudioClipRef | null>(
    null,
  );
  const [snapToScenes, setSnapToScenes] = useState<boolean>(true);

  const [undoStack, setUndoStack] = useState<VideoAudioProject[]>([]);
  const [redoStack, setRedoStack] = useState<VideoAudioProject[]>([]);

  const assetUrlsRef = useRef<Record<string, string>>({});
  const activeVideoRef = useRef<VideoDefinition>(video);
  useEffect(() => {
    activeVideoRef.current = video;
  }, [video]);

  const revokeAllUrls = useCallback((urls: Record<string, string>) => {
    for (const url of Object.values(urls)) {
      URL.revokeObjectURL(url);
    }
  }, []);

  // Load persisted project + IndexedDB assets whenever active video changes
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      loadVideoAudioProject(video.id),
      getAudioAssetsForVideo(video.id),
    ])
      .then(([savedProject, savedAssets]) => {
        if (cancelled) return;

        const assetMap: Record<string, AudioAssetRecord> = {};
        const urlMap: Record<string, string> = {};
        for (const record of savedAssets) {
          assetMap[record.id] = record;
          urlMap[record.id] = URL.createObjectURL(record.blob);
        }

        revokeAllUrls(assetUrlsRef.current);
        assetUrlsRef.current = urlMap;
        setAssets(assetMap);
        setAssetUrls(urlMap);
        setUndoStack([]);
        setRedoStack([]);
        setSelectedClip(null);

        if (savedProject) {
          const targetRevision = video.presetRevision ?? 1;
          if ((savedProject.presetRevision ?? 1) < targetRevision) {
            const migrated: VideoAudioProject = {
              ...savedProject,
              master: savedProject.master ?? { ...DEFAULT_MASTER_MIXER },
              ducking: savedProject.ducking ?? { ...DEFAULT_DUCKING_SETTINGS },
              tracks: {
                voiceover: {
                  ...savedProject.tracks.voiceover,
                  volume: BALANCED_TRACK_DEFAULTS.voiceover,
                  solo: false,
                },
                sfx: {
                  ...savedProject.tracks.sfx,
                  volume: BALANCED_TRACK_DEFAULTS.sfx,
                  solo: false,
                },
                music: {
                  ...savedProject.tracks.music,
                  volume: BALANCED_TRACK_DEFAULTS.music,
                  solo: false,
                },
              },
              voiceoverClips: video.presetVoiceover
                ? buildPresetVoiceoverClips(video.id, video.presetVoiceover)
                : savedProject.voiceoverClips,
              sfxClips: [
                ...buildPresetSfxClips(
                  video.id,
                  video.scenes,
                  video.presetSfx ?? [],
                ),
                ...savedProject.sfxClips.filter((c) => !c.isPreset),
              ],
              sceneDurationOverrides: {},
              presetSeeded: true,
              presetRevision: targetRevision,
            };
            setProject(migrated);
            saveVideoAudioProject(migrated).catch(() => {});
          } else {
            setProject(savedProject);
          }
        } else {
          const fresh = createDefaultProject(video);
          setProject(fresh);
          saveVideoAudioProject(fresh).catch(() => {});
        }
        setLoadedVideoId(video.id);
      })
      .catch(() => {
        if (cancelled) return;
        setUndoStack([]);
        setRedoStack([]);
        setSelectedClip(null);
        setProject(createDefaultProject(video));
        setLoadedVideoId(video.id);
      });

    return () => {
      cancelled = true;
    };
  }, [video, revokeAllUrls]);

  // Revoke object URLs on final unmount
  useEffect(() => {
    return () => {
      revokeAllUrls(assetUrlsRef.current);
    };
  }, [revokeAllUrls]);

  const commitProject = useCallback(
    (
      updater: (prev: VideoAudioProject) => VideoAudioProject,
      recordHistory = true,
    ) => {
      setProject((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        if (recordHistory) {
          setUndoStack((hist) => [...hist.slice(-(MAX_HISTORY - 1)), prev]);
          setRedoStack([]);
        }
        saveVideoAudioProject(next).catch(() => {});
        return next;
      });
    },
    [],
  );

  const undo = useCallback(() => {
    setUndoStack((hist) => {
      if (hist.length === 0) return hist;
      const previous = hist[hist.length - 1];
      setProject((current) => {
        setRedoStack((r) => [...r.slice(-(MAX_HISTORY - 1)), current]);
        saveVideoAudioProject(previous).catch(() => {});
        return previous;
      });
      return hist.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setRedoStack((hist) => {
      if (hist.length === 0) return hist;
      const next = hist[hist.length - 1];
      setProject((current) => {
        setUndoStack((u) => [...u.slice(-(MAX_HISTORY - 1)), current]);
        saveVideoAudioProject(next).catch(() => {});
        return next;
      });
      return hist.slice(0, -1);
    });
  }, []);

  const effectiveScenes = useMemo<VideoSceneDefinition[]>(
    () => resolveEffectiveScenes(video.scenes, project.sceneDurationOverrides),
    [video.scenes, project.sceneDurationOverrides],
  );

  const updateTrackSettings = useCallback(
    (trackId: AudioTrackId, patch: Partial<AudioTrackSettings>) => {
      commitProject((prev) => ({
        ...prev,
        tracks: {
          ...prev.tracks,
          [trackId]: {
            ...prev.tracks[trackId],
            ...patch,
          },
        },
      }));
    },
    [commitProject],
  );

  const updateMasterSettings = useCallback(
    (patch: Partial<MasterMixerSettings>) => {
      commitProject((prev) => ({
        ...prev,
        master: {
          ...(prev.master ?? DEFAULT_MASTER_MIXER),
          ...patch,
        },
      }));
    },
    [commitProject],
  );

  const updateDuckingSettings = useCallback(
    (patch: Partial<AudioDuckingSettings>) => {
      commitProject((prev) => ({
        ...prev,
        ducking: {
          ...(prev.ducking ?? DEFAULT_DUCKING_SETTINGS),
          ...patch,
        },
      }));
    },
    [commitProject],
  );

  const toggleTrackSolo = useCallback(
    (trackId: AudioTrackId) => {
      commitProject((prev) => ({
        ...prev,
        tracks: {
          ...prev.tracks,
          [trackId]: {
            ...prev.tracks[trackId],
            solo: !prev.tracks[trackId].solo,
            muted: prev.tracks[trackId].solo ? prev.tracks[trackId].muted : false,
          },
        },
      }));
    },
    [commitProject],
  );

  const resetTrackLevel = useCallback(
    (trackId: AudioTrackId) => {
      commitProject((prev) => ({
        ...prev,
        tracks: {
          ...prev.tracks,
          [trackId]: {
            ...prev.tracks[trackId],
            volume: BALANCED_TRACK_DEFAULTS[trackId],
            muted: false,
            solo: false,
          },
        },
      }));
    },
    [commitProject],
  );

  const resetAllAudioLevels = useCallback(() => {
    commitProject((prev) => ({
      ...prev,
      master: { ...DEFAULT_MASTER_MIXER },
      ducking: { ...DEFAULT_DUCKING_SETTINGS },
      tracks: {
        voiceover: {
          ...prev.tracks.voiceover,
          volume: BALANCED_TRACK_DEFAULTS.voiceover,
          muted: false,
          solo: false,
        },
        sfx: {
          ...prev.tracks.sfx,
          volume: BALANCED_TRACK_DEFAULTS.sfx,
          muted: false,
          solo: false,
        },
        music: {
          ...prev.tracks.music,
          volume: BALANCED_TRACK_DEFAULTS.music,
          muted: false,
          solo: false,
        },
      },
      voiceoverClips: prev.voiceoverClips.map((c) => ({
        ...c,
        volume: 1,
        muted: false,
      })),
      sfxClips: prev.sfxClips.map((c) => ({
        ...c,
        muted: false,
      })),
      musicClip: prev.musicClip
        ? { ...prev.musicClip, volume: 0.35, muted: false }
        : null,
    }));
  }, [commitProject]);

  const registerBlobAsset = useCallback(
    async (params: {
      kind: 'voiceover' | 'music';
      name: string;
      blob: Blob;
      mimeType: string;
      durationSeconds?: number;
      waveformPeaks?: number[];
    }): Promise<AudioAssetRecord> => {
      let durationSeconds = params.durationSeconds;
      let waveformPeaks = params.waveformPeaks;

      if (durationSeconds === undefined || waveformPeaks === undefined) {
        const meta = await decodeAudioAndExtractPeaks(params.blob, 140);
        durationSeconds = meta.durationSeconds;
        waveformPeaks = meta.waveformPeaks;
      }

      const id = `asset-${crypto.randomUUID()}`;
      const record: AudioAssetRecord = {
        id,
        videoId: activeVideoRef.current.id,
        kind: params.kind,
        name: params.name,
        mimeType: params.mimeType || params.blob.type || 'audio/webm',
        sizeBytes: params.blob.size,
        durationSeconds,
        waveformPeaks,
        blob: params.blob,
        createdAt: Date.now(),
      };

      await saveAudioAsset(record);
      const url = URL.createObjectURL(params.blob);
      assetUrlsRef.current = { ...assetUrlsRef.current, [id]: url };
      setAssets((prev) => ({ ...prev, [id]: record }));
      setAssetUrls((prev) => ({ ...prev, [id]: url }));

      return record;
    },
    [],
  );

  const cleanupUnusedAsset = useCallback(
    (assetId: string, nextProject: VideoAudioProject) => {
      const usedByVoice = nextProject.voiceoverClips.some(
        (c) => c.assetId === assetId,
      );
      const usedByMusic = nextProject.musicClip?.assetId === assetId;
      if (usedByVoice || usedByMusic) return;

      deleteAudioAsset(assetId).catch(() => {});
      const existingUrl = assetUrlsRef.current[assetId];
      if (existingUrl) {
        URL.revokeObjectURL(existingUrl);
        const copy = { ...assetUrlsRef.current };
        delete copy[assetId];
        assetUrlsRef.current = copy;
        setAssetUrls(copy);
      }
      setAssets((prev) => {
        const copy = { ...prev };
        delete copy[assetId];
        return copy;
      });
    },
    [],
  );

  // Voiceover operations
  const addVoiceoverClip = useCallback(
    async (params: {
      name: string;
      blob: Blob;
      mimeType: string;
      startTime: number;
      durationSeconds?: number;
      waveformPeaks?: number[];
      sceneId?: string;
    }): Promise<VoiceoverClip> => {
      const asset = await registerBlobAsset({
        kind: 'voiceover',
        name: params.name,
        blob: params.blob,
        mimeType: params.mimeType,
        durationSeconds: params.durationSeconds,
        waveformPeaks: params.waveformPeaks,
      });

      const clip: VoiceoverClip = {
        id: `vo-${crypto.randomUUID()}`,
        assetId: asset.id,
        name: params.name,
        startTime: Math.max(0, Number(params.startTime.toFixed(3))),
        trimStart: 0,
        trimEnd: 0,
        sourceDuration: asset.durationSeconds,
        volume: 1,
        fadeIn: 0.05,
        fadeOut: 0.08,
        sceneId: params.sceneId,
      };

      commitProject((prev) => ({
        ...prev,
        voiceoverClips: [...prev.voiceoverClips, clip],
      }));
      setSelectedClip({ track: 'voiceover', clipId: clip.id });
      return clip;
    },
    [commitProject, registerBlobAsset],
  );

  const replaceVoiceoverClipAudio = useCallback(
    async (
      clipId: string,
      params: { name: string; blob: Blob; mimeType: string },
    ) => {
      const newAsset = await registerBlobAsset({
        kind: 'voiceover',
        name: params.name,
        blob: params.blob,
        mimeType: params.mimeType,
      });

      commitProject((prev) => {
        const oldClip = prev.voiceoverClips.find((c) => c.id === clipId);
        const next: VideoAudioProject = {
          ...prev,
          voiceoverClips: prev.voiceoverClips.map((c) =>
            c.id === clipId
              ? {
                  ...c,
                  assetId: newAsset.id,
                  name: params.name,
                  staticSrc: undefined,
                  waveformPeaks: undefined,
                  isPreset: false,
                  trimStart: 0,
                  trimEnd: 0,
                  sourceDuration: newAsset.durationSeconds,
                }
              : c,
          ),
        };
        if (oldClip) {
          cleanupUnusedAsset(oldClip.assetId, next);
        }
        return next;
      });
    },
    [cleanupUnusedAsset, commitProject, registerBlobAsset],
  );

  const updateVoiceoverClip = useCallback(
    (clipId: string, patch: Partial<VoiceoverClip>, recordHistory = true) => {
      commitProject(
        (prev) => ({
          ...prev,
          voiceoverClips: prev.voiceoverClips.map((c) =>
            c.id === clipId ? { ...c, ...patch } : c,
          ),
        }),
        recordHistory,
      );
    },
    [commitProject],
  );

  const deleteVoiceoverClip = useCallback(
    (clipId: string) => {
      commitProject((prev) => {
        const removed = prev.voiceoverClips.find((c) => c.id === clipId);
        const next: VideoAudioProject = {
          ...prev,
          voiceoverClips: prev.voiceoverClips.filter((c) => c.id !== clipId),
        };
        if (removed) {
          cleanupUnusedAsset(removed.assetId, next);
        }
        return next;
      });
      setSelectedClip((sel) => (sel?.clipId === clipId ? null : sel));
    },
    [cleanupUnusedAsset, commitProject],
  );

  // Sound Effects operations
  const addSfxClip = useCallback(
    (sfxId: string, startTime: number, sceneId?: string) => {
      const def = getSfxById(sfxId);
      if (!def) return;

      const clip: SoundEffectClip = {
        id: `sfx-${crypto.randomUUID()}`,
        sfxId: def.id,
        name: def.name,
        src: def.src,
        sceneId,
        startTime: Math.max(0, Number(startTime.toFixed(3))),
        trimStart: 0,
        trimEnd: 0,
        sourceDuration: def.durationSeconds,
        volume: 0.72,
        fadeIn: 0.01,
        fadeOut: 0.03,
        isPreset: false,
      };

      commitProject((prev) => ({
        ...prev,
        sfxClips: [...prev.sfxClips, clip],
      }));
      setSelectedClip({ track: 'sfx', clipId: clip.id });
    },
    [commitProject],
  );

  const updateSfxClip = useCallback(
    (clipId: string, patch: Partial<SoundEffectClip>, recordHistory = true) => {
      commitProject(
        (prev) => ({
          ...prev,
          sfxClips: prev.sfxClips.map((c) =>
            c.id === clipId ? { ...c, ...patch } : c,
          ),
        }),
        recordHistory,
      );
    },
    [commitProject],
  );

  const deleteSfxClip = useCallback(
    (clipId: string) => {
      commitProject((prev) => ({
        ...prev,
        sfxClips: prev.sfxClips.filter((c) => c.id !== clipId),
      }));
      setSelectedClip((sel) => (sel?.clipId === clipId ? null : sel));
    },
    [commitProject],
  );

  const resetPresetSfx = useCallback(() => {
    commitProject((prev) => {
      const manual = prev.sfxClips.filter((c) => !c.isPreset);
      const presets = buildPresetSfxClips(
        video.id,
        effectiveScenes,
        video.presetSfx ?? [],
      );
      return {
        ...prev,
        sfxClips: [...presets, ...manual],
      };
    });
  }, [commitProject, effectiveScenes, video.id, video.presetSfx]);

  // Background Music operations
  const setMusicFromBlob = useCallback(
    async (params: { name: string; blob: Blob; mimeType: string }) => {
      const asset = await registerBlobAsset({
        kind: 'music',
        name: params.name,
        blob: params.blob,
        mimeType: params.mimeType,
      });

      const clip: BackgroundMusicClip = {
        id: `music-${crypto.randomUUID()}`,
        assetId: asset.id,
        name: params.name,
        startTime: 0,
        trimStart: 0,
        trimEnd: 0,
        sourceDuration: asset.durationSeconds,
        volume: 0.35,
        loop: true,
        fadeIn: 0.6,
        fadeOut: 1.0,
        duckDuringVoiceover: true,
        duckAmount: 0.55,
      };

      commitProject((prev) => {
        const prevAssetId = prev.musicClip?.assetId;
        const next: VideoAudioProject = {
          ...prev,
          musicEnabled: true,
          musicClip: clip,
        };
        if (prevAssetId && prevAssetId !== asset.id) {
          cleanupUnusedAsset(prevAssetId, next);
        }
        return next;
      });
      setSelectedClip({ track: 'music', clipId: clip.id });
    },
    [cleanupUnusedAsset, commitProject, registerBlobAsset],
  );

  const enableBuiltinMusic = useCallback(
    (trackId?: string) => {
      const selected =
        BUILTIN_MUSIC_LIBRARY.find((t) => t.id === trackId) ??
        BUILTIN_MUSIC_TRACK;
      const clip: BackgroundMusicClip = {
        id: `music-${crypto.randomUUID()}`,
        assetId: selected.id,
        staticSrc: selected.src,
        name: selected.name,
        startTime: 0,
        trimStart: 0,
        trimEnd: 0,
        sourceDuration: selected.durationSeconds,
        volume: 0.35,
        loop: true,
        fadeIn: 0.6,
        fadeOut: 1.0,
        duckDuringVoiceover: true,
        duckAmount: 0.55,
      };

    commitProject((prev) => ({
      ...prev,
      musicEnabled: true,
      musicClip: clip,
    }));
    setSelectedClip({ track: 'music', clipId: clip.id });
  }, [commitProject]);

  const updateMusicClip = useCallback(
    (patch: Partial<BackgroundMusicClip>, recordHistory = true) => {
      commitProject((prev) => {
        if (!prev.musicClip) return prev;
        return {
          ...prev,
          musicClip: { ...prev.musicClip, ...patch },
        };
      }, recordHistory);
    },
    [commitProject],
  );

  const setMusicEnabled = useCallback(
    (enabled: boolean) => {
      commitProject((prev) => ({
        ...prev,
        musicEnabled: enabled,
      }));
    },
    [commitProject],
  );

  const deleteMusicClip = useCallback(() => {
    commitProject((prev) => {
      const oldAssetId = prev.musicClip?.assetId;
      const next: VideoAudioProject = {
        ...prev,
        musicEnabled: false,
        musicClip: null,
      };
      if (oldAssetId) {
        cleanupUnusedAsset(oldAssetId, next);
      }
      return next;
    });
    setSelectedClip((sel) => (sel?.track === 'music' ? null : sel));
  }, [cleanupUnusedAsset, commitProject]);

  // Voice-first workflow: adjust scene durations without modifying video source code
  const setSceneDuration = useCallback(
    (sceneId: string, durationSeconds: number) => {
      const clamped = Math.max(1, Math.min(120, Number(durationSeconds.toFixed(1))));
      commitProject((prev) => {
        const nextOverrides = {
          ...prev.sceneDurationOverrides,
          [sceneId]: clamped,
        };
        const updatedScenes = resolveEffectiveScenes(video.scenes, nextOverrides);
        // Recompute preset/linked SFX startTimes from sceneOffset cleanly
        const starts = new Map<string, number>();
        let cursor = 0;
        for (const s of updatedScenes) {
          starts.set(s.id, cursor);
          cursor += s.duration;
        }
        const updatedSfx = prev.sfxClips.map((sfx) => {
          if (sfx.sceneId && typeof sfx.sceneOffset === 'number') {
            return {
              ...sfx,
              startTime: Number(
                ((starts.get(sfx.sceneId) ?? 0) + sfx.sceneOffset).toFixed(3),
              ),
            };
          }
          return sfx;
        });

        return {
          ...prev,
          sceneDurationOverrides: nextOverrides,
          sfxClips: updatedSfx,
        };
      });
    },
    [commitProject, video.scenes],
  );

  const matchSceneDurationToClip = useCallback(
    (sceneId: string, clipId: string) => {
      const clip = project.voiceoverClips.find((c) => c.id === clipId);
      if (!clip) return;
      const playable = getClipPlayableDuration(clip);
      setSceneDuration(sceneId, Math.max(1, Math.ceil(playable * 10) / 10));
    },
    [project.voiceoverClips, setSceneDuration],
  );

  const resetSceneDurations = useCallback(() => {
    commitProject((prev) => {
      const starts = new Map<string, number>();
      let cursor = 0;
      for (const s of video.scenes) {
        starts.set(s.id, cursor);
        cursor += s.duration;
      }
      const updatedSfx = prev.sfxClips.map((sfx) => {
        if (sfx.sceneId && typeof sfx.sceneOffset === 'number') {
          return {
            ...sfx,
            startTime: Number(
              ((starts.get(sfx.sceneId) ?? 0) + sfx.sceneOffset).toFixed(3),
            ),
          };
        }
        return sfx;
      });
      return {
        ...prev,
        sceneDurationOverrides: {},
        sfxClips: updatedSfx,
      };
    });
  }, [commitProject, video.scenes]);

  // Helper to resolve the pristine original source of any voiceover clip
  const getVoiceOriginalSource = useCallback(
    (clip: VoiceoverClip): Blob | string | null => {
      if (clip.originalStaticSrc) return clip.originalStaticSrc;
      if (clip.originalAssetId && assets[clip.originalAssetId]) {
        return assets[clip.originalAssetId].blob;
      }
      if (clip.staticSrc) return clip.staticSrc;
      if (assets[clip.assetId]) return assets[clip.assetId].blob;
      return null;
    },
    [assets],
  );

  const analyzeVoiceClip = useCallback(
    async (clipId: string, settings: VoiceEnhancementSettings) => {
      const clip = project.voiceoverClips.find((c) => c.id === clipId);
      if (!clip) return null;
      const source = getVoiceOriginalSource(clip);
      if (!source) return null;
      const buffer = await decodeAudioSource(source);
      const summary = analyzeVoiceAudioBuffer(
        buffer,
        settings,
        clip.isPreset ? video.presetVoiceover?.fillerCandidates : undefined,
      );
      commitProject(
        (prev) => ({
          ...prev,
          voiceoverClips: prev.voiceoverClips.map((c) =>
            c.id === clipId
              ? { ...c, analysisSummary: summary, enhancementSettings: settings }
              : c,
          ),
        }),
        false,
      );
      return summary;
    },
    [commitProject, getVoiceOriginalSource, project.voiceoverClips, video.presetVoiceover?.fillerCandidates],
  );

  const applyVoiceEnhancement = useCallback(
    async (clipId: string, settings: VoiceEnhancementSettings) => {
      const clip = project.voiceoverClips.find((c) => c.id === clipId);
      if (!clip) return null;
      const source = getVoiceOriginalSource(clip);
      if (!source) {
        throw new Error('Original voiceover audio source is unavailable.');
      }

      const buffer = await decodeAudioSource(source);
      const processed = await processVoiceoverAudioBuffer(
        buffer,
        settings,
        clip.isPreset ? video.presetVoiceover?.fillerCandidates : undefined,
      );

      const newAsset = await registerBlobAsset({
        kind: 'voiceover',
        name: `${clip.name} (Enhanced)`,
        blob: processed.blob,
        mimeType: 'audio/wav',
        durationSeconds: processed.durationSeconds,
        waveformPeaks: processed.waveformPeaks,
      });

      commitProject((prev) => {
        const preservedOriginalAssetId =
          clip.originalAssetId ?? (clip.staticSrc ? undefined : clip.assetId);
        const preservedOriginalStaticSrc =
          clip.originalStaticSrc ?? clip.staticSrc;
        const preservedOriginalPeaks =
          clip.originalWaveformPeaks ??
          assets[clip.assetId]?.waveformPeaks ??
          clip.waveformPeaks;
        const preservedOriginalDur =
          clip.originalDuration ?? clip.sourceDuration;

        // Recalculate scene durations cleanly when modifying complete-video voiceover
        const nextOverrides: Record<string, number> = {
          ...prev.sceneDurationOverrides,
        };
        if (!clip.sceneId && video.scenes.length > 0 && processed.segmentMap.length > 0) {
          // If base video has an original baseline segmentMap, map through orig times cleanly
          const baselineDur = preservedOriginalDur;
          const totalVideoBase = video.scenes.reduce((s, sc) => s + sc.duration, 0);
          let origCursor = 0;
          let mappedPrevEnd = 0;

          for (let i = 0; i < video.scenes.length; i++) {
            const sc = video.scenes[i];
            const propDuration =
              (sc.duration / Math.max(0.1, totalVideoBase)) * baselineDur;
            origCursor += propDuration;
            const mappedEnd =
              i === video.scenes.length - 1
                ? Math.max(mappedPrevEnd + 1, processed.durationSeconds + 0.35)
                : remapTimeThroughSegmentMap(origCursor, processed.segmentMap);
            const sceneDur = Math.max(
              1.5,
              Number((mappedEnd - mappedPrevEnd).toFixed(1)),
            );
            nextOverrides[sc.id] = sceneDur;
            mappedPrevEnd += sceneDur;
          }
        }

        const updatedScenes = resolveEffectiveScenes(video.scenes, nextOverrides);
        const starts = new Map<string, number>();
        let cursor = 0;
        for (const s of updatedScenes) {
          starts.set(s.id, cursor);
          cursor += s.duration;
        }

        const nextSfx = prev.sfxClips.map((sfx) => {
          if (sfx.sceneId && typeof sfx.sceneOffset === 'number') {
            return {
              ...sfx,
              startTime: Number(
                ((starts.get(sfx.sceneId) ?? 0) + sfx.sceneOffset).toFixed(3),
              ),
            };
          }
          return sfx;
        });

        return {
          ...prev,
          sceneDurationOverrides: nextOverrides,
          sfxClips: nextSfx,
          voiceoverClips: prev.voiceoverClips.map((c) =>
            c.id === clipId
              ? {
                  ...c,
                  assetId: newAsset.id,
                  staticSrc: undefined,
                  waveformPeaks: processed.waveformPeaks,
                  sourceDuration: processed.durationSeconds,
                  trimStart: 0,
                  trimEnd: 0,
                  originalAssetId: preservedOriginalAssetId,
                  originalStaticSrc: preservedOriginalStaticSrc,
                  originalWaveformPeaks: preservedOriginalPeaks,
                  originalDuration: preservedOriginalDur,
                  enhancementEnabled: true,
                  previewMode: 'enhanced',
                  enhancementSettings: settings,
                  analysisSummary: processed.summary,
                  segmentMap: processed.segmentMap,
                }
              : c,
          ),
        };
      });

      return processed;
    },
    [
      assets,
      commitProject,
      getVoiceOriginalSource,
      project.voiceoverClips,
      registerBlobAsset,
      video.presetVoiceover?.fillerCandidates,
      video.scenes,
    ],
  );

  const setVoicePreviewMode = useCallback(
    (clipId: string, mode: 'enhanced' | 'original') => {
      commitProject(
        (prev) => ({
          ...prev,
          voiceoverClips: prev.voiceoverClips.map((c) =>
            c.id === clipId ? { ...c, previewMode: mode } : c,
          ),
        }),
        false,
      );
    },
    [commitProject],
  );

  const resetVoiceEnhancementToOriginal = useCallback(
    (clipId: string) => {
      commitProject((prev) => {
        const clip = prev.voiceoverClips.find((c) => c.id === clipId);
        if (!clip) return prev;
        const origAssetId = clip.originalAssetId;
        const origStatic = clip.originalStaticSrc;
        const origPeaks = clip.originalWaveformPeaks;
        const origDur = clip.originalDuration ?? clip.sourceDuration;

        // If preset video had pre-enhanced default vs pure original 50.88s, adjust scene overrides cleanly
        const origVideoScenes = video.scenes;
        const totalDefault = origVideoScenes.reduce((s, sc) => s + sc.duration, 0);
        const scaleBack = origDur / Math.max(0.1, totalDefault);
        const nextOverrides: Record<string, number> = {};
        if (!clip.sceneId && Math.abs(scaleBack - 1) > 0.03) {
          for (const sc of origVideoScenes) {
            nextOverrides[sc.id] = Number((sc.duration * scaleBack).toFixed(1));
          }
        }

        const updatedScenes = resolveEffectiveScenes(video.scenes, nextOverrides);
        const starts = new Map<string, number>();
        let cursor = 0;
        for (const s of updatedScenes) {
          starts.set(s.id, cursor);
          cursor += s.duration;
        }

        return {
          ...prev,
          sceneDurationOverrides: nextOverrides,
          sfxClips: prev.sfxClips.map((sfx) =>
            sfx.sceneId && typeof sfx.sceneOffset === 'number'
              ? {
                  ...sfx,
                  startTime: Number(
                    ((starts.get(sfx.sceneId) ?? 0) + sfx.sceneOffset).toFixed(3),
                  ),
                }
              : sfx,
          ),
          voiceoverClips: prev.voiceoverClips.map((c) =>
            c.id === clipId
              ? {
                  ...c,
                  assetId: origAssetId ?? c.assetId,
                  staticSrc: origStatic,
                  waveformPeaks: origPeaks ?? c.waveformPeaks,
                  sourceDuration: origDur,
                  trimStart: 0,
                  trimEnd: 0,
                  enhancementEnabled: false,
                  previewMode: 'original',
                  segmentMap: undefined,
                }
              : c,
          ),
        };
      });
    },
    [commitProject, video.scenes],
  );

  return {
    project,
    assets,
    assetUrls,
    isLoaded,
    effectiveScenes,
    selectedClip,
    setSelectedClip,
    snapToScenes,
    setSnapToScenes,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    undo,
    redo,
    updateTrackSettings,
    updateMasterSettings,
    updateDuckingSettings,
    toggleTrackSolo,
    resetTrackLevel,
    resetAllAudioLevels,
    addVoiceoverClip,
    replaceVoiceoverClipAudio,
    updateVoiceoverClip,
    deleteVoiceoverClip,
    analyzeVoiceClip,
    applyVoiceEnhancement,
    setVoicePreviewMode,
    resetVoiceEnhancementToOriginal,
    addSfxClip,
    updateSfxClip,
    deleteSfxClip,
    resetPresetSfx,
    setMusicFromBlob,
    enableBuiltinMusic,
    updateMusicClip,
    setMusicEnabled,
    deleteMusicClip,
    setSceneDuration,
    matchSceneDurationToClip,
    resetSceneDurations,
  };
}
