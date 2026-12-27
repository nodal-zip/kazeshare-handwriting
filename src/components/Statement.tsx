import { content } from '../content';
import { Icon } from './Icon';

export function Statement() {
  return (
    <section className="sec" aria-label="File types">
      <div className="wrap">
        <p className="statement">
          {content.statement.first} <em>{content.statement.emphasis}</em> {content.statement.last}
        </p>
        <ul className="types">
          {content.statement.formats.map((format) => (
            <li key={format.label}><Icon name={format.icon} />{format.label}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
