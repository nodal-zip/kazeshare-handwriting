import { content } from '../content';

export const MAX_FILE_BYTES = 500 * 1024 * 1024;
export const CODE_LIFETIME_MS = 30_000;
export const FILE_LIFETIME_MS = 60 * 60 * 1000;

export interface LocalTransfer {
  id: string;
  file: File;
  fileName: string;
  fileSize: number;
  fileType: string;
  code: string;
  codeExpiresAt: number;
  fileExpiresAt: number;
  downloaded: boolean;
}

export type LocalTransferErrorCode = 'not_found' | 'expired_code' | 'file_expired' | 'already_downloaded';

export class LocalTransferError extends Error {
  constructor(public readonly code: LocalTransferErrorCode) {
    const messages: Record<LocalTransferErrorCode, string> = {
      not_found: content.errors.notFound,
      expired_code: content.errors.expiredCode,
      file_expired: content.errors.fileExpired,
      already_downloaded: content.errors.alreadyDownloaded,
    };
    super(messages[code]);
    this.name = 'LocalTransferError';
  }
}

const transfers = new Map<string, LocalTransfer>();
const codeIndex = new Map<string, string>();

function generateUniqueCode(): string {
  if (!globalThis.crypto?.getRandomValues) throw new Error(content.errors.cryptoUnavailable);
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const values = new Uint32Array(1);
    globalThis.crypto.getRandomValues(values);
    const code = String(values[0] % 1_000_000).padStart(6, '0');
    if (!codeIndex.has(code)) return code;
  }
  throw new Error(content.errors.codeUnavailable);
}

function clearTransfer(transfer: LocalTransfer) {
  transfers.delete(transfer.id);
  codeIndex.delete(transfer.code);
}

function clearExpiredFiles() {
  const now = Date.now();
  for (const transfer of transfers.values()) {
    if (now >= transfer.fileExpiresAt || transfer.downloaded) clearTransfer(transfer);
  }
}

export function createLocalTransfer(file: File): LocalTransfer {
  clearExpiredFiles();
  if (file.size === 0) throw new Error(content.tryIt.emptyFile);
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(content.tryIt.sizeErrorPrefix + ' ' + (file.size / (1024 * 1024)).toFixed(1) + ' MB, ' + content.tryIt.sizeErrorSuffix);
  }

  const now = Date.now();
  const transfer: LocalTransfer = {
    id: globalThis.crypto.randomUUID(),
    file,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type,
    code: '',
    codeExpiresAt: 0,
    fileExpiresAt: now + FILE_LIFETIME_MS,
    downloaded: false,
  };

  issueCode(transfer);
  transfers.set(transfer.id, transfer);
  return { ...transfer };
}

function issueCode(transfer: LocalTransfer): LocalTransfer {
  if (transfer.code) codeIndex.delete(transfer.code);
  transfer.code = generateUniqueCode();
  transfer.codeExpiresAt = Date.now() + CODE_LIFETIME_MS;
  codeIndex.set(transfer.code, transfer.id);
  return transfer;
}

export function regenerateLocalCode(id: string): LocalTransfer {
  const transfer = transfers.get(id);
  if (!transfer || transfer.downloaded) throw new LocalTransferError('file_expired');
  if (Date.now() >= transfer.fileExpiresAt) {
    clearTransfer(transfer);
    throw new LocalTransferError('file_expired');
  }
  issueCode(transfer);
  return { ...transfer };
}

export function findLocalTransfer(codeValue: string): LocalTransfer {
  const code = codeValue.replace(/\D/g, '').slice(0, 6);
  const id = codeIndex.get(code);
  if (!id) throw new LocalTransferError('not_found');

  const transfer = transfers.get(id);
  if (!transfer || transfer.downloaded) throw new LocalTransferError('not_found');
  if (Date.now() >= transfer.fileExpiresAt) {
    clearTransfer(transfer);
    throw new LocalTransferError('file_expired');
  }
  if (Date.now() >= transfer.codeExpiresAt) throw new LocalTransferError('expired_code');
  return { ...transfer };
}

export function consumeLocalTransfer(id: string): File {
  const transfer = transfers.get(id);
  if (!transfer || transfer.downloaded) throw new LocalTransferError('already_downloaded');
  if (Date.now() >= transfer.fileExpiresAt) {
    clearTransfer(transfer);
    throw new LocalTransferError('file_expired');
  }
  const file = transfer.file;
  transfer.downloaded = true;
  clearTransfer(transfer);
  return file;
}

export function cancelLocalTransfer(id: string): void {
  const transfer = transfers.get(id);
  if (transfer) clearTransfer(transfer);
}
