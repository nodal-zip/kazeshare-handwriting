import { content } from '../content';
import { Icon } from './Icon';

export function StorageTimeline() {
  return (
    <section className="sec" id="storage" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="panel storage-panel">
          <span className="tag">{content.storage.tag}</span>
          <h2 className="h2">{content.storage.title}</h2>
          <p className="sub2">{content.storage.subtitle}</p>
          <div className="life rv">
            <div>
              <div className="tn2"><b>{content.storage.pairingTitle}</b><span>{content.storage.pairingMeta}</span></div>
              <div className="trk c"><span>30s</span></div>
            </div>
            <div>
              <div className="tn2"><b>{content.storage.stagedTitle}</b><span>{content.storage.stagedMeta}</span></div>
              <div className="trk f"><span>{content.storage.waiting}</span></div>
            </div>
            <div className="notes">
              {content.storage.notes.map((note) => (
                <div key={note.title}>
                  <Icon name={note.icon} />
                  <div><b>{note.title}</b><p>{note.copy}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
