import type { BackendMode, DownloadResult, TransferMetadata } from '../types/transfer';

export interface TransferBackend {
  readonly mode: BackendMode;
  readonly maxFileSizeBytes: number;
  createTransfer(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<TransferMetadata>;
  regenerateCode(transferId: string): Promise<TransferMetadata>;
  lookupByCode(code: string): Promise<TransferMetadata>;
  downloadTransfer(transferId: string): Promise<DownloadResult>;
  cancelTransfer(transferId: string): Promise<void>;
}
