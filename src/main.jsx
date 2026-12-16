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

// Register offline Service Worker in production browser / PWA mode (skip inside native Capacitor WebView)
if (
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  !window.Capacitor
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) {
            reg.update().catch(() => {});
          }
        });
      })
      .catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
