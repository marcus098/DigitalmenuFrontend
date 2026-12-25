import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { resendConfirmationLinkApi } from '../../Utilities/api'; // Dovrai creare questa API
import { serverMessage } from '../../Utilities/helper';
import { tr, useT } from '../../uiLang';

const EmailNotConfirmedPage: React.FC = () => {
    const { id, code } = useParams<{ id: string; code: string }>(); // Cattura id e code dalla URL
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>('');
    const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
    const t = useT();

    // Effettua un controllo iniziale o pre-popola, se necessario, usando id/code
    useEffect(() => {
        if (!id || !code) {
            setMessage(tr('Link non valido o incompleto. Torna alla pagina di login.', 'Invalid or incomplete link. Go back to the login page.'));
            setMessageType('error');
        }
    }, [id, code]);

    const handleResend = async () => {
        if (!id || !code) return;

        setLoading(true);
        setMessage('');
        setMessageType('');

        // Chiamata API per rinviare il link di conferma, usando id e code
        const response = await resendConfirmationLinkApi(Number(id), code);
        setLoading(false);
        if (response.success) {
            setMessage(t("Ti abbiamo inviato un nuovo link di conferma. Aprilo entro 24 ore, poi accedi. Vale solo l'ultimo link ricevuto; controlla anche la cartella spam.", 'We have sent you a new confirmation link. Open it within 24 hours, then sign in. Only the latest link works; check your spam folder too.'));
            setMessageType('success');
        } else {
            const noAnswer = t('Il server non risponde: controlla la connessione e riprova tra qualche minuto.', 'The server is not responding: check your connection and try again in a few minutes.');
            setMessage(response.status === 503
                // L'email non è partita: il motivo è nel messaggio del server
                ? serverMessage({ status: 400, message: response.message }, noAnswer)
                : response.status === -1 || response.status > 500 ? noAnswer
                // Il server risponde 500 senza motivo se l'email è già confermata o se questa pagina è di un accesso precedente
                : serverMessage(response, t("Link non inviato: forse l'email è già confermata o questa pagina è vecchia. Accedi di nuovo: se serve, potrai chiedere un altro link.", 'Link not sent: your email may already be confirmed, or this page is outdated. Sign in again: if needed, you can request another link.')));
            setMessageType('error');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 via-red-300 to-yellow-400">
            <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl text-center">
                <h2 className="text-3xl font-extrabold text-red-600 mb-4">
                    {t('La tua email non è ancora confermata', 'Your email has not been confirmed')}
                </h2>
                <p className="text-gray-700 text-lg mb-4">
                    {t('Per favore, controlla la tua casella di posta (e anche la cartella spam o posta indesiderata) per il link di conferma.', 'Please check your inbox (and also your spam or junk folder) for the confirmation link.')}
                </p>

                {message && (
                    <div role={messageType === 'error' ? 'alert' : 'status'} className={`mb-4 p-3 rounded-lg ${messageType === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {message}
                    </div>
                )}

                <p className="text-gray-700 text-lg mb-6">
                    {t('Non hai ricevuto il link o è scaduto? Clicca il pulsante qui sotto per riceverne uno nuovo.', "Didn't get the link, or has it expired? Click the button below to get a new one.")}
                </p>

                <button
                    onClick={handleResend}
                    disabled={loading || !id || !code}
                    className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? t('Invio in corso...', 'Sending...') : t('Invia un Nuovo Link di Conferma', 'Send a new confirmation link')}
                </button>

                <p className="mt-6 text-sm text-center text-gray-600">
                    {t('Se credi di aver già confermato, prova ad', 'If you think you have already confirmed, try to')}{' '}
                    <Link to="/login" className="text-orange-500 font-semibold hover:underline">
                        {t('accedere', 'sign in')}
                    </Link>.
                </p>
            </div>
        </div>
    );
};

export default EmailNotConfirmedPage;