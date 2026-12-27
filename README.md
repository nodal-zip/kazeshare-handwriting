# Kazeshare

Temporary file handoff with a six-digit code. Pick a file, share the digits or the QR code, and the other person downloads it once. No account, no install, and no permanent link.

The interface is light only. Warm paper surfaces, near-black ink, one vermilion signal colour, and Instrument Sans with JetBrains Mono for codes.

## What works in this build

- Drag and drop or choose a file up to 500 MB, with size validation and an image thumbnail when possible.
- A cryptographic six-digit pairing code, a matching QR code, and a 30 second countdown with regeneration.
- Receiver entry with paste and mobile one-time-code support, plus camera scanning with a manual fallback.
- File details, a one hour availability window, download, and immediate one-time removal.
- Loading, success, expired, invalid, and unavailable states across the full flow.
- Hash routes for the main screens (`#/send`, `#/receive`, `#/share`, `#/ready`, `#/error`).
- Responsive layouts from 360 px upward, visible keyboard focus, reduced motion support, and dialog focus handling.

## What needs a server

By default the app runs in **Local Browser Preview Mode**. The file and the pairing code live in the current browser tab, so the full experience works in one tab, but not across two devices or a reload.

Set `VITE_KAZESHARE_API_URL` to connect the included REST adapter. Cross-device sending, storage, server-side deletion timers, and QR links that open on a phone need a deployed transfer API. The interface states this directly and does not simulate a backend.

See [docs/BACKEND_ARCHITECTURE.md](docs/BACKEND_ARCHITECTURE.md) for the API contract and storage notes.

## Run locally

```bash
npm install
npm run dev
```

```bash
npm run typecheck
npm run build
npm run preview
```

## Project layout

```text
src/
  components/   Navbar, Footer, Logo, FileRow, CodeDisplay, OtpCodeInput,
                QrScannerModal, TransferPreview, StatusBanner, FaqAccordion
  hooks/        useCountdown, useQrScanner
  lib/          clipboard, fileUtils, qrPayload
  pages/        HomePage, SendPage, ShareCodePage, ReceivePage,
                DownloadReadyPage, ErrorStatePage
  services/     transferService, localDemoBackend, httpApiBackend
  styles/       tokens.css, global.css
  types/        transfer.ts
docs/
  DESIGN_SYSTEM.md
  BACKEND_ARCHITECTURE.md
  SEO_IMPLEMENTATION.md
public/
  assets/brand/ favicon.svg, logo-mark.svg, app-icon-512.png, og-preview.png
```

## Design notes

The visual system is documented in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md). There is no dark theme, no decorative illustration library, and no stock photography. The hero shows a static example of the sender screen, labelled as an example, rather than a fake interactive transfer.

## License

No license file is included in this repository. Treat the code as private unless the repository owner adds one.
