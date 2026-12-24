import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import {confirmEmailApi} from "../../Utilities/api";
import {deleteCookie} from "../../Utilities/Utilities";
import {useT} from "../../uiLang";

const ConfirmEmailPage: React.FC = () => {
    // expired = link scaduto, offline = nessuna risposta (il link può essere ancora buono)
    const [confirmationStatus, setConfirmationStatus] = useState<'loading' | 'success' | 'expired' | 'error' | 'offline'>('loading');
    const [attempt, setAttempt] = useState(0);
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
                return;
            }
            setConfirmationStatus('loading');
            const response = await confirmEmailApi(code);
            // Il server risponde 200 con true o false: false = link più vecchio di 24 ore
            if (response.success) setConfirmationStatus(response.data === true ? 'success' : 'expired');
            else setConfirmationStatus(response.status === -1 || response.status > 500 ? 'offline' : 'error');
        };

        confirmEmail();
    }, [code, attempt]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 via-red-300 to-yellow-400">
            <div role="status" className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl text-center">
                {confirmationStatus === 'loading' && (
                    <>
                        <h2 className="text-3xl font-extrabold text-gray-800 mb-4">{t('Conferma Email...', 'Confirming email...')}</h2>
                        <p className="text-gray-700 text-lg">{t('Stiamo verificando la tua email. Attendi prego...', 'We are verifying your email. Please wait...')}</p>
                    </>
                )}

                {confirmationStatus === 'success' && (
                    <>
                        <h2 className="text-3xl font-extrabold text-green-600 mb-4">{t('Email Confermata!', 'Email confirmed!')}</h2>
                        <p className="text-gray-700 text-lg mb-4">
                            {t('La tua email è stata confermata con successo. Ora puoi accedere.', 'Your email has been confirmed. You can now sign in.')}
                        </p>
                        <p className="text-gray-500 text-sm mb-6">
                            {t('Sei un cameriere o un rider? Prima il titolare del locale deve approvare il tuo account: avvisalo che ti sei registrato.', 'Are you a waiter or a rider? The venue owner must approve your account first: let them know you have signed up.')}
                        </p>
                        <Link
                            to="/login"
                            className="w-full inline-block bg-orange-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300"
                        >
                            {t('Vai al Login', 'Go to login')}
                        </Link>
                    </>
                )}

                {confirmationStatus === 'offline' && (
                    <>
                        <h2 className="text-3xl font-extrabold text-red-600 mb-4">{t('Il server non risponde', 'The server is not responding')}</h2>
                        <p className="text-gray-700 text-lg mb-6">
                            {t('La tua email non è ancora confermata. Controlla la connessione e riprova: puoi usare lo stesso link.', 'Your email is not confirmed yet. Check your connection and try again: you can use the same link.')}
                        </p>
                        <button
                            onClick={() => setAttempt(a => a + 1)}
                            className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300"
                        >
                            {t('Riprova', 'Try again')}
                        </button>
                    </>
                )}

                {(confirmationStatus === 'expired' || confirmationStatus === 'error') && (
                    <>
                        <h2 className="text-3xl font-extrabold text-red-600 mb-4">
                            {confirmationStatus === 'expired' ? t('Link scaduto', 'Link expired') : t('Link non valido', 'Invalid link')}
                        </h2>
                        <p className="text-gray-700 text-lg mb-4">
                            {confirmationStatus === 'expired'
                                ? t('Il link di conferma vale 24 ore.', 'The confirmation link is valid for 24 hours.')
                                : t("Il link non è completo o ne hai ricevuto uno più recente: vale solo l'ultimo.", 'The link is incomplete or you have received a newer one: only the latest one works.')}
                        </p>
                        <p className="text-gray-700 text-lg mb-6">
                            {t("Accedi con la tua email e la password: se l'email non è ancora confermata potrai farti mandare un nuovo link.", 'Sign in with your email and password: if your email is not confirmed yet, you can request a new link.')}
                        </p>
                        <Link
                            to="/login"
                            className="w-full inline-block bg-gray-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-gray-600 focus:outline-none focus:ring-4 focus:ring-gray-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300"
                        >
                            {t('Vai al Login', 'Go to login')}
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
};

export default ConfirmEmailPage;