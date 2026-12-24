import {
  CinematicStage,
  type StorytellingOverlayCue,
} from '../../../components/visuals/CinematicStage';
import type { SceneRenderProps } from '../../../types/video';
import type {
  CameraMotionPresetId,
  ColorGradePresetId,
  StorytellingTypographyId,
} from '../../../utils/cinematicPresets';
import { AKELE_KHANA_VIDEO_SRC } from '../config';

/**
 * Only verified title/credit metadata is shown as overlay typography.
 * Spoken Hindi/Hinglish dialogue is NOT invented because Whisper/ASR is unavailable locally.
 * Add verified transcript cues below once transcribed.
 */
const VERIFIED_TITLE_CUES: StorytellingOverlayCue[] = [
  {
    id: 'opening-title',
    startSec: 0.3,
    endSec: 3.1,
    text: 'Akele Khana',
    subtext: "International Men's Day Special",
    position: 'top-space',
  },
  {
    id: 'closing-card',
    startSec: 58.6,
    endSec: 61.6,
    text: 'Akele Khana',
    subtext: '@_aksnama_',
    position: 'top-space',
  },
];

export function AkeleKhanaScene({ options, muteAudio }: SceneRenderProps) {
  const colorPreset =
    (options.colorPreset as ColorGradePresetId) ?? 'emotional';
  const cameraMotion =
    (options.cameraMotion as CameraMotionPresetId) ?? 'emotional-closeup';
  const typographyStyle =
    (options.typographyStyle as StorytellingTypographyId) ?? 'editorial-serif';
  const showStoryTitles = options.showStoryTitles !== false;
  const compareOriginal = Boolean(options.compareOriginal);

  return (
    <CinematicStage
      src={AKELE_KHANA_VIDEO_SRC}
      colorPreset={colorPreset}
      colorIntensity={0.85}
      compareOriginal={compareOriginal}
      cameraMotion={cameraMotion}
      typographyStyle={typographyStyle}
      fadeInSec={0.65}
      fadeOutSec={0.85}
      overlayCues={showStoryTitles ? VERIFIED_TITLE_CUES : []}
      creatorHandle={showStoryTitles ? '@_aksnama_' : undefined}
      muteOriginalAudio={Boolean(muteAudio)}
      originalVolume={0.92}
    />
  );
}
