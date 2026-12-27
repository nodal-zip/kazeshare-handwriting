export type QrIntent = { kind: 'receive-file' | 'send-to-receiver'; code: string };

/** Sender QR opens Receive; receiver QR opens Send with the receiver request code. */
export function buildTransferQrUrl(kind: 'code' | 'upload', code: string): string {
  const route = kind === 'code' ? '/receive' : '/send';
  const url = new URL(route, window.location.origin);
  url.searchParams.set(kind, code);
  return url.toString();
}

/** Parse Kazeshare pairing QR payloads and raw six-digit codes. */
export function parseQrIntent(raw: string): QrIntent | null {
  const value = raw.trim();
  if (!value) return null;
  if (/^\d{6}$/.test(value)) return { kind: 'receive-file', code: value };
  try {
    const parsed = new URL(value);
    const senderCode = parsed.searchParams.get('code');
    if (senderCode && /^\d{6}$/.test(senderCode.trim())) return { kind: 'receive-file', code: senderCode.trim() };
    const receiverCode = parsed.searchParams.get('upload');
    if (receiverCode && /^\d{6}$/.test(receiverCode.trim())) return { kind: 'send-to-receiver', code: receiverCode.trim() };
  } catch {
    const senderMatch = value.match(/[?&]code=(\d{6})(?:&|$)/);
    if (senderMatch) return { kind: 'receive-file', code: senderMatch[1] };
    const receiverMatch = value.match(/[?&]upload=(\d{6})(?:&|$)/);
    if (receiverMatch) return { kind: 'send-to-receiver', code: receiverMatch[1] };
  }
  return null;
}
