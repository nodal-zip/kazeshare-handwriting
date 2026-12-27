import { Plus } from 'lucide-react';
import { useId, useState } from 'react';

export interface FaqEntry {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqEntry[] = [
  {
    question: 'Do I need to create an account?',
    answer:
      'No. There is no sign-up, no login, and no email address to hand over. Open the page, choose a file, and share the code.',
  },
  {
    question: 'How does the other person receive the file?',
    answer:
      'They open Kazeshare, choose Receive, and enter the six-digit code shown on your screen. They can also scan the QR code. After checking the file name, type, and size, they press Download.',
  },
  {
    question: 'Why a six-digit code and a QR code?',
    answer:
      'Both point to the same transfer. Read the digits aloud if you are in the same room, or show the QR code if the other person has a camera. Neither one is a permanent link.',
  },
  {
    question: 'How long does a pairing code last?',
    answer:
      'An unused code expires after 30 seconds. Your file stays staged, and you can generate a fresh code from the share screen at any time.',
  },
  {
    question: 'How long does a file stay available?',
    answer:
      'The intended lifecycle is one hour, or until the first successful download, whichever comes first. A connected server enforces that across devices. In the preview build the timer runs inside this browser tab.',
  },
  {
    question: 'What is the largest file I can send?',
    answer:
      '500 MB per file. The file picker checks the size before you continue, and explains the limit if a file is too large.',
  },
  {
    question: 'Does this build transfer files between different devices?',
    answer:
      'Not by default. This repository runs as a preview build where the file and the pairing code stay in one browser tab. Cross-device transfer needs a deployed transfer API, connected with VITE_KAZESHARE_API_URL. The interface does not pretend otherwise.',
  },
  {
    question: 'Are my files encrypted?',
    answer:
      'Kazeshare does not claim end-to-end encryption. Transport security depends on how the app is deployed. Treat it as a convenient way to pass along a file, not as a channel for material you would never share over a normal link.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <div className="ks-faq-list">
      {FAQ_ITEMS.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `${baseId}-panel-${index}`;
        const buttonId = `${baseId}-button-${index}`;

        return (
          <div key={item.question} className={`ks-faq-item ${isOpen ? 'is-open' : ''}`}>
            <h3 style={{ margin: 0 }}>
              <button
                id={buttonId}
                type="button"
                className="ks-faq-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <span>{item.question}</span>
                <Plus size={17} className="ks-faq-icon" aria-hidden="true" />
              </button>
            </h3>
            {isOpen && (
              <div id={panelId} role="region" aria-labelledby={buttonId} className="ks-faq-answer">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
