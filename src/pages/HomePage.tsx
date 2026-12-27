import {
  ArrowDownToLine, ArrowRight, ArrowUpRight, Check, Clock3,
  FileText, FileUp, QrCode, ShieldCheck, Timer,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { FaqAccordion } from '../components/FaqAccordion';
import { Logo } from '../components/Logo';
import type { AppScreen, BackendMode } from '../types/transfer';

interface HomePageProps {
  backendMode: BackendMode;
  onNavigate: (screen: AppScreen) => void;
}

const SAMPLE_CODE = ['4', '8', '2', '9', '1', '6'];

export function HomePage({ backendMode, onNavigate }: HomePageProps) {
  const isLive = backendMode === 'cloud-api';

  return (
    <main className="ks-main ks-home" id="main">
      <section className="ks-hero-editorial" aria-labelledby="hero-heading">
        <div className="ks-container">
          <div className="ks-hero-copy">
            <span className="ks-eyebrow-editorial"><span className="ks-eyebrow-mark" />A more thoughtful way to share</span>
            <h1 id="hero-heading">Pass it along.<br /><em>Then let it go.</em></h1>
            <p>Send a file with six little digits. No account to make, no app to install, nothing left sitting around.</p>
            <div className="ks-hero-actions-editorial">
              <button type="button" className="ks-btn ks-btn--primary ks-btn--lg" onClick={() => onNavigate('send')}>
                <FileUp size={17} />Send a file<ArrowRight size={16} />
              </button>
              <button type="button" className="ks-btn ks-btn--secondary ks-btn--lg" onClick={() => onNavigate('receive')}>Receive a file</button>
            </div>
            <div className="ks-hero-reassurance">
              <span><ShieldCheck size={14} />No account needed</span>
              <span><QrCode size={14} />Code or QR</span>
              <span><Timer size={14} />30-second code</span>
            </div>
          </div>

          <div className="ks-hero-art" aria-label="Example Kazeshare transfer interface">
            <div className="ks-hero-art-note ks-hero-art-note--top"><span className="ks-art-note-index">01</span><span>THE HANDOFF</span></div>
            <div className="ks-hero-surface">
              <div className="ks-showcase-topbar">
                <div className="ks-showcase-brand"><Logo size={22} /></div>
                <div className="ks-showcase-path"><span>Transfer space</span><span className="ks-showcase-slash">/</span><strong>New handoff</strong></div>
                <span className="ks-showcase-state"><i />Example</span>
              </div>
              <div className="ks-showcase-body">
                <div className="ks-showcase-file">
                  <span className="ks-showcase-overline">READY TO SHARE</span>
                  <h2>A little something<br /><em>for the other side.</em></h2>
                  <div className="ks-showcase-file-card">
                    <span className="ks-file-type-icon"><FileText size={22} strokeWidth={1.6} /></span>
                    <span className="ks-showcase-file-copy"><strong>Week 04 handout.pdf</strong><small>PDF document <b>·</b> 14.2 MB</small></span>
                    <Check size={17} className="ks-showcase-check" />
                  </div>
                  <div className="ks-showcase-file-caption">
                    <span><ShieldCheck size={13} />No account required</span><span>Up to 500 MB</span>
                  </div>
                </div>
                <div className="ks-showcase-divider" aria-hidden="true" />
                <div className="ks-showcase-pair">
                  <div className="ks-pair-heading"><span className="ks-showcase-overline">YOUR PAIRING CODE</span><span className="ks-example-tag">SAMPLE</span></div>
                  <div className="ks-showcase-digits" aria-label="Example six digit code">{SAMPLE_CODE.map((digit,index)=><span key={index}>{digit}</span>)}</div>
                  <div className="ks-showcase-expiry"><span><Timer size={13} />Expires in 24 seconds</span><span className="ks-showcase-window">30s window</span></div>
                  <div className="ks-showcase-progress"><span /></div>
                  <div className="ks-showcase-qr-row">
                    <div className="ks-showcase-qr"><QRCodeSVG value="kazeshare-demo-transfer-482916" size={82} level="M" bgColor="#ffffff" fgColor="#252b36" marginSize={0} /></div>
                    <div className="ks-showcase-qr-copy"><strong>Or scan to pair</strong><span>The code and QR<br />lead to the same file.</span></div>
                  </div>
                </div>
              </div>
              <div className="ks-showcase-footer"><span><i />An interface preview, not a live transfer</span><span>One download, then removed</span></div>
            </div>
            <div className="ks-hero-art-note ks-hero-art-note--bottom"><span>Six digits. One simple connection.</span><span className="ks-art-note-arrow"><ArrowUpRight size={15} /></span></div>
          </div>
          <div className="ks-hero-bottomline"><span>MADE FOR THE MOMENTS BETWEEN DEVICES</span><span>SCROLL A LITTLE <span className="ks-scroll-line" /></span></div>
        </div>
      </section>

      <section className="ks-promise-strip" aria-label="Kazeshare at a glance">
        <div className="ks-container ks-promise-inner">
          <div className="ks-promise-intro">A small tool, with the important things thought through.</div>
          <div className="ks-promise-item"><ShieldCheck size={18} /><span><strong>No account</strong><small>Start straight away</small></span></div>
          <div className="ks-promise-item"><QrCode size={18} /><span><strong>Code or QR</strong><small>Two ways to connect</small></span></div>
          <div className="ks-promise-item"><Timer size={18} /><span><strong>Here briefly</strong><small>Then it disappears</small></span></div>
        </div>
      </section>

      <section className="ks-editorial-section ks-send-section" id="how-it-works" aria-labelledby="send-story-heading">
        <div className="ks-container ks-story-grid">
          <div className="ks-story-copy">
            <span className="ks-section-kicker"><span>01</span> THE SENDER</span>
            <h2 id="send-story-heading">Start with the<br /><em>file itself.</em></h2>
            <p>Choose what you want to pass along. Kazeshare keeps the details close and the next step obvious.</p>
            <ul className="ks-story-points">
              <li><Check size={15} />See the file name, type and size</li>
              <li><Check size={15} />Replace it before creating a code</li>
              <li><Check size={15} />Files up to 500 MB are intended</li>
            </ul>
            <button type="button" className="ks-text-action" onClick={() => onNavigate('send')}>Choose a file <ArrowRight size={15} /></button>
          </div>
          <div className="ks-story-visual ks-story-visual--blue">
            <div className="ks-visual-topline"><span>THE FIRST STEP</span><span className="ks-visual-number">01 / 03</span></div>
            <div className="ks-upload-demo">
              <div className="ks-upload-demo-head">
                <span className="ks-upload-symbol"><FileUp size={18} /></span>
                <span><strong>Choose a file to send</strong><small>Drop it here or browse your device</small></span>
              </div>
              <div className="ks-upload-drop">
                <div className="ks-upload-cloud"><FileUp size={24} strokeWidth={1.5} /></div>
                <strong>Your file goes here</strong><span>PDF, images, documents and more</span><small>UP TO 500 MB</small>
              </div>
              <div className="ks-upload-file">
                <span className="ks-file-type-icon"><FileText size={19} /></span>
                <span className="ks-upload-file-copy"><strong>Project-notes.pdf</strong><small>PDF document · 8.6 MB</small></span>
                <span className="ks-upload-file-ready"><Check size={13} />Ready</span>
              </div>
              <div className="ks-upload-demo-foot"><span>One file, one handoff.</span><span>PREVIEW</span></div>
            </div>
            <div className="ks-visual-caption">A clear view of what's being shared, before it leaves.</div>
          </div>
        </div>
      </section>

      <section className="ks-editorial-section ks-pair-section" id="pairing" aria-labelledby="pair-story-heading">
        <div className="ks-container ks-story-grid ks-story-grid--reverse">
          <div className="ks-story-copy">
            <span className="ks-section-kicker"><span>02</span> THE CONNECTION</span>
            <h2 id="pair-story-heading">Six digits.<br /><em>That's the link.</em></h2>
            <p>Share the code out loud or show the QR. Both point to the same transfer, and the unused code has a short life by design.</p>
            <ul className="ks-story-points">
              <li><Check size={15} />A fresh six-digit code</li>
              <li><Check size={15} />A matching QR code</li>
              <li><Check size={15} />Regenerate it whenever needed</li>
            </ul>
            <button type="button" className="ks-text-action" onClick={() => onNavigate('send')}>Create a pairing code <ArrowRight size={15} /></button>
          </div>
          <div className="ks-story-visual ks-story-visual--green">
            <div className="ks-visual-topline"><span>READY WHEN YOU ARE</span><span className="ks-visual-number">02 / 03</span></div>
            <div className="ks-pair-demo">
              <div className="ks-pair-demo-head">
                <span className="ks-demo-avatar"><Logo size={18} showWordmark={false} /></span>
                <span><strong>Your file is ready to share</strong><small>Week 04 handout.pdf · 14.2 MB</small></span>
                <span className="ks-demo-live"><i />READY</span>
              </div>
              <div className="ks-pair-demo-code-label">SHARE THIS CODE</div>
              <div className="ks-pair-demo-digits">{SAMPLE_CODE.map((digit,index)=><span key={index}>{digit}</span>)}</div>
              <div className="ks-pair-demo-timer"><span><Clock3 size={13} />Expires in 24s</span><span>30-second window</span></div>
              <div className="ks-pair-demo-progress"><span /></div>
              <div className="ks-pair-demo-bottom"><span><QrCode size={16} />Or scan the matching QR code</span><span className="ks-demo-sample">EXAMPLE</span></div>
            </div>
            <div className="ks-visual-caption">A short-lived code, with a QR for the same file.</div>
          </div>
        </div>
      </section>

      <section className="ks-editorial-section ks-receive-section" id="receive" aria-labelledby="receive-story-heading">
        <div className="ks-container ks-story-grid">
          <div className="ks-story-copy">
            <span className="ks-section-kicker"><span>03</span> THE RECEIVER</span>
            <h2 id="receive-story-heading">On the other side,<br /><em>it's just as simple.</em></h2>
            <p>Enter the digits or scan the QR. Check the file details, then download when you're ready.</p>
            <ul className="ks-story-points">
              <li><Check size={15} />Enter a code or scan a QR</li>
              <li><Check size={15} />Check the file before downloading</li>
              <li><Check size={15} />One successful download closes the transfer</li>
            </ul>
            <button type="button" className="ks-text-action" onClick={() => onNavigate('receive')}>Receive a file <ArrowRight size={15} /></button>
          </div>
          <div className="ks-story-visual ks-story-visual--yellow">
            <div className="ks-visual-topline"><span>ON THE RECEIVING END</span><span className="ks-visual-number">03 / 03</span></div>
            <div className="ks-receive-demo">
              <div className="ks-receive-demo-title">
                <span className="ks-receive-demo-icon"><QrCode size={18} /></span>
                <span><strong>Have a code?</strong><small>Enter the six digits from the sender</small></span>
              </div>
              <div className="ks-receive-demo-inputs">{SAMPLE_CODE.map((digit,index)=><span key={index}>{digit}</span>)}</div>
              <div className="ks-receive-demo-or"><span />OR<span /></div>
              <div className="ks-receive-demo-scan"><QrCode size={16} /><span>Scan a QR code</span><ArrowUpRight size={14} /></div>
              <div className="ks-receive-demo-file">
                <span className="ks-file-type-icon"><FileText size={18} /></span>
                <span><strong>Week 04 handout.pdf</strong><small>PDF · 14.2 MB</small></span>
                <span className="ks-file-ready-dot"><Check size={13} /></span>
              </div>
              <div className="ks-receive-demo-download"><ArrowDownToLine size={14} />Download file</div>
            </div>
            <div className="ks-visual-caption">See what's arriving before you download it.</div>
          </div>
        </div>
      </section>

      <section className="ks-steps-editorial" aria-labelledby="steps-heading">
        <div className="ks-container">
          <div className="ks-steps-heading">
            <span className="ks-section-kicker"><span>THE FLOW</span> NOTHING EXTRA</span>
            <h2 id="steps-heading">Three steps, and<br /><em>you're on your way.</em></h2>
          </div>
          <div className="ks-step-list">
            <article className="ks-step-editorial"><span className="ks-step-editorial-num">01</span><div><h3>Choose a file</h3><p>Pick one file, up to 500 MB. Check the details before creating the handoff.</p></div><FileUp size={22} /></article>
            <article className="ks-step-editorial"><span className="ks-step-editorial-num">02</span><div><h3>Share six digits</h3><p>Pass the code along or let the other person scan its matching QR code.</p></div><QrCode size={22} /></article>
            <article className="ks-step-editorial"><span className="ks-step-editorial-num">03</span><div><h3>Download once</h3><p>The file disappears after a successful download or one hour, whichever comes first.</p></div><ArrowDownToLine size={22} /></article>
          </div>
        </div>
      </section>

      <section className="ks-lifetime-section" id="lifecycle" aria-labelledby="lifetime-heading">
        <div className="ks-container">
          <div className="ks-lifetime-panel">
            <div className="ks-lifetime-copy">
              <span className="ks-section-kicker"><span>SHORT-LIVED BY DESIGN</span></span>
              <h2 id="lifetime-heading">Here for a moment.<br /><em>Not a moment longer.</em></h2>
              <p>Temporary means temporary. The timing is clear before a file is shared.</p>
            </div>
            <div className="ks-lifetime-stats">
              <div><strong>30<span>sec</span></strong><small>Unused code</small></div>
              <div><strong>1<span>hr</span></strong><small>Maximum file lifetime</small></div>
              <div><strong>1<span>×</span></strong><small>Successful download</small></div>
            </div>
          </div>
          <p className="ks-lifetime-note">
            {isLive ? 'These limits are handled by the connected transfer server.' : 'This is a local preview. Cross-device transfers require a connected server; the interface does not imply otherwise.'}
          </p>
        </div>
      </section>

      <section className="ks-faq-editorial" id="faq" aria-labelledby="faq-heading">
        <div className="ks-container ks-faq">
          <div className="ks-faq-intro">
            <span className="ks-section-kicker"><span>GOOD TO KNOW</span></span>
            <h2 id="faq-heading">A few things,<br /><em>made clear.</em></h2>
            <p>Everything you need to know before passing a file along.</p>
          </div>
          <FaqAccordion />
        </div>
      </section>

      <section className="ks-closing-editorial">
        <div className="ks-container">
          <div className="ks-closing-card">
            <div>
              <span className="ks-section-kicker"><span>WHEN YOU NEED IT</span></span>
              <h2>Ready to pass<br /><em>something along?</em></h2>
              <p>A file, a code, and a simple connection.</p>
            </div>
            <div className="ks-closing-actions">
              <button type="button" className="ks-btn ks-btn--primary ks-btn--lg" onClick={() => onNavigate('send')}>Send a file <ArrowRight size={16} /></button>
              <button type="button" className="ks-btn ks-btn--secondary ks-btn--lg" onClick={() => onNavigate('receive')}>Receive a file</button>
            </div>
            <div className="ks-closing-stamp" aria-hidden="true"><Logo size={38} showWordmark={false} /></div>
          </div>
        </div>
      </section>
    </main>
  );
}
