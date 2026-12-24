import type { VideoOptionDefinition } from '../../types/video';

export const storytellingAssetsConfig = {
  id: '003-storytelling-assets',
  number: '003',
  title: 'Storytelling Overlays',
  description:
    'Reusable transparent & green-screen animation assets (Opening Title, Quote Card, Creator Lower-Third, End Card) built for overlaying in CapCut.',
  tags: ['Overlays', 'CapCut', 'Alpha'],
  projectType: 'explainer' as const,
  presetRevision: 1,
  options: [
    {
      id: 'typographyStyle',
      label: 'Typography Preset',
      description: 'Choose the visual personality for all overlay cards.',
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
      id: 'accentColor',
      label: 'Accent Line Color',
      description: 'Subtle divider & highlight color (avoid green for chroma key).',
      type: 'select',
      defaultValue: 'gold',
      choices: [
        { value: 'gold', label: 'Warm Gold' },
        { value: 'purple', label: 'Studio Purple' },
        { value: 'white', label: 'Pure White' },
        { value: 'rose', label: 'Muted Rose' },
      ],
    },
  ] satisfies VideoOptionDefinition[],
};
