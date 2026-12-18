import type {
  AspectRatioId,
  BackgroundSettings,
  VideoOptionValue,
} from '../types/video';
import { VideoComposition } from './VideoComposition';

export type SceneCompositionProps = {
  videoId: string;
  sceneId: string;
  aspectRatioId: AspectRatioId;
  background: BackgroundSettings;
  options: Record<string, VideoOptionValue>;
};

export function SceneComposition({
  videoId,
  sceneId,
  aspectRatioId,
  background,
  options,
}: SceneCompositionProps) {
  return (
    <VideoComposition
      videoId={videoId}
      sceneIds={[sceneId]}
      aspectRatioId={aspectRatioId}
      background={background}
      options={options}
    />
  );
}
