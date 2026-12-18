export interface MicrophoneDeviceOption {
  deviceId: string;
  label: string;
}

export function isMediaRecorderSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export function getPreferredRecordingMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return 'audio/webm';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

export async function listMicrophoneDevices(): Promise<
  MicrophoneDeviceOption[]
> {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices
    .filter((d) => d.kind === 'audioinput')
    .map((d, idx) => ({
      deviceId: d.deviceId,
      label: d.label || `Microphone ${idx + 1}`,
    }));
}

export async function requestMicrophoneStream(
  deviceId?: string,
): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error(
      'Microphone recording is not supported in this browser.',
    );
  }

  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: deviceId ? { exact: deviceId } : undefined,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
  } catch (err) {
    if (err instanceof DOMException) {
      if (
        err.name === 'NotAllowedError' ||
        err.name === 'PermissionDeniedError'
      ) {
        throw new Error(
          'Microphone permission was denied. Allow microphone access in browser settings and retry.',
          { cause: err },
        );
      }
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        throw new Error('No microphone input device was found.', { cause: err });
      }
      if (err.name === 'NotReadableError') {
        throw new Error(
          'Microphone is currently in use by another application.',
          { cause: err },
        );
      }
    }
    throw err instanceof Error
      ? err
      : new Error('Unable to access microphone.');
  }
}

export function formatMicrophoneError(err: unknown): string {
  return err instanceof Error
    ? err.message
    : 'An unexpected microphone error occurred.';
}
