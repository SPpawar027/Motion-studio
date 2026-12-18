import { Composition, Folder } from 'remotion';
import type { VideoOptionValue } from '../types/video';
import { ASPECT_RATIOS, STUDIO_FPS } from '../utils/canvasTheme';
import { VIDEO_REGISTRY } from '../videos/registry';
import { SceneComposition } from './SceneComposition';
import { VideoComposition } from './VideoComposition';

function getDefaultOptions(
  options?: { id: string; defaultValue: VideoOptionValue }[],
): Record<string, VideoOptionValue> {
  const result: Record<string, VideoOptionValue> = {};
  for (const opt of options ?? []) {
    result[opt.id] = opt.defaultValue;
  }
  return result;
}

export function RemotionRoot() {
  const defaultAspect = ASPECT_RATIOS['9:16'];

  return (
    <>
      {VIDEO_REGISTRY.map((video) => {
        const totalFrames = Math.round(
          video.scenes.reduce((sum, s) => sum + s.duration, 0) * STUDIO_FPS,
        );
        const defaultOptions = getDefaultOptions(video.options);

        return (
          <Folder key={video.id} name={video.id}>
            <Composition
              id={`${video.id}-complete`}
              component={VideoComposition}
              durationInFrames={totalFrames}
              fps={STUDIO_FPS}
              width={defaultAspect.width}
              height={defaultAspect.height}
              defaultProps={{
                videoId: video.id,
                aspectRatioId: '9:16',
                background: { mode: 'transparent', customColor: '#1E1B4B' },
                options: defaultOptions,
              }}
            />

            {video.scenes.map((scene) => (
              <Composition
                key={scene.id}
                id={`${video.id}-${scene.id}`}
                component={SceneComposition}
                durationInFrames={Math.round(scene.duration * STUDIO_FPS)}
                fps={STUDIO_FPS}
                width={defaultAspect.width}
                height={defaultAspect.height}
                defaultProps={{
                  videoId: video.id,
                  sceneId: scene.id,
                  aspectRatioId: '9:16',
                  background: { mode: 'transparent', customColor: '#1E1B4B' },
                  options: defaultOptions,
                }}
              />
            ))}
          </Folder>
        );
      })}
    </>
  );
}
