import { FileText } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

/**
 * A static illustration of the share screen. It is deliberately not interactive
 * and carries an example label so it is never mistaken for a live transfer.
 */
export function TransferPreview() {
  return (
    <figure className="ks-preview-wrap">
      <div className="ks-preview" aria-hidden="true">
        <div className="ks-preview-top">
          <span className="ks-preview-top-label">
            <span className="ks-status-dot" />
            Sender screen
          </span>
          <span className="ks-preview-top-tag">Example</span>
        </div>

        <div className="ks-preview-file">
          <div className="ks-file-tile">
            <FileText size={19} strokeWidth={1.6} />
          </div>
          <div style={{ minWidth: 0 }}>
            <p className="ks-preview-file-name">Week 4 handout.pdf</p>
            <p className="ks-preview-file-meta">PDF · 14.2 MB</p>
          </div>
        </div>

        <div className="ks-preview-body">
          <div>
            <div className="ks-code-caption" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="ks-label ks-label--plain">Pairing code</span>
            </div>
            <div className="ks-code-cells">
              {['4', '8', '2', '9', '1', '6'].map((digit, index) => (
                <span key={index} className="ks-code-cell">
                  {digit}
                </span>
              ))}
            </div>
            <div className="ks-code-caption">
              <span>Expires in 24s</span>
              <span className="ks-mono">30s window</span>
            </div>
            <div className="ks-progress-track" style={{ marginTop: 8 }}>
              <div className="ks-progress-fill ks-progress-fill--accent" style={{ width: '80%' }} />
            </div>
          </div>

          <div className="ks-preview-qr">
            <QRCodeSVG
              value="kazeshare-example-482916"
              size={96}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#17191B"
              marginSize={0}
            />
            <span className="ks-preview-qr-label">Scan to pair</span>
          </div>
        </div>

        <div className="ks-preview-foot">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <span className="ks-status-dot" />
            Waiting for the receiver
          </span>
          <span>One download, then removed</span>
        </div>
      </div>
      <figcaption className="ks-preview-note">
        An example of the share screen. Not a live transfer.
      </figcaption>
    </figure>
  );
}
