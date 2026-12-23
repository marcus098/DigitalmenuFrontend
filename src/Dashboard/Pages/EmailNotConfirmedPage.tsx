import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { resendConfirmationLinkApi } from '../../Utilities/api'; // Dovrai creare questa API
import { useNotification } from '../../Context/NotificationContext';
import { tr, useT } from '../../uiLang';

const EmailNotConfirmedPage: React.FC = () => {
    const { id, code } = useParams<{ id: string; code: string }>(); // Cattura id e code dalla URL
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<string>('');
    const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
    const { addNotification } = useNotification();
    const t = useT();

    // Effettua un controllo iniziale o pre-popola, se necessario, usando id/code
    useEffect(() => {
        if (!id || !code) {
            setMessage(tr('Link non valido o incompleto. Torna alla pagina di login.', 'Invalid or incomplete link. Go back to the login page.'));
            setMessageType('error');
        }
    }, [id, code]);

    const handleResend = async () => {
        if (!id || !code) {
            addNotification({ message: t('Impossibile inviare il link. ID o Codice mancanti.', 'Unable to send the link. ID or code missing.'), type: 'error' });
            return;
        }

        setLoading(true);
        setMessage('');
        setMessageType('');

        try {
            // Chiamata API per rinviare il link di conferma, usando id e code
            const response = await resendConfirmationLinkApi(Number(id), code);

            if (response.success && response.status === 200) {
                setMessage(t('Un nuovo link di conferma è stato inviato alla tua email. Controlla anche la cartella spam!', 'A new confirmation link has been sent to your email. Check your spam folder too!'));
                setMessageType('success');
                addNotification({ message: t('Nuovo link inviato!', 'New link sent!'), type: 'success' });
            } else {
                setMessage(response.message || t('Errore durante l\'invio del nuovo link di conferma.', 'Error while sending the new confirmation link.'));
                setMessageType('error');
                addNotification({ message: response.message || t('Errore durante l\'invio.', 'Error while sending.'), type: 'error' });
            }
        } catch (error) {
            console.error('Errore nell\'invio del nuovo link di conferma:', error);
            setMessage(t('Si è verificato un errore inaspettato durante l\'invio del link.', 'An unexpected error occurred while sending the link.'));
            setMessageType('error');
            addNotification({ message: t('Si è verificato un errore inaspettato.', 'An unexpected error occurred.'), type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 via-red-300 to-yellow-400">
            <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl text-center">
                <h2 className="text-3xl font-extrabold text-red-600 mb-4">
                    {t('La tua Email Non È Stata Confermato', 'Your email has not been confirmed')}
                </h2>
                <p className="text-gray-700 text-lg mb-4">
                    {t('Per favore, controlla la tua casella di posta (e anche la cartella **spam** o **posta indesiderata**) per il link di conferma.', 'Please check your inbox (and also your **spam** or **junk** folder) for the confirmation link.')}
                </p>

                {message && (
                    <div className={`mb-4 p-3 rounded-lg ${messageType === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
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