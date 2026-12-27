export type AppScreen =
  | 'home'
  | 'send'
  | 'share'
  | 'receive'
  | 'ready'
  | 'error';

export type BackendMode = 'local-preview' | 'cloud-api';

export type FileCategory =
  | 'pdf'
  | 'docx'
  | 'xlsx'
  | 'pptx'
  | 'image'
  | 'video'
  | 'audio'
  | 'archive'
  | 'generic';

export type TransferErrorCode =
  | 'invalid_code'
  | 'expired_code'
  | 'already_downloaded'
  | 'file_unavailable'
  | 'file_too_large'
  | 'upload_failed'
  | 'network_error'
  | 'camera_denied'
  | 'not_found';

export interface TransferMetadata {
  id: string;
  code: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  category: FileCategory;
  createdAt: number;
  codeExpiresAt: number;
  fileExpiresAt: number;
  downloaded: boolean;
  /** Optional local object URL for image thumbnail preview when available */
  previewUrl?: string;
}

export interface CreateTransferResult {
  transfer: TransferMetadata;
}

export interface DownloadResult {
  blob: Blob;
  fileName: string;
}

export class TransferServiceError extends Error {
  public readonly code: TransferErrorCode;

  constructor(code: TransferErrorCode, message: string) {
    super(message);
    this.name = 'TransferServiceError';
    this.code = code;
  }
}
