import { ArrowLeft, Check, Copy, Link2, RefreshCw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { CodeDisplay } from '../components/CodeDisplay';
import { FileRow } from '../components/FileRow';
import { StatusBanner } from '../components/StatusBanner';
import { useCountdown } from '../hooks/useCountdown';
import { copyText } from '../lib/clipboard';
import { buildTransferQrUrl } from '../lib/qrPayload';
import { transferService } from '../services';
import {
  TransferServiceError,
  type BackendMode,
  type TransferErrorCode,
  type TransferMetadata,
} from '../types/transfer';

interface ShareCodePageProps {
  transfer: TransferMetadata;
  backendMode: BackendMode;
  onUpdateTransfer: (updated: TransferMetadata) => void;
  onCancel: () => void;
  onTestReceiveCode: (code: string) => void;
  onFatalError: (code: TransferErrorCode, detail?: string) => void;
}

type CopyTarget = 'code' | 'link';

export function ShareCodePage({
  transfer,
  backendMode,
  onUpdateTransfer,
  onCancel,
  onTestReceiveCode,
  onFatalError,
}: ShareCodePageProps) {
  const { secondsLeft, isExpired, progressPercent } = useCountdown(transfer.codeExpiresAt, 30);
  const [copied, setCopied] = useState<CopyTarget | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const isLive = backendMode === 'cloud-api';
  const qrUrl = buildTransferQrUrl('code', transfer.code);
  const isLowTime = !isExpired && secondsLeft <= 10;

  useEffect(() => {
    if (isExpired) {
      setAnnouncement('The pairing code has expired. Generate a new one when you are ready.');
    }
  }, [isExpired]);

  const handleCopy = async (target: CopyTarget) => {
    const value = target === 'code' ? transfer.code : qrUrl;
    const ok = await copyText(value);
    if (!ok) {
      setCopyFailed(true);
      setAnnouncement('Copying is not available in this browser. Read the code aloud instead.');
      return;
    }
    setCopyFailed(false);
    setCopied(target);
    setAnnouncement(target === 'code' ? 'Pairing code copied.' : 'Transfer link copied.');
    window.setTimeout(() => setCopied(null), 2000);
  };

  const handleRegenerate = async () => {
    if (isRegenerating) return;
    setIsRegenerating(true);
    try {
      const updated = await transferService.regenerateCode(transfer.id);
      onUpdateTransfer(updated);
      setAnnouncement('A new pairing code is ready.');
    } catch (err) {
      if (err instanceof TransferServiceError) {
        onFatalError(err.code, err.message);
      } else {
        onFatalError('network_error', 'A new code could not be generated.');
      }
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <main className="ks-main" id="main">
      <div className="ks-flow ks-flow--wide">
        <button type="button" className="ks-back" onClick={onCancel}>
          <ArrowLeft size={15} aria-hidden="true" />
          Send a different file
        </button>

        <ol className="ks-rail">
          <li className="ks-rail-step is-done">
            <span className="ks-rail-num" aria-hidden="true">
              1
            </span>
            Choose file
          </li>
          <li className="ks-rail-rule" aria-hidden="true" />
          <li className="ks-rail-step is-current">
            <span className="ks-rail-num" aria-hidden="true">
              2
            </span>
            Share code
          </li>
        </ol>

        <header className="ks-flow-head">
          <span className="ks-label">Send</span>
          <h1>{isExpired ? 'That code expired' : 'Share this code'}</h1>
          <p>
            {isExpired
              ? 'The file is still staged. Generate a fresh code when the receiver is ready.'
              : isLive
                ? 'On the other device, open Kazeshare, choose Receive, and enter these six digits. Or scan the QR code.'
                : 'This preview build keeps the file in this tab. Use Open the receiver below to run the receive flow on the same device.'}
          </p>
        </header>

        <section className="ks-panel" aria-label="Pairing details">
          <FileRow
            fileName={transfer.fileName}
            fileSize={transfer.fileSize}
            fileType={transfer.fileType}
            previewUrl={transfer.previewUrl}
            variant="paper"
          />

          <div className="ks-share">
            <div className={`ks-code-panel ${isExpired ? 'is-expired' : ''}`}>
              <div>
                <div className="ks-code-heading">
                  <span className="ks-label">Pairing code</span>
                  <span
                    className={`ks-timer ${isExpired ? 'is-expired' : isLowTime ? 'is-low' : ''}`}
                    role="timer"
                    aria-live="off"
                  >
                    {isExpired ? 'Expired' : `Expires in ${secondsLeft}s`}
                  </span>
                </div>

                <CodeDisplay code={transfer.code} expired={isExpired} size="large" />

                <div className="ks-progress-track" style={{ marginTop: 10 }}>
                  <div
                    className={`ks-progress-fill ${
                      isExpired
                        ? 'ks-progress-fill--danger'
                        : isLowTime
                          ? 'ks-progress-fill--warning'
                          : 'ks-progress-fill--accent'
                    }`}
                    style={{ width: `${isExpired ? 0 : progressPercent}%` }}
                  />
                </div>
              </div>

              {isExpired ? (
                <div>
                  <button
                    type="button"
                    className="ks-btn ks-btn--primary ks-btn--block"
                    onClick={() => void handleRegenerate()}
                    disabled={isRegenerating}
                  >
                    <RefreshCw size={15} aria-hidden="true" />
                    {isRegenerating ? 'Generating' : 'Generate a new code'}
                  </button>
                  <p className="ks-code-caption" style={{ justifyContent: 'center' }}>
                    <span>Six digits, 30 seconds, one file.</span>
                  </p>
                </div>
              ) : (
                <div className="ks-actions ks-actions--inline">
                  <button
                    type="button"
                    className="ks-btn ks-btn--primary"
                    onClick={() => void handleCopy('code')}
                  >
                    {copied === 'code' ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <Copy size={15} aria-hidden="true" />
                    )}
                    {copied === 'code' ? 'Code copied' : 'Copy code'}
                  </button>
                  <button
                    type="button"
                    className="ks-btn ks-btn--secondary"
                    onClick={() => void handleCopy('link')}
                  >
                    {copied === 'link' ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <Link2 size={15} aria-hidden="true" />
                    )}
                    {copied === 'link' ? 'Link copied' : 'Copy link'}
                  </button>
                  <button
                    type="button"
                    className="ks-btn ks-btn--quiet"
                    onClick={() => void handleRegenerate()}
                    disabled={isRegenerating}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    New code
                  </button>
                </div>
              )}
            </div>

            <div className="ks-qr-panel">
              <div className={`ks-qr-frame ${isExpired ? 'is-expired' : ''}`}>
                <QRCodeSVG
                  value={qrUrl}
                  size={132}
                  level="M"
                  bgColor="#FFFFFF"
                  fgColor="#17191B"
                  marginSize={0}
                  title={`QR code for pairing code ${transfer.code}`}
                />
                {isExpired && <span className="ks-qr-overlay">Expired</span>}
              </div>
              <p className="ks-qr-caption">
                {isExpired
                  ? 'Generate a new code to refresh the QR'
                  : isLive
                    ? 'Scan with a phone camera'
                    : 'Live scanning needs a connected server'}
              </p>
            </div>
          </div>

          {copyFailed && (
            <div style={{ marginTop: 'var(--ks-space-4)' }}>
              <StatusBanner variant="warning">
                Copying is blocked here. Read the six digits aloud instead.
              </StatusBanner>
            </div>
          )}

          <div className="ks-share-status">
            <span className="ks-share-status-text" role="status">
              <span
                className={`ks-status-dot ${isExpired ? 'ks-status-dot--danger' : ''}`}
                aria-hidden="true"
              />
              {isExpired ? 'Waiting for a new code' : 'Waiting for the receiver'}
            </span>
            <button type="button" className="ks-btn ks-btn--quiet ks-btn--sm" onClick={onCancel}>
              Cancel transfer
            </button>
          </div>

          {!isLive && !isExpired && (
            <div className="ks-preview-test">
              <span>
                <strong>Preview build.</strong> Codes and links only resolve in this tab.
              </span>
              <button
                type="button"
                className="ks-btn ks-btn--secondary ks-btn--sm"
                onClick={() => onTestReceiveCode(transfer.code)}
              >
                Open the receiver
              </button>
            </div>
          )}
        </section>

        <span className="ks-sr-only" role="status" aria-live="polite">
          {announcement}
        </span>
      </div>
    </main>
  );
}
