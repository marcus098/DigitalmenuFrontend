import React from 'react';
import { useT } from '../uiLang';

/** Dopo la registrazione (locale o personale): l'account c'è, ma l'email con il link di conferma non è partita. */
const ConfirmEmailNotSent: React.FC = () => {
    const t = useT();
    return (
        <div role="status" className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl text-center">
            <h2 className="text-3xl font-extrabold text-center mb-6 text-gray-800">{t("Account creato, ma l'email non è partita", 'Account created, but the email was not sent')}</h2>
            <p className="text-gray-700 text-lg mb-4">
                {t("Il tuo account c'è: non registrarti di nuovo. Manca solo l'email con il link di conferma, che non siamo riusciti a inviare.",
                    'Your account exists: do not sign up again. Only the email with the confirmation link is missing, because we could not send it.')}
            </p>
            <p className="text-gray-700 text-lg mb-6">
                {t('Per averne un’altra, accedi tra qualche minuto con la tua email e la password: la pagina che si apre ti fa inviare un nuovo link.',
                    'To get another one, sign in in a few minutes with your email and password: the page that opens lets you send a new link.')}
            </p>
            <a href="/login" className="text-orange-500 font-semibold hover:underline">{t('Accedi', 'Sign in')}</a>
        </div>
    );
};

export default ConfirmEmailNotSent;
