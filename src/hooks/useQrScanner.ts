import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { parseQrIntent, type QrIntent } from '../lib/qrPayload';

export type ScannerStatus =
  | 'idle'
  | 'requesting'
  | 'scanning'
  | 'permission-denied'
  | 'unsupported'
  | 'error';

interface UseQrScannerOptions {
  active: boolean;
  onCodeDetected: (intent: QrIntent) => void;
}

export function useQrScanner({ active, onCodeDetected }: UseQrScannerOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const callbackRef = useRef(onCodeDetected);

  const [status, setStatus] = useState<ScannerStatus>('idle');
  const [errorDetail, setErrorDetail] = useState<string>('');

  useEffect(() => {
    callbackRef.current = onCodeDetected;
  }, [onCodeDetected]);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (!active) {
      stopCamera();
      setStatus('idle');
      return;
    }

    let cancelled = false;

    const start = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus('unsupported');
        setErrorDetail(
          'This browser cannot open the camera here. Enter the six-digit code instead.'
        );
        return;
      }

      setStatus('requesting');
      setErrorDetail('');

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        video.srcObject = stream;
        video.setAttribute('playsinline', 'true');
        await video.play();

        setStatus('scanning');

        const scanFrame = () => {
          if (cancelled) return;
          const currentVideo = videoRef.current;
          const canvas = canvasRef.current;
          if (
            currentVideo &&
            canvas &&
            currentVideo.readyState === currentVideo.HAVE_ENOUGH_DATA &&
            currentVideo.videoWidth > 0
          ) {
            canvas.width = currentVideo.videoWidth;
            canvas.height = currentVideo.videoHeight;
            const context = canvas.getContext('2d', { willReadFrequently: true });
            if (context) {
              context.drawImage(currentVideo, 0, 0, canvas.width, canvas.height);
              const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
              const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'dontInvert',
              });
              if (decoded?.data) {
                const intent = parseQrIntent(decoded.data);
                if (intent) {
                  stopCamera();
                  callbackRef.current(intent);
                  return;
                }
              }
            }
          }
          rafRef.current = window.requestAnimationFrame(scanFrame);
        };

        rafRef.current = window.requestAnimationFrame(scanFrame);
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setStatus('permission-denied');
          setErrorDetail(
            'Camera access was blocked. Allow it in your browser settings, or enter the code instead.'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setStatus('unsupported');
          setErrorDetail('No camera was found on this device. You can still enter the code.');
        } else {
          setStatus('error');
          setErrorDetail('The camera could not start. Enter the six-digit code instead.');
        }
      }
    };

    void start();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [active, stopCamera]);

  return { videoRef, canvasRef, status, errorDetail, stopCamera };
}
