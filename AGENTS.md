# AGENTS.md — Motion Studio Guide for AI Agents

This repository is a personal technology animation studio built with React, TypeScript, Vite, Remotion (`remotion`, `@remotion/player`, `@remotion/web-renderer`), Motion (`motion/react`), and Lucide icons.

## Architecture Overview

```text
src/
├── components/
│   ├── studio/          # Core studio shell (Sidebar, PreviewCanvas, SettingsPanel, PlaybackControls)
│   ├── audio/           # AudioPanel, VoiceRecorder, AudioMixer (3-level + ducking), VoiceEnhancementPanel
│   ├── visuals/         # Reusable primitives (Phone, Browser, Server, Database, AnimatedArrow, Captions)
│   │   └── characters/  # Pose-rigged 2D SVG Character system (poseRig.ts, Character.tsx)
│   └── export/          # Export dialog, settings, and progress UI
├── hooks/
│   ├── usePlayback.ts   # Remotion Player controller, seeking, scene offsets
│   ├── usePreferences.ts# localStorage persistence (aspect ratio, bg, captions, theme, video options)
│   ├── useAudioTimeline.ts # IndexedDB project audio, 3-level mixer, undo/redo, voice enhancement state
│   └── useVideoExport.ts# Export configuration, capability probing, progress & cancellation
├── remotion/
│   ├── Root.tsx             # RemotionRoot registering all videos & individual scenes
│   ├── VideoComposition.tsx # Shared multi-scene Sequenced composition + CaptionsOverlay + Audio mixer
│   └── SceneComposition.tsx # Single-scene composition wrapper
├── services/
│   ├── audio/
│   │   ├── audioProcessing.ts  # 3-level mixer resolution, meters, ducking & scene timing
│   │   ├── voiceEnhancement.ts # Non-destructive Web Audio DSP (silence trim, WSOLA speed, EQ, segmentMap)
│   │   ├── audioStorage.ts     # IndexedDB persistence for audio blobs & per-video mixer projects
│   │   └── sfxCatalog.ts       # Shared sound effect library metadata
│   └── export/
│       ├── capabilities.ts  # Browser WebCodecs/alpha probing via canRenderMediaOnWeb()
│       ├── exportService.ts # Direct browser rendering via renderMediaOnWeb() & renderFramesOnWeb()
│       └── filename.ts      # Target resolution & deterministic filename helpers
├── types/
│   ├── audio.ts         # 3-level mixer, ducking, voice enhancement & segmentMap types
│   ├── video.ts         # VideoDefinition, CaptionSegment, CaptionSettings, CanvasTheme
│   └── export.ts        # ExportConfig, ExportMetrics, ExportProgressState
├── utils/
│   ├── animation.ts     # Frame-based helpers wrapping Remotion interpolate() & spring()
│   ├── motionPresets.ts # Reusable deterministic entrance/exit transforms & CameraStage
│   ├── canvasTheme.ts   # Aspect ratios and theme palettes (including transparent & green screen)
│   └── storage.ts       # localStorage load/save helpers
├── videos/
│   ├── 001-password-security/
│   │   ├── assets/      # Video-local layout frames & constants
│   │   ├── scenes/      # Independent Remotion-driven scene components
│   │   ├── config.ts    # Metadata & configurable options
│   │   └── index.tsx    # VideoDefinition export
│   └── registry.ts      # Typed registry of all videos
└── App.tsx              # Composes studio hooks, keyboard shortcuts, recording mode & export dialog
```

## Frame-Based Animation Guidelines

1. **Single Shared Implementation**
   - The exact same scene components render inside both Studio Preview (`@remotion/player`'s `<Player>`) and Export (`@remotion/web-renderer`). Never duplicate animations for preview vs. export.
2. **Remotion Timing Hooks Only**
   - Every scene must derive 100% of its visual state from `useCurrentFrame()` and `useVideoConfig()` (plus `interpolate()`, `spring()`, and helpers in `src/utils/animation.ts`).
   - Inside `<Sequence>`, `useCurrentFrame()` is automatically local to the scene (`0 .. durationInFrames - 1`).
   - **Never** use `setTimeout`, `setInterval`, `Date.now()`, `requestAnimationFrame`, or CSS `transition` / `@keyframes` inside scene or visual components.
3. **Keep Studio Logic Separate from Video Logic**
   - Never hardcode video IDs or scene names inside `src/components/studio/*`, `src/components/export/*`, or `src/remotion/*`.
   - Declare interactive per-video controls via `options?: VideoOptionDefinition[]` in the video's `config.ts`.
4. **Multi-Aspect Ratio & Resolution Independence**
   - Scenes author against canonical aspect dimensions (`9:16`: `1080×1920`, `16:9`: `1920×1080`, `1:1`: `1080×1080`). `VideoComposition` scales cleanly to `720p`, `1080p`, or `4K` at `scale: 1` without distortion.
   - Keep important `9:16` content inside Instagram's safe viewing bounds (avoid top `220px`, bottom `380px`, right `110px`).
5. **Transparency & Chroma Key Safety**
   - Always use `theme` (`CanvasTheme`) colors.
   - In `transparent` mode, `VideoComposition` sets `backgroundColor: 'transparent'` with no grid or checkerboard (the checkerboard lives strictly in `PreviewCanvas`).
   - In `green` mode (`#00FF00`), never render green foreground elements, `backdropFilter`, `mixBlendMode`, shadows, or partial opacity fades over `#00FF00`. Wrap fade-in opacities on elements sitting directly over the canvas background with `greenSafeOpacity(value, theme.isGreenScreen)` from `src/utils/animation.ts` so cards and pure `#FFFFFF` text stay 100% opaque with zero green spill.

## Adding a New Video Module

Follow the sequential 3-digit folder naming convention under `src/videos/` (planned future topics—do not scaffold until requested):

```text
src/videos/
├── 001-password-security/
├── 002-deep-linking/
├── 003-authentication/
├── 004-database-indexing/
├── 005-race-conditions/
├── 006-push-notifications/
└── registry.ts
```

1. Create `src/videos/00N-your-topic/` with `config.ts`, `scenes/*.tsx`, `assets/`, and `index.tsx`.
2. Build scenes using `useCurrentFrame()`, `useVideoConfig()`, `interpolate()`, `spring()`, and reusable components in `src/components/visuals/`.
3. Export a `VideoDefinition` from `src/videos/00N-your-topic/index.tsx`.
4. Add it to `VIDEO_REGISTRY` in `src/videos/registry.ts`.
5. Both `RemotionRoot` (`src/remotion/Root.tsx`) and `ExportDialog` automatically pick up the new video and its scenes.
6. Run `npm run build` and `npm run lint` to verify.

## Audio Architecture & Adding Sound Effects to Future Videos

- **Three Independent Tracks**: `voiceover`, `sfx`, and `music`, each with independent volume, mute, and timeline visibility stored per video project in IndexedDB (`motion-studio-audio-v1` via `src/services/audio/audioStorage.ts`).
- **Remotion Synchronization**: `VideoComposition.tsx` mounts `<Audio>` from `@remotion/media` (required by `@remotion/web-renderer`—never use `<Audio>`/`<Html5Audio>` from `remotion`) inside `<Sequence>` blocks using `computeClipFrameVolume()` (`src/services/audio/audioProcessing.ts`) for deterministic fade-in, fade-out, music ducking during voiceover, and anti-clipping headroom across both Studio `<Player>` preview and `@remotion/web-renderer` export.
- **Shared Sound Effects Library**: Located in `public/audio/sound-effects/*.wav` and cataloged in `src/services/audio/sfxCatalog.ts` (`mouse-click`, `button-tap`, `keyboard-typing`, `whoosh`, `pop`, `data-transfer`, `notification`, `success`, `error`, `transition`, `lock`, `unlock`, `reveal`, `hashing-process`).
- **Defining Event-Synced Sound Effects in a Video Module**:
  1. Add `presetSfx?: VideoPresetSfxEvent[]` to the video's `config.ts`.
  2. Reference `sfxId`, `sceneId`, `offsetInScene` (seconds from the start of that scene), optional `duration`, `volume`, and optional `whenOptionEquals` condition.
  3. Because preset events anchor to `sceneId + offsetInScene`, adjusting scene durations in the Voice-first workflow automatically shifts downstream scene SFX timing.
- **Three-Level Audio Hierarchy & Auto Ducking**: `resolveAudioClipsForComposition()` and `computeMixerMetersAtTime()` (`src/services/audio/audioProcessing.ts`) apply `Master (volume/mute/limiter) -> Track (volume/mute/solo) -> Clip (volume/mute/fades)` identically across preview meters and Remotion export `<Audio>` gain callbacks, automatically ducking background music and loud SFX (`>= 0.45`) when voiceover intervals are active.
- **Non-Destructive Voiceover Processing & `segmentMap` Remapping**: `processVoiceoverAudioBuffer()` (`src/services/audio/voiceEnhancement.ts`) keeps the raw upload/recording untouched (`originalStaticSrc`/`originalAssetId`) and outputs an enhanced WAV alongside a `segmentMap`. When voiceover enhancement is applied or reset, `VideoComposition` remaps `video.captions` dynamically via `remapTimeThroughSegmentMap()`, while scene durations and anchored SFX recalculate automatically.
- **Reusable Character Rig & Motion System**: Use `<Character>` (`src/components/visuals/characters/Character.tsx`) and `interpolatePoseRig()` (`poseRig.ts`) for smooth sitting/standing transitions, two-segment connected elbows/forearms, eye gaze (`lookAt`), and natural sitting desk + laptop geometry (screen oriented toward the character). Use deterministic entrance/exit helpers and `<CameraStage>` from `src/utils/motionPresets.ts` so every scene builds progressively instead of revealing all cards at frame 0.
- **Speech Recognition Extensibility**: `VoiceoverClip` reserves `transcriptTimestamps?: TranscriptWordTimestamp[]` in `src/types/audio.ts` for future Whisper/STT word-level integration without coupling external AI dependencies.
