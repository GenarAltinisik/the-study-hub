import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/studyhub.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// GitHub Pages subpath uyumlu PWA Service Worker kaydı
if ('serviceWorker' in navigator) {
  const registerSw = () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .catch(() => {
        // Kısıtlı veya desteklenmeyen ortamda sessizce geç
      });
  };
  if (document.readyState === 'complete') {
    registerSw();
  } else {
    window.addEventListener('load', registerSw, { once: true });
  }
}
