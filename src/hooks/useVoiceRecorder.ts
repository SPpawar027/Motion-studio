import { useCallback, useEffect, useRef, useState } from 'react';
import { decodeAudioAndExtractPeaks } from '../services/audio/audioProcessing';
import {
  formatMicrophoneError,
  getPreferredRecordingMimeType,
  isMediaRecorderSupported,
  listMicrophoneDevices,
  requestMicrophoneStream,
  type MicrophoneDeviceOption,
} from '../services/audio/recordingService';

export type RecordingStatus =
  | 'idle'
  | 'requesting'
  | 'countdown'
  | 'recording'
  | 'paused'
  | 'processing'
  | 'ready'
  | 'error';

export type RecordingScope = 'scene' | 'complete';

export interface RecordedTake {
  blob: Blob;
  url: string;
  mimeType: string;
  durationSeconds: number;
  waveformPeaks: number[];
  scope: RecordingScope;
  startTimeOnTimeline: number;
  sceneId?: string;
}

export interface UseVoiceRecorderOptions {
  onBeforeStartSync?: (scope: RecordingScope) => number;
  onStartPlaybackSync?: (scope: RecordingScope) => void;
  onPausePlaybackSync?: () => void;
  onResumePlaybackSync?: () => void;
  onStopPlaybackSync?: () => void;
}

export function useVoiceRecorder({
  onBeforeStartSync,
  onStartPlaybackSync,
  onPausePlaybackSync,
  onResumePlaybackSync,
  onStopPlaybackSync,
}: UseVoiceRecorderOptions) {
  const [devices, setDevices] = useState<MicrophoneDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [scope, setScope] = useState<RecordingScope>('scene');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [muteStudioAudio, setMuteStudioAudio] = useState<boolean>(true);
  const [syncAnimation, setSyncAnimation] = useState<boolean>(true);
  const [lastTake, setLastTake] = useState<RecordedTake | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRafRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const durationTimerRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef<number>(0);
  const segmentStartMsRef = useRef<number>(0);
  const startTimelineTimeRef = useRef<number>(0);
  const lastTakeUrlRef = useRef<string | null>(null);

  const refreshDevices = useCallback(async () => {
    try {
      const list = await listMicrophoneDevices();
      setDevices(list);
      if (list.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(list[0].deviceId);
      }
    } catch {
      // Ignore enumerate failure before permission
    }
  }, [selectedDeviceId]);

  useEffect(() => {
    let active = true;
    listMicrophoneDevices()
      .then((list) => {
        if (!active) return;
        setDevices(list);
        if (list.length > 0) {
          setSelectedDeviceId((prev) => prev || list[0].deviceId);
        }
      })
      .catch(() => {
        // Ignore enumerate failure before permission
      });
    return () => {
      active = false;
    };
  }, []);

  const stopMeterAndStream = useCallback(() => {
    if (analyserRafRef.current !== null) {
      cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setMicLevel(0);
  }, []);

  const clearTimers = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (durationTimerRef.current !== null) {
      window.clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    setCountdown(null);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      stopMeterAndStream();
      if (lastTakeUrlRef.current) {
        URL.revokeObjectURL(lastTakeUrlRef.current);
      }
    };
  }, [clearTimers, stopMeterAndStream]);

  const startLiveMeter = useCallback((stream: MediaStream) => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    const update = () => {
      analyser.getByteTimeDomainData(data);
      let sumSq = 0;
      for (let i = 0; i < data.length; i++) {
        const norm = (data[i] - 128) / 128;
        sumSq += norm * norm;
      }
      const rms = Math.sqrt(sumSq / data.length);
      setMicLevel(Math.min(1, rms * 3.2));
      analyserRafRef.current = requestAnimationFrame(update);
    };
    analyserRafRef.current = requestAnimationFrame(update);
  }, []);

  const startRecording = useCallback(
    async (customScope?: RecordingScope) => {
      const targetScope = customScope ?? scope;
      if (!isMediaRecorderSupported()) {
        setStatus('error');
        setErrorMessage('MediaRecorder API is unavailable in this browser.');
        return;
      }

      clearTimers();
      stopMeterAndStream();
      setErrorMessage(null);
      setElapsedSeconds(0);
      accumulatedMsRef.current = 0;

      if (lastTakeUrlRef.current) {
        URL.revokeObjectURL(lastTakeUrlRef.current);
        lastTakeUrlRef.current = null;
      }
      setLastTake(null);

      setStatus('requesting');

      let stream: MediaStream;
      try {
        stream = await requestMicrophoneStream(selectedDeviceId || undefined);
        streamRef.current = stream;
        await refreshDevices();
        startLiveMeter(stream);
      } catch (err) {
        setStatus('error');
        setErrorMessage(formatMicrophoneError(err));
        return;
      }

      startTimelineTimeRef.current = onBeforeStartSync
        ? onBeforeStartSync(targetScope)
        : 0;

      const beginMediaRecorder = () => {
        const mimeType = getPreferredRecordingMimeType();
        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);

        chunksRef.current = [];
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          clearTimers();
          stopMeterAndStream();
          if (syncAnimation) {
            onStopPlaybackSync?.();
          }

          setStatus('processing');
          const resolvedMime =
            recorder.mimeType || mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: resolvedMime });
          const url = URL.createObjectURL(blob);
          lastTakeUrlRef.current = url;

          try {
            const meta = await decodeAudioAndExtractPeaks(blob, 140);
            setLastTake({
              blob,
              url,
              mimeType: resolvedMime,
              durationSeconds: meta.durationSeconds,
              waveformPeaks: meta.waveformPeaks,
              scope: targetScope,
              startTimeOnTimeline: startTimelineTimeRef.current,
            });
            setStatus('ready');
          } catch {
            const fallbackDur = Math.max(0.2, accumulatedMsRef.current / 1000);
            setLastTake({
              blob,
              url,
              mimeType: resolvedMime,
              durationSeconds: fallbackDur,
              waveformPeaks: new Array(60).fill(0.35),
              scope: targetScope,
              startTimeOnTimeline: startTimelineTimeRef.current,
            });
            setStatus('ready');
          }
        };

        recorderRef.current = recorder;
        recorder.start(120);
        segmentStartMsRef.current = performance.now();
        setStatus('recording');

        if (syncAnimation) {
          onStartPlaybackSync?.(targetScope);
        }

        durationTimerRef.current = window.setInterval(() => {
          const current =
            accumulatedMsRef.current +
            (performance.now() - segmentStartMsRef.current);
          setElapsedSeconds(current / 1000);
        }, 80);
      };

      // Three-second countdown before capture
      let remaining = 3;
      setStatus('countdown');
      setCountdown(remaining);
      countdownTimerRef.current = window.setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          if (countdownTimerRef.current !== null) {
            window.clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          setCountdown(null);
          beginMediaRecorder();
        } else {
          setCountdown(remaining);
        }
      }, 1000);
    },
    [
      clearTimers,
      onBeforeStartSync,
      onStartPlaybackSync,
      onStopPlaybackSync,
      refreshDevices,
      scope,
      selectedDeviceId,
      startLiveMeter,
      stopMeterAndStream,
      syncAnimation,
    ],
  );

  const pauseRecording = useCallback(() => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== 'recording') return;
    rec.pause();
    accumulatedMsRef.current += performance.now() - segmentStartMsRef.current;
    if (durationTimerRef.current !== null) {
      window.clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    setStatus('paused');
    if (syncAnimation) {
      onPausePlaybackSync?.();
    }
  }, [onPausePlaybackSync, syncAnimation]);

  const resumeRecording = useCallback(() => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== 'paused') return;
    rec.resume();
    segmentStartMsRef.current = performance.now();
    durationTimerRef.current = window.setInterval(() => {
      const current =
        accumulatedMsRef.current +
        (performance.now() - segmentStartMsRef.current);
      setElapsedSeconds(current / 1000);
    }, 80);
    setStatus('recording');
    if (syncAnimation) {
      onResumePlaybackSync?.();
    }
  }, [onResumePlaybackSync, syncAnimation]);

  const stopRecording = useCallback(() => {
    if (status === 'countdown') {
      clearTimers();
      stopMeterAndStream();
      setStatus('idle');
      return;
    }
    const rec = recorderRef.current;
    if (rec && (rec.state === 'recording' || rec.state === 'paused')) {
      if (rec.state === 'recording') {
        accumulatedMsRef.current += performance.now() - segmentStartMsRef.current;
      }
      rec.stop();
    } else {
      clearTimers();
      stopMeterAndStream();
      setStatus('idle');
    }
  }, [clearTimers, status, stopMeterAndStream]);

  const discardLastTake = useCallback(() => {
    if (lastTakeUrlRef.current) {
      URL.revokeObjectURL(lastTakeUrlRef.current);
      lastTakeUrlRef.current = null;
    }
    setLastTake(null);
    setElapsedSeconds(0);
    setStatus('idle');
  }, []);

  const downloadLastTake = useCallback(() => {
    if (!lastTake) return;
    const ext = lastTake.mimeType.includes('mp4')
      ? 'm4a'
      : lastTake.mimeType.includes('ogg')
        ? 'ogg'
        : 'webm';
    const anchor = document.createElement('a');
    anchor.href = lastTake.url;
    anchor.download = `voiceover-recording.${ext}`;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }, [lastTake]);

  return {
    isSupported: isMediaRecorderSupported(),
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    status,
    scope,
    setScope,
    countdown,
    micLevel,
    elapsedSeconds,
    errorMessage,
    muteStudioAudio,
    setMuteStudioAudio,
    syncAnimation,
    setSyncAnimation,
    lastTake,
    refreshDevices,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    discardLastTake,
    downloadLastTake,
  };
}
