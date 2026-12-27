import { useCallback, useEffect, useState } from 'react';
import { content } from './content';
import { IconSprite } from './components/Icon';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Statement } from './components/Statement';
import { UseCases } from './components/UseCases';
import { HowItWorks } from './components/HowItWorks';
import { Features } from './components/Features';
import { StorageTimeline } from './components/StorageTimeline';
import { TryItApp } from './components/TryItApp';
import { CloudTransferPanel } from './components/CloudTransferPanel';
import { Faq } from './components/Faq';
import { FinalCta } from './components/FinalCta';
import { Footer } from './components/Footer';
import { MobileBar } from './components/MobileBar';
import { Logo } from './components/Logo';
import { getApiHealth } from './services/cloudTransferApi';

type Tab = 'send' | 'receive';

function readInitialCode(): string {
  const code = new URLSearchParams(window.location.search).get('code') || '';
  return /^\d{6}$/.test(code) ? code : '';
}

function readInitialUploadCode(): string {
  const code = new URLSearchParams(window.location.search).get('upload') || '';
  return /^\d{6}$/.test(code) ? code : '';
}

export default function App() {
  const [initialCode] = useState(readInitialCode);
  const [initialUploadCode] = useState(readInitialUploadCode);
  const initialPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const [routePath, setRoutePath] = useState(initialPath);
  const [activeTab, setActiveTab] = useState<Tab>(() => initialPath === '/receive' || initialCode ? 'receive' : 'send');
  const [backendAvailable, setBackendAvailable] = useState(false);

  useEffect(() => {
    let active = true;
    getApiHealth()
      .then((health) => { if (active) setBackendAvailable(health.configured); })
      .catch(() => { if (active) setBackendAvailable(false); });
    return () => { active = false; };
  }, []);

  const navigateToFlow = useCallback((tab: Tab) => {
    const nextPath = '/' + tab;
    window.history.pushState({}, '', nextPath);
    setRoutePath(nextPath);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToStart = navigateToFlow;

  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname.replace(/\/+$/, '') || '/';
      setRoutePath(nextPath);
      if (nextPath === '/send' || nextPath === '/receive') setActiveTab(nextPath.slice(1) as Tab);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleTabChange = useCallback((tab: Tab) => {
    setActiveTab(tab);
    const nextPath = '/' + tab;
    if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath);
    setRoutePath(nextPath);
  }, []);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.rv'));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('v'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('v');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => { document.title = content.meta.title; }, []);

  if (routePath === '/privacy-policy') {
    return (
      <>
        <IconSprite />
        <main className="ks-main" id="main"><article className="ks-flow ks-flow--wide">
          <a className="ks-back" href="/">Back to Kazeshare</a>
          <header className="ks-flow-head"><span className="ks-label">Kazeshare</span><h1>Privacy policy</h1><p>Files are shared using a temporary transfer code. No account is required.</p></header>
          <section className="ks-panel"><h2>Files and transfers</h2><p>Files are stored temporarily to complete the transfer and are intended to be removed after download or expiry. Pairing codes expire if unused.</p><h2>Information processed</h2><p>Kazeshare processes file details and transfer status needed to deliver the file. Do not upload sensitive or confidential information unless you are comfortable sharing it through this service.</p><h2>Contact</h2><p>For privacy questions, contact the Kazeshare project maintainer through its GitHub repository.</p></section>
        </article></main>
      </>
    );
  }

  if (routePath === '/send' || routePath === '/receive') {
    return (
      <>
        <IconSprite />
        <header className="top"><div className="wrap in"><a href="/" aria-label="Kazeshare home"><Logo /></a><a className="btn g sm" href="/">Back to home</a></div></header>
        <main id="main"><div className="ks-flow-route"><CloudTransferPanel activeTab={activeTab} onTabChange={handleTabChange} initialCode={initialCode} initialUploadCode={initialUploadCode} /></div></main>
        <Footer onAction={navigateToFlow} />
      </>
    );
  }

  return (
    <>
      <IconSprite />
      <a className="skip" href="#main">{content.header.skip}</a>
      <Header onAction={goToStart} />
      <main id="main">
        <Hero onAction={goToStart} />
        <Statement />
        <UseCases />
        <HowItWorks />
        <Features />
        <StorageTimeline />
        {backendAvailable ? (
          <CloudTransferPanel
            activeTab={activeTab}
            onTabChange={handleTabChange}
            initialCode={initialCode}
            initialUploadCode={initialUploadCode}
          />
        ) : (
          <TryItApp activeTab={activeTab} onTabChange={setActiveTab} initialCode={initialCode} />
        )}
        <Faq />
        <FinalCta onAction={goToStart} />
      </main>
      <Footer onAction={goToStart} />
      <MobileBar onAction={goToStart} />
    </>
  );
}
