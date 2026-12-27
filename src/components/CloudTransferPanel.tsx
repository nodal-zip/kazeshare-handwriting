import { Fragment, useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrScannerModal } from './QrScannerModal';
import { Icon } from './Icon';
import { buildTransferQrUrl, type QrIntent } from '../lib/qrPayload';
import { cloudTransferCopy as copy } from '../content/cloudTransfer';
import {
  cancelCloudTransfer,
  cancelReceiveRequest,
  completeFileDownload,
  claimReceiveCode,
  createReceiveRequest,
  createSenderUpload,
  downloadFileInChunks,
  lookupSenderCode,
  pollReceiveRequest,
  startReceiverDownload,
  uploadFileInChunks,
  type DownloadSession,
  type ReceiveRequest,
  type TransferInfo,
  type UploadSession,
} from '../services/cloudTransferApi';

type Tab = 'send' | 'receive';
type SendMode = 'new' | 'to-request';
type SendState = 'pick' | 'staged' | 'uploading' | 'code' | 'sent';
type ReceiveState = 'entry' | 'request' | 'ready' | 'downloading' | 'done';

interface Props {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  initialCode?: string;
  initialUploadCode?: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function getError(error: unknown): string {
  return error instanceof Error ? error.message : copy.common.generic;
}

function FileRow({ name, size, type }: { name: string; size: number; type?: string }) {
  const extension = name.split('.').pop()?.toUpperCase().slice(0, 5) || 'FILE';
  return (
    <div className="frow file-row">
      <span className="x">{extension}</span>
      <div className="file-copy">
        <p title={name}>{name}</p>
        <small>{formatSize(size)}{type ? ' · ' + type : ''}</small>
      </div>
    </div>
  );
}

export function CloudTransferPanel({ activeTab, onTabChange, initialCode = '', initialUploadCode = '' }: Props) {
  const [sendMode, setSendMode] = useState<SendMode>(initialUploadCode ? 'to-request' : 'new');
  const [sendState, setSendState] = useState<SendState>('pick');
  const [targetCode, setTargetCode] = useState(initialUploadCode.replace(/\D/g, '').slice(0, 6));
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sendError, setSendError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSession, setUploadSession] = useState<UploadSession | null>(null);
  const [manageToken, setManageToken] = useState('');
  const [senderTransfer, setSenderTransfer] = useState<TransferInfo | null>(null);
  const [copied, setCopied] = useState(false);

  const [receiveState, setReceiveState] = useState<ReceiveState>('entry');
  const [receiveCode, setReceiveCode] = useState(initialCode.replace(/\D/g, '').slice(0, 6));
  const [receiveError, setReceiveError] = useState('');
  const [fileTransfer, setFileTransfer] = useState<TransferInfo | null>(null);
  const [downloadSession, setDownloadSession] = useState<DownloadSession | null>(null);
  const [receiveRequest, setReceiveRequest] = useState<ReceiveRequest | null>(null);
  const [requestStatus, setRequestStatus] = useState('awaiting_upload');
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadedName, setDownloadedName] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);

  const requestPollBusy = useRef(false);
  const initialCodeHandled = useRef(false);
  const initialUploadHandled = useRef(false);
  const lookupBusy = useRef(false);



  const lookupSender = useCallback(async (raw: string) => {
    const clean = raw.replace(/\D/g, '').slice(0, 6);
    if (clean.length !== 6 || lookupBusy.current) return;
    lookupBusy.current = true;
    setReceiveError('');
    try {
      const result = await lookupSenderCode(clean);
      setDownloadSession(result);
      setFileTransfer(result.transfer);
      setReceiveState('ready');
    } catch (error) {
      setReceiveState('entry');
      setReceiveError(getError(error));
    } finally {
      lookupBusy.current = false;
    }
  }, []);

  useEffect(() => {
    const clean = initialCode.replace(/\D/g, '').slice(0, 6);
    if (!clean || initialCodeHandled.current) return;
    initialCodeHandled.current = true;
    setReceiveCode(clean);
    onTabChange('receive');
    void lookupSender(clean);
  }, [initialCode, lookupSender, onTabChange]);

  useEffect(() => {
    const clean = initialUploadCode.replace(/\D/g, '').slice(0, 6);
    if (!clean || initialUploadHandled.current) return;
    initialUploadHandled.current = true;
    setSendMode('to-request');
    setTargetCode(clean);
    setSendState('pick');
    onTabChange('send');
  }, [initialUploadCode, onTabChange]);

  useEffect(() => {
    if (!receiveRequest || receiveState !== 'request') return;
    const poll = async () => {
      if (requestPollBusy.current) return;
      requestPollBusy.current = true;
      try {
        const result = await pollReceiveRequest(receiveRequest.id, receiveRequest.receiverToken);
        setRequestStatus(result.status);
        if (result.status === 'ready' && result.transfer) {
          setFileTransfer(result.transfer);
          setDownloadSession(null);
          setReceiveState('ready');
        }
      } catch (error) {
        setReceiveError(getError(error));
      } finally {
        requestPollBusy.current = false;
      }
    };
    void poll();
    const timer = window.setInterval(() => void poll(), 1800);
    return () => window.clearInterval(timer);
  }, [receiveRequest, receiveState]);

  const chooseFile = (file?: File) => {
    if (!file) return;
    if (file.size === 0) {
      setSendError(copy.common.invalidFile);
      return;
    }
    if (file.size > 500 * 1024 * 1024) {
      setSendError(copy.common.fileTooLarge);
      return;
    }
    setSelectedFile(file);
    setSendError('');
    setSendState('staged');
  };

  const fileChange = (event: ChangeEvent<HTMLInputElement>) => {
    chooseFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const fileDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    chooseFile(event.dataTransfer.files?.[0]);
  };

  const upload = async () => {
    if (!selectedFile) return;
    if (sendMode === 'to-request' && targetCode.length !== 6) {
      setSendError(copy.sender.targetPlaceholder);
      return;
    }

    setSendError('');
    setUploadProgress(0);
    setSendState('uploading');

    let activeSession: UploadSession | null = null;
    try {
      activeSession = sendMode === 'to-request'
        ? await claimReceiveCode(targetCode, selectedFile)
        : await createSenderUpload(selectedFile);
      setUploadSession(activeSession);
      setManageToken(activeSession.manageToken);

      const completed = await uploadFileInChunks(selectedFile, activeSession, setUploadProgress);
      setUploadSession(null);
      setSenderTransfer(completed);
      setSendState(sendMode === 'to-request' ? 'sent' : 'code');
    } catch (error) {
      if (activeSession?.manageToken) {
        await cancelCloudTransfer(activeSession.id, activeSession.manageToken).catch(() => undefined);
      }
      setUploadSession(null);
      setSendError(getError(error));
      setSendState('staged');
    }
  };

  const cancelSender = async () => {
    const active = senderTransfer || (uploadSession ? { id: uploadSession.id } : null);
    if (active && manageToken) {
      await cancelCloudTransfer(active.id, manageToken).catch(() => undefined);
    }
    setSenderTransfer(null);
    setUploadSession(null);
    setManageToken('');
    setSelectedFile(null);
    setSendError('');
    setUploadProgress(0);
    setSendState('pick');
    setSendMode('new');
    setTargetCode('');
  };

  const copySenderCode = async () => {
    if (!senderTransfer?.code) return;
    try {
      await navigator.clipboard.writeText(senderTransfer.code);
      setCopied(true);
    } catch {
      setSendError(copy.common.generic);
    }
  };

  const findFile = async () => {
    const clean = receiveCode.replace(/\D/g, '').slice(0, 6);
    setReceiveCode(clean);
    await lookupSender(clean);
  };

  const createRequest = async () => {
    setReceiveError('');
    try {
      const result = await createReceiveRequest();
      setReceiveRequest(result);
      setRequestStatus('awaiting_upload');
      setFileTransfer(null);
      setDownloadSession(null);
      setReceiveState('request');
    } catch (error) {
      setReceiveError(getError(error));
    }
  };

  const cancelRequest = async () => {
    if (receiveRequest) {
      await cancelReceiveRequest(receiveRequest.id, receiveRequest.receiverToken).catch(() => undefined);
    }
    setReceiveRequest(null);
    setRequestStatus('awaiting_upload');
    setReceiveState('entry');
  };

  const download = async () => {
    if (!fileTransfer) return;
    setReceiveError('');
    setDownloadProgress(0);
    setReceiveState('downloading');
    try {
      let session = downloadSession;
      if (receiveRequest) {
        session = await startReceiverDownload(receiveRequest.id, receiveRequest.receiverToken);
      }
      if (!session) throw new Error(copy.common.generic);
      const blob = await downloadFileInChunks(session, setDownloadProgress);
      // Wrap the reconstructed bytes in a File so mobile browsers retain the sender's filename.
      const originalFile = new File([blob], fileTransfer.fileName, {
        type: fileTransfer.fileType || blob.type || 'application/octet-stream',
        lastModified: Date.now(),
      });
      const url = URL.createObjectURL(originalFile);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = originalFile.name;
      anchor.rel = 'noopener';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      if (session) await completeFileDownload(session);
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setDownloadedName(fileTransfer.fileName);
      setReceiveState('done');
      setReceiveRequest(null);
      setFileTransfer(null);
      setDownloadSession(null);
    } catch (error) {
      setReceiveError(getError(error));
      setReceiveState('ready');
    }
  };

  const resetReceiver = () => {
    setReceiveCode('');
    setReceiveError('');
    setReceiveRequest(null);
    setFileTransfer(null);
    setDownloadSession(null);
    setReceiveState('entry');
  };

  const scanned = (intent: QrIntent) => {
    setScannerOpen(false);
    if (intent.kind === 'send-to-receiver') {
      onTabChange('send');
      setSendMode('to-request');
      setTargetCode(intent.code);
      setSendError('');
      setSendState(selectedFile ? 'staged' : 'pick');
      return;
    }
    onTabChange('receive');
    setReceiveCode(intent.code);
    void lookupSender(intent.code);
  };

  const resetSender = async () => {
    await cancelSender();
  };

  const senderQr = senderTransfer?.code ? buildTransferQrUrl('code', senderTransfer.code) : ''; 
  const receiverQr = receiveRequest?.code ? buildTransferQrUrl('upload', receiveRequest.code) : ''; 

  return (
    <section className="sec" id="start" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="panel try-panel">
          <span className="tag">{copy.common.connected}</span>
          <h2 className="h2">{activeTab === 'send' ? copy.sender.title : copy.receiver.title}</h2>
          <p className="sub2">{activeTab === 'send' ? copy.sender.intro : copy.receiver.intro}</p>
          <div className="start">
            <div className="tabs" role="tablist" aria-label="Choose a transfer direction">
              <button type="button" role="tab" aria-selected={activeTab === 'send'} onClick={() => onTabChange('send')}>Send</button>
              <button type="button" role="tab" aria-selected={activeTab === 'receive'} onClick={() => onTabChange('receive')}>Receive</button>
            </div>
            <div className="card" id="app">
              {activeTab === 'send' && (
                <>
                  {sendState === 'pick' && (
                    <>
                      <div className="mode-row">
                        <button type="button" className={'mode-choice' + (sendMode === 'new' ? ' active' : '')} onClick={() => { setSendMode('new'); setTargetCode(''); setSendError(''); }}>
                          <Icon name="up" size={18} />{copy.sender.newCode}
                        </button>
                        <button type="button" className={'mode-choice' + (sendMode === 'to-request' ? ' active' : '')} onClick={() => { setSendMode('to-request'); setSendError(''); }}>
                          <Icon name="qr" size={18} />{copy.sender.toReceiver}
                        </button>
                      </div>
                      {sendMode === 'to-request' && (
                        <div className="receive-target">
                          <label className="lab" htmlFor="ks-receiver-code">{copy.sender.targetLabel}</label>
                          <div className="target-row">
                            <input id="ks-receiver-code" inputMode="numeric" autoComplete="off" maxLength={6} placeholder={copy.sender.targetPlaceholder} value={targetCode} onChange={(event) => setTargetCode(event.target.value.replace(/\D/g, '').slice(0, 6))} />
                            <button type="button" className="btn g" onClick={() => setScannerOpen(true)}><Icon name="scan" size={17} />{copy.sender.scanReceiver}</button>
                          </div>
                        </div>
                      )}
                      {sendError && <div className="msg" role="alert">{sendError}</div>}
                      <label className={'big' + (isDragging ? ' drag' : '')} htmlFor="ks-cloud-file" onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={fileDrop}>
                        <Icon name="up" size={38} />
                        <b>{copy.sender.drop}</b>
                        <span>{copy.sender.browse}</span>
                        <input className="sr" type="file" id="ks-cloud-file" aria-label={copy.sender.chooseFile} onChange={fileChange} />
                      </label>
                    </>
                  )}

                  {sendState === 'staged' && selectedFile && (
                    <>
                      <h3>{copy.sender.chooseFile}</h3>
                      <p className="sub">{sendMode === 'to-request' ? copy.sender.targetLabel + ': ' + targetCode : copy.sender.intro}</p>
                      <FileRow name={selectedFile.name} size={selectedFile.size} type={selectedFile.type} />
                      {sendError && <div className="msg" role="alert">{sendError}</div>}
                      <div className="acts">
                        <button type="button" className="btn p" style={{ width: '100%' }} disabled={sendMode === 'to-request' && targetCode.length !== 6} onClick={() => void upload()}>
                          {sendMode === 'to-request' ? copy.sender.sendToReceiver : copy.sender.upload}
                          <Icon name="arrow" size={18} />
                        </button>
                      </div>
                    </>
                  )}

                  {sendState === 'uploading' && (
                    <>
                      <div className="upload-wait" aria-hidden="true">
                        <span className="upload-wait-orbit"><i /><i /><i /></span>
                        <span className="upload-wait-core"><Icon name="up" size={24} /></span>
                      </div>
                      <h3>{copy.sender.uploading}</h3>
                      <p className="sub upload-wait-name" title={selectedFile?.name}>{selectedFile?.name}</p>
                      <p className="upload-wait-hint" aria-live="polite">Sending your file securely. Keep this page open.</p>
                      <div className="upload-status" role="status" aria-label={'Upload progress ' + uploadProgress + ' percent'}>
                        <div className="upload-track"><span style={{ width: uploadProgress + '%' }} /></div>
                        <strong>{uploadProgress}%</strong>
                      </div>
                    </>
                  )}

                  {sendState === 'code' && senderTransfer && (
                    <>
                      <h3>{copy.sender.ready}</h3>
                      <p className="sub">{copy.sender.shareHelp}</p>
                      <FileRow name={senderTransfer.fileName} size={senderTransfer.fileSize} type={senderTransfer.fileType} />
                      <div className="cdl">
                        {senderTransfer.code.split('').map((digit, index) => <Fragment key={index}>{index === 3 && <i aria-hidden="true" />}<b>{digit}</b></Fragment>)}
                      </div>
                      <div className="ph"><span>One-time code. It stays reserved until the file is downloaded.</span></div>
                      <div className="qrw">
                        <div className="q"><QRCodeSVG value={senderQr} size={132} level="M" marginSize={0} title={'Pairing QR for code ' + senderTransfer.code} /></div>
                        <p>{copy.sender.sample}</p>
                      </div>
                      <div className="acts">
                        <button type="button" className="btn p" onClick={() => void copySenderCode()}>{copied ? copy.sender.copied : copy.sender.copy}</button>
                        <button type="button" className="btn g" onClick={() => void resetSender()}>{copy.sender.cancel}</button>
                      </div>
                      <div className="live" role="status"><i />{copy.sender.waiting}</div>
                    </>
                  )}

                  {sendState === 'sent' && senderTransfer && (
                    <>
                      <h3>{copy.sender.sent}</h3>
                      <p className="sub">{copy.sender.sentHelp}</p>
                      <FileRow name={senderTransfer.fileName} size={senderTransfer.fileSize} type={senderTransfer.fileType} />
                      <div className="acts"><button type="button" className="btn p" onClick={() => void resetSender()}>Send another file</button></div>
                    </>
                  )}
                </>
              )}

              {activeTab === 'receive' && (
                <>
                  {receiveState === 'entry' && (
                    <>
                      <h3>{copy.receiver.title}</h3>
                      <p className="sub">{copy.receiver.intro}</p>
                      <form onSubmit={(event) => { event.preventDefault(); void findFile(); }}>
                        <label className="lab" htmlFor="ks-sender-code">{copy.receiver.codeLabel}</label>
                        <input className="code-input" id="ks-sender-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder={copy.receiver.codePlaceholder} value={receiveCode} onChange={(event) => setReceiveCode(event.target.value.replace(/\D/g, '').slice(0, 6))} />
                        {receiveError && <div className="msg" role="alert">{receiveError}</div>}
                        <button type="submit" className="btn p" style={{ width: '100%' }} disabled={receiveCode.length !== 6}>{copy.receiver.find} <Icon name="arrow" size={18} /></button>
                      </form>
                      <div className="receive-separator"><span>OR</span></div>
                      <button type="button" className="btn g" style={{ width: '100%' }} onClick={() => setScannerOpen(true)}><Icon name="scan" size={18} />{copy.receiver.scan}</button>
                      <div className="receive-request-callout">
                        <div><b>{copy.receiver.makeRequest}</b><p>{copy.receiver.makeRequestHelp}</p></div>
                        <button type="button" className="btn p" onClick={() => void createRequest()}>{copy.receiver.makeRequest}</button>
                      </div>
                    </>
                  )}

                  {receiveState === 'request' && receiveRequest && (
                    <>
                      <h3>{copy.receiver.requestTitle}</h3>
                      <p className="sub">{copy.receiver.requestHelp}</p>
                      <div className="receive-request-code">
                        <div className="cdl">{receiveRequest.code.split('').map((digit, index) => <Fragment key={index}>{index === 3 && <i aria-hidden="true" />}<b>{digit}</b></Fragment>)}</div>
                        <div className="q"><QRCodeSVG value={receiverQr} size={156} level="M" marginSize={0} title={'Receive QR for code ' + receiveRequest.code} /></div>
                      </div>
                      <div className="ph">
                        <span>{requestStatus === 'uploading' ? copy.receiver.uploadInProgress : 'Code remains reserved until a sender uses it.'}</span>
                      </div>
                      <div className="live" role="status"><i />{requestStatus === 'uploading' ? copy.receiver.uploadInProgress : copy.receiver.waitingUpload}</div>
                      <div className="acts">
                        
                        <button type="button" className="btn g" onClick={() => void cancelRequest()}>{copy.receiver.cancelRequest}</button>
                      </div>
                    </>
                  )}

                  {receiveState === 'ready' && fileTransfer && (
                    <>
                      <h3>{copy.receiver.readyTitle}</h3>
                      <p className="sub">{copy.receiver.readyHelp}</p>
                      <FileRow name={fileTransfer.fileName} size={fileTransfer.fileSize} type={fileTransfer.fileType} />
                      <div className="acts">
                        <button type="button" className="btn p" style={{ width: '100%' }} onClick={() => void download()}><Icon name="down" size={18} />{copy.receiver.download}</button>
                        <button type="button" className="btn g" style={{ width: '100%' }} onClick={resetReceiver}>{copy.receiver.newTransfer}</button>
                      </div>
                      {receiveError && <div className="msg" role="alert">{receiveError}</div>}
                    </>
                  )}

                  {receiveState === 'downloading' && (
                    <>
                      <h3>{copy.receiver.downloading}</h3>
                      <div className="upload-status" role="status">
                        <div className="upload-track"><span style={{ width: downloadProgress + '%' }} /></div>
                        <strong>{downloadProgress}%</strong>
                      </div>
                    </>
                  )}

                  {receiveState === 'done' && (
                    <>
                      <svg className="okc" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24" /><path d="M17 29l8 8 15-17" /></svg>
                      <h3>{copy.receiver.completed}</h3>
                      <p className="sub"><strong>{downloadedName}</strong> {copy.receiver.completedHelp}</p>
                      <div className="acts"><button type="button" className="btn p" onClick={() => { setDownloadedName(''); resetReceiver(); }}>{copy.receiver.newTransfer}</button></div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <QrScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} onDetected={scanned} />
    </section>
  );
}
