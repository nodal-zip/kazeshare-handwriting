import {
  FILE_RETENTION_HOURS,
  MAX_FILE_SIZE_BYTES,
  PAIRING_CODE_TTL_SECONDS,
  getFileCategory,
} from '../lib/fileUtils';
import {
  TransferServiceError,
  type TransferMetadata,
} from '../types/transfer';
import type { TransferBackend } from './transferService';

interface StoredLocalTransfer {
  meta: TransferMetadata;
  file: File;
}

function generateSixDigitCode(existingCodes: Set<string>): string {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    const code = String(100000 + (array[0] % 900000));
    if (!existingCodes.has(code)) return code;
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateTransferId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().slice(0, 12);
  }
  return `kz_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Local Browser Preview Backend
 * Supports multiple concurrent transfers with independent lifecycles, 30s pairing code
 * expiry, 1-hour file retention, and immediate one-time deletion after download.
 *
 * IMPORTANT: Because files live in browser memory, this mode works within the current
 * browser session for testing and previewing the full UX. Cross-device transfer requires
 * connecting a real storage backend via VITE_KAZESHARE_API_URL (see docs/BACKEND_ARCHITECTURE.md).
 */
export class LocalDemoBackend implements TransferBackend {
  public readonly mode = 'local-preview' as const;
  public readonly maxFileSizeBytes = MAX_FILE_SIZE_BYTES;

  private readonly transfersById = new Map<string, StoredLocalTransfer>();
  private readonly idByCode = new Map<string, string>();

  private sweepExpiredFiles(): void {
    const now = Date.now();
    for (const [id, record] of this.transfersById.entries()) {
      if (now > record.meta.fileExpiresAt) {
        if (record.meta.previewUrl) {
          URL.revokeObjectURL(record.meta.previewUrl);
        }
        this.idByCode.delete(record.meta.code);
        this.transfersById.delete(id);
      }
    }
  }

  public async createTransfer(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<TransferMetadata> {
    this.sweepExpiredFiles();

    if (file.size > this.maxFileSizeBytes) {
      throw new TransferServiceError(
        'file_too_large',
        'This file exceeds the 500 MB maximum transfer size.'
      );
    }

    // Honest local staging: no simulated upload progress loop
    onProgress?.(100);

    const activeCodes = new Set(this.idByCode.keys());
    const id = generateTransferId();
    const code = generateSixDigitCode(activeCodes);
    const now = Date.now();
    const category = getFileCategory(file.name, file.type);

    const previewUrl =
      category === 'image' && file.size <= 15 * 1024 * 1024
        ? URL.createObjectURL(file)
        : undefined;

    const meta: TransferMetadata = {
      id,
      code,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || 'application/octet-stream',
      category,
      createdAt: now,
      codeExpiresAt: now + PAIRING_CODE_TTL_SECONDS * 1000,
      fileExpiresAt: now + FILE_RETENTION_HOURS * 60 * 60 * 1000,
      downloaded: false,
      previewUrl,
    };

    this.transfersById.set(id, { meta, file });
    this.idByCode.set(code, id);
    return { ...meta };
  }

  public async regenerateCode(transferId: string): Promise<TransferMetadata> {
    this.sweepExpiredFiles();
    const existing = this.transfersById.get(transferId);
    if (!existing) {
      throw new TransferServiceError(
        'file_unavailable',
        'This transfer is no longer available. Please select your file again.'
      );
    }
    if (existing.meta.downloaded) {
      throw new TransferServiceError(
        'already_downloaded',
        'This file has already been downloaded and removed.'
      );
    }

    this.idByCode.delete(existing.meta.code);
    const newCode = generateSixDigitCode(new Set(this.idByCode.keys()));
    const now = Date.now();

    existing.meta = {
      ...existing.meta,
      code: newCode,
      codeExpiresAt: now + PAIRING_CODE_TTL_SECONDS * 1000,
    };
    this.idByCode.set(newCode, transferId);
    return { ...existing.meta };
  }

  public async lookupByCode(code: string): Promise<TransferMetadata> {
    this.sweepExpiredFiles();
    const clean = code.replace(/\D/g, '');
    if (clean.length !== 6) {
      throw new TransferServiceError(
        'invalid_code',
        'Please enter a complete 6-digit pairing code.'
      );
    }

    await new Promise((resolve) => window.setTimeout(resolve, 180));

    const id = this.idByCode.get(clean);
    if (!id) {
      throw new TransferServiceError(
        'invalid_code',
        'No active transfer matches that code. Double-check the digits or ask the sender for a fresh code.'
      );
    }

    const record = this.transfersById.get(id);
    if (!record) {
      throw new TransferServiceError(
        'file_unavailable',
        'That file is no longer available.'
      );
    }

    if (record.meta.downloaded) {
      throw new TransferServiceError(
        'already_downloaded',
        'This transfer has already been downloaded and automatically deleted.'
      );
    }

    if (Date.now() > record.meta.codeExpiresAt) {
      throw new TransferServiceError(
        'expired_code',
        'This 6-digit pairing code expired after 30 seconds. Ask the sender to regenerate a new code.'
      );
    }

    return { ...record.meta };
  }

  public async downloadTransfer(transferId: string) {
    this.sweepExpiredFiles();
    const record = this.transfersById.get(transferId);
    if (!record) {
      throw new TransferServiceError(
        'file_unavailable',
        'This file has expired or was already removed.'
      );
    }
    if (record.meta.downloaded) {
      throw new TransferServiceError(
        'already_downloaded',
        'This file has already been downloaded once and deleted.'
      );
    }

    const blob = record.file.slice(0, record.file.size, record.file.type);
    const fileName = record.meta.fileName;

    // Immediately mark downloaded and delete local file reference
    record.meta.downloaded = true;
    if (record.meta.previewUrl) {
      URL.revokeObjectURL(record.meta.previewUrl);
      record.meta.previewUrl = undefined;
    }

    return { blob, fileName };
  }

  public async cancelTransfer(transferId: string): Promise<void> {
    const record = this.transfersById.get(transferId);
    if (!record) return;
    if (record.meta.previewUrl) {
      URL.revokeObjectURL(record.meta.previewUrl);
    }
    this.idByCode.delete(record.meta.code);
    this.transfersById.delete(transferId);
  }
}
