import { content } from '../content';

export function Faq() {
  return (
    <section className="sec" id="faq">
      <div className="wrap">
        <h2 className="h2">{content.faq.title}</h2>
        <div className="faq">
          {content.faq.items.map((item) => (
            <details key={item.question}>
              <summary>{item.question}<span className="pm" aria-hidden="true" /></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
