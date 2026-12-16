import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/global.css';
import './styles/scrapbook.css';
import App from './App';
import './styles/night-theme.css';

// Ask the browser / mobile OS to mark local photo & MP3 storage persistent
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

// Register offline Service Worker immediately in production browser / PWA mode
// (do not wait for full window load so offline cache finishes before Wi-Fi drops)
if (
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  !window.Capacitor
) {
  const sendWarmSignal = (reg) => {
    const worker = reg?.active || navigator.serviceWorker.controller;
    if (worker) {
      worker.postMessage({ type: 'WARM_MEDIA' });
    }
  };

  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'OUR_ARCHIVE_SW_READY') {
      window.__ourArchiveOfflinePhase = event.data;
      window.dispatchEvent(
        new CustomEvent('our-archive-offline-ready', { detail: event.data })
      );
    }
  });

  navigator.serviceWorker
    .register('/sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      reg.update().catch(() => {});
      sendWarmSignal(reg);

      navigator.serviceWorker.ready
        .then((readyReg) => sendWarmSignal(readyReg))
        .catch(() => {});

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          reg.update().catch(() => {});
        }
      });
    })
    .catch(() => {});
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
