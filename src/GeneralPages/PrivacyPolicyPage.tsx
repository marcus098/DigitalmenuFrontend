import React from 'react';
import { Link } from 'react-router';
import LegalLayout from './LegalLayout';

// Informativa ex artt. 13 e 14 GDPR. Va tenuta allineata ai servizi davvero usati dal codice
// (fornitori, cookie, conservazione): quando se ne aggiunge uno, aggiornare la tabella dei destinatari
// e, se tocca i cookie, anche CookiePolicyPage e CONSENT_VERSION.
// Consigliata comunque una revisione da parte di un legale.

const LAST_UPDATED = '8 dicembre 2026';

const PrivacyPolicyPage: React.FC = () => {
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

export default PrivacyPolicyPage;
