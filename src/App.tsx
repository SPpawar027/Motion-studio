import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExportDialog } from './components/export/ExportDialog';
import { Navbar, type NavbarSection } from './components/studio/Navbar';
import { PlaybackControls } from './components/studio/PlaybackControls';
import { PreviewCanvas } from './components/studio/PreviewCanvas';
import {
  SettingsPanel,
  type InspectorTab,
} from './components/studio/SettingsPanel';
import { Sidebar } from './components/studio/Sidebar';
import { useAudioPlayback } from './hooks/useAudioPlayback';
import { useAudioTimeline } from './hooks/useAudioTimeline';
import { usePlayback } from './hooks/usePlayback';
import { usePreferences } from './hooks/usePreferences';
import { useVoiceRecorder, type RecordedTake } from './hooks/useVoiceRecorder';
import {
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
  } = usePreferences();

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

  const [activeNav, setActiveNav] = useState<NavbarSection>('studio');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('settings');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSettingsCollapsed, setIsSettingsCollapsed] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isRecordingMode, setIsRecordingMode] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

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
    setIsExportOpen(true);
  }, [audioPreview, playback]);

  const handleOpenAudioPanel = useCallback(() => {
    setIsSettingsCollapsed(false);
    setInspectorTab('audio');
  }, []);

  const handleQuickRecordVoice = useCallback(() => {
    setIsSettingsCollapsed(false);
    setInspectorTab('audio');
    if (
      recorder.status === 'countdown' ||
      recorder.status === 'recording' ||
      recorder.status === 'paused'
    ) {
      recorder.stopRecording();
    } else if (recorder.status !== 'requesting' && recorder.status !== 'processing') {
      recorder.startRecording();
    }
  }, [recorder]);

  const handleSelectNavSection = useCallback((section: NavbarSection) => {
    setActiveNav(section);
    if (section === 'studio') {
      setIsSidebarCollapsed(false);
      setIsSettingsCollapsed(false);
    } else if (section === 'library') {
      setIsSidebarCollapsed(false);
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    } else if (section === 'settings') {
      setIsSettingsCollapsed(false);
      setInspectorTab('settings');
    }
  }, []);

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
      if (isExportOpen) return;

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
    playback,
  ]);

  const handleSelectScene = useCallback(
    (index: number) => {
      playback.selectScene(index);
    },
    [playback],
  );

  const handleReplayScene = useCallback(
    (index: number) => {
      playback.selectScene(index, true);
    },
    [playback],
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

  return (
    <div className={`studio-app ${isRecordingMode ? 'is-recording' : ''}`}>
      {!isRecordingMode && (
        <Navbar
          activeSection={activeNav}
          resolvedTheme={resolvedTheme}
          isSidebarOpen={!isSidebarCollapsed}
          isSettingsOpen={!isSettingsCollapsed}
          onSelectSection={handleSelectNavSection}
          onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
          onToggleSettings={() => setIsSettingsCollapsed((prev) => !prev)}
          onToggleTheme={toggleLightDark}
          onOpenAudioPanel={handleOpenAudioPanel}
          onEnterRecordingMode={enterRecordingMode}
          onOpenExport={handleOpenExport}
        />
      )}

      <div className="studio-workspace">
        {!isRecordingMode && (
          <Sidebar
            videos={VIDEO_REGISTRY}
            activeVideo={activeVideo}
            effectiveScenes={audioTimeline.effectiveScenes}
            activeSceneIndex={playback.sceneIndex}
            isPlaying={playback.isPlaying}
            isCollapsed={isSidebarCollapsed}
            searchInputRef={searchInputRef}
            onToggleCollapse={() => setIsSidebarCollapsed(true)}
            onSelectVideo={setVideoId}
            onSelectScene={handleSelectScene}
            onReplayScene={handleReplayScene}
          />
        )}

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
            isRecordingMode={isRecordingMode}
            countdownValue={countdownValue}
            setPlayerRef={playback.setPlayerRef}
          />
        </div>

        {!isRecordingMode && (
          <SettingsPanel
            activeVideo={activeVideo}
            activeSceneId={playback.activeScene.id}
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            aspectRatio={preferences.aspectRatio}
            background={preferences.background}
            studioTheme={preferences.studioTheme}
            showSafeArea={preferences.showSafeArea}
            recordingCountdown={preferences.recordingCountdown}
            recordingFullscreen={preferences.recordingFullscreen}
            videoOptions={activeVideoOptions}
            isCollapsed={isSettingsCollapsed}
            onToggleCollapse={() => setIsSettingsCollapsed(true)}
            onAspectRatioChange={setAspectRatio}
            onBackgroundChange={setBackground}
            onStudioThemeChange={setStudioTheme}
            onShowSafeAreaChange={setShowSafeArea}
            onRecordingCountdownChange={setRecordingCountdown}
            onRecordingFullscreenChange={setRecordingFullscreen}
            onVideoOptionChange={(optionId, value) =>
              setVideoOption(activeVideo.id, optionId, value)
            }
            onEnterRecordingMode={enterRecordingMode}
            audioPanelProps={{
              project: audioTimeline.project,
              assets: audioTimeline.assets,
              effectiveScenes: audioTimeline.effectiveScenes,
              activeSceneIndex: playback.sceneIndex,
              currentPlayheadSeconds: playback.globalTime,
              selectedClip: audioTimeline.selectedClip,
              recorder,
              playingPreviewId: audioPreview.playingId,
              onTogglePreview: audioPreview.togglePreview,
              onUpdateTrack: audioTimeline.updateTrackSettings,
              onSaveRecordedTake: handleSaveRecordedTake,
              onUploadVoiceover: handleUploadVoiceover,
              onReplaceVoiceover: handleReplaceVoiceover,
              onUpdateVoiceover: (id, patch) =>
                audioTimeline.updateVoiceoverClip(id, patch),
              onDeleteVoiceover: audioTimeline.deleteVoiceoverClip,
              onMatchSceneToClip: audioTimeline.matchSceneDurationToClip,
              onAddSfxAtPlayhead: (sfxId) =>
                audioTimeline.addSfxClip(sfxId, playback.globalTime),
              onUpdateSfx: (id, patch) =>
                audioTimeline.updateSfxClip(id, patch),
              onDeleteSfx: audioTimeline.deleteSfxClip,
              onResetPresets: audioTimeline.resetPresetSfx,
              onUploadMusic: handleUploadMusic,
              onEnableBuiltinMusic: audioTimeline.enableBuiltinMusic,
              onUpdateMusic: (patch) => audioTimeline.updateMusicClip(patch),
              onToggleMusicEnabled: audioTimeline.setMusicEnabled,
              onDeleteMusic: audioTimeline.deleteMusicClip,
              onSetSceneDuration: audioTimeline.setSceneDuration,
              onResetSceneDurations: audioTimeline.resetSceneDurations,
            }}
          />
        )}
      </div>

      {!isRecordingMode && (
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
        onClose={() => setIsExportOpen(false)}
      />
    </div>
  );
}

export default App;
