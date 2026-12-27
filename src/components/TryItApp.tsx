import { Fragment, useCallback, useEffect, useRef, useState, type ChangeEvent, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { content } from '../content';
import {
  cancelLocalTransfer, consumeLocalTransfer, createLocalTransfer, findLocalTransfer,
  LocalTransferError, regenerateLocalCode, type LocalTransfer,
} from '../services/localPreviewStore';
import { Icon } from './Icon';

type Tab = 'send' | 'receive';
type SendView = 'pick' | 'staged' | 'code';
type ReceiveView = 'entry' | 'ready' | 'done';

interface TryItAppProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  initialCode?: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function fileExtension(name: string): string {
  return (name.split('.').pop() || 'FILE').toUpperCase().slice(0, 5);
}

function qrUrl(code: string): string {
  const base = window.location.href.split('#')[0].split('?')[0];
  return base + '?code=' + encodeURIComponent(code);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof LocalTransferError) return error.message;
  return error instanceof Error ? error.message : content.tryIt.genericError;
}

export function TryItApp({ activeTab, onTabChange, initialCode = '' }: TryItAppProps) {
  const [sendView, setSendView] = useState<SendView>('pick');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sendError, setSendError] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [transfer, setTransfer] = useState<LocalTransfer | null>(null);
  const [now, setNow] = useState<number>(Date.now());
  const [copyLabel, setCopyLabel] = useState<string>(content.tryIt.copyCode);
  const [receiveView, setReceiveView] = useState<ReceiveView>('entry');
  const [receiveCode, setReceiveCode] = useState<string>(initialCode.replace(/\D/g, '').slice(0, 6));
  const [receiveError, setReceiveError] = useState<string>('');
  const [receivedTransfer, setReceivedTransfer] = useState<LocalTransfer | null>(null);
  const [downloadedName, setDownloadedName] = useState<string>('');
  const digitRefs = useRef<Array<HTMLInputElement | null>>([]);
  const initialLookupDone = useRef<boolean>(false);
  const lookupInFlight = useRef<boolean>(false);

  const secondsLeft = transfer ? Math.max(0, Math.ceil((transfer.codeExpiresAt - now) / 1000)) : 0;
  const expired = Boolean(transfer && now >= transfer.codeExpiresAt);
  const progress = transfer ? Math.max(0, Math.min(100, secondsLeft / 30 * 100)) : 0;

  useEffect(() => {
    if (sendView !== 'code' || !transfer) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [sendView, transfer]);

  const lookup = useCallback((rawCode: string) => {
    const clean = rawCode.replace(/\D/g, '').slice(0, 6);
    if (clean.length !== 6 || lookupInFlight.current) return;
    lookupInFlight.current = true;
    setReceiveError('');
    try {
      setReceivedTransfer(findLocalTransfer(clean));
      setReceiveView('ready');
    } catch (error) {
      setReceiveView('entry');
      setReceiveError(getErrorMessage(error));
    } finally {
      lookupInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    const clean = initialCode.replace(/\D/g, '').slice(0, 6);
    if (!clean || initialLookupDone.current) return;
    initialLookupDone.current = true;
    setReceiveCode(clean);
    onTabChange('receive');
    lookup(clean);
  }, [initialCode, lookup, onTabChange]);

  const applyFile = (file?: File) => {
    if (!file) return;
    if (file.size === 0) {
      setSendError(content.tryIt.emptyFile);
      return;
    }
    if (file.size > 500 * 1024 * 1024) {
      setSendError(content.tryIt.sizeErrorPrefix + ' ' + formatSize(file.size) + ', ' + content.tryIt.sizeErrorSuffix);
      return;
    }
    setSelectedFile(file);
    setSendError('');
    setSendView('staged');
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    applyFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const onFileDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    applyFile(event.dataTransfer.files?.[0]);
  };

  const stageTransfer = () => {
    if (!selectedFile) return;
    try {
      const created = createLocalTransfer(selectedFile);
      setTransfer(created);
      setSendView('code');
      setNow(Date.now());
      setCopyLabel(content.tryIt.copyCode);
    } catch (error) {
      setSendError(getErrorMessage(error));
      setSendView('staged');
    }
  };

  const regenerate = () => {
    if (!transfer) return;
    try {
      setTransfer(regenerateLocalCode(transfer.id));
      setNow(Date.now());
      setCopyLabel(content.tryIt.copyCode);
    } catch (error) {
      setSendError(getErrorMessage(error));
      setSendView('staged');
      setTransfer(null);
    }
  };

  const cancelTransfer = () => {
    if (transfer) cancelLocalTransfer(transfer.id);
    setTransfer(null);
    setSelectedFile(null);
    setSendError('');
    setSendView('pick');
  };

  const copyCode = async () => {
    if (!transfer) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error(content.tryIt.copyUnavailable);
      await navigator.clipboard.writeText(transfer.code);
      setCopyLabel(content.tryIt.copied);
    } catch {
      setCopyLabel(content.tryIt.copyUnavailable);
    }
  };

  const openReceiver = () => {
    if (!transfer) return;
    setReceiveCode(transfer.code);
    setReceiveError('');
    setReceiveView('entry');
    onTabChange('receive');
    lookup(transfer.code);
  };

  const changeReceiveCode = (value: string) => {
    const clean = value.replace(/\D/g, '').slice(0, 6);
    setReceiveCode(clean);
    setReceiveError('');
    if (clean.length === 6) lookup(clean);
  };

  const pasteDigits = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    setReceiveCode(pasted);
    setReceiveError('');
    digitRefs.current[Math.min(pasted.length, 5)]?.focus();
    if (pasted.length === 6) lookup(pasted);
  };

  const onDigitKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const removeAt = event.currentTarget.value ? index : Math.max(0, index - 1);
      const digits = receiveCode.split('');
      if (removeAt < digits.length) digits.splice(removeAt, 1);
      setReceiveCode(digits.join(''));
      setReceiveError('');
      digitRefs.current[removeAt]?.focus();
      return;
    }
    if (event.key === 'ArrowLeft' && index > 0) digitRefs.current[index - 1]?.focus();
    if (event.key === 'ArrowRight' && index < 5) digitRefs.current[index + 1]?.focus();
  };

  const downloadFile = () => {
    if (!receivedTransfer) return;
    try {
      const file = consumeLocalTransfer(receivedTransfer.id);
      const url = URL.createObjectURL(file);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = file.name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setDownloadedName(file.name);
      setReceivedTransfer(null);
      setReceiveView('done');
    } catch (error) {
      setReceiveError(getErrorMessage(error));
      setReceiveView('entry');
      setReceivedTransfer(null);
    }
  };

  const receiveAnother = () => {
    setReceiveCode('');
    setReceiveError('');
    setReceivedTransfer(null);
    setReceiveView('entry');
  };

  const sendAnother = () => {
    cancelTransfer();
    onTabChange('send');
  };

  const renderFileRow = (file: File, removable: boolean) => (
    <div className="frow file-row">
      <span className="x">{fileExtension(file.name)}</span>
      <div className="file-copy"><p title={file.name}>{file.name}</p><small>{formatSize(file.size)}</small></div>
      {removable && <button type="button" className="btn g remove-file" onClick={cancelTransfer}>{content.tryIt.remove}</button>}
    </div>
  );

  const isSendCode = sendView === 'code' && transfer !== null;
  return (
    <section className="sec" id="start" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="panel try-panel">
          <span className="tag">{content.tryIt.tag}</span>
          <h2 className="h2">{content.tryIt.title}</h2>
          <p className="sub2">{content.tryIt.subtitle}</p>
          <div className="start">
            <div className="tabs" role="tablist" aria-label={content.tryIt.tabListLabel}>
              <button type="button" role="tab" id="t-send" aria-selected={activeTab === 'send'} aria-controls="app" onClick={() => onTabChange('send')}>{content.tryIt.sendTab}</button>
              <button type="button" role="tab" id="t-receive" aria-selected={activeTab === 'receive'} aria-controls="app" onClick={() => onTabChange('receive')}>{content.tryIt.receiveTab}</button>
            </div>
            <div className="card" id="app" role="tabpanel" aria-labelledby={activeTab === 'send' ? 't-send' : 't-receive'}>
              {activeTab === 'send' && (
                <>
                  {sendView === 'pick' && (
                    <>
                      <h3>{content.tryIt.pickTitle}</h3>
                      <p className="sub">{content.tryIt.pickSubtitle}</p>
                      {sendError && <div className="msg" role="alert">{sendError}</div>}
                      <label className={'big' + (isDragging ? ' drag' : '')} htmlFor="ks-preview-file"
                        onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={onFileDrop}>
                        <Icon name="up" size={38} />
                        <b>{content.tryIt.dropTitle}</b>
                        <span>{content.tryIt.dropSubtitle}</span>
                        <input className="sr" type="file" id="ks-preview-file" aria-label={content.tryIt.filePickerLabel} onChange={onFileChange} />
                      </label>
                    </>
                  )}
                  {sendView === 'staged' && selectedFile && (
                    <>
                      <h3>{content.tryIt.stagedTitle}</h3>
                      <p className="sub">{content.tryIt.stagedSubtitle}</p>
                      {renderFileRow(selectedFile, true)}
                      {sendError && <div className="msg" role="alert">{sendError}</div>}
                      <div className="acts"><button type="button" className="btn p" style={{ width: '100%' }} onClick={stageTransfer}>{content.tryIt.generate} <Icon name="arrow" size={18} /></button></div>
                    </>
                  )}
                  {isSendCode && transfer && (
                    <>
                      <h3>{expired ? content.tryIt.expiredTitle : content.tryIt.shareTitle}</h3>
                      <p className="sub">{expired ? content.tryIt.expiredSubtitle : content.tryIt.shareSubtitle}</p>
                      {renderFileRow(transfer.file, false)}
                      <div className={'cdl' + (expired ? ' x' : '')} id="cd" aria-label={'Pairing code ' + transfer.code.split('').join(' ')}>
                        {transfer.code.split('').map((digit, index) => <Fragment key={index}>{index === 3 && <i aria-hidden="true" />}<b>{digit}</b></Fragment>)}
                      </div>
                      <div className="ph"><span>{expired ? content.tryIt.codeExpired : <>{content.tryIt.expires} <span className="tn">{'0:' + String(secondsLeft).padStart(2, '0')}</span></>}</span><span>{content.tryIt.window}</span></div>
                      <div className="pt"><span id="tb" style={{ width: progress + '%' }} /></div>
                      <div className="qrw">
                        <div className={'q' + (expired ? ' x' : '')}><QRCodeSVG value={qrUrl(transfer.code)} size={112} level="M" marginSize={0} title={'QR code for pairing code ' + transfer.code} /></div>
                        <p>{content.tryIt.qrCaption}</p>
                      </div>
                      <div className="acts">
                        {expired ? <button type="button" className="btn p" onClick={regenerate}>{content.tryIt.regenerate}</button> : <>
                          <button type="button" className="btn p" onClick={() => void copyCode()}>{copyLabel}</button>
                          <button type="button" className="btn g" onClick={openReceiver}>{content.tryIt.openReceiver}</button>
                          <button type="button" className="btn g" onClick={cancelTransfer}>{content.tryIt.cancel}</button>
                        </>}
                      </div>
                      <div className="live" role="status"><i />{content.tryIt.waiting}</div>
                    </>
                  )}
                </>
              )}
              {activeTab === 'receive' && (
                <>
                  {receiveView === 'entry' && (
                    <>
                      <h3>{content.tryIt.receiveTitle}</h3>
                      <p className="sub">{content.tryIt.receiveSubtitle}</p>
                      <form onSubmit={(event) => { event.preventDefault(); lookup(receiveCode); }}>
                        <div className={'otp' + (receiveError ? ' err' : '')} role="group" aria-label={content.tryIt.receiveCodeLabel}>
                          {Array.from({ length: 6 }, (_, index) => (
                            <input key={index} ref={(element) => { digitRefs.current[index] = element; }}
                              inputMode="numeric" pattern="[0-9]*" maxLength={1}
                              autoComplete={index === 0 ? 'one-time-code' : 'off'}
                              aria-label={content.tryIt.digitLabel + ' ' + (index + 1) + ' ' + content.tryIt.ofLabel + ' 6'}
                              value={receiveCode[index] || ''}
                              onChange={(event) => {
                                const nextDigit = event.target.value.replace(/\D/g, '').slice(-1);
                                const digits = receiveCode.padEnd(6, ' ').split('');
                                digits[index] = nextDigit;
                                changeReceiveCode(digits.join('').replace(/\s/g, '').slice(0, 6));
                                if (nextDigit && index < 5) digitRefs.current[index + 1]?.focus();
                              }}
                              onKeyDown={(event) => onDigitKeyDown(event, index)}
                              onPaste={pasteDigits} />
                          ))}
                        </div>
                        {receiveError && <div className="msg" role="alert">{receiveError}</div>}
                        <button type="submit" className="btn p" id="ff" style={{ width: '100%' }} disabled={receiveCode.length < 6}>{content.tryIt.findFile} <Icon name="arrow" size={18} /></button>
                      </form>
                    </>
                  )}
                  {receiveView === 'ready' && receivedTransfer && (
                    <>
                      <h3>{content.tryIt.readyTitle}</h3>
                      <p className="sub">{content.tryIt.readySubtitle}</p>
                      {renderFileRow(receivedTransfer.file, false)}
                      <div className="acts">
                        <button type="button" className="btn p" style={{ width: '100%' }} onClick={downloadFile}><Icon name="down" size={18} />{content.tryIt.download}</button>
                        <button type="button" className="btn g" style={{ width: '100%' }} onClick={receiveAnother}>{content.tryIt.differentCode}</button>
                      </div>
                    </>
                  )}
                  {receiveView === 'done' && (
                    <>
                      <svg className="okc" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24" /><path d="M17 29l8 8 15-17" /></svg>
                      <h3>{content.tryIt.doneTitle}</h3>
                      <p className="sub"><strong>{downloadedName}</strong> {content.tryIt.doneCopy}</p>
                      <div className="acts">
                        <button type="button" className="btn p" onClick={sendAnother}>{content.tryIt.sendAnother}</button>
                        <button type="button" className="btn g" onClick={receiveAnother}>{content.tryIt.receiveAnother}</button>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
            <p className="note">{content.tryIt.localNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
