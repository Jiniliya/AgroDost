import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register AgroDost PWA Service Worker for offline calculators & cached advice
if ('serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onOfflineReady() {
      window.dispatchEvent(new CustomEvent('agrodost-sw-offline-ready'));
    },
    onRegisteredSW(_swUrl, registration) {
      if (registration && (registration.active || registration.installing)) {
        window.dispatchEvent(new CustomEvent('agrodost-sw-offline-ready'));
      }
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
