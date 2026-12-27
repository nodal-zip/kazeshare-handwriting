import {
  CameraOff,
  Compass,
  FileWarning,
  FileX2,
  SearchX,
  TimerOff,
  UploadCloud,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import type { TransferErrorCode } from '../types/transfer';

interface ErrorStatePageProps {
  errorCode: TransferErrorCode;
  customMessage?: string;
  onTryReceive: () => void;
  onStartSend: () => void;
  onGoHome: () => void;
}

type PrimaryAction = 'receive' | 'send' | 'home';

interface ErrorCopy {
  eyebrow: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryAction: PrimaryAction;
  Icon: LucideIcon;
}

const ERROR_COPY: Record<TransferErrorCode, ErrorCopy> = {
  invalid_code: {
    eyebrow: 'Code not found',
    title: "We couldn't find that transfer",
    description:
      "Check the six digits on the sender's screen, or ask them for a fresh code. Codes are case free and easy to read aloud.",
    primaryLabel: 'Try another code',
    primaryAction: 'receive',
    Icon: SearchX,
  },
  expired_code: {
    eyebrow: 'Code expired',
    title: 'That code has expired',
    description:
      'Pairing codes stay active for 30 seconds. Ask the sender to generate a new one, then enter it here.',
    primaryLabel: 'Enter a new code',
    primaryAction: 'receive',
    Icon: TimerOff,
  },
  already_downloaded: {
    eyebrow: 'One-time transfer',
    title: 'This file was already downloaded',
    description:
      'Files are removed after the first download. Ask the sender to share it again if you still need a copy.',
    primaryLabel: 'Receive another file',
    primaryAction: 'receive',
    Icon: FileX2,
  },
  file_unavailable: {
    eyebrow: 'File unavailable',
    title: 'This transfer is no longer available',
    description:
      'Unclaimed files are removed after one hour. Ask the sender to start a new transfer.',
    primaryLabel: 'Send a new file',
    primaryAction: 'send',
    Icon: FileWarning,
  },
  file_too_large: {
    eyebrow: 'Size limit',
    title: 'That file is over 500 MB',
    description:
      'Compress it into a ZIP archive or split it into smaller parts, then choose it again.',
    primaryLabel: 'Choose another file',
    primaryAction: 'send',
    Icon: FileWarning,
  },
  upload_failed: {
    eyebrow: 'Upload interrupted',
    title: 'The file could not be prepared',
    description:
      'Check your connection and choose the file again. No partial copy was kept.',
    primaryLabel: 'Try again',
    primaryAction: 'send',
    Icon: UploadCloud,
  },
  network_error: {
    eyebrow: 'Connection issue',
    title: 'The transfer service could not be reached',
    description:
      'Check your connection and try again. If it keeps failing, the server may be offline.',
    primaryLabel: 'Return home',
    primaryAction: 'home',
    Icon: WifiOff,
  },
  camera_denied: {
    eyebrow: 'Camera unavailable',
    title: 'Camera access was blocked',
    description:
      'Allow camera access in your browser settings, or enter the six-digit code by hand.',
    primaryLabel: 'Enter the code',
    primaryAction: 'receive',
    Icon: CameraOff,
  },
  not_found: {
    eyebrow: 'Page not found',
    title: 'There is nothing at this address',
    description:
      'The link may be incomplete or out of date. Start from the homepage to send or receive a file.',
    primaryLabel: 'Go to the homepage',
    primaryAction: 'home',
    Icon: Compass,
  },
};

export function ErrorStatePage({
  errorCode,
  customMessage,
  onTryReceive,
  onStartSend,
  onGoHome,
}: ErrorStatePageProps) {
  const copy = ERROR_COPY[errorCode] ?? ERROR_COPY.not_found;
  const Icon = copy.Icon;
  const isMissingPage = copy.primaryAction === 'home';

  const handlePrimary = () => {
    if (copy.primaryAction === 'receive') onTryReceive();
    else if (copy.primaryAction === 'send') onStartSend();
    else onGoHome();
  };

  return (
    <main className="ks-main" id="main">
      <div className="ks-flow">
        <section className="ks-result" aria-labelledby="error-heading">
          <div
            className={`ks-result-icon ${isMissingPage ? 'ks-result-icon--neutral' : 'ks-result-icon--danger'}`}
            aria-hidden="true"
          >
            <Icon size={23} strokeWidth={1.7} />
          </div>
          <span className="ks-label">{copy.eyebrow}</span>
          <h1 id="error-heading">{copy.title}</h1>
          <p>{customMessage ?? copy.description}</p>

          <div className="ks-result-actions">
            <button type="button" className="ks-btn ks-btn--primary" onClick={handlePrimary}>
              {copy.primaryLabel}
            </button>
            {!isMissingPage && (
              <button type="button" className="ks-btn ks-btn--secondary" onClick={onGoHome}>
                Back to home
              </button>
            )}
          </div>
        </section>

        {errorCode === 'expired_code' && (
          <p className="ks-flow-foot">
            <span>
              Tip: keep the sender's screen open. A new code takes one click and replaces the old
              one.
            </span>
          </p>
        )}
      </div>
    </main>
  );
}
