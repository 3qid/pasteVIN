import { useState, useEffect, useCallback, useRef } from 'react';

const GOOGLE_GSI_URL = 'https://accounts.google.com/gsi/client';

export default function useGoogleSignIn(callback) {
  const [ready, setReady] = useState(false);
  const initialized = useRef(false);
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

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
    } else {
      const onLoad = () => setReady(true);
      const onError = () => setReady(false);
      existing.addEventListener('load', onLoad);
      existing.addEventListener('error', onError);
      return () => {
        existing.removeEventListener('load', onLoad);
        existing.removeEventListener('error', onError);
      };
    }
  }, []);

  const signIn = useCallback(() => {
    if (!window.google?.accounts?.id) return;
    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return;

    window.google.accounts.id.initialize({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: (response) => callbackRef.current(response),
    });
    window.google.accounts.id.prompt();
  }, []);

  return { ready, signIn };
}
