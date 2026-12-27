import { content } from '../content';
import { Icon } from './Icon';

interface MobileBarProps {
  onAction: (tab: 'send' | 'receive') => void;
}

export function MobileBar({ onAction }: MobileBarProps) {
  return (
    <nav className="mbar" aria-label="Quick actions">
      <button className="btn p" type="button" onClick={() => onAction('send')}>
        <Icon name="up" size={18} />{content.header.send}
      </button>
      <button className="btn g" type="button" onClick={() => onAction('receive')}>
        {content.header.receive}
      </button>
    </nav>
  );
}
