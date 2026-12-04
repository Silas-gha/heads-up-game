import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReplayClip } from '../types/game';
import { saveReplayClip } from '../utils/storage';

export function useReactionRecorder(enabled: boolean) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const stopStream = useCallback(() => {
    setStream((prev) => {
      prev?.getTracks().forEach((t) => t.stop());
      return null;
    });
  }, []);

  const prepareCamera = useCallback(async () => {
    if (!enabled) return null;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Camera recording is not supported in this browser.');
      return null;
    }
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: true,
      });
      setError(null);
      setStream(media);
      return media;
    } catch {
      setError('Camera or microphone permission was denied.');
      return null;
    }
  }, [enabled]);

  const startRecording = useCallback(
    async (existingStream?: MediaStream | null) => {
      if (!enabled) return;
      const targetStream = existingStream || stream || (await prepareCamera());
      if (!targetStream || typeof MediaRecorder === 'undefined') return;

      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
        ? 'video/webm;codecs=vp8,opus'
        : MediaRecorder.isTypeSupported('video/mp4')
          ? 'video/mp4'
          : '';

      const recorder = mimeType
        ? new MediaRecorder(targetStream, { mimeType })
        : new MediaRecorder(targetStream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorderRef.current = recorder;
      recorder.start(500);
      setIsRecording(true);
    },
    [enabled, prepareCamera, stream]
  );

  const stopAndSaveRecording = useCallback(
    (meta: { deckId: string; deckTitle: string; score: number; passed: number }): Promise<ReplayClip | null> => {
      return new Promise((resolve) => {
        const recorder = recorderRef.current;
        if (!recorder || recorder.state === 'inactive') {
          setIsRecording(false);
          stopStream();
          resolve(null);
          return;
        }
        recorder.onstop = async () => {
          const mimeType = recorder.mimeType || 'video/webm';
          const blob = new Blob(chunksRef.current, { type: mimeType });
          setIsRecording(false);
          stopStream();
          if (blob.size === 0) {
            resolve(null);
            return;
          }
          const clip: ReplayClip = {
            id: `replay_${Date.now()}`,
            deckId: meta.deckId,
            deckTitle: meta.deckTitle,
            score: meta.score,
            passed: meta.passed,
            createdAt: Date.now(),
            mimeType,
            blob,
          };
          await saveReplayClip(clip);
          resolve(clip);
        };
        recorder.stop();
      });
    },
    [stopStream]
  );

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      stopStream();
    };
  }, [stopStream]);

  return {
    stream,
    error,
    isRecording,
    prepareCamera,
    startRecording,
    stopAndSaveRecording,
    stopStream,
  };
}
