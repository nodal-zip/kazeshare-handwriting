import { ArrowDownToLine, ArrowLeft, Check, Clock3, Info, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { FileRow } from '../components/FileRow';
import { StatusBanner } from '../components/StatusBanner';
import { useCountdown } from '../hooks/useCountdown';
import { transferService } from '../services';
import {
  TransferServiceError,
  type TransferErrorCode,
  type TransferMetadata,
} from '../types/transfer';

interface DownloadReadyPageProps {
  transfer: TransferMetadata;
  onBackHome: () => void;
  onSendAnother: () => void;
  onReceiveAnother: () => void;
  onFatalError: (code: TransferErrorCode, detail?: string) => void;
}

function formatAvailability(secondsLeft: number): string {
  if (secondsLeft <= 0) return 'Expired';
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  if (minutes <= 0) return `${seconds}s left`;
  return `${minutes}m ${String(seconds).padStart(2, '0')}s left`;
}

export function DownloadReadyPage({
  transfer,
  onBackHome,
  onSendAnother,
  onReceiveAnother,
  onFatalError,
}: DownloadReadyPageProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const { secondsLeft, isExpired } = useCountdown(transfer.fileExpiresAt, 60 * 60);

  const handleDownload = async () => {
    if (isDownloading || downloaded || isExpired) return;
    setIsDownloading(true);

    try {
      const { blob, fileName } = await transferService.downloadTransfer(transfer.id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);

      setDownloaded(true);
    } catch (err) {
      if (err instanceof TransferServiceError) {
        onFatalError(err.code, err.message);
      } else {
        onFatalError('network_error', 'The download was interrupted. Please try again.');
      }
    } finally {
      setIsDownloading(false);
    }
  };

  if (downloaded) {
    return (
      <main className="ks-main" id="main">
        <div className="ks-flow">
          <section className="ks-result" aria-labelledby="complete-heading">
            <div className="ks-result-icon" aria-hidden="true">
              <Check size={24} strokeWidth={1.8} />
            </div>
            <span className="ks-label">Transfer complete</span>
            <h1 id="complete-heading">The file is on your device.</h1>
            <p>
              <strong>{transfer.fileName}</strong> has been downloaded. The transfer is now closed,
              and the copy in temporary storage is gone.
            </p>
            <div className="ks-result-actions">
              <button type="button" className="ks-btn ks-btn--primary" onClick={onSendAnother}>
                Send a file
              </button>
              <button type="button" className="ks-btn ks-btn--secondary" onClick={onReceiveAnother}>
                Receive another
              </button>
              <button type="button" className="ks-btn ks-btn--quiet" onClick={onBackHome}>
                Back to home
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="ks-main" id="main">
      <div className="ks-flow">
        <button type="button" className="ks-back" onClick={onReceiveAnother}>
          <ArrowLeft size={15} aria-hidden="true" />
          Enter a different code
        </button>

        <header className="ks-flow-head">
          <span className="ks-label">Receive</span>
          <h1>{isExpired ? 'This transfer expired' : 'Your file is ready'}</h1>
          <p>
            {isExpired
              ? 'The one hour window has closed. Ask the sender to start a new transfer.'
              : 'Check the details, then download. The file is removed as soon as it reaches you.'}
          </p>
        </header>

        <section className="ks-panel" aria-label="File ready to download">
          <FileRow
            fileName={transfer.fileName}
            fileSize={transfer.fileSize}
            fileType={transfer.fileType}
            previewUrl={transfer.previewUrl}
            variant="paper"
          />

          <div className="ks-availability">
            <span>
              <Clock3 size={13} aria-hidden="true" />
              <span className="ks-mono">{formatAvailability(secondsLeft)}</span>
            </span>
            <span>One download only</span>
          </div>

          {isExpired && (
            <div style={{ marginTop: 'var(--ks-space-4)' }}>
              <StatusBanner variant="danger" role="alert">
                This file is no longer available. Nothing was downloaded.
              </StatusBanner>
            </div>
          )}

          <div style={{ marginTop: 'var(--ks-space-5)' }}>
            <button
              type="button"
              className="ks-btn ks-btn--primary ks-btn--lg ks-btn--block"
              onClick={() => void handleDownload()}
              disabled={isDownloading || isExpired}
            >
              <ArrowDownToLine size={17} aria-hidden="true" />
              {isDownloading ? 'Preparing the download' : 'Download file'}
            </button>
          </div>

          <div style={{ marginTop: 'var(--ks-space-4)' }}>
            <StatusBanner variant="info">
              <strong>One-time transfer.</strong> The sender's copy is deleted from temporary
              storage after this download. Save the file somewhere you can find it.
            </StatusBanner>
          </div>
        </section>

        <p className="ks-flow-foot">
          <Info size={13} aria-hidden="true" />
          <span>
            Keep this tab open until the download starts. If it fails, the transfer stays available
            for the rest of the hour.
          </span>
        </p>

        <p className="ks-flow-foot">
          <ShieldCheck size={13} aria-hidden="true" />
          <span>Only download files you were expecting. Kazeshare does not scan file contents.</span>
        </p>
      </div>
    </main>
  );
}
