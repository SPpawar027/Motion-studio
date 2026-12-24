import type { SceneRenderProps } from '../../../types/video';
import { FullRapidoOtpScene } from '../../006-rapido-otp/scenes/FullRapidoOtpScene';
import { RAPIDO_OTP_HC_VIDEO_SRC } from '../config';

export function FullRapidoOtpHighContrastScene(props: SceneRenderProps) {
  return <FullRapidoOtpScene {...props} videoSrc={RAPIDO_OTP_HC_VIDEO_SRC} />;
}
