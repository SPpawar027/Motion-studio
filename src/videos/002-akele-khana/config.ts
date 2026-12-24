import type { VideoOptionDefinition } from '../../types/video';

export const AKELE_KHANA_VIDEO_SRC = '/videos/002-akele-khana/original.mp4';
export const AKELE_KHANA_DURATION_SECONDS = 61.9;

export const akeleKhanaConfig = {
  id: '002-akele-khana',
  number: '002',
  title: 'Akele Khana',
  description:
    'Cinematic storytelling reel (International Men’s Day Special). Preserves original 720×1280 30 FPS footage and mixed narration/music track with gentle color grading, camera push-in, and negative-space typography.',
  tags: ['Storytelling', 'Men’s Day', 'Real Video'],
  projectType: 'storytelling' as const,
  hasEmbeddedAudio: true,
  presetRevision: 1,
  options: [
    {
      id: 'colorPreset',
      label: 'Color Grading Preset',
      description: 'Subtle cinematic look preserving natural skin tones.',
      type: 'select',
      defaultValue: 'emotional',
      choices: [
        { value: 'emotional', label: 'Emotional Storytelling' },
        { value: 'warm-cinematic', label: 'Warm Cinematic' },
        { value: 'golden-hour', label: 'Golden Hour' },
        { value: 'soft-vintage', label: 'Soft Vintage' },
        { value: 'moody', label: 'Moody Cinematic' },
        { value: 'bw', label: 'Black & White' },
        { value: 'natural', label: 'Natural (Neutral)' },
      ],
    },
    {
      id: 'cameraMotion',
      label: 'Camera Movement',
      description: 'Gentle frame-based zoom (capped safely for 720p source).',
      type: 'select',
      defaultValue: 'emotional-closeup',
      choices: [
        { value: 'emotional-closeup', label: 'Emotional Close-up' },
        { value: 'slow-push-in', label: 'Slow Push-in' },
        { value: 'reframe-focus', label: 'Reframe (Balance Sky)' },
        { value: 'slow-pull-out', label: 'Slow Pull-out' },
        { value: 'subtle-handheld', label: 'Subtle Handheld' },
        { value: 'smooth-pan', label: 'Smooth Pan' },
        { value: 'static', label: 'Static Hold' },
      ],
    },
    {
      id: 'typographyStyle',
      label: 'Typography Style',
      description: 'Font styling for negative-space title & caption overlays.',
      type: 'select',
      defaultValue: 'editorial-serif',
      choices: [
        { value: 'editorial-serif', label: 'Editorial Serif' },
        { value: 'shayari', label: 'Shayari (Italic Serif)' },
        { value: 'minimal-cinematic', label: 'Minimal Cinematic' },
        { value: 'handwritten', label: 'Handwritten' },
        { value: 'typewriter', label: 'Typewriter' },
      ],
    },
    {
      id: 'showStoryTitles',
      label: 'Show Title & Ending Cards',
      description: 'Displays verified title metadata in upper sky space.',
      type: 'toggle',
      defaultValue: true,
    },
    {
      id: 'compareOriginal',
      label: 'Before / After (Original)',
      description: 'Temporarily bypass color grade and camera zoom to compare raw footage.',
      type: 'toggle',
      defaultValue: false,
    },
  ] satisfies VideoOptionDefinition[],
};
