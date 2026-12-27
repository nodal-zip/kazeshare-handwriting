import { HttpApiBackend } from './httpApiBackend';
import { LocalDemoBackend } from './localDemoBackend';
import type { TransferBackend } from './transferService';

const configuredApiUrl = (import.meta.env.VITE_KAZESHARE_API_URL as string | undefined)?.trim();

export const transferService: TransferBackend = configuredApiUrl
  ? new HttpApiBackend(configuredApiUrl)
  : new LocalDemoBackend();

export type { TransferBackend };
