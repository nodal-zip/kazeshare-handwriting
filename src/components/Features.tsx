import { content } from '../content';
import { Icon } from './Icon';

export function Features() {
  return (
    <section className="sec" id="features" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="panel feature-panel">
          <span className="tag">{content.features.tag}</span>
          <h2 className="h2">{content.features.title}</h2>
          <p className="sub2">{content.features.subtitle}</p>
          <div className="tiles">
            {content.features.items.map((item) => (
              <article className="tile rv" key={item.title}>
                <Icon name={item.icon} />
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
