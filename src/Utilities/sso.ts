// Accesso con Account Axiom (SSO): il login parte dal backend, che rimanda ad Account Axiom e poi torna
// su /sso/callback (dominio principale) con un codice monouso da scambiare con la sessione dell'app.

import { tr } from '../uiLang';

/** Base delle API principali (la stessa di api.ts). */
const apiBase = (): string =>
    String(process.env.REACT_APP_API_URL || process.env.REACT_APP_BACKEND_URL_BASE || '').replace(/\/+$/, '');

/** Percorso della pagina di ritorno da Account Axiom. */
export const SSO_CALLBACK_PATH = '/sso/callback';

/**
 * Pagina di ritorno ammessa: solo percorsi interni, mai login, registrazione o ritorno SSO.
 * null = nessuna preferenza (si apre la home prevista per il ruolo dell'utente).
 */
export function safeReturnPath(from: string | null | undefined): string | null {
    if (!from || !from.startsWith('/') || from.startsWith('//') || from.includes('\\')) return null;
    if (/[\u0000-\u001f]/.test(from)) return null;
    const path = from.split(/[?#]/)[0].toLowerCase();
    if (path === '/' || path === '/login' || path === '/signup' || path.startsWith('/sso/')) return null;
    return from;
}

/** URL del login SSO: va aperto con una navigazione completa del browser, non con una chiamata XHR. */
export function ssoLoginUrl(from?: string | null, silent = false): string {
    const target = safeReturnPath(from) || '/';
    return `${apiBase()}/api/auth/public/sso/login?client=web&from=${encodeURIComponent(target)}${silent ? '&silent=1' : ''}`;
}

/** Messaggi per /login?sso_error=<codice>. */
export const SSO_ERRORS: Record<string, string> = {
    get no_access() { return tr('Il tuo account SSO non è abilitato a questo servizio. Chiedi l’abilitazione a chi gestisce il tuo account.', 'Your SSO account is not enabled for this service. Ask whoever manages your account to enable it.'); },
    get not_linked() { return tr('Nessun account è collegato a questa email. Chiedi al titolare del locale di invitarti oppure contattaci.', 'No account is linked to this email. Ask the venue owner to invite you, or contact us.'); },
    get disabled() { return tr('Il tuo account o il locale è bloccato. Contatta il titolare del locale o il supporto.', 'Your account or the venue is blocked. Contact the venue owner or support.'); },
    get login_required() { return tr('Accedi con SSO per continuare.', 'Sign in with SSO to continue.'); },
    get failed() { return tr('Accesso con SSO non riuscito. Riprova.', 'SSO sign-in failed. Please try again.'); },
};

export const ssoErrorMessage = (code: string | null | undefined): string | null =>
    code ? (SSO_ERRORS[code] || SSO_ERRORS.failed) : null;
