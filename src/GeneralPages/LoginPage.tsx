import React, {useEffect, useState} from 'react';
import {useLoginContext} from "../Context/LoginContext";
import {useNotification} from "../Context/NotificationContext";
import NotificationDisplay from "../Components/NotificationDisplay";
import CustomLoading from "../Components/CustomLoading";
import {useSearchParams} from "react-router";
import {getRecaptchaToken, useRecaptcha} from "../Utilities/recaptcha";
import {ssoConfig} from "../Utilities/api";
import {ssoErrorMessage, ssoLoginUrl} from "../Utilities/sso";
import {tr, useT} from "../uiLang";
import UiLangToggle from "../Components/UiLangToggle";

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const { _login, errorType, loading, transparentLoading } = useLoginContext()
    const { addNotification, notifications } = useNotification()
    const [searchParams] = useSearchParams()
    const t = useT()
    useRecaptcha()

    // Il pulsante "Accedi con SSO" compare solo se l'accesso SSO è attivo sul backend
    const [ssoEnabled, setSsoEnabled] = useState(false)
    const [ssoRedirecting, setSsoRedirecting] = useState(false)
    // Letto all'apertura: la verifica della sessione può riportare su /login senza parametri
    const [ssoError] = useState(() => ssoErrorMessage(searchParams.get('sso_error')))

    useEffect(() => {
        let ignore = false
        ssoConfig()
            .then(enabled => { if (!ignore) setSsoEnabled(enabled) })
            .catch(() => { /* backend senza SSO: solo login con password */ })
        // Tornando indietro da Account Axiom la pagina può essere ripristinata dalla cache del browser
        const onPageShow = (e: PageTransitionEvent) => { if (e.persisted) setSsoRedirecting(false) }
        window.addEventListener('pageshow', onPageShow)
        return () => { ignore = true; window.removeEventListener('pageshow', onPageShow) }
    }, [])

    const handleSsoLogin = () => {
        setSsoRedirecting(true)
        // Navigazione completa: il backend rimanda ad Account Axiom e poi a /sso/callback
        window.location.assign(ssoLoginUrl(searchParams.get('from')))
    }

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        const recaptchaToken = await getRecaptchaToken("login");
        const blocked = await _login(email, password, recaptchaToken);
        if (blocked) addNotification({ message: blocked, type: 'error' })
    };

    useEffect(() => {
        if (searchParams.get('reason') === 'billing') {
            addNotification({ message: tr('Abbonamento scaduto. Rinnova per continuare.', 'Subscription expired. Renew to continue.'), type: 'error' })
        }
    }, []);

    useEffect(() => {
        if(errorType === 'connection'){
            addNotification({message: tr('Errore connessione', 'Connection error'), type: 'error'})
        } else if(errorType === 'credenziali') {
            addNotification({message: tr('Credenziali errate', 'Wrong credentials'), type: 'error'})
        }
    }, [errorType]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 via-red-300 to-yellow-400">
            <div className="fixed top-4 right-4 z-10"><UiLangToggle /></div>
            {notifications && <NotificationDisplay />}
            {transparentLoading && <CustomLoading isTransparent={true} message={t('Accesso in corso...', 'Signing in...')} />}
            {loading ? <CustomLoading isTransparent={false} message={t('Caricamento...', 'Loading...')} isFullPage={true} /> :
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-2xl relative animate-fade-in">
                <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gradient-to-br from-orange-500 to-red-600 p-5 rounded-full shadow-lg animate-pulse">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                        stroke="white"
                        className="w-12 h-12"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 11c0-2.485-1.79-4-4-4S4 8.515 4 11c0 1.5.81 2.838 2.033 3.417a2 2 0 01-.533 3.017M20 11c0-2.485-1.79-4-4-4s-4 1.515-4 4c0 1.5.81 2.838 2.033 3.417a2 2 0 00-.533 3.017"
                        />
                    </svg>
                </div>
                <h2 className="text-3xl font-extrabold text-center mb-6 text-gray-800">{t('Bentornato!', 'Welcome back!')}</h2>
                {ssoError && (
                    <div role="alert" className="mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm p-3 rounded-lg">
                        {ssoError}
                    </div>
                )}
                <form onSubmit={handleLogin}>
                    <div className="mb-6">
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-600">
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                            placeholder={t('nome@esempio.it', 'name@example.com')}
                            autoComplete="email"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label htmlFor="password" className="block text-sm font-semibold text-gray-600">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                            placeholder={t('Inserisci la password', 'Enter your password')}
                            autoComplete="current-password"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300"
                    >
                        {t('Accedi', 'Sign in')}
                    </button>
                </form>
                {ssoEnabled && (
                    <>
                        <div className="relative flex items-center justify-center my-5">
                            <span className="flex-grow border-t border-gray-200"></span>
                            <span className="flex-shrink mx-4 text-xs font-semibold uppercase text-gray-400">{t('oppure', 'or')}</span>
                            <span className="flex-grow border-t border-gray-200"></span>
                        </div>
                        <button
                            type="button"
                            onClick={handleSsoLogin}
                            disabled={ssoRedirecting}
                            className="w-full bg-white text-gray-700 font-semibold py-3 px-4 rounded-lg border border-gray-300 shadow-sm hover:bg-orange-50 hover:border-orange-400 focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 transition-colors duration-300 disabled:opacity-60 disabled:cursor-wait"
                        >
                            {ssoRedirecting ? t('Reindirizzamento...', 'Redirecting...') : t('Accedi con SSO', 'Sign in with SSO')}
                        </button>
                    </>
                )}
                <p className="text-sm text-center text-gray-600 mt-6">
                    {t('Non hai un account?', "Don't have an account?")} <a href="/signup" className="text-orange-500 font-medium hover:underline">{t('Registra il tuo locale', 'Register your venue')}</a>
                </p>
            </div>}
        </div>
    );
};


export default LoginPage;
