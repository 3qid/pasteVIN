import { useState, useEffect, useCallback, useRef } from 'react';

const GOOGLE_GSI_URL = 'https://accounts.google.com/gsi/client';
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function useGoogleSignIn(onCredential) {
  const [ready, setReady] = useState(false);
  const callbackRef = useRef(onCredential);
  callbackRef.current = onCredential;
  const initializedRef = useRef(false);
  const resolvedRef = useRef(false);

  useEffect(() => {
    if (window.google?.accounts?.id) {
      setReady(true);
      return;
    }

    const existing = document.querySelector(`script[src="${GOOGLE_GSI_URL}"]`);
    if (!existing) {
      const script = document.createElement('script');
      script.src = GOOGLE_GSI_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => setReady(true);
      script.onerror = () => setReady(false);
      document.head.appendChild(script);
      return undefined;
    }

    if (window.google?.accounts?.id) {
      setReady(true);
      return undefined;
    }

    const onLoad = () => setReady(true);
    const onError = () => setReady(false);
    existing.addEventListener('load', onLoad);
    existing.addEventListener('error', onError);
    return () => {
      existing.removeEventListener('load', onLoad);
      existing.removeEventListener('error', onError);
    };
  }, []);

  const handleCredential = useCallback((response) => {
    resolvedRef.current = true;
    document.getElementById('gsi-fallback-overlay')?.remove();
    callbackRef.current(response);
  }, []);

  const ensureInitialized = useCallback(() => {
    if (!window.google?.accounts?.id) {
      console.error('[pasteVIN] Google Identity Services script failed to load.');
      return false;
    }
    if (!CLIENT_ID) {
      console.error('[pasteVIN] Missing VITE_GOOGLE_CLIENT_ID environment variable.');
      return false;
    }
    if (!initializedRef.current) {
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: handleCredential,
        use_fedcm_for_prompt: true,
      });
      initializedRef.current = true;
    }
    return true;
  }, [handleCredential]);

  const renderFallbackButton = useCallback(() => {
    if (!ensureInitialized()) return;
    if (document.getElementById('gsi-fallback-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'gsi-fallback-overlay';
    overlay.style.cssText =
      'position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:9999;';

    const card = document.createElement('div');
    card.style.cssText =
      'background:#fff;border-radius:12px;padding:28px;display:flex;flex-direction:column;align-items:center;gap:14px;font-family:sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.25);';

    const title = document.createElement('p');
    title.textContent = 'Sign in with Google';
    title.style.cssText = 'margin:0;color:#1f2937;font-weight:600;font-size:15px;';

    const btnDiv = document.createElement('div');

    const close = document.createElement('button');
    close.textContent = 'Cancel';
    close.style.cssText =
      'border:none;background:#e5e7eb;color:#374151;border-radius:8px;padding:7px 22px;cursor:pointer;font-size:14px;';
    close.onclick = () => overlay.remove();

    card.append(title, btnDiv, close);
    overlay.appendChild(card);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
    document.body.appendChild(overlay);

    window.google.accounts.id.renderButton(btnDiv, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'signin_with',
      shape: 'pill',
      width: 260,
    });
  }, [ensureInitialized]);

  const signIn = useCallback(() => {
    resolvedRef.current = false;
    if (!ensureInitialized()) return;

    let settled = false;
    const showFallbackOnce = () => {
      if (settled || resolvedRef.current) return;
      settled = true;
      renderFallbackButton();
    };

    window.google.accounts.id.prompt((notification) => {
      if (
        notification?.isNotDisplayed?.() ||
        notification?.isSkippedMoment?.() ||
        notification?.isDismissedMoment?.()
      ) {
        showFallbackOnce();
      } else {
        settled = true;
      }
    });

    setTimeout(showFallbackOnce, 3000);
  }, [ensureInitialized, renderFallbackButton]);

  return { ready, signIn };
}
