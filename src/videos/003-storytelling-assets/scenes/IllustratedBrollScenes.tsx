import { IllustratedShot } from '../../../components/visuals/IllustratedShot';
import type { SceneRenderProps } from '../../../types/video';

const BASE = '/videos/003-akele-khana-broll';

export function ComingHomeScene(_props: SceneRenderProps) {
  void _props;
  return (
    <IllustratedShot
      src={`${BASE}/scene1-coming-home.jpg`}
      cameraMove="push-in"
      zoomStart={1.0}
      zoomEnd={1.1}
      origin="45% 42%"
      atmosphere="warm-glow"
      vignette={0.32}
      fadeInSec={0.6}
      fadeOutSec={0.5}
    />
  );
}

export function SinglePlateScene(_props: SceneRenderProps) {
  void _props;
  return (
    <IllustratedShot
      src={`${BASE}/scene2-single-plate.jpg`}
      cameraMove="push-in"
      zoomStart={1.0}
      zoomEnd={1.11}
      origin="48% 54%"
      atmosphere="steam"
      vignette={0.36}
      fadeInSec={0.55}
      fadeOutSec={0.55}
    />
  );
}

export function EmptyChairScene(_props: SceneRenderProps) {
  void _props;
  return (
    <IllustratedShot
      src={`${BASE}/scene3-empty-chair.jpg`}
      cameraMove="pan-right"
      zoomStart={1.08}
      zoomEnd={1.13}
      origin="60% 48%"
      atmosphere="dust-motes"
      vignette={0.4}
      fadeInSec={0.6}
      fadeOutSec={0.6}
    />
  );
}

export function PhoneGlowScene(_props: SceneRenderProps) {
  void _props;
  return (
    <IllustratedShot
      src={`${BASE}/scene4-phone-glow.jpg`}
      cameraMove="emotional-hold"
      zoomStart={1.02}
      zoomEnd={1.11}
      origin="48% 42%"
      atmosphere="dust-motes"
      vignette={0.38}
      fadeInSec={0.55}
      fadeOutSec={0.6}
    />
  );
}

export function BalconyDuskScene(_props: SceneRenderProps) {
  void _props;
  return (
    <IllustratedShot
      src={`${BASE}/scene5-balcony-dusk.jpg`}
      cameraMove="pull-out"
      zoomStart={1.0}
      zoomEnd={1.1}
      origin="50% 44%"
      atmosphere="steam"
      vignette={0.28}
      fadeInSec={0.6}
      fadeOutSec={0.65}
    />
  );
}

export function PeacefulMealScene(_props: SceneRenderProps) {
  void _props;
  return (
    <IllustratedShot
      src={`${BASE}/scene6-peaceful-meal.jpg`}
      cameraMove="pull-out"
      zoomStart={1.0}
      zoomEnd={1.09}
      origin="50% 48%"
      atmosphere="warm-glow"
      vignette={0.3}
      fadeInSec={0.6}
      fadeOutSec={0.85}
    />
  );
}
