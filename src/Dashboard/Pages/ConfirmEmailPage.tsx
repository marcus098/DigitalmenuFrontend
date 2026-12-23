import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { useNotification } from '../../Context/NotificationContext';
import {confirmEmailApi} from "../../Utilities/api";
import {deleteCookie} from "../../Utilities/Utilities";
import {tr, useT} from "../../uiLang";

const ConfirmEmailPage: React.FC = () => {
    const [confirmationStatus, setConfirmationStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const { addNotification } = useNotification(); // Per mostrare notifiche (opzionale)
    const { code } = useParams()
    const t = useT()

    useEffect(() => {
        deleteCookie('rf_token')
        deleteCookie('rf_key')
    }, [])

    useEffect(() => {
        const confirmEmail = async () => {
            if (!code) {
                setConfirmationStatus('error');
                addNotification({ message: tr('Token di conferma mancante.', 'Missing confirmation token.'), type: 'error' });
                return;
            }

            try {
                const response = await confirmEmailApi(code);

                if (response.success) {
                    setConfirmationStatus('success');
                    addNotification({ message: tr('Email confermata con successo!', 'Email confirmed successfully!'), type: 'success' });
                } else {
                    setConfirmationStatus('error');
                    addNotification({ message: response.message || tr('Errore durante la conferma dell\'email.', 'Error while confirming the email.'), type: 'error' });
                }
            } catch (error) {
                console.error('Errore nella conferma email:', error);
                setConfirmationStatus('error');
                addNotification({ message: tr('Si è verificato un errore inaspettato.', 'An unexpected error occurred.'), type: 'error' });
            }
        };

        confirmEmail();
    }, [code]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 via-red-300 to-yellow-400">
            <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl text-center">
                {confirmationStatus === 'loading' && (
                    <>
                        <h2 className="text-3xl font-extrabold text-gray-800 mb-4">{t('Conferma Email...', 'Confirming email...')}</h2>
                        <p className="text-gray-700 text-lg">{t('Stiamo verificando la tua email. Attendi prego...', 'We are verifying your email. Please wait...')}</p>
                    </>
                )}

                {confirmationStatus === 'success' && (
                    <>
                        <h2 className="text-3xl font-extrabold text-green-600 mb-4">{t('Email Confermata!', 'Email confirmed!')}</h2>
                        <p className="text-gray-700 text-lg mb-6">
                            {t('La tua email è stata confermata con successo. Ora puoi accedere', 'Your email has been confirmed. You can now sign in')}
                        </p>
                        <Link
                            to="/login"
                            className="w-full inline-block bg-orange-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300"
                        >
                            {t('Vai al Login', 'Go to login')}
                        </Link>
                    </>
                )}

                {confirmationStatus === 'error' && (
                    <>
                        <h2 className="text-3xl font-extrabold text-red-600 mb-4">{t('Errore nella Conferma!', 'Confirmation error!')}</h2>
                        <p className="text-gray-700 text-lg mb-6">
                            {t('Non è stato possibile confermare la tua email. Il link potrebbe essere scaduto o non valido', 'We could not confirm your email. The link may have expired or be invalid')}
                        </p>
                        <Link
                            to="/login"
                            className="w-full inline-block bg-gray-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-gray-600 focus:outline-none focus:ring-4 focus:ring-gray-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300"
                        >
                            {t('Torna al Login', 'Back to login')}
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default ConfirmEmailPage;