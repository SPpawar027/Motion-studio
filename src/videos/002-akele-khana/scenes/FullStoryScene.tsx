import { Video } from '@remotion/media';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  DeskWorkSceneSvg,
  EmotionalCloseupSceneSvg,
  FriendsCafeSceneSvg,
  PhoneNightSceneSvg,
  ReflectionWindowSceneSvg,
} from '../../../components/visuals/AkeleKhanaScenesSvg';
import {
  DynamicSplitLayout,
  type LayoutKeyframe,
} from '../../../components/visuals/DynamicSplitLayout';
import { RestaurantSceneSvg } from '../../../components/visuals/RestaurantSceneSvg';
import type { SceneRenderProps } from '../../../types/video';
import { AKELE_KHANA_VIDEO_SRC } from '../config';

const FULL_CAPTIONS = [
  { start: 0.0, end: 2.7, text: 'रेस्टोरेंट की एक टेबल पर एक शख़्स अकेले बैठा था।' },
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
  {
    start: 12.2,
    end: 17.2,
    text: 'उसे देखकर एक ख़याल आया। हम मर्द ना, अक्सर अकेले रहना सीख ही जाते हैं।',
  },
  { start: 17.2, end: 20.2, text: 'लेकिन अकेले रहना चाहते हैं, ये ज़रूरी नहीं।' },
  {
    start: 20.2,
    end: 24.5,
    text: 'बहुत कुछ होता है कहने को, मगर हर बात ज़ुबां तक नहीं आती है।',
  },
  {
    start: 24.5,
    end: 26.75,
    text: 'कभी दोस्तों के बीच हँस लेते हैं,',
  },
  {
    start: 26.75,
    end: 29.0,
    text: 'कभी काम में ख़ुद को उलझा लेते हैं,',
  },
  {
    start: 29.0,
    end: 32.5,
    text: 'और कभी फ़ोन की स्क्रीन में अपनी ख़ामोशी छुपा लेते हैं।',
  },
  {
    start: 32.5,
    end: 37.5,
    text: 'कहते हैं कि मर्द रोते नहीं, पर हर बार आँसू छुपाना भी ज़रूरी नहीं।',
  },
  {
    start: 37.5,
    end: 39.73,
    text: 'कभी दिल भारी हो तो कह भी देना,',
  },
  {
    start: 39.73,
    end: 42.15,
    text: 'कभी मन उदास हो तो रो भी लेना,',
  },
  {
    start: 42.15,
    end: 44.75,
    text: 'क्योंकि हर बार मज़बूत दिखना ज़रूरी नहीं,',
  },
  {
    start: 44.75,
    end: 48.5,
    text: 'कभी किसी का सहारा लेना भी ग़लत नहीं।',
  },
  {
    start: 48.5,
    end: 55.2,
    text: 'एक दिन ऐसा भी आना चाहिए, जब किसी के आने की ख़ुशी हो, किसी के जाने का दुख भी हो, मगर कोई मलाल नहीं।',
  },
  {
    start: 55.2,
    end: 61.9,
    text: 'जब बस एक टेबल, एक प्लेट और तुम हो, और उस पल में कोई कमी नहीं।',
  },
];

/**
 * Editorial narration-driven layout keyframes synced to exact re-transcribed audio boundaries.
 */
const FULL_LAYOUT_KEYFRAMES: LayoutKeyframe[] = [
  { atSec: 0.0, animationRatio: 0.68 },
  { atSec: 2.7, animationRatio: 0.52, transitionSec: 0.72 },
  { atSec: 7.2, animationRatio: 0.7, transitionSec: 0.68 },
  { atSec: 12.2, animationRatio: 0.44, transitionSec: 0.8 },
  { atSec: 17.2, animationRatio: 0.62, transitionSec: 0.72 },
  { atSec: 24.5, animationRatio: 0.72, transitionSec: 0.55 },
  { atSec: 26.75, animationRatio: 0.66, transitionSec: 0.5 },
  { atSec: 29.0, animationRatio: 0.66, transitionSec: 0.5 },
  { atSec: 32.5, animationRatio: 0.54, transitionSec: 0.65 },
  { atSec: 34.4, animationRatio: 0.66, transitionSec: 0.6 },
  { atSec: 37.5, animationRatio: 0.44, transitionSec: 0.75 },
  { atSec: 44.75, animationRatio: 0.58, transitionSec: 0.7 },
  { atSec: 48.5, animationRatio: 0.64, transitionSec: 0.76 },
  { atSec: 55.2, animationRatio: 0.76, transitionSec: 0.8 },
];

export function FullStoryScene({ muteAudio }: SceneRenderProps) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const activeCaption = FULL_CAPTIONS.find((c) => t >= c.start && t <= c.end);

  const fadeIn = interpolate(frame, [0, Math.round(0.45 * fps)], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - Math.round(0.95 * fps), durationInFrames - 1],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const blackFade = Math.max(fadeIn, fadeOut);

  const activeStoryVisual =
    t < 12.2 ? (
      <RestaurantSceneSvg timeSec={t} />
    ) : t < 24.5 ? (
      <ReflectionWindowSceneSvg localSec={t - 12.2} />
    ) : t < 26.75 ? (
      <FriendsCafeSceneSvg localSec={t - 24.5} />
    ) : t < 29.0 ? (
      <DeskWorkSceneSvg localSec={t - 26.75} />
    ) : t < 32.5 ? (
      <PhoneNightSceneSvg localSec={t - 29.0} />
    ) : t < 37.5 ? (
      <EmotionalCloseupSceneSvg localSec={t - 32.5} />
    ) : t < 48.5 ? (
      <ReflectionWindowSceneSvg localSec={t - 37.5} />
    ) : (
      <RestaurantSceneSvg timeSec={4.5 + (t - 48.5) * 0.55} />
    );

  return (
    <AbsoluteFill style={{ backgroundColor: '#121016', overflow: 'hidden' }}>
      <DynamicSplitLayout
        keyframes={FULL_LAYOUT_KEYFRAMES}
        captionText={activeCaption?.text}
        animationSlot={activeStoryVisual}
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
