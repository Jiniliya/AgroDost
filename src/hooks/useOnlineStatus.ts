/**
 * Hook for real-time network connectivity & Service Worker offline readiness state.
 */
import { useEffect, useState } from 'react';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [swReady, setSwReady] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleSwOfflineReady = () => setSwReady(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('agrodost-sw-offline-ready', handleSwOfflineReady);

    // Check if an active service worker is already controlling or registered
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg && (reg.active || reg.waiting)) {
          setSwReady(true);
        }
      }).catch(() => {});
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('agrodost-sw-offline-ready', handleSwOfflineReady);
    };
  }, []);

  return { isOnline, swReady };
}
