import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import {setSwUpdateHandler} from './utils/appUpdateBridge';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      window.dispatchEvent(new CustomEvent('app:sw-update-available'));
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      window.setInterval(() => {
        registration.update().catch(() => {});
      }, 60_000);
    },
  });
  setSwUpdateHandler(() => updateSW(true));
}

createRoot(document.getElementById('root')!).render(<App />);
