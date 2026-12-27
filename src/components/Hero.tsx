import { content } from '../content';
import { Icon } from './Icon';
import { TransferCard } from './TransferCard';

interface HeroProps {
  onAction: (tab: 'send' | 'receive') => void;
}

export function Hero({ onAction }: HeroProps) {
  return (
    <section className="hero" id="top">
      <div className="wrap">
        <div className="panel">
          <h1>{content.hero.title} <em>{content.hero.emphasis}</em></h1>
          <p className="lead">{content.hero.lead}</p>
          <div className="cta-row c">
            <button type="button" className="btn p" onClick={() => onAction('send')}>
              <Icon name="up" />Send a file
            </button>
            <button type="button" className="btn g w" onClick={() => onAction('receive')}>Receive with a code</button>
          </div>
          <ul className="assure">
            {content.hero.assurances.map((item) => (
              <li key={item}><Icon name="check" />{item}</li>
            ))}
          </ul>
          <TransferCard />
        </div>
      </div>
    </section>
  );
}
