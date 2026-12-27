import { content } from '../content';
import { Icon } from './Icon';

export function UseCases() {
  return (
    <section className="sec" id="cases" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <h2 className="h2">{content.useCases.title}</h2>
        <div className="cases">
          {content.useCases.items.map((item) => (
            <article className="case" key={item.title}>
              <span className="ib"><Icon name={item.icon} /></span>
              <small>{item.label}</small>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
