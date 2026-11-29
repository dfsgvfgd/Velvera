import React, { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import type { LanguageCode } from '../game/types';

interface PWAInstallButtonProps {
  language: LanguageCode;
  variant?: 'settings' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'settings',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={() => {
          void install();
        }}
        className={
          variant === 'compact'
            ? 'flex items-center gap-2 px-3 py-1.5 rounded border border-[#8A7656]/80 bg-[#12131E]/95 hover:bg-[#1E2032] text-xs font-bold text-[#FACC15] shadow-md cursor-pointer transition-colors'
            : 'w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded bg-[#7E22CE] hover:bg-[#9333EA] text-xs font-bold text-[#FFFFFF] border border-[#C084FC]/60 cursor-pointer transition-colors'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{language === 'en' ? 'Install Fullscreen App' : 'Instal Aplikasi Fullscreen'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          data-testid="pwa-ios-install-btn"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'compact'
              ? 'flex items-center gap-2 px-3 py-1.5 rounded border border-[#8A7656]/80 bg-[#12131E]/95 hover:bg-[#1E2032] text-xs font-bold text-[#E9D5FF] shadow-md cursor-pointer transition-colors'
              : 'w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded bg-[#181A28] hover:bg-[#23263A] text-xs font-bold text-[#E9D5FF] border border-[#8A7656]/60 cursor-pointer transition-colors'
          }
        >
          <Smartphone className="w-4 h-4 shrink-0 text-[#FACC15]" />
          <span>{language === 'en' ? 'Install on iPhone / iPad' : 'Instal di iPhone / iPad'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={language === 'en' ? 'Install on iOS' : 'Instal di iOS'}
          >
            <div className="w-full max-w-sm rounded-lg border border-[#8A7656]/70 bg-[#0E0F17] p-5 text-left shadow-2xl">
              <h3 className="font-display text-base font-bold text-[#F8FAFC]">
                {language === 'en' ? 'Install on iPhone / iPad' : 'Instal di iPhone / iPad'}
              </h3>
              <p className="mt-2 text-xs text-[#CBD5E1] leading-relaxed">
                {language === 'en' ? (
                  <>
                    1. Tap the <strong>Share</strong> button in Safari.
                    <br />
                    2. Scroll down and select <strong>Add to Home Screen</strong>.
                  </>
                ) : (
                  <>
                    1. Ketuk tombol <strong>Bagikan (Share)</strong> di Safari.
                    <br />
                    2. Gulir ke bawah dan pilih <strong>Tambah ke Layar Utama</strong>.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full mt-4 py-2 text-xs font-bold rounded bg-[#C084FC] hover:bg-[#D8B4FE] text-[#09090E] cursor-pointer"
              >
                {language === 'en' ? 'Close' : 'Tutup'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ language: LanguageCode }> = ({ language }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      data-testid="pwa-offline-indicator"
      className="fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded border border-[#F59E0B]/70 bg-[#19130D]/95 px-3 py-1.5 text-[11px] font-bold text-[#FACC15] shadow-lg pointer-events-none"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {language === 'en'
          ? 'Offline Mode — Cached game ready'
          : 'Mode Offline — Data game siap dimainkan'}
      </span>
    </div>
  );
};
