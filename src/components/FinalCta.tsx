import { content } from '../content';

interface FinalCtaProps {
  onAction: (tab: 'send' | 'receive') => void;
}

export function FinalCta({ onAction }: FinalCtaProps) {
  return (
    <section style={{ padding: '0 0 12px' }}>
      <div className="wrap">
        <div className="panel ctap">
          <h2>{content.cta.title} <em>{content.cta.emphasis}</em></h2>
          <p>{content.cta.subtitle}</p>
          <div className="cta-row c">
            <button type="button" className="btn p" onClick={() => onAction('send')}>Send a file</button>
            <button type="button" className="btn g w" onClick={() => onAction('receive')}>Receive with a code</button>
          </div>
        </div>
      </div>
    </section>
  );
}
