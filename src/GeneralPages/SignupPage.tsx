import React, { useState } from 'react';
import {registerAgency} from "../Utilities/api";
import {trackLead} from "../Utilities/analytics";
import {getRecaptchaToken, useRecaptcha} from "../Utilities/recaptcha";
import {useT} from "../uiLang";
import UiLangToggle from "../Components/UiLangToggle";

const SignupPage: React.FC = () => {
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
    useRecaptcha();
    const t = useT();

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
        const data: FormData = new FormData()
        data.append("name", formData.firstName)
        data.append("surname", formData.lastName)
        data.append("localname", formData.restaurantName)
        data.append("email", formData.email)
        data.append("phone", formData.phone)
        data.append("password", formData.password)
        //if (file) {
        //    data.append("file", file);
        //}
        const recaptchaToken = await getRecaptchaToken("signup");
        if (recaptchaToken) data.append("recaptchaToken", recaptchaToken)
        const response = await registerAgency(data);
        if (response.success) trackLead("registrazione");
        if (!response.success && response.status === 403) {
            alert(response.message || t('Verifica di sicurezza non superata. Ricarica la pagina e riprova.', 'Security check failed. Reload the page and try again.'));
        }
        console.log('Form Data Submitted:', response);
    };

    return (
        <div
            className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-400 via-red-300 to-yellow-400">
            <div className="fixed top-4 right-4 z-10"><UiLangToggle /></div>
            <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-2xl">
                <h2 className="text-3xl font-extrabold text-center mb-6 text-gray-800">{t('Registra il tuo locale', 'Register your venue')}</h2>
                <form onSubmit={handleFormSubmit}>
                    <div className="mb-4 text-center">
                        {formData.image ? (
                            <img
                                src={formData.image}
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
                            onChange={handleInputChange}
                            className="hidden"
                        />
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
                            required
                        />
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
                    <button
                        type="submit"
                        className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg shadow-lg hover:bg-orange-600 focus:outline-none focus:ring-4 focus:ring-orange-400 focus:ring-offset-2 transition-transform transform hover:scale-105 duration-300"
                    >
                        {t('Registrati', 'Sign up')}
                    </button>
                    <p className="mt-4 text-sm text-center text-gray-600">
                        {t('Hai già un account?', 'Already have an account?')}{' '}
                        <a href="/login" className="text-orange-500 font-semibold hover:underline">
                            {t('Accedi', 'Sign in')}
                        </a>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default SignupPage;
