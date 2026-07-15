import { Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { GoogleCredentialResponse, GoogleUser } from '../types/google';

interface LoginPageProps {
  onGoogleSignIn: (user: GoogleUser) => void;
}

type LoginStatus = 'loading' | 'ready' | 'error';

function decodeJwt<T>(token: string): T {
  const payload = token.split('.')[1];
  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
  const json = decodeURIComponent(
    atob(base64)
      .split('')
      .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join('')
  );

  return JSON.parse(json) as T;
}

function LoginPage({ onGoogleSignIn }: LoginPageProps) {
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<LoginStatus>('loading');
  const [message, setMessage] = useState('Loading Google Identity Services');
  const [error, setError] = useState('');
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    let cancelled = false;

    const mountGoogleButton = () => {
      if (cancelled || !buttonRef.current) return;

      if (!googleClientId) {
        setStatus('error');
        setMessage('Configuration required');
        setError('Missing VITE_GOOGLE_CLIENT_ID in .env.');
        return;
      }

      if (!window.google?.accounts?.id) {
        window.setTimeout(mountGoogleButton, 120);
        return;
      }

      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response: GoogleCredentialResponse) => {
            if (!response.credential) {
              setStatus('error');
              setError('Google sign-in failed. No credential was returned.');
              return;
            }

            try {
              const user = decodeJwt<GoogleUser>(response.credential);
              onGoogleSignIn(user);
            } catch {
              setStatus('error');
              setError('Google sign-in failed. Could not read the returned credential.');
            }
          },
          auto_select: false,
          cancel_on_tap_outside: false,
        });

        buttonRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: 'filled_black',
          size: 'large',
          type: 'standard',
          shape: 'pill',
          text: 'continue_with',
          logo_alignment: 'left',
          width: 320,
        });

        setStatus('ready');
        setMessage('Realtime link standing by');
        setError('');
      } catch {
        setStatus('error');
        setMessage('Google sign-in unavailable');
        setError('Google sign-in could not be initialized. Refresh and try again.');
      }
    };

    mountGoogleButton();

    return () => {
      cancelled = true;
    };
  }, [googleClientId, onGoogleSignIn]);

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="login-title">
        <div className={`live-status ${status}`} aria-live="polite">
          <span className="live-status-dot" />
          <span>{status === 'ready' ? 'LIVE' : message}</span>
        </div>

        <p className="eyebrow">Task Manager</p>
        <div className="taskie-logo" aria-label="Taskie">
          <span className="taskie-mark">
            <Sparkles size={22} />
          </span>
          <span>TASKIE</span>
        </div>

        <h1 id="login-title">Secure signal access.</h1>
        <p className="muted">
          Continue with Google to open Taskie. Your Google profile is decoded locally and held in this app session.
        </p>

        <div className="gis-panel">
          {status === 'loading' ? <p className="gis-loading">Initializing Google sign-in...</p> : null}
          <div ref={buttonRef} className="gis-button-slot" aria-label="Continue with Google" />
        </div>

        {error ? <p className="form-error">{error}</p> : null}

        <dl className="auth-data-grid" aria-label="Login status">
          <div>
            <dt>Auth</dt>
            <dd>Google Identity Services</dd>
          </div>
          <div>
            <dt>Link</dt>
            <dd>{status === 'ready' ? 'Standing by' : status}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}

export default LoginPage;
