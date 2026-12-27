import { ArrowLeft, ArrowRight, Info, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { FileRow } from '../components/FileRow';
import { StatusBanner } from '../components/StatusBanner';
import { getFileCategory, validateSelectedFile } from '../lib/fileUtils';
import { transferService } from '../services';
import {
  TransferServiceError,
  type TransferErrorCode,
  type TransferMetadata,
} from '../types/transfer';

interface SendPageProps {
  onBack: () => void;
  onTransferCreated: (transfer: TransferMetadata) => void;
  onFatalError: (code: TransferErrorCode, detail?: string) => void;
}

export function SendPage({ onBack, onTransferCreated, onFatalError }: SendPageProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);

  const isCloud = transferService.mode === 'cloud-api';

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const openPicker = () => inputRef.current?.click();

  const applyFile = (file?: File) => {
    if (!file) return;
    const error = validateSelectedFile(file);
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    const category = getFileCategory(file.name, file.type);
    const nextPreview =
      category === 'image' && file.size <= 15 * 1024 * 1024
        ? URL.createObjectURL(file)
        : undefined;

    setSelectedFile(file);
    setPreviewUrl(nextPreview);
    setUploadPercent(0);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    applyFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
    applyFile(event.dataTransfer.files?.[0]);
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(undefined);
    setSelectedFile(null);
    setValidationError(null);
    setUploadPercent(0);
  };

  const handleCreate = async () => {
    if (!selectedFile || isWorking) return;
    setIsWorking(true);
    setUploadPercent(0);
    setValidationError(null);

    try {
      const transfer = await transferService.createTransfer(selectedFile, setUploadPercent);
      onTransferCreated(transfer);
    } catch (err) {
      setIsWorking(false);
      if (err instanceof TransferServiceError) {
        if (err.code === 'file_too_large') {
          setValidationError(err.message);
        } else {
          onFatalError(err.code, err.message);
        }
      } else {
        onFatalError('upload_failed', 'The transfer could not be prepared. Please try again.');
      }
    }
  };

  return (
    <main className="ks-main" id="main">
      <div className="ks-flow">
        <button type="button" className="ks-back" onClick={onBack}>
          <ArrowLeft size={15} aria-hidden="true" />
          Back
        </button>

        <ol className="ks-rail">
          <li className="ks-rail-step is-current">
            <span className="ks-rail-num" aria-hidden="true">
              1
            </span>
            Choose file
          </li>
          <li className="ks-rail-rule" aria-hidden="true" />
          <li className="ks-rail-step">
            <span className="ks-rail-num" aria-hidden="true">
              2
            </span>
            Share code
          </li>
        </ol>

        <header className="ks-flow-head">
          <span className="ks-label">Send</span>
          <h1>Choose a file to send</h1>
          <p>
            We create a six-digit code and a QR code for the same transfer. The receiver checks the
            name, type, and size before downloading.
          </p>
        </header>

        <section className="ks-panel" aria-label="File selection">
          <input
            ref={inputRef}
            type="file"
            id="ks-file-input"
            className="ks-sr-only"
            onChange={handleFileChange}
            aria-label="Choose a file to send"
            tabIndex={-1}
          />

          {!selectedFile ? (
            <button
              type="button"
              className={`ks-dropzone ${isDragging ? 'is-dragging' : ''}`}
              onClick={openPicker}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setIsDragging(false);
                }
              }}
              onDrop={handleDrop}
              aria-describedby="ks-drop-hint"
            >
              <span className="ks-dropzone-icon" aria-hidden="true">
                <Upload size={20} strokeWidth={1.6} />
              </span>
              <span className="ks-dropzone-title">
                {isDragging ? 'Drop to add the file' : 'Drop a file here'}
              </span>
              <span className="ks-dropzone-text" id="ks-drop-hint">
                or choose one from your device
              </span>
              <span className="ks-btn ks-btn--secondary ks-dropzone-action" aria-hidden="true">
                Browse files
              </span>
              <span className="ks-dropzone-meta">Up to 500 MB · Any file type</span>
            </button>
          ) : (
            <div className="ks-file-selected">
              <FileRow
                fileName={selectedFile.name}
                fileSize={selectedFile.size}
                fileType={selectedFile.type}
                previewUrl={previewUrl}
                onReplace={isWorking ? undefined : openPicker}
                onRemove={isWorking ? undefined : handleRemove}
                variant="paper"
              />

              {isWorking && isCloud && (
                <div className="ks-progress" aria-live="polite">
                  <div className="ks-progress-head">
                    <span>Uploading</span>
                    <span className="ks-mono">{uploadPercent}%</span>
                  </div>
                  <div className="ks-progress-track">
                    <div
                      className="ks-progress-fill"
                      style={{ width: `${Math.max(2, uploadPercent)}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                className="ks-btn ks-btn--primary ks-btn--lg ks-btn--block"
                onClick={() => void handleCreate()}
                disabled={isWorking}
              >
                {isWorking ? 'Preparing the code' : 'Create pairing code'}
                {!isWorking && <ArrowRight size={17} className="ks-btn-arrow" aria-hidden="true" />}
              </button>
            </div>
          )}

          {validationError && (
            <div style={{ marginTop: 'var(--ks-space-4)' }}>
              <StatusBanner variant="danger" role="alert">
                {validationError}
              </StatusBanner>
            </div>
          )}
        </section>

        {!isCloud && (
          <p className="ks-flow-foot">
            <Info size={13} aria-hidden="true" />
            <span>
              <strong>Preview build.</strong> The file and the code stay in this tab. Sending to
              another device needs a connected server.
            </span>
          </p>
        )}
      </div>
    </main>
  );
}
