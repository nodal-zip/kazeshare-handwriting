import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useQrScanner } from '../hooks/useQrScanner';
import { StatusBanner } from './StatusBanner';
import type { QrIntent } from '../lib/qrPayload';

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onDetected: (intent: QrIntent) => void;
}

export function QrScannerModal({ open, onClose, onDetected }: QrScannerModalProps) {
  const { videoRef, canvasRef, status, errorDetail } = useQrScanner({
    active: open,
    onCodeDetected: onDetected,
  });
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      restoreFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const hasFailed =
    status === 'permission-denied' || status === 'unsupported' || status === 'error';

  return (
    <div
      className="ks-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ks-scanner-title"
    >
      <div className="ks-modal">
        <div className="ks-modal-head">
          <h2 id="ks-scanner-title" className="ks-modal-title">
            Scan a pairing code
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="ks-modal-close"
            onClick={onClose}
            aria-label="Close scanner"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {hasFailed ? (
          <div>
            <StatusBanner variant="warning" role="alert">
              {errorDetail}
            </StatusBanner>
            <div className="ks-actions">
              <button type="button" className="ks-btn ks-btn--primary ks-btn--block" onClick={onClose}>
                Enter the code instead
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="ks-scanner">
              <video ref={videoRef} muted playsInline aria-label="Camera preview" />
              <div className="ks-scanner-frame" aria-hidden="true">
                <span className="ks-scanner-corner ks-scanner-corner--tl" />
                <span className="ks-scanner-corner ks-scanner-corner--tr" />
                <span className="ks-scanner-corner ks-scanner-corner--bl" />
                <span className="ks-scanner-corner ks-scanner-corner--br" />
              </div>
              <span className="ks-scanner-hint" aria-hidden="true">
                Hold the code inside the frame
              </span>
              <canvas ref={canvasRef} className="ks-sr-only" />
            </div>

            <p className="ks-modal-note" role="status">
              {status === 'requesting'
                ? 'Waiting for camera permission'
                : 'Point the camera at the QR code on the sending screen.'}
            </p>

            <button type="button" className="ks-btn ks-btn--secondary ks-btn--block" onClick={onClose}>
              Cancel and enter the code
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
