import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ExportDialog } from './components/export/ExportDialog';
import {
  MobileBottomBar,
  type MobileActiveSheet,
} from './components/studio/MobileBottomBar';
import { Navbar } from './components/studio/Navbar';
import { PlaybackControls } from './components/studio/PlaybackControls';
import { PreviewCanvas } from './components/studio/PreviewCanvas';
import {
  SettingsPanel,
  type InspectorTab,
} from './components/studio/SettingsPanel';
import { Sidebar } from './components/studio/Sidebar';
import { Sheet } from './components/ui/Sheet';
import { useAudioPlayback } from './hooks/useAudioPlayback';
import { useAudioTimeline } from './hooks/useAudioTimeline';
import { usePlayback } from './hooks/usePlayback';
import { usePreferences } from './hooks/usePreferences';
import { useViewport } from './hooks/useViewport';
import { useVoiceRecorder, type RecordedTake } from './hooks/useVoiceRecorder';
import {
  computeMixerMetersAtTime,
  decodeAudioAndExtractPeaks,
  resolveAudioClipsForComposition,
} from './services/audio/audioProcessing';
import type { VideoOptionValue } from './types/video';
import { ASPECT_RATIOS, resolveCanvasTheme } from './utils/canvasTheme';
import { getVideoById, VIDEO_REGISTRY } from './videos/registry';

export function App() {
  const {
    preferences,
    resolvedTheme,
    setStudioTheme,
    toggleLightDark,
    setVideoId,
    setSceneIndex,
    setAspectRatio,
    setBackground,
    setPlaybackSpeed,
    setLoop,
    setShowSafeArea,
    setRecordingCountdown,
    setRecordingFullscreen,
    setVideoOption,
    updateLayout,
    updateCaptions,
  } = usePreferences();

  const viewport = useViewport();

  const activeVideo = useMemo(
    () => getVideoById(preferences.videoId),
    [preferences.videoId],
  );

  const activeVideoOptions = useMemo<Record<string, VideoOptionValue>>(() => {
    const defaults: Record<string, VideoOptionValue> = {};
    for (const opt of activeVideo.options ?? []) {
      defaults[opt.id] = opt.defaultValue;
    }
    return {
      ...defaults,
      ...(preferences.videoOptions[activeVideo.id] ?? {}),
    };
  }, [activeVideo, preferences.videoOptions]);

  const audioTimeline = useAudioTimeline(activeVideo);
  const audioPreview = useAudioPlayback();

  const playback = usePlayback({
    videoId: activeVideo.id,
    scenes: audioTimeline.effectiveScenes,
    initialSceneIndex: preferences.sceneIndex,
    onSceneIndexChange: setSceneIndex,
  });

  const playbackRef = useRef(playback);
  useEffect(() => {
    playbackRef.current = playback;
  }, [playback]);

  const recorder = useVoiceRecorder({
    onBeforeStartSync: (scope) => {
      const p = playbackRef.current;
      if (scope === 'scene') {
        const off = p.sceneOffsets[p.sceneIndex];
        const startTime = off?.startTime ?? 0;
        p.seekGlobal(startTime);
        p.pause();
        return startTime;
      }
      p.seekGlobal(0);
      p.pause();
      return 0;
    },
    onStartPlaybackSync: () => {
      playbackRef.current.play();
    },
    onPausePlaybackSync: () => {
      playbackRef.current.pause();
    },
    onResumePlaybackSync: () => {
      playbackRef.current.play();
    },
    onStopPlaybackSync: () => {
      playbackRef.current.pause();
    },
  });

  const resolvedAudioClips = useMemo(
    () =>
      resolveAudioClipsForComposition({
        project: audioTimeline.project,
        assetUrls: audioTimeline.assetUrls,
        scenes: audioTimeline.effectiveScenes,
        allScenes: audioTimeline.effectiveScenes,
        videoOptions: activeVideoOptions,
      }),
    [
      audioTimeline.project,
      audioTimeline.assetUrls,
      audioTimeline.effectiveScenes,
      activeVideoOptions,
    ],
  );

  const muteStudioForRecording =
    (recorder.status === 'countdown' ||
      recorder.status === 'recording' ||
      recorder.status === 'paused') &&
    recorder.muteStudioAudio;

  const aspectSpec = ASPECT_RATIOS[preferences.aspectRatio];
  const canvasTheme = useMemo(
    () => resolveCanvasTheme(preferences.background),
    [preferences.background],
  );

  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('settings');
  const [mobileSheet, setMobileSheet] = useState<MobileActiveSheet>(null);
  const [tabletRightDrawerOpen, setTabletRightDrawerOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isRecordingMode, setIsRecordingMode] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Non-destructive transient collapse state for compact laptops (1024-1199px)
  const [compactRightExpanded, setCompactRightExpanded] = useState(false);
  const [landscapeAudioOverride, setLandscapeAudioOverride] = useState<
    boolean | null
  >(null);

  const isCompactLandscapePhone =
    viewport.isMobile && viewport.width > viewport.height && viewport.height <= 480;

  const effectiveDesktopRightCollapsed = viewport.isCompactLaptop
    ? !compactRightExpanded
    : preferences.layout.settingsCollapsed;

  const effectiveAudioTracksCollapsed =
    isCompactLandscapePhone && landscapeAudioOverride === null
      ? true
      : landscapeAudioOverride !== null
        ? landscapeAudioOverride
        : preferences.layout.audioTracksCollapsed;

  // Responsive presentation mode per screen tier:
  // - Mobile (<768) & Tablet Portrait: overlays (left drawer + bottom sheet + MobileBottomBar)
  // - Tablet Landscape (768-1023 landscape): compact inline left sidebar + right overlay drawer
  // - Desktop (>=1024): resizable inline 3-column workspace
  const usesBottomSheetLayout = viewport.isMobile || viewport.isTabletPortrait;
  const usesLeftDrawer = viewport.isMobile || viewport.isTabletPortrait;
  const usesRightDrawer = viewport.isTabletLandscape;

  const activeMobileSheet: MobileActiveSheet =
    usesLeftDrawer || usesBottomSheetLayout ? mobileSheet : null;
  const activeTabletRightDrawer = usesRightDrawer
    ? tabletRightDrawerOpen
    : false;

  const clearCountdownTimer = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdownValue(null);
  }, []);

  const exitRecordingMode = useCallback(() => {
    clearCountdownTimer();
    setIsRecordingMode(false);
    playback.pause();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, [clearCountdownTimer, playback]);

  const enterRecordingMode = useCallback(() => {
    clearCountdownTimer();
    playback.pause();
    setMobileSheet(null);
    setTabletRightDrawerOpen(false);

    if (playback.globalTime >= playback.totalDuration - 0.05) {
      playback.restart(false);
    }

    setIsRecordingMode(true);

    if (preferences.recordingFullscreen) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }

    if (preferences.recordingCountdown > 0) {
      let remaining: number = preferences.recordingCountdown;
      setCountdownValue(remaining);
      countdownTimerRef.current = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearCountdownTimer();
          playback.play();
        } else {
          setCountdownValue(remaining);
        }
      }, 1000);
    } else {
      playback.play();
    }
  }, [
    clearCountdownTimer,
    playback,
    preferences.recordingCountdown,
    preferences.recordingFullscreen,
  ]);

  const handleOpenExport = useCallback(() => {
    playback.pause();
    audioPreview.stopPreview();
    setMobileSheet(null);
    setTabletRightDrawerOpen(false);
    setIsExportOpen(true);
  }, [audioPreview, playback]);

  const handleToggleSidebar = useCallback(() => {
    if (usesLeftDrawer) {
      setMobileSheet((prev) => (prev === 'library' ? null : 'library'));
      window.setTimeout(() => searchInputRef.current?.focus(), 80);
    } else {
      updateLayout({ sidebarCollapsed: !preferences.layout.sidebarCollapsed });
    }
  }, [
    usesLeftDrawer,
    preferences.layout.sidebarCollapsed,
    updateLayout,
  ]);

  const handleToggleSettings = useCallback(() => {
    if (usesBottomSheetLayout) {
      setInspectorTab((prev) =>
        prev === 'audio' || prev === 'appearance' || prev === 'export'
          ? 'preview'
          : prev,
      );
      setMobileSheet((prev) =>
        prev === 'settings' || prev === 'audio' ? null : 'settings',
      );
    } else if (usesRightDrawer) {
      setTabletRightDrawerOpen((prev) => !prev);
    } else if (viewport.isCompactLaptop) {
      setCompactRightExpanded((prev) => !prev);
    } else {
      updateLayout({
        settingsCollapsed: !preferences.layout.settingsCollapsed,
      });
    }
  }, [
    usesBottomSheetLayout,
    usesRightDrawer,
    viewport.isCompactLaptop,
    preferences.layout.settingsCollapsed,
    updateLayout,
  ]);

  const handleOpenAudioPanel = useCallback(() => {
    setInspectorTab('audio');
    if (usesBottomSheetLayout) {
      setMobileSheet('audio');
    } else if (usesRightDrawer) {
      setTabletRightDrawerOpen(true);
    } else if (viewport.isCompactLaptop) {
      setCompactRightExpanded(true);
    } else {
      updateLayout({ settingsCollapsed: false });
    }
  }, [
    usesBottomSheetLayout,
    usesRightDrawer,
    viewport.isCompactLaptop,
    updateLayout,
  ]);

  const handleSelectMobileSheet = useCallback(
    (sheet: Exclude<MobileActiveSheet, null>) => {
      if (sheet === 'library') {
        setMobileSheet((prev) => (prev === 'library' ? null : 'library'));
        window.setTimeout(() => searchInputRef.current?.focus(), 80);
        return;
      }
      if (sheet === 'audio') {
        setInspectorTab('audio');
        setMobileSheet((prev) => (prev === 'audio' ? null : 'audio'));
        return;
      }
      setInspectorTab((prev) =>
        prev === 'appearance' || prev === 'export' ? prev : 'preview',
      );
      setMobileSheet((prev) => (prev === 'settings' ? null : 'settings'));
    },
    [],
  );

  const handleQuickRecordVoice = useCallback(() => {
    handleOpenAudioPanel();
    if (
      recorder.status === 'countdown' ||
      recorder.status === 'recording' ||
      recorder.status === 'paused'
    ) {
      recorder.stopRecording();
    } else if (
      recorder.status !== 'requesting' &&
      recorder.status !== 'processing'
    ) {
      recorder.startRecording();
    }
  }, [handleOpenAudioPanel, recorder]);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current !== null) {
        window.clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  // Sync recording mode if user exits browser fullscreen with Esc
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (
        !document.fullscreenElement &&
        isRecordingMode &&
        preferences.recordingFullscreen
      ) {
        exitRecordingMode();
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [exitRecordingMode, isRecordingMode, preferences.recordingFullscreen]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isExportOpen || activeMobileSheet !== null || activeTabletRightDrawer)
        return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          audioTimeline.redo();
        } else {
          audioTimeline.undo();
        }
        return;
      }

      if (
        (event.key === 'Delete' || event.key === 'Backspace') &&
        audioTimeline.selectedClip
      ) {
        event.preventDefault();
        const sel = audioTimeline.selectedClip;
        if (sel.track === 'voiceover') {
          audioTimeline.deleteVoiceoverClip(sel.clipId);
        } else if (sel.track === 'sfx') {
          audioTimeline.deleteSfxClip(sel.clipId);
        } else if (sel.track === 'music') {
          audioTimeline.deleteMusicClip();
        }
        return;
      }

      if (event.key === 'Escape' && isRecordingMode) {
        event.preventDefault();
        exitRecordingMode();
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        if (countdownValue === null) {
          playback.togglePlay();
        }
        return;
      }

      if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        playback.restart(true);
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        playback.prevScene();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        playback.nextScene();
        return;
      }

      if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        if (isRecordingMode) {
          exitRecordingMode();
        } else {
          enterRecordingMode();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    audioTimeline,
    countdownValue,
    enterRecordingMode,
    exitRecordingMode,
    isExportOpen,
    isRecordingMode,
    activeMobileSheet,
    playback,
    activeTabletRightDrawer,
  ]);

  const handleSelectScene = useCallback(
    (index: number) => {
      playback.selectScene(index);
      if (usesLeftDrawer) {
        setMobileSheet(null);
      }
    },
    [playback, usesLeftDrawer],
  );

  const handleReplayScene = useCallback(
    (index: number) => {
      playback.selectScene(index, true);
      if (usesLeftDrawer) {
        setMobileSheet(null);
      }
    },
    [playback, usesLeftDrawer],
  );

  const handleSelectVideo = useCallback(
    (id: string) => {
      setVideoId(id);
      if (usesLeftDrawer) {
        setMobileSheet(null);
      }
    },
    [setVideoId, usesLeftDrawer],
  );

  // Desktop Panel Drag Resizers (Sidebars & Bottom Timeline)
  const [liveDrag, setLiveDrag] = useState<{
    sidebarWidth?: number;
    settingsWidth?: number;
    timelineHeight?: number;
  } | null>(null);

  const startPanelResize = useCallback(
    (
      target: 'sidebar' | 'settings' | 'timeline',
      e: ReactPointerEvent<HTMLDivElement>,
    ) => {
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const initialSidebar = preferences.layout.sidebarWidth;
      const initialSettings = preferences.layout.settingsWidth;
      const initialTimeline = preferences.layout.timelineHeight;
      const prevSelect = document.body.style.userSelect;
      document.body.style.userSelect = 'none';

      let latest = {
        sidebarWidth: initialSidebar,
        settingsWidth: initialSettings,
        timelineHeight: initialTimeline,
      };

      const onMove = (ev: PointerEvent) => {
        if (target === 'sidebar') {
          const next = Math.max(
            220,
            Math.min(400, initialSidebar + (ev.clientX - startX)),
          );
          latest = { ...latest, sidebarWidth: Math.round(next) };
          setLiveDrag({ sidebarWidth: latest.sidebarWidth });
        } else if (target === 'settings') {
          const next = Math.max(
            260,
            Math.min(420, initialSettings - (ev.clientX - startX)),
          );
          latest = { ...latest, settingsWidth: Math.round(next) };
          setLiveDrag({ settingsWidth: latest.settingsWidth });
        } else {
          const maxTimeline = Math.max(
            200,
            Math.round(viewport.height * 0.48),
          );
          const next = Math.max(
            136,
            Math.min(maxTimeline, initialTimeline - (ev.clientY - startY)),
          );
          latest = { ...latest, timelineHeight: Math.round(next) };
          setLiveDrag({ timelineHeight: latest.timelineHeight });
        }
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        document.body.style.userSelect = prevSelect;
        setLiveDrag(null);
        updateLayout(latest);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [
      preferences.layout.settingsWidth,
      preferences.layout.sidebarWidth,
      preferences.layout.timelineHeight,
      updateLayout,
      viewport.height,
    ],
  );

  const handleSaveRecordedTake = useCallback(
    async (take: RecordedTake, matchSceneDuration: boolean) => {
      const targetScene =
        take.scope === 'scene' ? playback.activeScene : undefined;
      const clipName = targetScene
        ? `Voice · ${targetScene.title}`
        : `Voiceover (${new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })})`;

      const clip = await audioTimeline.addVoiceoverClip({
        name: clipName,
        blob: take.blob,
        mimeType: take.mimeType,
        startTime: take.startTimeOnTimeline,
        durationSeconds: take.durationSeconds,
        waveformPeaks: take.waveformPeaks,
        sceneId: targetScene?.id,
      });

      if (matchSceneDuration && targetScene) {
        audioTimeline.matchSceneDurationToClip(targetScene.id, clip.id);
      }

      audioPreview.stopPreview();
      recorder.discardLastTake();
    },
    [audioPreview, audioTimeline, playback.activeScene, recorder],
  );

  const handleUploadVoiceover = useCallback(
    async (file: File) => {
      const meta = await decodeAudioAndExtractPeaks(file, 140);
      await audioTimeline.addVoiceoverClip({
        name: file.name,
        blob: file,
        mimeType: file.type || 'audio/mpeg',
        startTime: playback.globalTime,
        durationSeconds: meta.durationSeconds,
        waveformPeaks: meta.waveformPeaks,
      });
    },
    [audioTimeline, playback.globalTime],
  );

  const handleReplaceVoiceover = useCallback(
    async (clipId: string, file: File) => {
      await audioTimeline.replaceVoiceoverClipAudio(clipId, {
        name: file.name,
        blob: file,
        mimeType: file.type || 'audio/mpeg',
      });
    },
    [audioTimeline],
  );

  const handleUploadMusic = useCallback(
    async (file: File) => {
      await decodeAudioAndExtractPeaks(file, 140);
      await audioTimeline.setMusicFromBlob({
        name: file.name,
        blob: file,
        mimeType: file.type || 'audio/mpeg',
      });
    },
    [audioTimeline],
  );

  const activeSidebarWidth = viewport.isTabletLandscape
    ? 236
    : Math.min(
        viewport.isUltrawide ? 380 : 400,
        liveDrag?.sidebarWidth ?? preferences.layout.sidebarWidth,
      );

  const activeSettingsWidth = Math.min(
    viewport.isUltrawide ? 390 : 420,
    liveDrag?.settingsWidth ?? preferences.layout.settingsWidth,
  );

  const activeTimelineHeight =
    liveDrag?.timelineHeight ?? preferences.layout.timelineHeight;

  const isSidebarOpenState = usesLeftDrawer
    ? activeMobileSheet === 'library'
    : !preferences.layout.sidebarCollapsed;

  const isSettingsOpenState = usesBottomSheetLayout
    ? activeMobileSheet === 'settings' || activeMobileSheet === 'audio'
    : usesRightDrawer
      ? activeTabletRightDrawer
      : !effectiveDesktopRightCollapsed;

  const meterSnapshot = useMemo(
    () =>
      computeMixerMetersAtTime({
        timeSec: playback.globalTime,
        isPlaying: playback.isPlaying,
        project: audioTimeline.project,
        assets: audioTimeline.assets,
        videoOptions: activeVideoOptions,
      }),
    [
      playback.globalTime,
      playback.isPlaying,
      audioTimeline.project,
      audioTimeline.assets,
      activeVideoOptions,
    ],
  );

  const primaryVoiceClip = audioTimeline.project.voiceoverClips[0];
  const activeVoiceSegmentMap =
    primaryVoiceClip && primaryVoiceClip.previewMode !== 'original'
      ? primaryVoiceClip.segmentMap
      : undefined;

  const audioPanelProps = {
    project: audioTimeline.project,
    assets: audioTimeline.assets,
    assetUrls: audioTimeline.assetUrls,
    meterSnapshot,
    effectiveScenes: audioTimeline.effectiveScenes,
    activeSceneIndex: playback.sceneIndex,
    currentPlayheadSeconds: playback.globalTime,
    selectedClip: audioTimeline.selectedClip,
    recorder,
    playingPreviewId: audioPreview.playingId,
    onTogglePreview: audioPreview.togglePreview,
    onUpdateMaster: audioTimeline.updateMasterSettings,
    onUpdateDucking: audioTimeline.updateDuckingSettings,
    onUpdateTrack: audioTimeline.updateTrackSettings,
    onToggleTrackSolo: audioTimeline.toggleTrackSolo,
    onResetTrackLevel: audioTimeline.resetTrackLevel,
    onResetAllLevels: audioTimeline.resetAllAudioLevels,
    onSaveRecordedTake: handleSaveRecordedTake,
    onUploadVoiceover: handleUploadVoiceover,
    onReplaceVoiceover: handleReplaceVoiceover,
    onUpdateVoiceover: (
      id: string,
      patch: Partial<import('./types/audio').VoiceoverClip>,
    ) => audioTimeline.updateVoiceoverClip(id, patch),
    onDeleteVoiceover: audioTimeline.deleteVoiceoverClip,
    onAnalyzeVoiceover: audioTimeline.analyzeVoiceClip,
    onApplyVoiceEnhancement: audioTimeline.applyVoiceEnhancement,
    onSetVoicePreviewMode: audioTimeline.setVoicePreviewMode,
    onResetVoiceOriginal: audioTimeline.resetVoiceEnhancementToOriginal,
    onMatchSceneToClip: audioTimeline.matchSceneDurationToClip,
    onAddSfxAtPlayhead: (sfxId: string) =>
      audioTimeline.addSfxClip(sfxId, playback.globalTime),
    onUpdateSfx: (
      id: string,
      patch: Partial<import('./types/audio').SoundEffectClip>,
    ) => audioTimeline.updateSfxClip(id, patch),
    onDeleteSfx: audioTimeline.deleteSfxClip,
    onResetPresets: audioTimeline.resetPresetSfx,
    onUploadMusic: handleUploadMusic,
    onEnableBuiltinMusic: audioTimeline.enableBuiltinMusic,
    onUpdateMusic: (
      patch: Partial<import('./types/audio').BackgroundMusicClip>,
    ) => audioTimeline.updateMusicClip(patch),
    onToggleMusicEnabled: audioTimeline.setMusicEnabled,
    onDeleteMusic: audioTimeline.deleteMusicClip,
    onSetSceneDuration: audioTimeline.setSceneDuration,
    onResetSceneDurations: audioTimeline.resetSceneDurations,
  };

  const sidebarContentProps = {
    videos: VIDEO_REGISTRY,
    activeVideo,
    effectiveScenes: audioTimeline.effectiveScenes,
    activeSceneIndex: playback.sceneIndex,
    isPlaying: playback.isPlaying,
    isCollapsed: usesLeftDrawer ? false : preferences.layout.sidebarCollapsed,
    layoutMode: (usesLeftDrawer ? 'drawer' : 'panel') as 'drawer' | 'panel',
    widthPx: activeSidebarWidth,
    searchInputRef,
    onToggleCollapse: handleToggleSidebar,
    onSelectVideo: handleSelectVideo,
    onSelectScene: handleSelectScene,
    onReplayScene: handleReplayScene,
  };

  const settingsContentProps = {
    activeVideo,
    activeSceneId: playback.activeScene.id,
    activeTab: inspectorTab,
    onTabChange: setInspectorTab,
    aspectRatio: preferences.aspectRatio,
    background: preferences.background,
    studioTheme: preferences.studioTheme,
    showSafeArea: preferences.showSafeArea,
    captions: preferences.captions,
    recordingCountdown: preferences.recordingCountdown,
    recordingFullscreen: preferences.recordingFullscreen,
    videoOptions: activeVideoOptions,
    isCollapsed:
      usesBottomSheetLayout || usesRightDrawer
        ? false
        : effectiveDesktopRightCollapsed,
    layoutMode: (usesBottomSheetLayout
      ? 'sheet'
      : usesRightDrawer
        ? 'drawer'
        : 'panel') as 'sheet' | 'drawer' | 'panel',
    widthPx: activeSettingsWidth,
    audioPanelProps,
    onToggleCollapse: handleToggleSettings,
    onAspectRatioChange: setAspectRatio,
    onBackgroundChange: setBackground,
    onStudioThemeChange: setStudioTheme,
    onShowSafeAreaChange: setShowSafeArea,
    onUpdateCaptions: updateCaptions,
    onRecordingCountdownChange: setRecordingCountdown,
    onRecordingFullscreenChange: setRecordingFullscreen,
    onVideoOptionChange: (optionId: string, value: VideoOptionValue) =>
      setVideoOption(activeVideo.id, optionId, value),
    onEnterRecordingMode: enterRecordingMode,
    onOpenExport: handleOpenExport,
  };

  return (
    <div
      className={`studio-app tier-${viewport.tier} ${
        isRecordingMode ? 'is-recording' : ''
      }`}
    >
      {!isRecordingMode && (
        <Navbar
          activeVideoTitle={activeVideo.title}
          totalDurationLabel={`${playback.totalDuration.toFixed(1)}s`}
          resolvedTheme={resolvedTheme}
          isSidebarOpen={isSidebarOpenState}
          isSettingsOpen={isSettingsOpenState}
          showSafeArea={preferences.showSafeArea}
          aspectRatio={preferences.aspectRatio}
          isMobile={viewport.isMobile}
          isTablet={viewport.isTablet}
          onToggleSidebar={handleToggleSidebar}
          onToggleSettings={handleToggleSettings}
          onToggleTheme={toggleLightDark}
          onToggleSafeArea={() => setShowSafeArea(!preferences.showSafeArea)}
          onOpenAudioPanel={handleOpenAudioPanel}
          onEnterRecordingMode={enterRecordingMode}
          onOpenExport={handleOpenExport}
        />
      )}

      <div className="studio-workspace">
        {/* Inline Left Sidebar on Desktop and Tablet Landscape */}
        {!isRecordingMode && !usesLeftDrawer && (
          <>
            <Sidebar {...sidebarContentProps} />
            {viewport.isDesktop && !preferences.layout.sidebarCollapsed && (
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize video library width"
                className="studio-resizer studio-resizer--col"
                onPointerDown={(e) => startPanelResize('sidebar', e)}
              />
            )}
          </>
        )}

        {/* Center Preview (Always Mounted — Never Resets Playback/State on Resize) */}
        <div className="studio-center-column">
          <PreviewCanvas
            videoId={activeVideo.id}
            scene={playback.activeScene}
            sceneIndex={playback.sceneIndex}
            totalScenes={audioTimeline.effectiveScenes.length}
            totalFrames={playback.totalFrames}
            initialFrame={playback.initialFrame}
            playbackSpeed={preferences.playbackSpeed}
            loop={preferences.loop}
            aspectRatio={aspectSpec}
            background={preferences.background}
            theme={canvasTheme}
            showSafeArea={preferences.showSafeArea}
            videoOptions={activeVideoOptions}
            sceneDurations={audioTimeline.project.sceneDurationOverrides}
            audioClips={resolvedAudioClips}
            muteAudio={muteStudioForRecording}
            limiterEnabled={audioTimeline.project.master?.limiterEnabled ?? true}
            captionSettings={preferences.captions}
            voiceSegmentMap={activeVoiceSegmentMap}
            isRecordingMode={isRecordingMode}
            countdownValue={countdownValue}
            isCompactViewport={viewport.width < 480}
            setPlayerRef={playback.setPlayerRef}
          />
        </div>

        {/* Inline Right Inspector on Desktop */}
        {!isRecordingMode && viewport.isDesktop && (
          <>
            {!effectiveDesktopRightCollapsed && (
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize inspector panel width"
                className="studio-resizer studio-resizer--col"
                onPointerDown={(e) => startPanelResize('settings', e)}
              />
            )}
            <SettingsPanel {...settingsContentProps} />
          </>
        )}
      </div>

      {/* Bottom Timeline & Transport (Resizable on Desktop) */}
      {!isRecordingMode && (
        <div
          className="studio-timeline-shell"
          style={
            viewport.isDesktop
              ? { maxHeight: activeTimelineHeight }
              : undefined
          }
        >
          {viewport.isDesktop && (
            <div
              role="separator"
              aria-orientation="horizontal"
              aria-label="Resize timeline height"
              className="studio-resizer studio-resizer--row"
              onPointerDown={(e) => startPanelResize('timeline', e)}
            />
          )}

          <PlaybackControls
            isPlaying={playback.isPlaying}
            globalTime={playback.globalTime}
            totalDuration={playback.totalDuration}
            sceneIndex={playback.sceneIndex}
            scenes={audioTimeline.effectiveScenes}
            sceneOffsets={playback.sceneOffsets}
            playbackSpeed={preferences.playbackSpeed}
            loop={preferences.loop}
            audioProject={audioTimeline.project}
            audioAssets={audioTimeline.assets}
            selectedAudioClip={audioTimeline.selectedClip}
            snapToScenes={audioTimeline.snapToScenes}
            canUndoAudio={audioTimeline.canUndo}
            canRedoAudio={audioTimeline.canRedo}
            recordingStatus={recorder.status}
            recordingCountdown={recorder.countdown}
            recordingElapsedSeconds={recorder.elapsedSeconds}
            videoOptions={activeVideoOptions}
            isMobileLayout={viewport.isMobile}
            isSmallMobile={viewport.isSmallMobile}
            audioTracksCollapsed={effectiveAudioTracksCollapsed}
            onToggleAudioTracksCollapsed={() => {
              if (isCompactLandscapePhone) {
                setLandscapeAudioOverride(!effectiveAudioTracksCollapsed);
              } else {
                updateLayout({
                  audioTracksCollapsed:
                    !preferences.layout.audioTracksCollapsed,
                });
              }
            }}
            onTogglePlay={playback.togglePlay}
            onQuickRecordVoice={handleQuickRecordVoice}
            onRestart={() => playback.restart(true)}
            onPrevScene={playback.prevScene}
            onNextScene={playback.nextScene}
            onSeekGlobal={playback.seekGlobal}
            onPlaybackSpeedChange={setPlaybackSpeed}
            onLoopChange={setLoop}
            onSelectAudioClip={audioTimeline.setSelectedClip}
            onUpdateVoiceover={(id, patch) =>
              audioTimeline.updateVoiceoverClip(id, patch)
            }
            onUpdateSfx={(id, patch) => audioTimeline.updateSfxClip(id, patch)}
            onUpdateMusic={(patch) => audioTimeline.updateMusicClip(patch)}
            onToggleSnap={() =>
              audioTimeline.setSnapToScenes((prev) => !prev)
            }
            onUndoAudio={audioTimeline.undo}
            onRedoAudio={audioTimeline.redo}
          />
        </div>
      )}

      {/* Docked Mobile / Portrait-Tablet Quick Bar (Library · Audio · Settings) */}
      {!isRecordingMode && usesBottomSheetLayout && (
        <MobileBottomBar
          activeSheet={activeMobileSheet}
          activeSceneNumber={playback.sceneIndex + 1}
          totalScenes={audioTimeline.effectiveScenes.length}
          isRecordingVoice={
            recorder.status === 'recording' || recorder.status === 'countdown'
          }
          onSelectSheet={handleSelectMobileSheet}
        />
      )}

      {/* Touch Overlays: Left Library Drawer */}
      {!isRecordingMode && usesLeftDrawer && (
        <Sheet
          open={activeMobileSheet === 'library'}
          side="left"
          ariaLabel="Video Library and Scenes"
          onClose={() => setMobileSheet(null)}
        >
          <Sidebar {...sidebarContentProps} />
        </Sheet>
      )}

      {/* Touch Overlays: Mobile / Portrait-Tablet Inspector Bottom Sheet */}
      {!isRecordingMode && usesBottomSheetLayout && (
        <Sheet
          open={
            activeMobileSheet === 'settings' || activeMobileSheet === 'audio'
          }
          side="bottom"
          ariaLabel="Studio Settings and Audio"
          onClose={() => setMobileSheet(null)}
        >
          <SettingsPanel {...settingsContentProps} />
        </Sheet>
      )}

      {/* Touch Overlays: Tablet Landscape Right Inspector Drawer */}
      {!isRecordingMode && usesRightDrawer && (
        <Sheet
          open={activeTabletRightDrawer}
          side="right"
          ariaLabel="Inspector Panel"
          onClose={() => setTabletRightDrawerOpen(false)}
        >
          <SettingsPanel {...settingsContentProps} />
        </Sheet>
      )}

      <ExportDialog
        open={isExportOpen}
        video={activeVideo}
        effectiveScenes={audioTimeline.effectiveScenes}
        currentSceneIndex={playback.sceneIndex}
        studioAspectRatio={preferences.aspectRatio}
        studioBackground={preferences.background}
        videoOptions={activeVideoOptions}
        audioProject={audioTimeline.project}
        assetUrls={audioTimeline.assetUrls}
        captionSettings={preferences.captions}
        onClose={() => setIsExportOpen(false)}
      />
    </div>
  );
}

export default App;
