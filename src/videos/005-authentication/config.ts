import type { VideoOptionDefinition } from '../../types/video';

export const authenticationConfig = {
  id: '005-authentication',
  number: '005',
  title: 'How Authentication Works',
  description:
    '9-scene visual explainer using the dark-navy + purple + orange-sweater StoryKit SVG system (transparent overlay & 1080×1920 @ 60 FPS ready).',
  tags: ['Authentication', 'Tokens', 'Security'],
  projectType: 'explainer' as const,
  presetRevision: 1,
  options: [
    {
      id: 'showLabels',
      label: 'Show Minimal Labels',
      description: 'Toggle crisp caption labels under each scene.',
      type: 'toggle',
      defaultValue: true,
    },
  ] satisfies VideoOptionDefinition[],
};
