import { Fragment, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { content } from '../content';
import { Icon } from './Icon';

function SampleCountdown() {
  const [seconds, setSeconds] = useState(21);
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((current) => current <= 0 ? 29 : current - 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <small className="mini-timer">Expires in 0:{String(seconds).padStart(2, '0')}</small>;
}

function MiniStep({ index }: { index: number }) {
  if (index === 0) {
    return <div className="mini">
      <div className="mdz"><Icon name="up" /><b>{content.how.items[0].miniTitle}</b><span>{content.how.items[0].miniCopy}</span></div>
      <div className="frow"><span className="x">{content.how.sampleFileType}</span><div><p>{content.how.sampleFile}</p><small>{content.how.sampleFileSize}</small></div></div>
    </div>;
  }
  if (index === 1) {
    return <div className="mini">
      <span className="lab">{content.how.items[1].miniTitle}</span>
      <div className="mrow">
        <div style={{ flex: 1 }}>
          <div className="digits">{content.how.sampleCode.split('').map((digit, i) => <Fragment key={i}>{i === 3 && <i />}<b>{digit}</b></Fragment>)}</div>
          <SampleCountdown />
        </div>
        <div className="q"><QRCodeSVG value="?code=482917" size={74} level="M" marginSize={0} /></div>
      </div>
    </div>;
  }
  if (index === 2) {
    return <div className="mini">
      <div className="mcells" aria-label="Example six-digit entry"><b>4</b><b>8</b><b>2</b><b className="cur">&nbsp;</b><b>&nbsp;</b><b>&nbsp;</b></div>
      <span className="lab">{content.how.items[2].miniTitle}</span>
      <div className="mbtn m">{content.how.items[2].miniCopy}</div>
    </div>;
  }
  return <div className="mini">
    <div className="frow"><span className="x">{content.how.sampleFileType}</span><div><p>{content.how.sampleFile}</p><small>{content.how.sampleFileSize}</small></div></div>
    <div className="mbtn">{content.how.items[3].miniCopy}</div>
  </div>;
}

export function HowItWorks() {
  return (
    <section className="sec" id="how">
      <div className="wrap">
        <div className="panel how-panel">
          <span className="tag">{content.how.tag}</span>
          <h2 className="h2">{content.how.title}</h2>
          <div className="hows">
            {content.how.items.map((item, index) => (
              <article className="how rv" key={item.number}>
                <div><span className="n">{item.number}</span><h3>{item.title}</h3><p>{item.copy}</p></div>
                <MiniStep index={index} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
