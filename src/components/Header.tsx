import { content } from '../content';
import { Icon } from './Icon';
import { Logo } from './Logo';

interface HeaderProps {
  onAction: (tab: 'send' | 'receive') => void;
}

export function Header({ onAction }: HeaderProps) {
  return (
    <header className="top">
      <div className="wrap in">
        <Logo />
        <nav className="menu" aria-label="Primary">
          {content.header.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
        <div className="right">
          <button className="btn g sm" type="button" onClick={() => onAction('receive')}>{content.header.receive}</button>
          <button className="btn p sm" type="button" onClick={() => onAction('send')}>{content.header.send}</button>
          <details className="mm">
            <summary aria-label={content.header.menuLabel}><Icon name="menu" /></summary>
            <nav aria-label="Mobile">
              {content.header.links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
              <button type="button" onClick={() => onAction('receive')}>{content.header.receive}</button>
              <button type="button" onClick={() => onAction('send')}>{content.header.send}</button>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
