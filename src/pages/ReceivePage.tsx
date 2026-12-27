import { ArrowLeft, ArrowRight, Info, ScanLine } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { OtpCodeInput } from '../components/OtpCodeInput';
import { QrScannerModal } from '../components/QrScannerModal';
import { StatusBanner } from '../components/StatusBanner';
import type { QrIntent } from '../lib/qrPayload';
import { transferService } from '../services';
import {
  TransferServiceError,
  type TransferErrorCode,
  type TransferMetadata,
} from '../types/transfer';

interface ReceivePageProps {
  initialCode?: string;
  onBack: () => void;
  onTransferFound: (transfer: TransferMetadata) => void;
  onFatalError: (code: TransferErrorCode, detail?: string) => void;
}

export function ReceivePage({
  initialCode = '',
  onBack,
  onTransferFound,
  onFatalError,
}: ReceivePageProps) {
  const [code, setCode] = useState(() => initialCode.replace(/\D/g, '').slice(0, 6));
  const [isLoading, setIsLoading] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const inFlight = useRef(false);
  const autoRan = useRef(false);

  const isLive = transferService.mode === 'cloud-api';

  const performLookup = useCallback(
    async (targetCode: string) => {
      const clean = targetCode.replace(/\D/g, '');
      if (clean.length !== 6) {
        setInlineError('Enter all six digits to continue.');
        return;
      }
      if (inFlight.current) return;

      inFlight.current = true;
      setIsLoading(true);
      setInlineError(null);

      try {
        const transfer = await transferService.lookupByCode(clean);
        onTransferFound(transfer);
      } catch (err) {
        inFlight.current = false;
        setIsLoading(false);
        if (err instanceof TransferServiceError) {
          if (
            err.code === 'expired_code' ||
            err.code === 'already_downloaded' ||
            err.code === 'file_unavailable'
          ) {
            onFatalError(err.code, err.message);
          } else {
            setInlineError(err.message);
          }
        } else {
          setInlineError('That code could not be checked. Please try again.');
        }
      }
    },
    [onFatalError, onTransferFound]
  );

  useEffect(() => {
    if (autoRan.current) return;
    const clean = initialCode.replace(/\D/g, '').slice(0, 6);
    if (clean.length === 6) {
      autoRan.current = true;
      setCode(clean);
      void performLookup(clean);
    }
  }, [initialCode, performLookup]);

  const handleQrDetected = (intent: QrIntent) => {
    setScannerOpen(false);
    if (intent.kind === 'send-to-receiver') {
      setInlineError('This QR code is a receiver request. Open the Send flow to upload a file to it.');
      return;
    }
    setCode(intent.code);
    setInlineError(null);
    void performLookup(intent.code);
  };

  return (
    <main className="ks-main" id="main">
      <div className="ks-flow">
        <button type="button" className="ks-back" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" />
          Back
        </button>

        <header className="ks-flow-head">
          <span className="ks-label">Receive</span>
          <h1>Enter a pairing code</h1>
          <p>
            Type the six digits shown on the sending screen, or scan the QR code with your camera.
          </p>
        </header>

        <section className="ks-panel" aria-label="Pairing code entry">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void performLookup(code);
            }}
          >
            <OtpCodeInput
              value={code}
              onChange={(next) => {
                setCode(next);
                if (inlineError) setInlineError(null);
              }}
              onComplete={(full) => void performLookup(full)}
              disabled={isLoading}
              hasError={Boolean(inlineError)}
            />

            {inlineError && (
              <div className="ks-inline-error">
                <StatusBanner variant="danger" role="alert">
                  {inlineError}
                </StatusBanner>
              </div>
            )}

            <button
              type="submit"
              className="ks-btn ks-btn--primary ks-btn--lg ks-btn--block"
              disabled={isLoading || code.length < 6}
            >
              {isLoading ? 'Looking for the file' : 'Find the file'}
              {!isLoading && <ArrowRight size={17} className="ks-btn-arrow" aria-hidden="true" />}
            </button>
          </form>

          <div className="ks-receive-alt">or</div>

          <button
            type="button"
            className="ks-btn ks-btn--secondary ks-btn--lg ks-btn--block"
            onClick={() => setScannerOpen(true)}
            disabled={isLoading}
          >
            <ScanLine size={17} aria-hidden="true" />
            Scan a QR code
          </button>

          <p className="ks-receive-tip">
            Codes last 30 seconds. If this one has expired, ask the sender to generate a new one.
          </p>
        </section>

        {!isLive && (
          <p className="ks-flow-foot">
            <Info size={13} aria-hidden="true" />
            <span>
              <strong>Preview build.</strong> Codes created in this tab resolve here. Cross device
              receiving needs a connected server.
            </span>
          </p>
        )}
      </div>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleQrDetected}
      />
    </main>
  );
}
