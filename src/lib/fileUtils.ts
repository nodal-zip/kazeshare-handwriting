import type { FileCategory } from '../types/transfer';

export const MAX_FILE_SIZE_BYTES = 500 * 1024 * 1024; // 500 MB
export const PAIRING_CODE_TTL_SECONDS = 30;
export const FILE_RETENTION_HOURS = 1;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function getFileExtension(fileName: string): string {
  const parts = fileName.split('.');
  if (parts.length < 2) return 'FILE';
  return (parts.pop() ?? 'FILE').toUpperCase().slice(0, 6);
}

export function getFileCategory(fileName: string, mimeType = ''): FileCategory {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf' || mimeType === 'application/pdf') return 'pdf';
  if (['doc', 'docx', 'rtf', 'odt'].includes(ext)) return 'docx';
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) return 'xlsx';
  if (['ppt', 'pptx', 'key', 'odp'].includes(ext)) return 'pptx';
  if (
    ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif', 'heic'].includes(ext) ||
    mimeType.startsWith('image/')
  ) {
    return 'image';
  }
  if (['mp4', 'mov', 'webm', 'mkv', 'avi'].includes(ext) || mimeType.startsWith('video/')) {
    return 'video';
  }
  if (['mp3', 'wav', 'flac', 'ogg', 'm4a', 'aac'].includes(ext) || mimeType.startsWith('audio/')) {
    return 'audio';
  }
  if (['zip', 'rar', '7z', 'tar', 'gz', 'tgz'].includes(ext)) return 'archive';
  return 'generic';
}

export function validateSelectedFile(file: File): string | null {
  if (file.size === 0) {
    return 'This file appears to be empty (0 bytes). Please choose a valid file.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `This file is ${formatFileSize(file.size)}, which exceeds the 500 MB limit.`;
  }
  return null;
}
