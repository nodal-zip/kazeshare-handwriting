import { content } from '../content';
import { Logo } from './Logo';

interface FooterProps {
  onAction: (tab: 'send' | 'receive') => void;
}

export function Footer({ onAction }: FooterProps) {
  const productLinks = [
    { label: content.footer.product.links[0], action: () => onAction('send') },
    { label: content.footer.product.links[1], action: () => onAction('receive') },
    { label: content.footer.product.links[2], href: '#how' },
  ];
  const learnLinks = [
    { label: content.footer.learn.links[0], href: '#features' },
    { label: content.footer.learn.links[1], href: '#storage' },
    { label: content.footer.learn.links[2], href: '#faq' },
  ];

  return (
    <footer style={{ padding: '0 0 12px' }}>
      <div className="wrap">
        <div className="fpanel">
          <div className="fg">
            <div>
              <Logo className="footer-logo" />
              <p>{content.footer.tagline}</p>
            </div>
            <nav aria-label="Product">
              <h2>{content.footer.product.title}</h2>
              <ul>{productLinks.map((link) => <li key={link.label}>{'href' in link ? <a href={link.href}>{link.label}</a> : <button type="button" onClick={link.action}>{link.label}</button>}</li>)}</ul>
            </nav>
            <nav aria-label="Learn">
              <h2>{content.footer.learn.title}</h2>
              <ul>{learnLinks.map((link) => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul>
            </nav>
            <div><h2>{content.footer.status.title}</h2><p className="status-copy">{content.footer.status.copy}</p></div>
          </div>
          <div className="fb"><span>{content.footer.copyright}</span><span>{content.footer.bottom} · <a href="/privacy-policy">Privacy policy</a></span></div>
        </div>
      </div>
    </footer>
  );
}
