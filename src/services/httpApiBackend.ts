import { MAX_FILE_SIZE_BYTES, getFileCategory } from '../lib/fileUtils';
import {
  TransferServiceError,
  type TransferErrorCode,
  type TransferMetadata,
} from '../types/transfer';
import type { TransferBackend } from './transferService';

interface ApiTransferResponse {
  id: string;
  code: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  createdAt: number;
  codeExpiresAt: number;
  fileExpiresAt: number;
  downloaded: boolean;
}

interface ApiErrorBody {
  code?: TransferErrorCode;
  message?: string;
}

function toMetadata(data: ApiTransferResponse): TransferMetadata {
  return {
    ...data,
    category: getFileCategory(data.fileName, data.fileType),
  };
}

/**
 * Production HTTP API Adapter
 * Connects Kazeshare frontend to a real server-enforced backend (e.g., Supabase Edge
 * Functions or Appwrite Functions) when VITE_KAZESHARE_API_URL is configured.
 */
export class HttpApiBackend implements TransferBackend {
  public readonly mode = 'cloud-api' as const;
  public readonly maxFileSizeBytes = MAX_FILE_SIZE_BYTES;
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private async handleError(response: Response): Promise<never> {
    let body: ApiErrorBody = {};
    try {
      body = (await response.json()) as ApiErrorBody;
    } catch {
      // Non-JSON error body
    }
    if (body.code) {
      throw new TransferServiceError(
        body.code,
        body.message ?? 'Unable to complete your request.'
      );
    }
    if (response.status === 404) {
      throw new TransferServiceError('invalid_code', 'No transfer was found for that code.');
    }
    if (response.status === 410) {
      throw new TransferServiceError('expired_code', 'This transfer has expired or been deleted.');
    }
    throw new TransferServiceError(
      'network_error',
      body.message ?? 'Could not reach the Kazeshare server. Please try again.'
    );
  }

  public async createTransfer(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<TransferMetadata> {
    if (file.size > this.maxFileSizeBytes) {
      throw new TransferServiceError(
        'file_too_large',
        'This file exceeds the 500 MB maximum transfer size.'
      );
    }

    return new Promise<TransferMetadata>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('file', file);

      xhr.open('POST', `${this.baseUrl}/transfers`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText) as ApiTransferResponse;
            resolve(toMetadata(parsed));
          } catch {
            reject(
              new TransferServiceError('upload_failed', 'Unexpected response from transfer server.')
            );
          }
        } else {
          reject(
            new TransferServiceError(
              'upload_failed',
              'The upload could not be completed. Please try again.'
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(
          new TransferServiceError(
            'network_error',
            'Network connection interrupted during upload.'
          )
        );
      };

      xhr.send(formData);
    });
  }

  public async regenerateCode(transferId: string): Promise<TransferMetadata> {
    const res = await fetch(`${this.baseUrl}/transfers/${encodeURIComponent(transferId)}/regenerate`, {
      method: 'POST',
    });
    if (!res.ok) return this.handleError(res);
    return toMetadata((await res.json()) as ApiTransferResponse);
  }

  public async lookupByCode(code: string): Promise<TransferMetadata> {
    const clean = code.replace(/\D/g, '');
    const res = await fetch(`${this.baseUrl}/transfers/by-code/${encodeURIComponent(clean)}`);
    if (!res.ok) return this.handleError(res);
    return toMetadata((await res.json()) as ApiTransferResponse);
  }

  public async downloadTransfer(transferId: string) {
    const res = await fetch(`${this.baseUrl}/transfers/${encodeURIComponent(transferId)}/download`, {
      method: 'POST',
    });
    if (!res.ok) return this.handleError(res);
    const blob = await res.blob();
    const disposition = res.headers.get('Content-Disposition') ?? '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    return {
      blob,
      fileName: match?.[1] ?? 'kazeshare-file',
    };
  }

  public async cancelTransfer(transferId: string): Promise<void> {
    await fetch(`${this.baseUrl}/transfers/${encodeURIComponent(transferId)}`, {
      method: 'DELETE',
    }).catch(() => undefined);
  }
}
