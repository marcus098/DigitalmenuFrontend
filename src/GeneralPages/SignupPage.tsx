import React, { useState } from 'react';
import {registerAgency} from "../Utilities/api";
import {trackLead} from "../Utilities/analytics";
import {getRecaptchaToken, useRecaptcha} from "../Utilities/recaptcha";
import {MIN_PASSWORD_LENGTH, passwordTooShortText, signupErrorText} from "../Utilities/signupError";
import {BASE_FREE_MONTHS, euro, PRICES, TRIAL_DAYS} from "../Landing/prices";
import {useT, useUiLang} from "../uiLang";
import UiLangToggle from "../Components/UiLangToggle";
import ConfirmEmailNotSent from "../Components/ConfirmEmailNotSent";

/** Lato massimo del logo inviato: in PNG resta sotto 1 MB. Una versione più grande si carica poi da Template. */
const LOGO_MAX_SIDE = 512;

/**
 * Il logo si invia sempre ridisegnato in PNG: se il server non riesce a leggere l'immagine (HEIC, SVG, JPEG per la
 * stampa) la registrazione si ferma a metà, con l'account creato e senza email di conferma. null = file non leggibile.
 */
const logoToPng = async (file: File): Promise<File | null> => {
    const url = URL.createObjectURL(file);
    try {
        const img = new Image();
        img.src = url;
        await img.decode();
        const scale = Math.min(1, LOGO_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
        return blob && new File([blob], 'logo.png', { type: 'image/png' });
    } catch {
        return null;
    } finally {
        URL.revokeObjectURL(url);
    }
};

const SignupPage: React.FC = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        restaurantName: '',
        phone: '',
        password: '',
        privacyAccepted: false,
    });
    const [logo, setLogo] = useState<{ file: File, preview: string } | null>(null);
    const [logoUnreadable, setLogoUnreadable] = useState<boolean>(false);
    const [passwordTooShort, setPasswordTooShort] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [sending, setSending] = useState<boolean>(false);
    const [isShowSuccess, setIsShowSuccess] = useState<boolean>(false);
    const [emailNotSent, setEmailNotSent] = useState<boolean>(false);
    useRecaptcha();
    const t = useT();
    const price = euro(PRICES.base, useUiLang());

    const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const picked = e.target.files?.[0];
        if (!picked) return;
        const file = await logoToPng(picked);
        setLogoUnreadable(!file);
        setLogo(file && { file, preview: URL.createObjectURL(file) });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value, type, checked} = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.privacyAccepted) {
            alert(t("Per continuare devi accettare l'informativa privacy.", 'To continue you must accept the privacy policy.'));
            return;
        }
        if (sending) return;
        setError(null);
        const tooShort = formData.password.length < MIN_PASSWORD_LENGTH;
        setPasswordTooShort(tooShort);
        if (tooShort) {
            document.getElementById('password')?.focus();
            return;
        }
        setSending(true);
        const data: FormData = new FormData()
        data.append("name", formData.firstName)
        data.append("surname", formData.lastName)
        data.append("localname", formData.restaurantName)
        data.append("email", formData.email)
        data.append("phone", formData.phone)
        data.append("password", formData.password)
        if (logo) data.append("file", logo.file)
        const recaptchaToken = await getRecaptchaToken("signup");
        if (recaptchaToken) data.append("recaptchaToken", recaptchaToken)
        const response = await registerAgency(data);
        setSending(false);
        if (response.success) {
            trackLead("registrazione");
            setEmailNotSent(response.data?.emailSent === false);
            setIsShowSuccess(true);
        } else {
            setError(signupErrorText(response, t('Registrazione non accettata: di solito è il nome del locale che non si può usare. Prova con un altro nome.', 'Registration not accepted: usually the venue name cannot be used. Try a different name.')));
        }
    };

    return (
        <div
            className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 via-red-300 to-yellow-400">
            <div className="fixed top-4 right-4 z-10"><UiLangToggle /></div>
            {isShowSuccess && emailNotSent ? <ConfirmEmailNotSent /> : isShowSuccess ?
            <div role="status" className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl text-center">
                <h2 className="text-3xl font-extrabold text-center mb-6 text-gray-800">{t('Registrazione Effettuata!', 'Registration complete!')}</h2>
                <p className="text-gray-700 text-lg mb-4">
                    {t('Un link di conferma è stato inviato alla tua email: aprilo, poi potrai accedere.', 'A confirmation link has been sent to your email: open it, then you can sign in.')}
                </p>
                <p className="text-gray-700 text-lg mb-6">
                    {t('Controlla anche la cartella', 'Also check your')} <strong>spam</strong> {t('o', 'or')} <strong>{t('posta indesiderata', 'junk')}</strong>{t('.', ' folder.')}
                </p>
                <a href="/login" className="text-orange-500 font-semibold hover:underline">{t('Accedi', 'Sign in')}</a>
            </div>
            :
            <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl">
                <h2 className="text-3xl font-extrabold text-center mb-6 text-gray-800">{t('Registra il tuo locale', 'Register your venue')}</h2>
                <p className="-mt-3 mb-6 text-center text-sm text-gray-600">
                    {t(`${TRIAL_DAYS} giorni con tutte le funzioni, poi resta il piano Base: gratis fino a ${BASE_FREE_MONTHS} mesi dall'iscrizione, poi ${price} al mese. Nessuna carta richiesta.`,
                        `${TRIAL_DAYS} days with all features, then you keep the Base plan: free until ${BASE_FREE_MONTHS} months from sign-up, then ${price} per month. No card required.`)}
                </p>
                <form onSubmit={handleFormSubmit}>
                    <div className="mb-4 text-center">
                        {logo ? (
                            <img
                                src={logo.preview}
                                alt={t('Anteprima logo del locale', 'Venue logo preview')}
                                className="w-24 h-24 mx-auto rounded-full border-2 border-orange-500"
                            />
                        ) : (
                            <div
                                className="w-24 h-24 mx-auto rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-400">
                                {t('Nessuna immagine', 'No image')}
                            </div>
                        )}
                        <label htmlFor="image"
                               className="block mt-2 text-sm font-semibold text-orange-500 cursor-pointer hover:underline">
                            {t('Carica immagine', 'Upload image')}
                        </label>
                        <input
                            type="file"
                            id="image"
                            name="image"
                            accept="image/*"
                            onChange={handleLogoChange}
                            className="hidden"
                        />
                        {logoUnreadable && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
                                {t("Immagine non leggibile: scegli un file JPG o PNG.", 'Unreadable image: choose a JPG or PNG file.')}
                            </p>
                        )}
                    </div>
                    <div className="mb-4">
                        <label htmlFor="firstName" className="block text-sm font-semibold text-gray-600">
                            {t('Nome', 'First name')}
                        </label>
                        <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                            placeholder={t('Il tuo nome', 'Your first name')}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="lastName" className="block text-sm font-semibold text-gray-600">
                            {t('Cognome', 'Last name')}
                        </label>
                        <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                            placeholder={t('Il tuo cognome', 'Your last name')}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="email" className="block text-sm font-semibold text-gray-600">
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                            placeholder={t('nome@esempio.it', 'name@example.com')}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="password" className="block text-sm font-semibold text-gray-600">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                            placeholder={t('Scegli una password', 'Choose a password')}
                            aria-describedby="password-hint"
                            aria-invalid={passwordTooShort}
                            required
                        />
                        <p id="password-hint" role={passwordTooShort ? 'alert' : undefined}
                           className={`mt-1 text-xs ${passwordTooShort ? 'font-semibold text-red-600' : 'text-gray-500'}`}>
                            {passwordTooShort ? passwordTooShortText() : t(`Almeno ${MIN_PASSWORD_LENGTH} caratteri`, `At least ${MIN_PASSWORD_LENGTH} characters`)}
                        </p>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="restaurantName" className="block text-sm font-semibold text-gray-600">
                            {t('Nome del locale', 'Venue name')}
                        </label>
                        <input
                            type="text"
                            id="restaurantName"
                            name="restaurantName"
                            value={formData.restaurantName}
                            onChange={handleInputChange}
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500 sm:text-sm focus:outline-none focus:ring-2"
                            placeholder={t('Es. Trattoria Da Marco', 'E.g. Trattoria Da Marco')}
                            required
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
                            placeholder={t('Es. 333 1234567', 'E.g. 333 1234567')}
                            required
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
                            {t("Accetto l'", 'I accept the ')}<a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline">{t('informativa privacy', 'privacy policy')}</a>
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

export default SignupPage;
