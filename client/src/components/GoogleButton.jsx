import { useEffect, useRef, useState } from 'react';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let scriptPromise;

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = SCRIPT_SRC;
    s.async = true;
    s.defer = true;
    s.onload = resolve;
    s.onerror = () => {
      scriptPromise = undefined;
      reject(new Error('Could not load Google sign-in'));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** Renders Google's official "Sign in with Google" button. onCredential receives the ID token. */
export default function GoogleButton({ onCredential, text = 'continue_with' }) {
  const ref = useRef(null);
  const cb = useRef(onCredential);
  cb.current = onCredential;
  const [error, setError] = useState('');

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled || !ref.current) return;
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (resp) => cb.current(resp.credential),
          ux_mode: 'popup',
          use_fedcm_for_prompt: true,
        });
        window.google.accounts.id.renderButton(ref.current, {
          theme: 'filled_black', size: 'large', shape: 'pill', text, width: 320,
        });
      })
      .catch((e) => setError(e.message));
    return () => { cancelled = true; };
  }, [text]);

  if (!CLIENT_ID) return <p className="muted small">Google sign-in isn't configured (set VITE_GOOGLE_CLIENT_ID).</p>;
  return (
    <div>
      <div ref={ref} className="google-btn" />
      {error && <p className="bad small">{error}</p>}
    </div>
  );
}
