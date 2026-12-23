import React from 'react';
import { Link } from 'react-router';
import LegalLayout from './LegalLayout';
import { useLang } from '../Landing/lang';

// Informativa ex artt. 13 e 14 GDPR. Va tenuta allineata ai servizi davvero usati dal codice
// (fornitori, cookie, conservazione): quando se ne aggiunge uno, aggiornare la tabella dei destinatari
// e, se tocca i cookie, anche CookiePolicyPage e CONSENT_VERSION.
// Consigliata comunque una revisione da parte di un legale.

const LAST_UPDATED = '8 dicembre 2026';
const LAST_UPDATED_EN = '8 December 2026';

// ---------- Italiano (versione che fa fede) ----------

const PrivacyIt: React.FC = () => {
    return (
        <LegalLayout title="Informativa sulla privacy" lastUpdated={LAST_UPDATED}>
            <p>
                Questa informativa spiega come trattiamo i dati personali di chi usa <strong>DineUp</strong>{' '}
                (il "Servizio"): il sito dineup.axiomgroup.it, i siti e i menu digitali dei locali che usano DineUp,
                la dashboard e l'app DineUp Sala. È resa ai sensi degli artt. 13 e 14 del Regolamento (UE) 2016/679
                ("GDPR") e del D.Lgs. 196/2003 come modificato dal D.Lgs. 101/2018 ("Codice Privacy").
            </p>

            <h2>1. Chi tratta i dati</h2>
            <h3>1.1 Titolare del trattamento</h3>
            <p>
                Il Titolare è <strong>Boukhama Fatima</strong>, titolare dell'impresa individuale con nome commerciale{' '}
                <strong>AxiomGroup</strong>, Via Fabio Filzi, 37 — 25128 Brescia (BS), C.F. BKHFTM99P65F258O,
                P.IVA 04717560983, email{' '}
                <a href="mailto:commerciale@axiomgroup.it">commerciale@axiomgroup.it</a>.
            </p>
            <p>
                AxiomGroup è Titolare per i dati di chi visita il nostro sito, di chi ci contatta, dei titolari dei
                locali e del loro personale (account, abbonamento, assistenza, sicurezza) e per le statistiche di
                utilizzo raccolte con il consenso.
            </p>
            <h3>1.2 I dati dei clienti dei locali</h3>
            <p>
                Quando ordini, prenoti, chiedi una consegna o usi una tessera fedeltà presso un locale tramite DineUp,
                il Titolare dei tuoi dati è <strong>il locale</strong>. AxiomGroup li tratta solo per suo conto, come
                Responsabile del trattamento ai sensi dell'art. 28 GDPR, per fornirgli il Servizio. Per esercitare
                i tuoi diritti su questi dati rivolgiti prima di tutto al locale; se scrivi a noi, inoltreremo la
                richiesta al locale.
            </p>
            <p>
                Non è stato nominato un Responsabile della protezione dei dati (RPD/DPO), perché il trattamento non
                rientra nei casi dell'art. 37 GDPR.
            </p>

            <h2>2. Quali dati trattiamo</h2>
            <ul>
                <li>
                    <strong>Account di titolari e personale</strong> (titolari, camerieri, rider, amministratori):
                    nome, cognome, email, telefono, password (salvata solo in forma cifrata con hash), ruolo, locale di
                    appartenenza; se accedi con SSO, l'identificativo del tuo account Axiom e le sessioni attive.
                </li>
                <li>
                    <strong>Dati del locale</strong>: ragione sociale, indirizzo, orari, menu, foto dei piatti, tavoli,
                    impostazioni, documenti e dati di fatturazione dell'abbonamento.
                </li>
                <li>
                    <strong>Dati dei clienti dei locali</strong> (trattati per conto del locale): ordini e note,
                    tavolo, nome e numero di telefono per asporto e consegna, indirizzo di consegna, prenotazioni,
                    tessera fedeltà (punti e visite), lingua scelta, eventuali indicazioni su allergeni.
                </li>
                <li>
                    <strong>Pagamenti</strong>: avvengono sull'account Stripe o SumUp del locale. Non incassiamo
                    pagamenti e non vediamo né salviamo i dati delle carte; riceviamo solo l'esito e l'importo.
                </li>
                <li>
                    <strong>Richieste di contatto</strong>: nome, email, telefono, nome del locale e messaggio che ci
                    invii dal modulo del sito.
                </li>
                <li>
                    <strong>Dati tecnici</strong>: indirizzo IP, tipo di browser e dispositivo, registri (log) di
                    accesso e di errore, token per le notifiche push dell'app.
                </li>
                <li>
                    <strong>Statistiche di utilizzo</strong>: solo se accetti i cookie analitici (vedi la{' '}
                    <Link to="/cookie-policy">cookie policy</Link>).
                </li>
            </ul>
            <p>
                Non chiediamo categorie particolari di dati (art. 9 GDPR). Le indicazioni su allergie o intolleranze
                che scegli di scrivere in un ordine servono solo al locale per prepararlo.
            </p>

            <h2>3. Perché li trattiamo, su quale base e per quanto tempo</h2>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Finalità</th>
                            <th>Base giuridica</th>
                            <th>Conservazione</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Creare e gestire gli account, fornire dashboard, app e menu digitale al locale</td>
                            <td>Esecuzione del contratto (art. 6.1.b)</td>
                            <td>Per tutta la durata dell'account; poi cancellati o anonimizzati, salvo quanto serve per obblighi di legge</td>
                        </tr>
                        <tr>
                            <td>Ordini, prenotazioni, consegne e tessere fedeltà dei clienti, per conto del locale</td>
                            <td>Istruzioni del locale (art. 28); per il locale, esecuzione del contratto con il cliente</td>
                            <td>Per il tempo stabilito dal locale e comunque non oltre la durata del suo contratto con noi</td>
                        </tr>
                        <tr>
                            <td>Verifica del numero di telefono per asporto e consegna (codice via SMS)</td>
                            <td>Esecuzione del contratto e prevenzione degli ordini falsi (art. 6.1.b e 6.1.f)</td>
                            <td>Il tempo della verifica; il numero resta legato all'ordine</td>
                        </tr>
                        <tr>
                            <td>Fatturazione e adempimenti fiscali dell'abbonamento</td>
                            <td>Obbligo di legge (art. 6.1.c)</td>
                            <td>10 anni (art. 2220 c.c.)</td>
                        </tr>
                        <tr>
                            <td>Risposta alle richieste di contatto e di assistenza</td>
                            <td>Misure precontrattuali o contratto (art. 6.1.b)</td>
                            <td>Fino a 24 mesi dall'ultimo contatto, se non diventi cliente</td>
                        </tr>
                        <tr>
                            <td>Sicurezza del Servizio: protezione degli accessi (reCAPTCHA, doppia autenticazione), log, prevenzione degli abusi, monitoraggio degli errori</td>
                            <td>Legittimo interesse (art. 6.1.f)</td>
                            <td>Log: 12 mesi. Segnalazioni di errore: al massimo 90 giorni</td>
                        </tr>
                        <tr>
                            <td>Email di servizio (conferma account, recupero password, inviti, avvisi)</td>
                            <td>Esecuzione del contratto (art. 6.1.b)</td>
                            <td>Come l'account</td>
                        </tr>
                        <tr>
                            <td>Statistiche di utilizzo del sito (Google Analytics) e registrazione delle prestazioni</td>
                            <td>Consenso (art. 6.1.a), revocabile in ogni momento</td>
                            <td>Dati per utente: 14 mesi in Google Analytics (poi restano solo i totali aggregati). La scelta sui cookie vale 12 mesi</td>
                        </tr>
                        <tr>
                            <td>Comunicazioni commerciali sui nostri servizi</td>
                            <td>Consenso (art. 6.1.a) o, per chi è già cliente, art. 130.4 Codice Privacy (servizi analoghi, con diritto di opporsi in ogni momento)</td>
                            <td>Fino alla revoca o all'opposizione</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                Le funzioni di intelligenza artificiale di DineUp (AxiomAI: traduzioni del menu, testi del sito,
                suggerimenti) usano modelli eseguiti su server gestiti da noi: i contenuti non vengono inviati a
                fornitori esterni di intelligenza artificiale e non vengono usati per addestrare modelli.
                Non prendiamo decisioni basate unicamente su trattamenti automatizzati che producano effetti
                giuridici o analogamente significativi (art. 22 GDPR).
            </p>

            <h2>4. A chi comunichiamo i dati</h2>
            <p>
                I dati sono trattati da AxiomGroup e dalle persone autorizzate che lavorano con noi. Ci appoggiamo
                inoltre ai fornitori seguenti, nominati Responsabili del trattamento (art. 28 GDPR) o, per i
                pagamenti, Titolari autonomi nei confronti del locale:
            </p>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Fornitore</th>
                            <th>Per cosa</th>
                            <th>Dove / garanzie</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Contabo GmbH</td>
                            <td>Server (VPS) su cui girano applicazione e database</td>
                            <td>Germania (UE)</td>
                        </tr>
                        <tr>
                            <td>Backblaze, Inc.</td>
                            <td>Archiviazione delle immagini (foto dei piatti, loghi)</td>
                            <td>USA — EU-US Data Privacy Framework e Clausole Contrattuali Standard</td>
                        </tr>
                        <tr>
                            <td>Zoho Corporation B.V.</td>
                            <td>Invio delle email di servizio</td>
                            <td>Unione Europea (Paesi Bassi)</td>
                        </tr>
                        <tr>
                            <td>Google Ireland Limited</td>
                            <td>reCAPTCHA (protezione di accesso e registrazione), Google Fonts, Google Analytics (solo con consenso)</td>
                            <td>Irlanda (UE); possibile trasferimento negli USA — Data Privacy Framework e Clausole Contrattuali Standard</td>
                        </tr>
                        <tr>
                            <td>Functional Software, Inc. (Sentry)</td>
                            <td>Monitoraggio degli errori dell'applicazione</td>
                            <td>USA — Data Privacy Framework e Clausole Contrattuali Standard</td>
                        </tr>
                        <tr>
                            <td>Prelude Software SAS</td>
                            <td>Invio del codice di verifica del telefono (SMS o WhatsApp) per asporto e consegna</td>
                            <td>Francia (UE)</td>
                        </tr>
                        <tr>
                            <td>OpenStreetMap Foundation</td>
                            <td>Mappe e ricerca degli indirizzi di consegna (Nominatim)</td>
                            <td>Regno Unito — decisione di adeguatezza della Commissione europea</td>
                        </tr>
                        <tr>
                            <td>650 Industries, Inc. (Expo), Google (Firebase Cloud Messaging) e Apple</td>
                            <td>Notifiche push dell'app DineUp Sala</td>
                            <td>USA — Data Privacy Framework e Clausole Contrattuali Standard</td>
                        </tr>
                        <tr>
                            <td>Twilio Inc.</td>
                            <td>Promemoria SMS delle prenotazioni, solo se attivati</td>
                            <td>USA — Data Privacy Framework e Clausole Contrattuali Standard</td>
                        </tr>
                        <tr>
                            <td>Stripe Payments Europe, Ltd. / SumUp</td>
                            <td>Pagamenti online, sull'account del locale che li ha attivati (Titolari autonomi)</td>
                            <td>Irlanda (UE) / UE — vedi le rispettive informative</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                I dati possono essere comunicati alle autorità quando la legge lo impone. Non vendiamo i dati
                personali e non li cediamo a terzi per loro finalità di marketing.
            </p>

            <h2>5. Trasferimenti fuori dall'Unione Europea</h2>
            <p>
                Alcuni fornitori hanno sede negli Stati Uniti. I trasferimenti avvengono sulla base della decisione
                di adeguatezza relativa all'EU-US Data Privacy Framework, per i fornitori aderenti, e/o delle Clausole
                Contrattuali Standard approvate dalla Commissione europea (Decisione 2021/914). Puoi chiederne copia
                scrivendoci.
            </p>

            <h2>6. I tuoi diritti</h2>
            <p>In ogni momento puoi esercitare i diritti previsti dagli artt. 15-22 GDPR:</p>
            <ul>
                <li>accesso ai dati (art. 15);</li>
                <li>rettifica (art. 16);</li>
                <li>cancellazione (art. 17);</li>
                <li>limitazione del trattamento (art. 18);</li>
                <li>portabilità (art. 20);</li>
                <li>opposizione al trattamento basato sul legittimo interesse e al marketing (art. 21);</li>
                <li>revoca del consenso, senza effetto sui trattamenti già svolti (art. 7.3). Per i cookie analitici basta «Gestisci cookie» in fondo alle pagine.</li>
            </ul>
            <p>
                Scrivi a <a href="mailto:commerciale@axiomgroup.it">commerciale@axiomgroup.it</a>: rispondiamo entro
                30 giorni. Puoi cancellare il tuo account anche da solo dalla pagina{' '}
                <Link to="/elimina-account">Elimina account</Link>.
            </p>
            <p>
                Hai inoltre il diritto di proporre reclamo al{' '}
                <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">
                    Garante per la protezione dei dati personali
                </a>{' '}
                (Piazza Venezia 11, 00187 Roma).
            </p>

            <h2>7. Obbligo di fornire i dati</h2>
            <p>
                I dati necessari per creare l'account, ordinare o prenotare sono indispensabili: senza, il Servizio
                non può funzionare. Il consenso ai cookie analitici e alle comunicazioni commerciali è facoltativo e
                rifiutarlo non ha conseguenze sull'uso del Servizio.
            </p>

            <h2>8. Minori</h2>
            <p>
                Gli account di titolari e personale sono riservati a maggiorenni. Il Servizio non è rivolto in modo
                specifico ai minori di 14 anni.
            </p>

            <h2>9. Sicurezza</h2>
            <p>
                Usiamo connessioni cifrate (HTTPS), password salvate con hash, chiavi di pagamento dei locali cifrate,
                accessi distinti per ruolo, doppia autenticazione obbligatoria per titolari e amministratori che
                accedono con SSO e copie di backup.
            </p>

            <h2>10. Modifiche</h2>
            <p>
                Possiamo aggiornare questa informativa. La versione in vigore è sempre su questa pagina, con la data
                dell'ultimo aggiornamento; delle modifiche importanti diamo avviso agli utenti registrati.
            </p>
        </LegalLayout>
    );
};

// ---------- English (translation; the Italian version prevails) ----------

const PrivacyEn: React.FC = () => {
    return (
        <LegalLayout title="Privacy policy" lastUpdated={LAST_UPDATED_EN}>
            <p>
                <em>
                    This is a translation provided for convenience; in case of discrepancy, the Italian version prevails
                    (<Link to="/privacy">Italian version</Link>).
                </em>
            </p>
            <p>
                This notice explains how we process the personal data of those who use <strong>DineUp</strong>{' '}
                (the "Service"): the website dineup.axiomgroup.it, the websites and digital menus of the venues that use
                DineUp, the dashboard and the DineUp Sala app. It is provided pursuant to Articles 13 and 14 of
                Regulation (EU) 2016/679 ("GDPR") and Italian Legislative Decree 196/2003 as amended by Legislative
                Decree 101/2018 ("Italian Privacy Code").
            </p>

            <h2>1. Who processes the data</h2>
            <h3>1.1 Data controller</h3>
            <p>
                The data controller is <strong>Boukhama Fatima</strong>, owner of the sole proprietorship trading as{' '}
                <strong>AxiomGroup</strong>, Via Fabio Filzi, 37 — 25128 Brescia (BS), Italy, tax code (C.F.)
                BKHFTM99P65F258O, VAT number (P.IVA) 04717560983, email{' '}
                <a href="mailto:commerciale@axiomgroup.it">commerciale@axiomgroup.it</a>.
            </p>
            <p>
                AxiomGroup is the controller for the data of those who visit our website, of those who contact us, of
                venue owners and their staff (account, subscription, support, security) and for the usage statistics
                collected with consent.
            </p>
            <h3>1.2 Data of the venues' customers</h3>
            <p>
                When you order, book, request a delivery or use a loyalty card at a venue through DineUp, the controller
                of your data is <strong>the venue</strong>. AxiomGroup processes such data only on the venue's behalf,
                as a data processor pursuant to Article 28 GDPR, in order to provide the Service to it. To exercise
                your rights over such data, please contact the venue first; if you write to us, we will forward the
                request to the venue.
            </p>
            <p>
                No Data Protection Officer (DPO) has been appointed, as the processing does not fall within the cases
                set out in Article 37 GDPR.
            </p>

            <h2>2. What data we process</h2>
            <ul>
                <li>
                    <strong>Owner and staff accounts</strong> (owners, waiters, riders, administrators): first name,
                    last name, email, telephone number, password (stored only in encrypted form as a hash), role, venue
                    of affiliation; if you sign in with SSO, the identifier of your Axiom account and your active
                    sessions.
                </li>
                <li>
                    <strong>Venue data</strong>: company name, address, opening hours, menu, photos of dishes, tables,
                    settings, documents and subscription billing data.
                </li>
                <li>
                    <strong>Data of the venues' customers</strong> (processed on behalf of the venue): orders and notes,
                    table, name and telephone number for takeaway and delivery, delivery address, bookings, loyalty card
                    (points and visits), chosen language, any indications about allergens.
                </li>
                <li>
                    <strong>Payments</strong>: these take place on the venue's Stripe or SumUp account. We do not
                    collect payments and we neither see nor store card data; we only receive the outcome and the amount.
                </li>
                <li>
                    <strong>Contact requests</strong>: name, email, telephone number, venue name and the message you
                    send us through the website form.
                </li>
                <li>
                    <strong>Technical data</strong>: IP address, browser and device type, access and error logs, tokens
                    for the app's push notifications.
                </li>
                <li>
                    <strong>Usage statistics</strong>: only if you accept analytics cookies (see the{' '}
                    <Link to="/en/cookie-policy">cookie policy</Link>).
                </li>
            </ul>
            <p>
                We do not request special categories of data (Article 9 GDPR). Any indications about allergies or
                intolerances that you choose to write in an order serve only to allow the venue to prepare it.
            </p>

            <h2>3. Why we process the data, on what legal basis and for how long</h2>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Purpose</th>
                            <th>Legal basis</th>
                            <th>Retention</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Creating and managing accounts, providing the dashboard, app and digital menu to the venue</td>
                            <td>Performance of a contract (Art. 6(1)(b))</td>
                            <td>For the entire lifetime of the account; thereafter deleted or anonymised, except as required to comply with legal obligations</td>
                        </tr>
                        <tr>
                            <td>Customers' orders, bookings, deliveries and loyalty cards, on behalf of the venue</td>
                            <td>The venue's instructions (Art. 28); for the venue, performance of the contract with the customer</td>
                            <td>For the period set by the venue and in any case no longer than the term of its contract with us</td>
                        </tr>
                        <tr>
                            <td>Verification of the telephone number for takeaway and delivery (code via SMS)</td>
                            <td>Performance of a contract and prevention of fake orders (Art. 6(1)(b) and 6(1)(f))</td>
                            <td>The duration of the verification; the number remains linked to the order</td>
                        </tr>
                        <tr>
                            <td>Invoicing and tax compliance relating to the subscription</td>
                            <td>Legal obligation (Art. 6(1)(c))</td>
                            <td>10 years (Article 2220 of the Italian Civil Code)</td>
                        </tr>
                        <tr>
                            <td>Responding to contact and support requests</td>
                            <td>Pre-contractual measures or contract (Art. 6(1)(b))</td>
                            <td>Up to 24 months from the last contact, if you do not become a customer</td>
                        </tr>
                        <tr>
                            <td>Security of the Service: access protection (reCAPTCHA, two-factor authentication), logs, abuse prevention, error monitoring</td>
                            <td>Legitimate interest (Art. 6(1)(f))</td>
                            <td>Logs: 12 months. Error reports: no more than 90 days</td>
                        </tr>
                        <tr>
                            <td>Service emails (account confirmation, password recovery, invitations, notices)</td>
                            <td>Performance of a contract (Art. 6(1)(b))</td>
                            <td>Same as the account</td>
                        </tr>
                        <tr>
                            <td>Website usage statistics (Google Analytics) and performance recording</td>
                            <td>Consent (Art. 6(1)(a)), which may be withdrawn at any time</td>
                            <td>User-level data: 14 months in Google Analytics (after which only aggregate totals remain). The cookie choice is valid for 12 months</td>
                        </tr>
                        <tr>
                            <td>Marketing communications about our services</td>
                            <td>Consent (Art. 6(1)(a)) or, for existing customers, Article 130(4) of the Italian Privacy Code (similar services, with the right to object at any time)</td>
                            <td>Until consent is withdrawn or an objection is made</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                DineUp's artificial intelligence features (AxiomAI: menu translations, website texts, suggestions) use
                models run on servers managed by us: the content is not sent to external artificial intelligence
                providers and is not used to train models. We do not make decisions based solely on automated
                processing that produce legal effects or similarly significant effects (Article 22 GDPR).
            </p>

            <h2>4. To whom we disclose the data</h2>
            <p>
                The data are processed by AxiomGroup and by the authorised persons who work with us. We also rely on
                the following providers, appointed as data processors (Article 28 GDPR) or, for payments, acting as
                independent controllers vis-à-vis the venue:
            </p>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Provider</th>
                            <th>Purpose</th>
                            <th>Location / safeguards</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Contabo GmbH</td>
                            <td>Servers (VPS) on which the application and database run</td>
                            <td>Germany (EU)</td>
                        </tr>
                        <tr>
                            <td>Backblaze, Inc.</td>
                            <td>Image storage (photos of dishes, logos)</td>
                            <td>USA — EU-US Data Privacy Framework and Standard Contractual Clauses</td>
                        </tr>
                        <tr>
                            <td>Zoho Corporation B.V.</td>
                            <td>Sending of service emails</td>
                            <td>European Union (Netherlands)</td>
                        </tr>
                        <tr>
                            <td>Google Ireland Limited</td>
                            <td>reCAPTCHA (protection of sign-in and registration), Google Fonts, Google Analytics (only with consent)</td>
                            <td>Ireland (EU); possible transfer to the USA — Data Privacy Framework and Standard Contractual Clauses</td>
                        </tr>
                        <tr>
                            <td>Functional Software, Inc. (Sentry)</td>
                            <td>Application error monitoring</td>
                            <td>USA — Data Privacy Framework and Standard Contractual Clauses</td>
                        </tr>
                        <tr>
                            <td>Prelude Software SAS</td>
                            <td>Sending of the telephone verification code (SMS or WhatsApp) for takeaway and delivery</td>
                            <td>France (EU)</td>
                        </tr>
                        <tr>
                            <td>OpenStreetMap Foundation</td>
                            <td>Maps and delivery address search (Nominatim)</td>
                            <td>United Kingdom — adequacy decision of the European Commission</td>
                        </tr>
                        <tr>
                            <td>650 Industries, Inc. (Expo), Google (Firebase Cloud Messaging) and Apple</td>
                            <td>Push notifications of the DineUp Sala app</td>
                            <td>USA — Data Privacy Framework and Standard Contractual Clauses</td>
                        </tr>
                        <tr>
                            <td>Twilio Inc.</td>
                            <td>SMS booking reminders, only if enabled</td>
                            <td>USA — Data Privacy Framework and Standard Contractual Clauses</td>
                        </tr>
                        <tr>
                            <td>Stripe Payments Europe, Ltd. / SumUp</td>
                            <td>Online payments, on the account of the venue that has enabled them (independent controllers)</td>
                            <td>Ireland (EU) / EU — see their respective privacy notices</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p>
                The data may be disclosed to the authorities where required by law. We do not sell personal data and
                we do not transfer it to third parties for their own marketing purposes.
            </p>

            <h2>5. Transfers outside the European Union</h2>
            <p>
                Some providers are based in the United States. Transfers take place on the basis of the adequacy
                decision relating to the EU-US Data Privacy Framework, for participating providers, and/or of the
                Standard Contractual Clauses approved by the European Commission (Decision 2021/914). You may request a
                copy by writing to us.
            </p>

            <h2>6. Your rights</h2>
            <p>You may at any time exercise the rights provided for by Articles 15-22 GDPR:</p>
            <ul>
                <li>access to the data (Art. 15);</li>
                <li>rectification (Art. 16);</li>
                <li>erasure (Art. 17);</li>
                <li>restriction of processing (Art. 18);</li>
                <li>data portability (Art. 20);</li>
                <li>objection to processing based on legitimate interest and to marketing (Art. 21);</li>
                <li>withdrawal of consent, without affecting processing already carried out (Art. 7(3)). For analytics cookies, simply use «Manage cookies» at the bottom of the pages.</li>
            </ul>
            <p>
                Write to <a href="mailto:commerciale@axiomgroup.it">commerciale@axiomgroup.it</a>: we will reply within
                30 days. You can also delete your account yourself from the{' '}
                <Link to="/elimina-account">Delete account</Link> page.
            </p>
            <p>
                You also have the right to lodge a complaint with the Italian Data Protection Authority (
                <a href="https://www.garanteprivacy.it" target="_blank" rel="noopener noreferrer">
                    Garante per la protezione dei dati personali
                </a>
                , Piazza Venezia 11, 00187 Rome, Italy).
            </p>

            <h2>7. Obligation to provide data</h2>
            <p>
                The data needed to create an account, order or book are essential: without them, the Service cannot
                work. Consent to analytics cookies and to marketing communications is optional, and refusing it has no
                consequences for the use of the Service.
            </p>

            <h2>8. Minors</h2>
            <p>
                Owner and staff accounts are reserved for adults (persons aged 18 or over). The Service is not
                specifically directed at children under the age of 14.
            </p>

            <h2>9. Security</h2>
            <p>
                We use encrypted connections (HTTPS), passwords stored as hashes, encrypted payment keys of the venues,
                role-based access, mandatory two-factor authentication for owners and administrators who sign in with
                SSO, and backup copies.
            </p>

            <h2>10. Changes</h2>
            <p>
                We may update this notice. The version in force is always available on this page, together with the
                date of the last update; we notify registered users of significant changes.
            </p>
        </LegalLayout>
    );
};

const PrivacyPolicyPage: React.FC = () => (useLang() === 'en' ? <PrivacyEn /> : <PrivacyIt />);

export default PrivacyPolicyPage;
