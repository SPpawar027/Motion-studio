import { Video } from '@remotion/media';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  DynamicSplitLayout,
  type LayoutKeyframe,
} from '../../../components/visuals/DynamicSplitLayout';
import { RestaurantSceneSvg } from '../../../components/visuals/RestaurantSceneSvg';
import type { SceneRenderProps } from '../../../types/video';
import { AKELE_KHANA_VIDEO_SRC } from '../config';

const OPENING_CAPTIONS = [
  {
    start: 0.0,
    end: 2.7,
    text: 'रेस्टोरेंट की एक टेबल पर एक शख़्स अकेले बैठा था।',
  },
  {
    start: 2.7,
    end: 7.2,
    text: 'सामने खाना था, बगल में खाली कुर्सियाँ और चेहरे पर एक अजीब-सा सुकून।',
  },
  {
    start: 7.2,
    end: 12.2,
    text: 'ना किसी का इंतज़ार, ना किसी से कोई शिकायत। बस चुपचाप अपना खाना खा रहा था।',
  },
];

/**
 * Editorial narration-driven layout keyframes for 0..12.2s:
 * - 0.0s: Animation-led establishing shot (68% animation / 32% speaker)
 * - 2.7s: Smooth 720ms glide to balanced emotional frame (52% / 48%)
 * - 7.2s: Smooth 680ms glide back to animation focus for eating beat (70% / 30%)
 */
const OPENING_LAYOUT_KEYFRAMES: LayoutKeyframe[] = [
  { atSec: 0.0, animationRatio: 0.68 },
  { atSec: 2.7, animationRatio: 0.52, transitionSec: 0.72 },
  { atSec: 7.2, animationRatio: 0.7, transitionSec: 0.68 },
];

export function OpeningRestaurantScene({ muteAudio }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const activeCaption = OPENING_CAPTIONS.find(
    (c) => t >= c.start && t <= c.end,
  );

  // Subtle fade-in at 0..0.4s and gentle close fade at 11.7..12.2s
  const fadeIn = interpolate(frame, [0, Math.round(0.4 * fps)], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - Math.round(0.5 * fps), durationInFrames - 1],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const blackFade = Math.max(fadeIn, fadeOut);

  return (
    <AbsoluteFill style={{ backgroundColor: '#121016', overflow: 'hidden' }}>
      <DynamicSplitLayout
        keyframes={OPENING_LAYOUT_KEYFRAMES}
        captionText={activeCaption?.text}
        animationSlot={<RestaurantSceneSvg />}
        speakerSlot={
          <div
            style={{
              width: '100%',
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Video
              src={AKELE_KHANA_VIDEO_SRC}
              muted={Boolean(muteAudio)}
              volume={0.95}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '50% 42%',
              }}
            />
          </div>
        }
      />

      {blackFade > 0.004 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#000000',
            opacity: blackFade,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
}
