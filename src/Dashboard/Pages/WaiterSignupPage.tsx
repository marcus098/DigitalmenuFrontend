import React, {useEffect, useState} from 'react';
import {getAgencyByIdApi, registerWaiterApi} from "../../Utilities/api";
import {SignupWaiter} from "../../types";
import {useParams, useSearchParams} from "react-router";
import {MIN_PASSWORD_LENGTH, passwordTooShortText, signupErrorText} from "../../Utilities/signupError";
import {getRecaptchaToken, useRecaptcha} from "../../Utilities/recaptcha";
import ConfirmEmailNotSent from "../../Components/ConfirmEmailNotSent";
import {useT} from "../../uiLang";

const WaiterSignupPage: React.FC = () => {
    const [formData, setFormData] = useState({
        image: '',
        firstName: '',
        lastName: '',
        email: '',
        restaurantName: '',
        phone: '',
        password: '',
        privacyAccepted: false,
    });
    const [isShowSuccess, setIsShowSuccess] = useState<boolean>(false)
    const [emailNotSent, setEmailNotSent] = useState<boolean>(false)
    const [passwordTooShort, setPasswordTooShort] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)
    const [sending, setSending] = useState<boolean>(false)
    useRecaptcha()
    const [loading, setLoading] = useState<boolean>(true)
    const [localname, setLocalname] = useState<string>("")
    const {id, code} = useParams()
    // Link di invito per i rider: /urlInvite/:id/:code?ruolo=rider
    const [searchParams] = useSearchParams()
    const isRider = searchParams.get("ruolo") === "rider"
    const t = useT()

    useEffect(() => {
        loadAgency()
    }, []);

    const loadAgency = async () => {
        if(!id) { window.location.href = "/login"; return }
        const response = await getAgencyByIdApi(Number(id));
        if(response.status === 200 && response.data?.data){
            setLocalname(response.data.data)
            setLoading(false)
        }else{
            window.location.href = "/login"
        }
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value, type, checked, files} = e.target;
        if (name === 'image' && files && files[0]) {
            const reader = new FileReader();
            reader.onload = () => {
                setFormData({
                    ...formData,
                    image: reader.result as string,
                });
            };
            reader.readAsDataURL(files[0]);
        } else {
            setFormData({
                ...formData,
                [name]: type === 'checkbox' ? checked : value,
            });
        }
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.privacyAccepted) {
            alert(t("Per continuare devi accettare l'informativa privacy.", 'To continue you must accept the privacy policy.'));
            return;
        }

        // I messaggi stanno nel modulo: questa pagina non mostra le notifiche
        if (sending) return;
        setError(null);
        const tooShort = formData.password.length < MIN_PASSWORD_LENGTH;
        setPasswordTooShort(tooShort);
        if (tooShort) {
            document.getElementById('password')?.focus();
            return;
        }

        if(!id || !code)
            return;

        const registerWaiter: SignupWaiter = {
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phone: formData.phone || "",
            password: formData.password,
            idAgency: Number(id),
            code: code,
            ...(isRider ? {role: 'ROLE_DELIVERY' as const} : {})
        }
        setSending(true)
        const recaptchaToken = await getRecaptchaToken("signup_staff");
        const response = await registerWaiterApi(registerWaiter, recaptchaToken);
        setSending(false)
        if(response.success){
            setEmailNotSent(response.data?.emailSent === false)
            setIsShowSuccess(true)
        }else{
            setError(signupErrorText(response, t("Questo link d'invito non è più valido: chiedi al titolare del locale di mandartene uno nuovo.", 'This invitation link is no longer valid: ask the venue owner to send you a new one.')))
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 via-red-300 to-yellow-400">
            {isShowSuccess && emailNotSent ? <ConfirmEmailNotSent /> : isShowSuccess ?
                <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl text-center">
                    <h2 className="text-3xl font-extrabold text-center mb-6 text-gray-800">{t('Registrazione Effettuata!', 'Registration complete!')}</h2>
                    <p className="text-gray-700 text-lg mb-4">
                        {t('Un link di conferma è stato inviato alla tua email.', 'A confirmation link has been sent to your email.')}
                    </p>
                    <p className="text-gray-700 text-lg">
                        {t('Controlla anche la cartella', 'Also check your')} <strong>spam</strong> {t('o', 'or')} <strong>{t('posta indesiderata', 'junk')}</strong>{t('.', ' folder.')}
                    </p>
                </div>
                :
                <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl">
                    <h2 className="text-3xl font-extrabold text-center mb-2 text-gray-800">{t('Inserisci i tuoi dati', 'Enter your details')}</h2>
                    <p className="text-center text-sm text-gray-500 mb-6">
                        {isRider ? t("Registrazione come rider per le consegne a domicilio", "Sign up as a delivery rider") : t("Registrazione come cameriere", "Sign up as a waiter")}{localname ? ` · ${localname}` : ""}
                    </p>
                    <form onSubmit={handleFormSubmit}>
                        <div className="mb-4">
                            <label htmlFor="firstName" className="block text-sm font-semibold text-gray-600">
                                {t('Nome*', 'First name*')}
                            </label>
                            <input
                                type="text"
                                id="firstName"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleInputChange}
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                                placeholder={t('Inserisci il tuo nome', 'Enter your first name')}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="lastName" className="block text-sm font-semibold text-gray-600">
                                {t('Cognome*', 'Last name*')}
                            </label>
                            <input
                                type="text"
                                id="lastName"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleInputChange}
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                                placeholder={t('Inserisci il tuo cognome', 'Enter your last name')}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-600">
                                {t('Indirizzo email*', 'Email address*')}
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                                placeholder={t('Inserisci la tua email', 'Enter your email')}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="password" className="block text-sm font-semibold text-gray-600">
                                Password*
                            </label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleInputChange}
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                                placeholder={t('Inserisci la tua password', 'Enter your password')}
                                aria-describedby="password-hint"
                                aria-invalid={passwordTooShort}
                                required
                            />
                            <p id="password-hint" role={passwordTooShort ? 'alert' : undefined}
                               className={`mt-1 text-xs ${passwordTooShort ? 'font-semibold text-red-600' : 'text-gray-500'}`}>
                                {passwordTooShort
                                    ? passwordTooShortText()
                                    : t(`Almeno ${MIN_PASSWORD_LENGTH} caratteri`, `At least ${MIN_PASSWORD_LENGTH} characters`)}
                            </p>
                        </div>
                        <div className="mb-4">
                            <label htmlFor="restaurantName" className="block text-sm font-semibold text-gray-600">
                                {t('Nome locale', 'Venue name')}
                            </label>
                            <input
                                type="text"
                                id="restaurantName"
                                name="restaurantName"
                                value={localname}
                                onChange={handleInputChange}
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                                placeholder=""
                                disabled
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="phone" className="block text-sm font-semibold text-gray-600">
                                {t('Telefono', 'Phone')}
                            </label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                                placeholder={t('Inserisci il tuo numero di telefono', 'Enter your phone number')}
                            />
                        </div>
                        <div className="mb-6 flex items-center">
                            <input
                                type="checkbox"
                                id="privacyAccepted"
                                name="privacyAccepted"
                                checked={formData.privacyAccepted}
                                onChange={handleInputChange}
                                className="h-4 w-4 text-orange-500 focus:ring-orange-400 border-orange-500 rounded"
                            />
                            <label htmlFor="privacyAccepted" className="ml-2 block text-sm text-gray-600">
                                {t("Accetto l'", 'I accept the ')}<a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline">{t('informativa privacy', 'privacy policy')}</a> *
                            </label>
                        </div>
                        {error && <p role="alert" className="mb-4 text-sm font-semibold text-red-600">{error}</p>}
                        <button
                            type="submit"
                            disabled={sending}
                            className="disabled:opacity-60 w-full bg-orange-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300"
                        >
                            {sending ? t('Invio in corso…', 'Sending…') : t('Registrati', 'Sign up')}
                        </button>
                        <p className="mt-4 text-sm text-center text-gray-600">
                            {t('Hai già un account?', 'Already have an account?')}{' '}
                            <a href="/login" className="text-orange-500 font-semibold hover:underline">
                                {t('Accedi', 'Sign in')}
                            </a>
                        </p>
                    </form>
                </div>}
        </div>
    );
};

export default WaiterSignupPage;
