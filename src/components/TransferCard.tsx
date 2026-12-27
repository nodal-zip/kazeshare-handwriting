import { Fragment, useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { content } from '../content';

function getSampleUrl(code: string): string {
  if (typeof window === 'undefined') return '?code=' + code;
  return window.location.origin + window.location.pathname + '?code=' + code;
}

export function TransferCard() {
  const [seconds, setSeconds] = useState<number>(content.hero.sampleCountdown);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((current) => current <= 0 ? 29 : current - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const digits = content.hero.sampleCode;
  return (
    <div className="xfer" role="group" aria-label={content.hero.sampleLabel + ': ' + content.hero.sampleFile + ', pairing code ' + digits}>
      <div className="xf-top">
        <div className="frow">
          <span className="x">{content.hero.sampleFileType}</span>
          <div><p>{content.hero.sampleFile}</p><small>{content.hero.sampleSize}</small></div>
        </div>
        <span className="chip"><i />{content.hero.sampleStatus}</span>
      </div>
      <div className="xf-body">
        <div>
          <span className="lab">{content.hero.pairingLabel}</span>
          <div className="digits" aria-label={digits.slice(0, 3) + ', ' + digits.slice(3)}>
            {digits.split('').map((digit, index) => (
              <Fragment key={index}>{index === 3 && <i aria-hidden="true" />}<b>{digit}</b></Fragment>
            ))}
          </div>
          <div className="xf-time">
            <span>Expires in <span className="tn">0:{String(seconds).padStart(2, '0')}</span></span>
            <div className="tbar"><span style={{ width: (seconds / 30 * 100) + '%' }} /></div>
          </div>
        </div>
        <div className="xf-qr">
          <div className="q"><QRCodeSVG value={getSampleUrl(digits)} size={124} level="M" marginSize={0} /></div>
          <p>{content.hero.sampleQrCaption}<small className="sample-label">{content.hero.sampleLabel}</small></p>
        </div>
      </div>
    </div>
  );
}
