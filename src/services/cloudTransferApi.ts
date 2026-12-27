const API_BASE = (import.meta.env.VITE_KAZESHARE_API_URL || '/api/kazeshare').replace(/\/+$/, '');
export const CHUNK_SIZE = 4 * 1024 * 1024;

export interface ApiHealth {
  configured: boolean;
  provider: string;
  chunkSize: number;
  maxFileSize: number;
  message: string;
}

export interface UploadSession {
  id: string;
  uploadToken: string;
  manageToken: string;
  chunkSize: number;
  chunkCount: number;
}

export interface ReceiveRequest {
  id: string;
  code: string;
  receiverToken: string;
  codeExpiresAt: number;
}

export interface TransferInfo {
  id: string;
  code: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  status: string;
  direction: 'sender' | 'receiver';
  codeExpiresAt: number;
  fileExpiresAt: number;
  chunkCount: number;
}

export interface UploadResult extends TransferInfo {}

export interface DownloadSession {
  transfer: TransferInfo;
  downloadToken: string;
}

export class CloudTransferError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message);
    this.name = 'CloudTransferError';
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  tokenHeader?: string,
  token?: string,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (tokenHeader && token) headers.set(tokenHeader, token);
  if (init.body && !(init.body instanceof Blob) && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(API_BASE + path, { ...init, headers, cache: 'no-store' });
  } catch {
    throw new CloudTransferError('network_error', 'Kazeshare could not reach its transfer service. Please try again.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!response.ok) {
    let error: { code?: string; message?: string } = {};
    try { error = await response.json(); } catch { /* no structured error body */ }
    throw new CloudTransferError(error.code || 'network_error', error.message || 'The transfer service could not complete the request.');
  }

  if (contentType.includes('application/octet-stream')) return (await response.blob()) as T;
  return response.json() as Promise<T>;
}

export async function getApiHealth(): Promise<ApiHealth> {
  return request<ApiHealth>('/health');
}

export async function createSenderUpload(file: File): Promise<UploadSession> {
  return request<UploadSession>('/transfers', {
    method: 'POST',
    body: JSON.stringify({ fileName: file.name, fileSize: file.size, fileType: file.type || 'application/octet-stream' }),
  });
}

export async function createReceiveRequest(): Promise<ReceiveRequest> {
  return request<ReceiveRequest>('/receive-requests', { method: 'POST', body: '{}' });
}

export async function claimReceiveCode(code: string, file: File): Promise<UploadSession> {
  return request<UploadSession>('/receive-requests/claim', {
    method: 'POST',
    body: JSON.stringify({ code: code.replace(/\D/g, ''), fileName: file.name, fileSize: file.size, fileType: file.type || 'application/octet-stream' }),
  });
}

async function withRetry<T>(operation: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt + 1 < attempts) await new Promise((resolve) => window.setTimeout(resolve, 350 * (attempt + 1)));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('The transfer failed.');
}

export async function uploadFileInChunks(
  file: File,
  session: UploadSession,
  onProgress?: (percent: number) => void,
): Promise<UploadResult> {
  const chunkCount = Math.ceil(file.size / session.chunkSize);
  for (let index = 0; index < chunkCount; index += 1) {
    const start = index * session.chunkSize;
    const chunk = file.slice(start, Math.min(file.size, start + session.chunkSize));
    await withRetry(() => request<{ uploaded: boolean }>(
      '/transfers/' + session.id + '/chunks/' + index,
      { method: 'POST', body: chunk, headers: { 'Content-Type': 'application/octet-stream' } },
      'x-upload-token',
      session.uploadToken,
    ));
    onProgress?.(Math.round(((index + 1) / chunkCount) * 95));
  }

  const result = await request<UploadResult>(
    '/transfers/' + session.id + '/complete-upload',
    { method: 'POST', body: '{}' },
    'x-upload-token',
    session.uploadToken,
  );
  onProgress?.(100);
  return result;
}

export async function lookupSenderCode(code: string): Promise<DownloadSession> {
  return request<DownloadSession>('/transfers/by-code/' + encodeURIComponent(code.replace(/\D/g, '')));
}

export async function pollReceiveRequest(id: string, receiverToken: string): Promise<{ status: string; transfer?: TransferInfo }> {
  return request<{ status: string; transfer?: TransferInfo }>(
    '/receive-requests/' + id + '/status',
    {},
    'x-receiver-token',
    receiverToken,
  );
}

export async function regenerateReceiveRequest(id: string, receiverToken: string): Promise<Pick<ReceiveRequest, 'id' | 'code' | 'codeExpiresAt'>> {
  return request<Pick<ReceiveRequest, 'id' | 'code' | 'codeExpiresAt'>>(
    '/receive-requests/' + id + '/regenerate',
    { method: 'POST', body: '{}' },
    'x-receiver-token',
    receiverToken,
  );
}

export async function startReceiverDownload(id: string, receiverToken: string): Promise<DownloadSession> {
  return request<DownloadSession>(
    '/receive-requests/' + id + '/download-start',
    { method: 'POST', body: '{}' },
    'x-receiver-token',
    receiverToken,
  );
}

export async function downloadFileInChunks(
  session: DownloadSession,
  onProgress?: (percent: number) => void,
): Promise<Blob> {
  const chunks: Blob[] = [];
  const transfer = session.transfer;
  for (let index = 0; index < transfer.chunkCount; index += 1) {
    const blob = await withRetry(() => request<Blob>(
      '/transfers/' + transfer.id + '/download/' + index,
      {},
      'x-download-token',
      session.downloadToken,
    ));
    chunks.push(blob);
    onProgress?.(Math.round(((index + 1) / transfer.chunkCount) * 95));
  }
  const file = new Blob(chunks, { type: transfer.fileType || 'application/octet-stream' });
  onProgress?.(98);
  onProgress?.(100);
  return file;
}

export async function completeFileDownload(session: DownloadSession): Promise<void> {
  await request<{ deleted: boolean }>(
    '/transfers/' + session.transfer.id + '/download-complete',
    { method: 'POST', body: '{}' },
    'x-download-token',
    session.downloadToken,
  );
}

export async function regenerateSenderCode(id: string, manageToken: string): Promise<{ transfer: TransferInfo }> {
  return request<{ transfer: TransferInfo }>(
    '/transfers/' + id + '/regenerate',
    { method: 'POST', body: '{}' },
    'x-manage-token',
    manageToken,
  );
}

export async function cancelCloudTransfer(id: string, manageToken: string): Promise<void> {
  await request<{ cancelled: boolean }>(
    '/transfers/' + id,
    { method: 'DELETE' },
    'x-manage-token',
    manageToken,
  );
}

export async function cancelReceiveRequest(id: string, receiverToken: string): Promise<void> {
  await request<{ cancelled: boolean }>(
    '/receive-requests/' + id,
    { method: 'DELETE' },
    'x-receiver-token',
    receiverToken,
  );
}
