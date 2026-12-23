import React from 'react';
import { Link } from 'react-router';
import LegalLayout from './LegalLayout';
import { useLang } from '../Landing/lang';
import ManageCookiesLink from '../Components/CookieConsent/ManageCookiesLink';
import { GA_MEASUREMENT_ID } from '../Utilities/analytics';

// Allineata alle Linee guida cookie del Garante (10 giugno 2021) e ai cookie realmente usati dal codice.
// Se si aggiunge un cookie non tecnico: aggiornare le tabelle e alzare CONSENT_VERSION
// (CookieConsentContext) così il banner si ripresenta a tutti.

const LAST_UPDATED = '8 dicembre 2026';
const LAST_UPDATED_EN = '8 December 2026';

// ---------- Italiano (versione che fa fede) ----------

const CookieIt: React.FC = () => {
    const gaSuffix = GA_MEASUREMENT_ID.replace(/^G-/, '');
    return (
        <LegalLayout title="Cookie policy" lastUpdated={LAST_UPDATED}>
            <p>
                Questa pagina descrive i cookie e le tecnologie simili usati da <strong>DineUp</strong>: il sito
                dineup.axiomgroup.it, i menu e i siti dei locali che usano DineUp e la dashboard. È redatta secondo
                l'art. 122 del Codice Privacy e le Linee guida cookie del Garante per la protezione dei dati personali
                del 10 giugno 2021.
            </p>

            <h2>1. Cosa sono i cookie</h2>
            <p>
                I cookie sono piccoli file di testo che il sito salva sul tuo dispositivo e rilegge nelle visite
                successive. Alle stesse regole sono soggetti il local storage e il session storage del browser, che
                usiamo per alcune funzioni: in questa pagina li chiamiamo tutti "cookie".
            </p>

            <h2>2. In breve</h2>
            <ul>
                <li>I <strong>cookie tecnici</strong> servono a far funzionare il servizio e sono sempre attivi.</li>
                <li>
                    I <strong>cookie analitici</strong> (Google Analytics) partono <strong>solo se li accetti</strong>.
                    Prima della tua scelta nessun dato viene inviato a Google Analytics.
                </li>
                <li>Non usiamo cookie di profilazione né di marketing.</li>
                <li>
                    Puoi cambiare idea in ogni momento da «Gestisci cookie», in fondo alle pagine o qui sotto.
                    Chiudere il banner con la X equivale a rifiutare.
                </li>
            </ul>

            <h2>3. Cookie tecnici (sempre attivi)</h2>
            <p>Non richiedono consenso (art. 122, comma 1, Codice Privacy).</p>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>A cosa serve</th>
                            <th>Durata</th>
                            <th>Tipo</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>rf_token</td>
                            <td>Mantiene l'accesso a dashboard e account</td>
                            <td>Fino a scadenza dell'accesso (in genere 24 ore)</td>
                            <td>Cookie, prima parte</td>
                        </tr>
                        <tr>
                            <td>rf_key</td>
                            <td>Conferma dell'indirizzo email dopo la registrazione</td>
                            <td>Fino alla conferma</td>
                            <td>Cookie, prima parte</td>
                        </tr>
                        <tr>
                            <td>cart_*</td>
                            <td>Carrello dell'ordine dal menu del locale</td>
                            <td>1 giorno</td>
                            <td>Cookie, prima parte</td>
                        </tr>
                        <tr>
                            <td>rf_table_session, rf_client_session, rf_table_id, rf_cart_cleared_comands</td>
                            <td>Collegamento al tavolo e all'ordine condiviso del tavolo</td>
                            <td>Fino alla chiusura del tavolo</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>rf_channel_*, rf_delivery_draft_*, rf_delivery_addr_*, rf_phone_tokens</td>
                            <td>Asporto e consegna: modalità scelta, dati dell'ordine in compilazione, numero già verificato</td>
                            <td>Fino a cancellazione (la verifica del numero ha una scadenza decisa dal server)</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>menuLang:*</td>
                            <td>Lingua scelta per il menu</td>
                            <td>Fino a cancellazione</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>dm_stripe_pk_*, dm_sumup_checkout_*</td>
                            <td>Completamento del pagamento online in corso</td>
                            <td>Chiusura della scheda</td>
                            <td>Session storage</td>
                        </tr>
                        <tr>
                            <td>superadmin_session, impersonation, rf_stale_reload_at, rf_venue_host_*</td>
                            <td>Assistenza da parte del nostro staff, aggiornamento dell'app, riconoscimento del sito del locale</td>
                            <td>Chiusura della scheda</td>
                            <td>Session storage</td>
                        </tr>
                        <tr>
                            <td>tabletPrintHintShown</td>
                            <td>Ricorda che il suggerimento sulla stampa da tablet è già stato mostrato</td>
                            <td>Fino a cancellazione</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>cookieConsent</td>
                            <td>Ricorda la tua scelta sui cookie</td>
                            <td>12 mesi</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>_GRECAPTCHA</td>
                            <td>Google reCAPTCHA: protezione di accesso e registrazione da bot e abusi (solo su quelle pagine)</td>
                            <td>6 mesi</td>
                            <td>Cookie, terza parte (Google)</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>4. Cookie analitici (solo con il tuo consenso)</h2>
            <p>
                Usiamo <strong>Google Analytics 4</strong> (Google Ireland Limited) per sapere, in forma aggregata,
                quante persone visitano le pagine e come le usano, così da migliorare il servizio. Lo abbiamo
                configurato così:
            </p>
            <ul>
                <li>si attiva solo dopo il consenso e si ferma, cancellando i suoi cookie, se lo revochi;</li>
                <li>Google Signals e la personalizzazione degli annunci sono disattivati;</li>
                <li>
                    gli indirizzi delle pagine vengono inviati senza parametri e senza i codici contenuti nei link di
                    invito e di conferma;
                </li>
                <li>Google Analytics 4 non registra né conserva gli indirizzi IP;</li>
                <li>i dati a livello di singolo utente si cancellano dopo 14 mesi.</li>
            </ul>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>A cosa serve</th>
                            <th>Durata</th>
                            <th>Tipo</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>_ga</td>
                            <td>Distingue i visitatori in modo anonimo</td>
                            <td>2 anni</td>
                            <td>Cookie, Google Analytics</td>
                        </tr>
                        <tr>
                            <td>_ga_{gaSuffix}</td>
                            <td>Mantiene lo stato della sessione di navigazione</td>
                            <td>2 anni</td>
                            <td>Cookie, Google Analytics</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Con lo stesso consenso, il nostro sistema di monitoraggio degli errori (Sentry) registra anche i tempi
                di caricamento e, per le sessioni con errori e per una piccola parte delle altre, una ricostruzione
                della navigazione con tutti i testi, i campi e le immagini mascherati. Senza consenso Sentry riceve solo le segnalazioni di errore, senza indirizzo IP,
                per il legittimo interesse alla sicurezza e al funzionamento del servizio.
            </p>
            <p>
                Informativa di Google:{' '}
                <a href="https://policies.google.com/privacy?hl=it" target="_blank" rel="noopener noreferrer">
                    policies.google.com/privacy
                </a>
                . Puoi anche usare il{' '}
                <a href="https://tools.google.com/dlpage/gaoptout?hl=it" target="_blank" rel="noopener noreferrer">
                    componente aggiuntivo di Google per disattivare Analytics
                </a>
                .
            </p>

            <h2>5. Altri servizi di terze parti</h2>
            <p>
                Questi servizi vengono caricati solo dove servono. Ricevono dal tuo browser l'indirizzo IP, come ogni
                sito che si visita, ma non li usiamo per profilarti.
            </p>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Servizio</th>
                            <th>Dove e perché</th>
                            <th>Informativa</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Stripe</td>
                            <td>Pagine di pagamento dei locali che usano Stripe: elaborazione del pagamento e prevenzione delle frodi</td>
                            <td>
                                <a href="https://stripe.com/it/privacy" target="_blank" rel="noopener noreferrer">stripe.com/privacy</a>
                            </td>
                        </tr>
                        <tr>
                            <td>SumUp</td>
                            <td>Pagine di pagamento dei locali che usano SumUp</td>
                            <td>
                                <a href="https://www.sumup.com/it-it/privacy/" target="_blank" rel="noopener noreferrer">sumup.com/privacy</a>
                            </td>
                        </tr>
                        <tr>
                            <td>Google Fonts</td>
                            <td>Caratteri tipografici del sito e dei menu (nessun cookie)</td>
                            <td>
                                <a href="https://policies.google.com/privacy?hl=it" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>
                            </td>
                        </tr>
                        <tr>
                            <td>OpenStreetMap</td>
                            <td>Mappa della zona di consegna (nessun cookie)</td>
                            <td>
                                <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer">osmfoundation.org</a>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>6. Come gestire le preferenze</h2>
            <p>
                Puoi dare o revocare il consenso ai cookie analitici in qualsiasi momento: revocarlo è facile quanto
                darlo. Se rifiuti o chiudi il banner, non te lo riproponiamo prima di 6 mesi, salvo modifiche a questa
                pagina; la scelta resta valida per 12 mesi.
            </p>
            <p>
                <ManageCookiesLink className="inline-flex items-center rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
                    Gestisci preferenze cookie
                </ManageCookiesLink>
            </p>

            <h3>6.1 Dal browser</h3>
            <p>
                Puoi anche bloccare o cancellare i cookie dalle impostazioni del browser. Bloccando quelli tecnici,
                però, accesso, carrello e ordini potrebbero non funzionare.
            </p>
            <ul>
                <li>
                    <a href="https://support.google.com/chrome/answer/95647?hl=it" target="_blank" rel="noopener noreferrer">Google Chrome</a>
                </li>
                <li>
                    <a href="https://support.mozilla.org/it/kb/Gestione%20dei%20cookie" target="_blank" rel="noopener noreferrer">Mozilla Firefox</a>
                </li>
                <li>
                    <a href="https://support.apple.com/it-it/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer">Apple Safari</a>
                </li>
                <li>
                    <a href="https://support.microsoft.com/it-it/microsoft-edge/eliminare-i-cookie-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer">Microsoft Edge</a>
                </li>
            </ul>

            <h2>7. Titolare del trattamento</h2>
            <p>
                Il Titolare è <strong>Boukhama Fatima</strong> (nome commerciale <strong>AxiomGroup</strong>),
                Via Fabio Filzi, 37 — 25128 Brescia (BS), C.F. BKHFTM99P65F258O, P.IVA 04717560983, email{' '}
                <a href="mailto:commerciale@axiomgroup.it">commerciale@axiomgroup.it</a>. Tutti i dettagli su
                trattamenti, diritti e fornitori sono nell'<Link to="/privacy">informativa sulla privacy</Link>.
            </p>

            <h2>8. Modifiche</h2>
            <p>
                Possiamo aggiornare questa pagina. Se aggiungiamo cookie che richiedono il consenso, il banner si
                ripresenta per chiederti di nuovo cosa preferisci.
            </p>
        </LegalLayout>
    );
};

// ---------- English (translation; the Italian version prevails) ----------

const CookieEn: React.FC = () => {
    const gaSuffix = GA_MEASUREMENT_ID.replace(/^G-/, '');
    return (
        <LegalLayout title="Cookie policy" lastUpdated={LAST_UPDATED_EN}>
            <p>
                <em>
                    This is a translation provided for convenience; in case of discrepancy, the Italian version prevails
                    (<Link to="/cookie-policy">Italian version</Link>).
                </em>
            </p>
            <p>
                This page describes the cookies and similar technologies used by <strong>DineUp</strong>: the website
                dineup.axiomgroup.it, the menus and websites of the venues that use DineUp, and the dashboard. It has
                been drawn up in accordance with Article 122 of the Italian Privacy Code and the Cookie Guidelines of
                the Italian Data Protection Authority (Garante per la protezione dei dati personali) of 10 June 2021.
            </p>

            <h2>1. What cookies are</h2>
            <p>
                Cookies are small text files that the website saves on your device and reads again on subsequent
                visits. The browser's local storage and session storage, which we use for some features, are subject
                to the same rules: on this page we refer to all of them as "cookies".
            </p>

            <h2>2. In brief</h2>
            <ul>
                <li><strong>Technical cookies</strong> are needed for the service to work and are always active.</li>
                <li>
                    <strong>Analytics cookies</strong> (Google Analytics) are activated <strong>only if you accept them</strong>.
                    Before you make your choice, no data is sent to Google Analytics.
                </li>
                <li>We do not use profiling or marketing cookies.</li>
                <li>
                    You can change your mind at any time via «Manage cookies», at the bottom of the pages or below.
                    Closing the banner with the X is equivalent to refusing.
                </li>
            </ul>

            <h2>3. Technical cookies (always active)</h2>
            <p>They do not require consent (Article 122(1) of the Italian Privacy Code).</p>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Purpose</th>
                            <th>Duration</th>
                            <th>Type</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>rf_token</td>
                            <td>Keeps you signed in to the dashboard and account</td>
                            <td>Until the sign-in expires (usually 24 hours)</td>
                            <td>Cookie, first-party</td>
                        </tr>
                        <tr>
                            <td>rf_key</td>
                            <td>Confirmation of the email address after registration</td>
                            <td>Until confirmation</td>
                            <td>Cookie, first-party</td>
                        </tr>
                        <tr>
                            <td>cart_*</td>
                            <td>Order cart from the venue's menu</td>
                            <td>1 day</td>
                            <td>Cookie, first-party</td>
                        </tr>
                        <tr>
                            <td>rf_table_session, rf_client_session, rf_table_id, rf_cart_cleared_comands</td>
                            <td>Link to the table and to the table's shared order</td>
                            <td>Until the table is closed</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>rf_channel_*, rf_delivery_draft_*, rf_delivery_addr_*, rf_phone_tokens</td>
                            <td>Takeaway and delivery: chosen mode, data of the order being filled in, number already verified</td>
                            <td>Until deleted (the number verification has an expiry set by the server)</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>menuLang:*</td>
                            <td>Language chosen for the menu</td>
                            <td>Until deleted</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>dm_stripe_pk_*, dm_sumup_checkout_*</td>
                            <td>Completion of the online payment in progress</td>
                            <td>Until the tab is closed</td>
                            <td>Session storage</td>
                        </tr>
                        <tr>
                            <td>superadmin_session, impersonation, rf_stale_reload_at, rf_venue_host_*</td>
                            <td>Support by our staff, app updates, recognition of the venue's website</td>
                            <td>Until the tab is closed</td>
                            <td>Session storage</td>
                        </tr>
                        <tr>
                            <td>tabletPrintHintShown</td>
                            <td>Remembers that the tip about printing from a tablet has already been shown</td>
                            <td>Until deleted</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>cookieConsent</td>
                            <td>Remembers your cookie choice</td>
                            <td>12 months</td>
                            <td>Local storage</td>
                        </tr>
                        <tr>
                            <td>_GRECAPTCHA</td>
                            <td>Google reCAPTCHA: protection of sign-in and registration against bots and abuse (only on those pages)</td>
                            <td>6 months</td>
                            <td>Cookie, third-party (Google)</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>4. Analytics cookies (only with your consent)</h2>
            <p>
                We use <strong>Google Analytics 4</strong> (Google Ireland Limited) to find out, in aggregate form, how
                many people visit the pages and how they use them, so that we can improve the service. We have
                configured it as follows:
            </p>
            <ul>
                <li>it is activated only after consent and stops, deleting its cookies, if you withdraw consent;</li>
                <li>Google Signals and ad personalisation are disabled;</li>
                <li>
                    page addresses are sent without parameters and without the codes contained in invitation and
                    confirmation links;
                </li>
                <li>Google Analytics 4 does not log or store IP addresses;</li>
                <li>user-level data is deleted after 14 months.</li>
            </ul>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Purpose</th>
                            <th>Duration</th>
                            <th>Type</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>_ga</td>
                            <td>Distinguishes visitors anonymously</td>
                            <td>2 years</td>
                            <td>Cookie, Google Analytics</td>
                        </tr>
                        <tr>
                            <td>_ga_{gaSuffix}</td>
                            <td>Maintains the state of the browsing session</td>
                            <td>2 years</td>
                            <td>Cookie, Google Analytics</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                With the same consent, our error monitoring system (Sentry) also records loading times and, for
                sessions with errors and for a small share of the others, a replay of the browsing session with all
                texts, fields and images masked. Without consent, Sentry receives only error reports, without the IP
                address, on the basis of the legitimate interest in the security and operation of the service.
            </p>
            <p>
                Google's privacy notice:{' '}
                <a href="https://policies.google.com/privacy?hl=en" target="_blank" rel="noopener noreferrer">
                    policies.google.com/privacy
                </a>
                . You can also use the{' '}
                <a href="https://tools.google.com/dlpage/gaoptout?hl=en" target="_blank" rel="noopener noreferrer">
                    Google browser add-on to opt out of Analytics
                </a>
                .
            </p>

            <h2>5. Other third-party services</h2>
            <p>
                These services are loaded only where needed. They receive your IP address from your browser, as does
                every website you visit, but we do not use them to profile you.
            </p>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Service</th>
                            <th>Where and why</th>
                            <th>Privacy notice</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Stripe</td>
                            <td>Payment pages of venues that use Stripe: payment processing and fraud prevention</td>
                            <td>
                                <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">stripe.com/privacy</a>
                            </td>
                        </tr>
                        <tr>
                            <td>SumUp</td>
                            <td>Payment pages of venues that use SumUp</td>
                            <td>
                                <a href="https://www.sumup.com/en-gb/privacy/" target="_blank" rel="noopener noreferrer">sumup.com/privacy</a>
                            </td>
                        </tr>
                        <tr>
                            <td>Google Fonts</td>
                            <td>Typefaces of the website and menus (no cookies)</td>
                            <td>
                                <a href="https://policies.google.com/privacy?hl=en" target="_blank" rel="noopener noreferrer">policies.google.com/privacy</a>
                            </td>
                        </tr>
                        <tr>
                            <td>OpenStreetMap</td>
                            <td>Map of the delivery area (no cookies)</td>
                            <td>
                                <a href="https://osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noopener noreferrer">osmfoundation.org</a>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>6. How to manage your preferences</h2>
            <p>
                You can give or withdraw consent to analytics cookies at any time: withdrawing it is as easy as giving
                it. If you refuse or close the banner, we will not show it to you again for 6 months, unless this page
                is changed; your choice remains valid for 12 months.
            </p>
            <p>
                <ManageCookiesLink className="inline-flex items-center rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
                    Manage cookie preferences
                </ManageCookiesLink>
            </p>

            <h3>6.1 From your browser</h3>
            <p>
                You can also block or delete cookies from your browser settings. If you block technical cookies,
                however, sign-in, cart and orders may not work.
            </p>
            <ul>
                <li>
                    <a href="https://support.google.com/chrome/answer/95647?hl=en" target="_blank" rel="noopener noreferrer">Google Chrome</a>
                </li>
                <li>
                    <a href="https://support.mozilla.org/en-US/kb/clear-cookies-and-site-data-firefox" target="_blank" rel="noopener noreferrer">Mozilla Firefox</a>
                </li>
                <li>
                    <a href="https://support.apple.com/en-gb/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer">Apple Safari</a>
                </li>
                <li>
                    <a href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer">Microsoft Edge</a>
                </li>
            </ul>

            <h2>7. Data controller</h2>
            <p>
                The data controller is <strong>Boukhama Fatima</strong> (trading as <strong>AxiomGroup</strong>),
                Via Fabio Filzi, 37 — 25128 Brescia (BS), Italy, tax code (C.F.) BKHFTM99P65F258O, VAT number (P.IVA)
                04717560983, email <a href="mailto:commerciale@axiomgroup.it">commerciale@axiomgroup.it</a>. Full
                details on processing, rights and providers are available in the{' '}
                <Link to="/en/privacy">privacy policy</Link>.
            </p>

            <h2>8. Changes</h2>
            <p>
                We may update this page. If we add cookies that require consent, the banner will appear again to ask
                you what you prefer.
            </p>
        </LegalLayout>
    );
};

const CookiePolicyPage: React.FC = () => (useLang() === 'en' ? <CookieEn /> : <CookieIt />);

export default CookiePolicyPage;
