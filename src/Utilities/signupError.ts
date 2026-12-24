import { serverMessage } from './helper';
import { tr } from '../uiLang';

/** Stessa regola del server (SignupAgency.validate e SignupWaiter.validate) */
export const MIN_PASSWORD_LENGTH = 7;

export const passwordTooShortText = () =>
    tr(`La password deve avere almeno ${MIN_PASSWORD_LENGTH} caratteri.`, `The password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);

/**
 * Perché una registrazione (locale o personale) non è riuscita. Il server spiega il motivo per la verifica di
 * sicurezza, l'email già usata (409) e il nome riservato (400); gli altri dati rifiutati arrivano come 400 senza
 * testo (`refused` dice il caso tipico della pagina). Con un 500 non è stato creato niente: si può riprovare.
 */
export const signupErrorText = (response: { status: number; message?: string }, refused: string): string => {
    if (response.status === 400) return serverMessage(response, refused);
    if (response.status === 409) {
        return tr("Questa email è già registrata: accedi oppure usa un'altra email.", 'This email is already registered: sign in or use a different email.');
    }
    if (response.status === 500) {
        return tr("Registrazione non riuscita: riprova tra qualche minuto. Se succede ancora, scrivici.",
            'Registration failed: please try again in a few minutes. If it happens again, contact us.');
    }
    return serverMessage(response, tr('Il server non risponde: controlla la connessione e riprova tra qualche minuto.',
        'The server is not responding: check your connection and try again in a few minutes.'));
};
