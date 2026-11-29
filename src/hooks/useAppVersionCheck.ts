import { useCallback, useEffect, useRef, useState } from 'react';
import { applyPendingUpdateAndReload } from '../utils/appUpdateBridge';

export interface VersionManifest {
  version: string;
  builtAt?: string;
}

export function isNewerBuildAvailable(
  currentVersion: string,
  remoteVersion: string | null | undefined
): boolean {
  if (!remoteVersion || typeof remoteVersion !== 'string') return false;
  const trimmedRemote = remoteVersion.trim();
  const trimmedCurrent = currentVersion.trim();
  if (!trimmedRemote || !trimmedCurrent) return false;
  return trimmedRemote !== trimmedCurrent;
}

export interface UseAppVersionCheckResult {
  updateAvailable: boolean;
  isUpdating: boolean;
  detectedVersion: string | null;
  triggerUpdate: () => void;
}

const POLL_INTERVAL_MS = 60_000;
const AUTO_RELOAD_DELAY_MS = 2_400;

export function useAppVersionCheck(): UseAppVersionCheckResult {
  const currentVersion =
    typeof __APP_BUILD_VERSION__ === 'string' ? __APP_BUILD_VERSION__ : 'dev';

  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [detectedVersion, setDetectedVersion] = useState<string | null>(null);
  const checkingRef = useRef(false);
  const autoReloadScheduledRef = useRef(false);

  const triggerUpdate = useCallback(() => {
    setIsUpdating(true);
    void applyPendingUpdateAndReload();
  }, []);

  const checkForUpdate = useCallback(async () => {
    if (checkingRef.current || updateAvailable) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    checkingRef.current = true;
    try {
      const versionUrl = `./version.json?t=${Date.now()}`;
      const res = await fetch(versionUrl, {
        method: 'GET',
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });
      if (!res.ok) return;
      const payload = (await res.json()) as Partial<VersionManifest> | null;
      if (isNewerBuildAvailable(currentVersion, payload?.version)) {
        setDetectedVersion(payload?.version ?? null);
        setUpdateAvailable(true);
      }
    } catch {
      // Offline or transient network error — keep current session intact
    } finally {
      checkingRef.current = false;
    }
  }, [currentVersion, updateAvailable]);

  useEffect(() => {
    void checkForUpdate();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate();
      }
    };
    const onFocus = () => {
      void checkForUpdate();
    };
    const onOnline = () => {
      void checkForUpdate();
    };
    const onSwUpdateEvent = () => {
      setUpdateAvailable(true);
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);
    window.addEventListener('app:sw-update-available', onSwUpdateEvent);

    const intervalId = window.setInterval(() => {
      void checkForUpdate();
    }, POLL_INTERVAL_MS);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('app:sw-update-available', onSwUpdateEvent);
      window.clearInterval(intervalId);
    };
  }, [checkForUpdate]);

  useEffect(() => {
    if (!updateAvailable || autoReloadScheduledRef.current) return;
    autoReloadScheduledRef.current = true;
    const timer = window.setTimeout(() => {
      triggerUpdate();
    }, AUTO_RELOAD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [updateAvailable, triggerUpdate]);

  return {
    updateAvailable,
    isUpdating,
    detectedVersion,
    triggerUpdate,
  };
}
