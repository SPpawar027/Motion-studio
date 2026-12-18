# Motion Studio

A personal desktop web studio for creating and exporting frame-accurate technology explainer animations for **Instagram Reels (9:16)**, **YouTube (16:9)**, and **Square (1:1)** videos using **Remotion**.

## Features

- **Frame-Accurate Remotion Preview & Export**: Both the studio preview (`@remotion/player`) and direct video export (`@remotion/web-renderer`) render the exact same Remotion `<Sequence>` compositions using `useCurrentFrame()`, `useVideoConfig()`, `interpolate()`, and `spring()`.
- **Direct Browser Video Export**: No OBS or separate backend required—render at exact target pixel dimensions (`720p`, `1080p`, `4K`) at `30` or `60 FPS` and download directly from the studio.
- **Alpha Transparency Support**: Export true transparent overlays (`WebM VP9/VP8` with alpha or lossless `PNG Image Sequence` `.zip`) for layering over talking-head footage in Premiere Pro, DaVinci Resolve, CapCut, or Final Cut.
- **Isolated Video Modules**: Each explainer lives in `src/videos/` and registers via `src/videos/registry.ts`, automatically enabling both preview and export.
- **Studio Recording Mode**: Optional distraction-free fullscreen playback (`F` / `Esc`) remains available alongside direct export.
- **Persistent Preferences**: Automatically saves selected video, scene, aspect ratio, background, playback speed, loop, and video options in `localStorage`.

## Setup

```bash
npm install
npm run dev
```

Build & lint checks:

```bash
npm run build
npm run lint
```

No separate Node.js rendering service is required—rendering runs client-side in modern Chromium-based browsers via `@remotion/web-renderer` and WebCodecs.

## Export Formats & Transparency

Click **Export Video** in the top studio toolbar to configure:

- **Scope**: Current Scene, Selected Scenes, or Complete Video (e.g., `001-password-security` at 60 FPS = 25s / 1,500 frames).
- **Aspect Ratio**: `9:16`, `16:9`, `1:1`.
- **Resolution**: `720p`, `1080p` (`1080×1920` default), `4K`.
- **Frame Rate**: `30 FPS` or `60 FPS` (default).
- **Background**:
  - **Transparent (Alpha)**: Removes all canvas fills; checkerboard is displayed only in the Studio preview and never exported. Automatically disabled when **MP4 (H.264)** is selected.
  - **Dark / White**: Clean solid studio backgrounds (`#090D16` / `#FFFFFF`).
  - **Green Screen (`#00FF00`)**: Chroma-key safe opaque palette with zero green foregrounds.
  - **Custom Color**: Any hex color.
- **Encoding Quality & Compression**: Adjustable bitrate presets (**Compact**, **Balanced**, **High**, **Ultra**) for both MP4 (H.264) and WebM (VP9/VP8).
- **Supported Format & Codec Combinations**:
  - **WebM (VP9 / VP8)**: Supports true alpha transparency (`yuva420p`) as well as solid backgrounds.
  - **MP4 (H.264)**: Encodes with `fastStart` moov-atom placement and 2s keyframe intervals for universal playback in QuickTime, VLC, Premiere Pro, DaVinci Resolve, Final Cut Pro, Instagram Reels, and YouTube. Available for solid backgrounds (`Dark`, `White`, `Green Screen`, `Custom Color`).
  - **PNG Image Sequence (.zip)**: Lossless RGBA PNG frames packaged into a `.zip` archive; works across browsers as a universal lossless fallback with full alpha transparency.

> **Transparency Limitations**: Browser WebCodecs support for VP9/VP8 alpha encoding depends on your browser and hardware encoder (Chromium/Chrome/Edge provide the best support; Safari/Firefox may not support transparent WebM encoding). Motion Studio automatically probes `canRenderMediaOnWeb()` before rendering and offers **PNG Image Sequence (.zip)** whenever transparent WebM encoding is unavailable.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / Pause |
| `R` | Restart video from beginning |
| `←` / `→` | Previous / Next scene |
| `F` | Toggle Recording Mode |
| `Esc` | Exit Recording Mode / Close Export Dialog |

## Creating a New Video Module

1. Create `src/videos/002-your-topic/` with `config.ts`, `scenes/`, `assets/`, and `index.tsx`.
2. Build deterministic scene components using `useCurrentFrame()`, `useVideoConfig()`, `interpolate()`, `spring()`, and shared components from `src/components/visuals/`.
3. Export a `VideoDefinition` from `src/videos/002-your-topic/index.tsx`.
4. Register it in `VIDEO_REGISTRY` inside `src/videos/registry.ts`.

## Voiceover, Sound Effects & Background Music

Open the **Audio** tab in the right-side Inspector panel to manage three independent tracks (**Voiceover**, **Sound Effects**, and **Background Music**):

- **Direct Microphone Recording**:
  - Select your microphone device, choose **Current Scene** or **Complete Video** scope, and click **Record (3s Countdown)**.
  - Use headphones during recording so speakers do not bleed into the microphone (studio playback is automatically muted while recording by default).
  - Supports Pause, Resume, Stop, live input level meter, waveform preview, Re-record, Download, and saving directly to the Voiceover track.
- **Audio Upload**: Upload existing `MP3`, `WAV`, `M4A`, or `WebM` voiceovers or background music tracks. All uploaded and recorded audio blobs persist locally in **IndexedDB**.
- **Two Synchronization Workflows**:
  - **Video-First**: Play the animation while recording narration directly at the timeline position.
  - **Voice-First**: Record or upload narration first, then adjust scene durations in **Scene Timing (Voice-First)** (or click **Match Scene**) so scene start times and total duration recalculate automatically without editing code.
- **Multi-Track Timeline Editing**: Drag clips, trim edges, snap to scene boundaries, adjust individual clip volume/fades, toggle music looping and voiceover ducking, and use **Undo / Redo** (`⌘Z` / `⇧⌘Z`).
- **Audio Export**: MP4 (`H.264 + AAC`) and WebM (`VP9/VP8 + Opus`) exports include all enabled audio tracks with fade envelopes and anti-clipping headroom, or toggle **Include enabled audio tracks** off in the Export dialog for video-only output.
