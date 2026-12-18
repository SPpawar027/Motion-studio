import { clamp } from '../../../utils/animation';

export type CharacterRole = 'user' | 'developer';

export type CharacterPosture = 'standing' | 'sitting';

export type CharacterExpression =
  | 'neutral'
  | 'curious'
  | 'confused'
  | 'surprised'
  | 'shocked'
  | 'thinking'
  | 'focused'
  | 'explaining'
  | 'alert'
  | 'happy'
  | 'relieved'
  | 'guilty';

export type CharacterPose =
  | 'idle'
  | 'holdingPhone'
  | 'typingLaptop'
  | 'thinkingChin'
  | 'peeking'
  | 'stopHand'
  | 'presenting'
  | 'pointingUp'
  | 'thumbsUp'
  | 'shrug';

export type CharacterLookAt =
  | 'center'
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'down-right'
  | 'down-left';

export interface ArmAngles {
  /** Upper arm rotation from downward vertical (positive swings forward/left, negative forward/right in local space). */
  leftUpperDeg: number;
  leftForearmDeg: number;
  rightUpperDeg: number;
  rightForearmDeg: number;
  torsoLeanDeg: number;
}

const POSE_RIGS: Record<CharacterPose, ArmAngles> = {
  idle: {
    leftUpperDeg: 8,
    leftForearmDeg: -10,
    rightUpperDeg: -8,
    rightForearmDeg: 10,
    torsoLeanDeg: 0,
  },
  holdingPhone: {
    leftUpperDeg: 16,
    leftForearmDeg: -28,
    rightUpperDeg: -42,
    rightForearmDeg: -58,
    torsoLeanDeg: 2,
  },
  typingLaptop: {
    leftUpperDeg: -34,
    leftForearmDeg: -54,
    rightUpperDeg: -40,
    rightForearmDeg: -50,
    torsoLeanDeg: 6,
  },
  thinkingChin: {
    leftUpperDeg: 14,
    leftForearmDeg: -20,
    rightUpperDeg: -54,
    rightForearmDeg: -88,
    torsoLeanDeg: -2,
  },
  peeking: {
    leftUpperDeg: -22,
    leftForearmDeg: -48,
    rightUpperDeg: -30,
    rightForearmDeg: -54,
    torsoLeanDeg: 8,
  },
  stopHand: {
    leftUpperDeg: -26,
    leftForearmDeg: -42,
    rightUpperDeg: -68,
    rightForearmDeg: -38,
    torsoLeanDeg: 1,
  },
  presenting: {
    leftUpperDeg: 12,
    leftForearmDeg: -18,
    rightUpperDeg: -58,
    rightForearmDeg: -18,
    torsoLeanDeg: 2,
  },
  pointingUp: {
    leftUpperDeg: 10,
    leftForearmDeg: -14,
    rightUpperDeg: -88,
    rightForearmDeg: -22,
    torsoLeanDeg: 2,
  },
  thumbsUp: {
    leftUpperDeg: 14,
    leftForearmDeg: -22,
    rightUpperDeg: -52,
    rightForearmDeg: -54,
    torsoLeanDeg: 0,
  },
  shrug: {
    leftUpperDeg: 42,
    leftForearmDeg: -42,
    rightUpperDeg: -42,
    rightForearmDeg: 42,
    torsoLeanDeg: -2,
  },
};

export function lerpAngle(a: number, b: number, t: number): number {
  const k = clamp(t, 0, 1);
  return a + (b - a) * k;
}

/**
 * Smoothly blends between two character poses (default cubic ease-in-out progress 0..1)
 * so transitions between sitting typing, surprised reactions, and explaining gestures never snap.
 */
export function interpolatePoseRig(
  fromPose: CharacterPose,
  toPose: CharacterPose,
  progress = 1,
): ArmAngles {
  const a = POSE_RIGS[fromPose];
  const b = POSE_RIGS[toPose];
  const t = clamp(progress, 0, 1);
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return {
    leftUpperDeg: lerpAngle(a.leftUpperDeg, b.leftUpperDeg, eased),
    leftForearmDeg: lerpAngle(a.leftForearmDeg, b.leftForearmDeg, eased),
    rightUpperDeg: lerpAngle(a.rightUpperDeg, b.rightUpperDeg, eased),
    rightForearmDeg: lerpAngle(a.rightForearmDeg, b.rightForearmDeg, eased),
    torsoLeanDeg: lerpAngle(a.torsoLeanDeg, b.torsoLeanDeg, eased),
  };
}
