import type { Lang } from './lang';

/**
 * Guide lunghe del sito vetrina (SEO informativo), in italiano e in inglese.
 * I riferimenti normativi sono stati verificati sulle fonti ufficiali elencate in `sources`
 * (dicembre 2026): se cambia la norma, aggiornare testo, `updated` e fonti.
 * Le informazioni sul prodotto vengono solo da seoPages.ts e Pricing.tsx.
 */
export type GuideSection = { h2: string; paras: string[]; list?: string[]; table?: { head: string[]; rows: string[][] } };
export type Guide = {
    slug: string;
    path: string;
    lang: Lang;
    /** <title>: parola chiave in testa, " | DineUp" in coda, entro 62 caratteri. */
    title: string;
    /** Meta description, entro 155 caratteri. */
    description: string;
    h1: string;
    lead: string;
    updated: string;
    readMinutes: number;
    sections: GuideSection[];
    faq: { q: string; a: string }[];
    sources: { label: string; url: string }[];
    product: { text: string; path: string };
};

/* ------------------------------------------------------------------ */
/* Fonti comuni                                                        */
/* ------------------------------------------------------------------ */

const SRC_REG_EURLEX = { label: 'Regolamento (UE) n. 1169/2011 – EUR-Lex', url: 'https://eur-lex.europa.eu/eli/reg/2011/1169/oj' };
const SRC_REG_IT = {
    label: 'Regolamento (UE) n. 1169/2011, testo italiano (Ministero della Salute, Trova Norme)',
    url: 'https://www.trovanorme.salute.gov.it/norme/renderNormsanPdf?anno=0&codLeg=40767&parte=1%20&serie=%20',
};
const SRC_REG_EN_ANNEX = {
    label: 'Regulation (EU) No 1169/2011, Annex II as amended by Delegated Regulation (EU) No 78/2014 (legislation.gov.uk, EU text)',
    url: 'https://www.legislation.gov.uk/eur/2011/1169/annex/II/2020-01-31',
};
const SRC_REG_EN_ART44 = {
    label: 'Regulation (EU) No 1169/2011, Article 44 – national measures for non-prepacked food (legislation.gov.uk, text as adopted by the EU)',
    url: 'https://www.legislation.gov.uk/eur/2011/1169/article/44/adopted',
};
const SRC_DLGS_ART19 = {
    label: 'D.Lgs. 15 dicembre 2017, n. 231, art. 19 – Normattiva',
    url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2017-12-15;231~art19',
};
const SRC_DLGS_ART23 = {
    label: 'D.Lgs. 15 dicembre 2017, n. 231, art. 23 (sanzioni) – Normattiva',
    url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2017-12-15;231~art23',
};
const SRC_NOTA_2015 = {
    label: 'Ministero della Salute, nota del 6 febbraio 2015 sugli allergeni negli alimenti forniti dalle collettività',
    url: 'https://www.trovanorme.salute.gov.it/norme/dettaglioAtto?id=51266',
};
const SRC_EC_ALLERGIES = {
    label: 'European Commission – Food Safety: Allergies',
    url: 'https://food.ec.europa.eu/food-safety/campaign-2026/allergies_en',
};
const SRC_EC_DISTANCE = {
    label: 'European Commission – Food Safety: Distance selling',
    url: 'https://food.ec.europa.eu/food-safety/labelling-and-nutrition/food-information-consumers-legislation/distance-selling_en',
};

/* ------------------------------------------------------------------ */
/* Italiano                                                            */
/* ------------------------------------------------------------------ */

const IT_ALLERGENI: Guide = {
    slug: 'allergeni-menu-ristorante',
    path: '/guide/allergeni-menu-ristorante',
    lang: 'it',
    title: 'Allergeni nel menu del ristorante: guida alle regole | DineUp',
    description:
        'Allergeni nel menu: cosa chiedono il Regolamento UE 1169/2011 e il D.Lgs. 231/2017, i 14 allergeni, ' +
        'le sanzioni e come indicarli nel tuo locale.',
    h1: 'Allergeni nel menu del ristorante: cosa dice il Regolamento UE 1169/2011',
    lead:
        'Chi serve cibo al pubblico deve dire ai clienti quali dei 14 allergeni previsti dalla legge sono presenti nei piatti. ' +
        'In questa guida trovi cosa prevede il Regolamento UE 1169/2011, come l’Italia ha deciso che l’informazione vada data, ' +
        'quali sanzioni si rischiano e un metodo pratico per metterlo in ordine nel tuo locale.',
    updated: '2026-12-23',
    readMinutes: 8,
    sections: [
        {
            h2: 'Chi deve indicare gli allergeni',
            paras: [
                'Il Regolamento (UE) n. 1169/2011 sulla fornitura di informazioni sugli alimenti ai consumatori si applica dal 13 dicembre 2014 e riguarda anche chi non vende cibo confezionato. ' +
                    'Il regolamento parla di «collettività» e la definisce come qualunque struttura, anche un veicolo o un banco fisso o mobile, in cui un’impresa prepara alimenti pronti per il consumo: ' +
                    'il testo cita espressamente ristoranti, mense, scuole, ospedali e servizi di catering (art. 2, par. 2, lett. d).',
                'In pratica sono coinvolti ristoranti, pizzerie, bar, pub, pasticcerie, gelaterie, agriturismi, food truck e catering: se prepari cibo che il cliente mangia o porta via, l’obbligo ti riguarda.',
            ],
        },
        {
            h2: 'Cosa prevede il Regolamento UE 1169/2011',
            paras: [
                'Tra le indicazioni obbligatorie, l’articolo 9, paragrafo 1, lettera c) elenca qualsiasi ingrediente o coadiuvante tecnologico che provoca allergie o intolleranze, elencato nell’Allegato II o derivato da una sostanza dell’Allegato II, ' +
                    'usato nella preparazione di un alimento e ancora presente nel prodotto finito, anche in forma alterata. Conta quindi anche ciò che non si vede: il burro nella salsa, la farina usata per addensare, la frutta a guscio nel pesto.',
                'Per gli alimenti non preimballati, cioè proprio i piatti serviti al tavolo o al banco, l’articolo 44 stabilisce che l’indicazione degli allergeni è sempre obbligatoria, ' +
                    'mentre le altre informazioni lo sono solo se lo Stato membro lo decide. Lo stesso articolo lascia agli Stati membri la scelta dei mezzi con cui l’informazione va resa disponibile e della sua forma di presentazione. ' +
                    'Per questo, oltre al regolamento europeo, bisogna guardare alle regole italiane.',
                'Un dettaglio utile per chi usa le icone: il regolamento prevede che le indicazioni obbligatorie siano espresse con parole e numeri e che pittogrammi e simboli possano essere aggiunti (art. 9, par. 2). ' +
                    'Le icone degli allergeni sono comode, ma conviene sempre affiancarle al nome dell’allergene o a una legenda scritta.',
            ],
        },
        {
            h2: 'I 14 allergeni dell’Allegato II',
            paras: [
                'L’Allegato II del regolamento elenca le sostanze o i prodotti che provocano allergie o intolleranze. ' +
                    'La voce sui cereali è stata riformulata dal Regolamento delegato (UE) n. 78/2014, che cita il farro e il grano khorasan come tipi di grano. ' +
                    'Alcune voci hanno eccezioni puntuali (per esempio certi sciroppi di glucosio o l’olio di soia completamente raffinato): per i casi dubbi fa fede il testo ufficiale.',
            ],
            table: {
                head: ['#', 'Allergene', 'Dove si trova spesso in cucina'],
                rows: [
                    ['1', 'Cereali contenenti glutine: grano (come farro e grano khorasan), segale, orzo, avena o i loro ceppi ibridati e prodotti derivati', 'Pane, pasta, impasti, pangrattato, infarinature, birra, salse addensate'],
                    ['2', 'Crostacei e prodotti a base di crostacei', 'Gamberi, scampi, astici, fumetti e bisque'],
                    ['3', 'Uova e prodotti a base di uova', 'Pasta fresca all’uovo, maionese, impanature, dolci'],
                    ['4', 'Pesce e prodotti a base di pesce', 'Acciughe nelle salse, colatura, fondi di pesce'],
                    ['5', 'Arachidi e prodotti a base di arachidi', 'Burro e granella di arachidi, alcuni oli e snack'],
                    ['6', 'Soia e prodotti a base di soia', 'Salsa di soia, tofu, lecitina, alcuni preparati industriali'],
                    ['7', 'Latte e prodotti a base di latte (incluso lattosio)', 'Formaggi, burro, panna, mozzarella, gelati'],
                    ['8', 'Frutta a guscio: mandorle, nocciole, noci, anacardi, noci di pecan, noci del Brasile, pistacchi, noci macadamia', 'Pesto, granelle, creme spalmabili, dolci, cocktail'],
                    ['9', 'Sedano e prodotti a base di sedano', 'Soffritto, brodi, ragù, insalate'],
                    ['10', 'Senape e prodotti a base di senape', 'Salse, condimenti, marinature'],
                    ['11', 'Semi di sesamo e prodotti a base di semi di sesamo', 'Pane e grissini, tahina, panature'],
                    ['12', 'Anidride solforosa e solfiti in concentrazioni superiori a 10 mg/kg o 10 mg/litro (espressi come SO2 totale)', 'Vino, alcuni aceti, frutta secca, crostacei trattati'],
                    ['13', 'Lupini e prodotti a base di lupini', 'Farina di lupini in alcuni impasti e prodotti senza glutine'],
                    ['14', 'Molluschi e prodotti a base di molluschi', 'Cozze, vongole, calamari, polpo, seppie'],
                ],
            },
        },
        {
            h2: 'Le regole italiane: il D.Lgs. 231/2017',
            paras: [
                'In Italia le modalità sono fissate dal Decreto legislativo 15 dicembre 2017, n. 231, che disciplina anche le sanzioni. ' +
                    'Per gli alimenti serviti dalle collettività, l’articolo 19, comma 8, rende obbligatoria l’indicazione degli allergeni dell’Allegato II, ' +
                    'da fornire in modo riconducibile a ciascun alimento e prima che venga servito al cliente.',
                'Il decreto indica dove riportarla: su menù, registro, apposito cartello o altro sistema equivalente, anche digitale, da tenere bene in vista. ' +
                    'Se usi un sistema digitale, le stesse informazioni devono risultare anche da una documentazione scritta facilmente reperibile sia per l’autorità di controllo sia per il cliente.',
                'In alternativa puoi esporre, sul menù, sul registro o su un cartello, un avviso sulla possibile presenza di allergeni che rimandi al personale a cui chiedere informazioni. ' +
                    'Anche in questo caso le informazioni devono risultare da una documentazione scritta e facilmente reperibile. Le indicazioni vanno date in lingua italiana, in modo chiaramente visibile e leggibile (art. 19, comma 10).',
            ],
        },
        {
            h2: 'La nota del Ministero della Salute del 6 febbraio 2015',
            paras: [
                'Prima del decreto, il Ministero della Salute aveva chiarito con una nota del 6 febbraio 2015 come dare le informazioni sugli allergeni nei locali. Molte indicazioni sono state riprese dal D.Lgs. 231/2017.',
            ],
            list: [
                'Le informazioni possono stare sul menù, su registri o cartelli, o su un altro sistema equivalente da tenere bene in vista, così che il cliente possa consultarle liberamente.',
                'App per smartphone, codici a barre e QR non possono essere l’unico strumento, perché non sono accessibili a tutti.',
                'È ammesso un avviso scritto e ben visibile che inviti a rivolgersi al personale, oppure che indichi che la documentazione sugli allergeni è disponibile su richiesta.',
                'In ogni caso serve una documentazione scritta, facilmente reperibile, che il personale abbia letto e approvato per iscritto.',
                'Il formato è libero: per esempio una tabella con i 14 allergeni e i piatti che li contengono, oppure la lista ingredienti di ogni preparazione con gli allergeni evidenziati.',
            ],
        },
        {
            h2: 'Le sanzioni previste',
            paras: [
                'L’articolo 23 del D.Lgs. 231/2017 prevede sanzioni amministrative pecuniarie, salvo che il fatto costituisca reato. Ma il rischio vero è la salute del cliente.',
            ],
            table: {
                head: ['Violazione', 'Sanzione'],
                rows: [
                    ['Omessa indicazione degli allergeni negli alimenti non preimballati, compresi quelli serviti dalle collettività', 'da 3.000 a 24.000 €'],
                    ['Allergeni indicati con modalità diverse da quelle previste dalle norme nazionali', 'da 1.000 a 8.000 €'],
                    ['Come sopra, se la violazione riguarda solo aspetti formali', 'da 500 a 4.000 €'],
                ],
            },
        },
        {
            h2: 'Come mettere in regola il locale, passo per passo',
            paras: [
                'Il lavoro vero non è scrivere le icone sul menu, ma sapere con certezza cosa c’è in ogni piatto. Un metodo in sei passi:',
            ],
            list: [
                'Fai l’inventario delle ricette: per ogni piatto elenca ingredienti, salse, fondi, guarnizioni e anche l’olio di frittura condiviso.',
                'Controlla le etichette dei semilavorati: dadi, preparati per dolci, salumi, gelati e basi pronte possono contenere allergeni inattesi. Conserva le schede tecniche dei fornitori.',
                'Compila una tabella con i 14 allergeni in colonna e i piatti in riga: è la documentazione scritta da tenere a disposizione di clienti e controlli.',
                'Riporta gli allergeni sul menu accanto a ogni piatto, con il nome o con icone accompagnate da una legenda scritta.',
                'Forma il personale: tutti devono sapere dove si trova la documentazione e come rispondere. La nota del 2015 chiede che il personale ne abbia preso visione e lo abbia approvato per iscritto.',
                'Aggiorna tutto quando cambi una ricetta o un fornitore: una documentazione vecchia è quasi peggio di nessuna documentazione.',
            ],
        },
        {
            h2: 'Ristorante, pizzeria, bar: consigli pratici',
            paras: [
                'Nel ristorante il rischio maggiore sono le preparazioni di base: se un fondo contiene sedano e crostacei, ogni piatto che lo usa li contiene. Anche i piatti del giorno sulla lavagna vanno coperti.',
                'In pizzeria pesano impasti e farciture. Un impasto con farine diverse, una crema di pistacchio o una mozzarella senza lattosio cambiano il quadro. ' +
                    'Varianti e aggiunte vanno trattate come ingredienti a sé: se il cliente aggiunge acciughe, la pizza contiene pesce.',
                'Al bar non dimenticare colazioni e aperitivi: brioche, tramezzini, stuzzichini, creme. Vino e alcuni cocktail possono contenere solfiti.',
                'Se fai asporto o consegne con ordini online, il regolamento chiede che per gli alimenti non preimballati venduti a distanza le informazioni sugli allergeni siano disponibili prima che l’acquisto si concluda e al momento della consegna (art. 14).',
            ],
        },
        {
            h2: 'Come aiuta un menu digitale',
            paras: [
                'Un menu digitale non sostituisce la documentazione scritta, ma aiuta a tenerla allineata: se gli allergeni sono collegati a ogni piatto, cambiare una ricetta significa aggiornare un solo dato, ' +
                    'e il cliente li vede accanto al piatto senza chiederli.',
                'Due accortezze: secondo il D.Lgs. 231/2017 le informazioni date con un sistema digitale devono risultare anche da una documentazione scritta facilmente reperibile, ' +
                    'e la nota ministeriale del 2015 esclude che app e QR siano l’unico strumento. Tieni quindi una tabella allergeni stampata in sala, o un menu cartaceo aggiornato, accanto al QR.',
            ],
        },
        {
            h2: 'Nota importante',
            paras: [
                'Questa guida ha scopo informativo e non costituisce consulenza legale. Le norme possono cambiare: per dubbi rivolgiti alla tua associazione di categoria, a un consulente o alla ASL competente. Riferimenti aggiornati alla data indicata in alto.',
            ],
        },
    ],
    faq: [
        {
            q: 'Basta scrivere sul menu «chiedere al personale per gli allergeni»?',
            a: 'Il D.Lgs. 231/2017 ammette un avviso che rimandi al personale, ma le informazioni devono comunque risultare da una documentazione scritta e facilmente reperibile per il cliente e per i controlli. Senza quella documentazione l’avviso non basta.',
        },
        {
            q: 'Posso indicare gli allergeni solo con il menu QR?',
            a: 'Il decreto ammette sistemi anche digitali, ma chiede che le stesse informazioni risultino anche da una documentazione scritta facilmente reperibile. La nota del Ministero della Salute del 2015 precisa che app e QR non possono essere l’unico strumento.',
        },
        {
            q: 'Quanti sono gli allergeni da indicare?',
            a: 'Sono 14 categorie, elencate nell’Allegato II del Regolamento UE 1169/2011: cereali con glutine, crostacei, uova, pesce, arachidi, soia, latte, frutta a guscio, sedano, senape, sesamo, solfiti oltre 10 mg/kg o 10 mg/litro, lupini e molluschi.',
        },
        {
            q: 'Quali sono le sanzioni se mancano gli allergeni?',
            a: 'Per l’omessa indicazione negli alimenti non preimballati l’articolo 23 del D.Lgs. 231/2017 prevede da 3.000 a 24.000 euro, salvo che il fatto costituisca reato. Se l’indicazione c’è ma con modalità diverse da quelle previste, da 1.000 a 8.000 euro, ridotti a 500-4.000 euro se la violazione è solo formale.',
        },
        {
            q: 'Le informazioni sugli allergeni devono essere in italiano?',
            a: 'Sì: l’articolo 19 del D.Lgs. 231/2017 chiede che le indicazioni siano in lingua italiana, chiaramente visibili e leggibili. Puoi aggiungere altre lingue per i clienti stranieri.',
        },
    ],
    sources: [SRC_REG_EURLEX, SRC_REG_IT, SRC_DLGS_ART19, SRC_DLGS_ART23, SRC_NOTA_2015, SRC_EC_DISTANCE],
    product: {
        text:
            'Se vuoi un menu in cui gli allergeni stanno accanto a ogni piatto, con DineUp per ogni piatto scegli quali dei 14 allergeni del Regolamento UE 1169/2011 contiene, ' +
            'e il menu in PDF pronto da stampare resta sempre allineato a quello digitale. ' +
            'Ricorda però che il menu digitale non sostituisce la documentazione scritta sugli allergeni: tienila sempre in sala, a disposizione di clienti e controlli.',
        path: '/menu-digitale',
    },
};

const IT_MENU_QR: Guide = {
    slug: 'come-creare-menu-qr',
    path: '/guide/come-creare-menu-qr',
    lang: 'it',
    title: 'Come creare un menu QR per il ristorante | DineUp',
    description:
        'Guida pratica al menu QR: QR unico o per tavolo, PDF o menu digitale, foto, allergeni, lingue, ' +
        'dimensioni di stampa ed errori da evitare.',
    h1: 'Come creare un menu QR per il ristorante',
    lead:
        'Un menu QR fa risparmiare ristampe e permette di cambiare prezzi e piatti in pochi secondi, ma solo se è fatto bene. ' +
        'Questa guida segue tutti i passaggi: scegliere il tipo di menu, prepararne i contenuti, stampare QR che si leggono al primo colpo ed evitare gli errori più comuni.',
    updated: '2026-12-23',
    readMinutes: 8,
    sections: [
        {
            h2: 'Cos’è un menu QR',
            paras: [
                'Un menu QR è un menu consultabile dal telefono: il cliente inquadra il codice con la fotocamera e si apre una pagina con piatti e prezzi. ' +
                    'Il QR in sé è solo un indirizzo web stampato in forma di quadratini: tutto il valore sta in quello che c’è dall’altra parte.',
                'Per il locale i vantaggi sono concreti: niente ristampe quando cambia un prezzo, piatti esauriti tolti in tempo reale, foto e descrizioni che aiutano a scegliere, lingue diverse per i turisti. ' +
                    'Per il cliente conta che si apra subito, sia leggibile e non richieda di scaricare nulla.',
            ],
        },
        {
            h2: 'QR unico o QR collegato al tavolo',
            paras: [
                'La prima scelta è cosa deve fare il QR. Esistono due approcci, e non si escludono.',
            ],
            list: [
                'QR unico per tutto il locale: lo stesso codice su tutti i tavoli, in vetrina e sul bancone. Serve solo a consultare il menu. È la soluzione più semplice e va bene se l’ordine lo prende il cameriere.',
                'QR per tavolo: ogni tavolo ha un codice diverso che porta al menu già associato a quel tavolo. Serve se vuoi che i clienti ordinino dal telefono o chiamino il personale, perché la cucina sa da dove arriva l’ordine.',
            ],
        },
        {
            h2: 'PDF o vero menu digitale',
            paras: [
                'Molti locali iniziano caricando il PDF del menu cartaceo e collegandolo a un QR. Funziona, ma ha limiti evidenti: sul telefono bisogna zoomare, il file può essere pesante da scaricare e ogni modifica richiede di rifare il PDF.',
                'Un menu digitale vero è una pagina web pensata per lo schermo del telefono: categorie navigabili, testo leggibile senza zoom, foto, allergeni e prezzi che si modificano da un pannello. ' +
                    'Puoi segnare un piatto come esaurito durante il servizio e il cambiamento si vede subito. Il PDF resta utile come versione da stampare, ma non come menu principale.',
            ],
            table: {
                head: ['', 'Menu in PDF', 'Menu digitale'],
                rows: [
                    ['Lettura su smartphone', 'Serve lo zoom', 'Pensato per lo schermo'],
                    ['Cambiare un prezzo', 'Rifare e ricaricare il file', 'Modifica immediata'],
                    ['Piatti esauriti', 'Non gestibili', 'Si nascondono o si segnano in tempo reale'],
                    ['Foto e allergeni', 'Statici, se ci sono', 'Per ogni piatto'],
                    ['Più lingue', 'Un file per lingua', 'Il cliente sceglie la lingua'],
                ],
            },
        },
        {
            h2: 'Cosa mettere nel menu',
            paras: [
                'Un buon menu digitale non è il menu cartaceo copiato: è più facile da scorrere e dà più informazioni. Per ogni piatto conviene avere:',
            ],
            list: [
                'Nome chiaro e una descrizione breve, che dica cosa c’è nel piatto senza giri di parole.',
                'Prezzo, comprese varianti e aggiunte (formato, impasto, ingredienti extra) con il loro prezzo.',
                'Allergeni: i 14 previsti dal Regolamento UE 1169/2011, indicati accanto al piatto.',
                'Una foto, almeno per i piatti su cui vuoi puntare.',
                'Categorie in ordine di servizio: antipasti, primi, secondi, pizze, dolci, bevande. Poche categorie, ben nominate, si scorrono meglio di molte.',
            ],
        },
        {
            h2: 'Foto che aiutano a vendere',
            paras: [
                'Una foto fatta bene vale più di una descrizione lunga. Non servono attrezzature professionali: luce naturale vicino a una finestra, piatto pulito, inquadratura dall’alto o a 45 gradi, sfondo neutro. ' +
                    'Meglio meno foto ma coerenti tra loro che una foto per piatto di qualità diversa.',
                'Comprimi le immagini prima di caricarle: il menu deve aprirsi in fretta anche con la connessione lenta del locale. E le foto devono mostrare il piatto come arriva davvero al tavolo.',
            ],
        },
        {
            h2: 'Allergeni: il QR non basta da solo',
            paras: [
                'Indicare gli allergeni nel menu digitale è comodo per il cliente, ma in Italia non è sufficiente come unico strumento. ' +
                    'Il D.Lgs. 231/2017 ammette sistemi anche digitali, a condizione che le stesse informazioni risultino da una documentazione scritta facilmente reperibile per il cliente e per i controlli, ' +
                    'e la nota del Ministero della Salute del 6 febbraio 2015 precisa che app e QR non possono essere l’unico mezzo perché non tutti li possono usare.',
                'Tieni quindi in sala una tabella allergeni stampata o un menu cartaceo aggiornato. Per i dettagli c’è la nostra guida sugli allergeni nel menu del ristorante.',
            ],
        },
        {
            h2: 'Più lingue per i clienti stranieri',
            paras: [
                'Se lavori con turisti, un menu in più lingue riduce le domande al personale e gli errori nelle ordinazioni. Il vantaggio del digitale è che il cliente sceglie la lingua dal telefono, senza un menu cartaceo per ogni lingua.',
                'Se usi una traduzione automatica, ricontrolla i nomi dei piatti tipici: spesso è meglio lasciare il nome originale e tradurre solo la descrizione. Le informazioni obbligatorie, come gli allergeni, devono comunque essere disponibili anche in italiano.',
            ],
        },
        {
            h2: 'Dove mettere il QR',
            paras: [
                'Il QR deve trovarsi dove il cliente lo cerca nel momento in cui vuole il menu, senza alzarsi.',
            ],
            list: [
                'Sul tavolo: segnatavolo, adesivo o sottobicchiere. È il posto più naturale.',
                'All’ingresso o in vetrina: chi passa può guardare il menu prima di entrare.',
                'Al bancone e alla cassa, per chi ordina in piedi o porta via.',
                'Su volantini, biglietti da visita e sacchetti dell’asporto, per farsi ritrovare.',
            ],
        },
        {
            h2: 'Dimensioni, contrasto e stampa',
            paras: [
                'Un QR che non si legge al primo tentativo fa una pessima impressione. Alcune regole pratiche:',
            ],
            list: [
                'Dimensione: come regola empirica, la distanza di lettura non dovrebbe superare circa dieci volte il lato del codice. Sul tavolo un QR di 3-4 cm di lato si legge bene; in vetrina serve molto più grande.',
                'Contrasto: codice scuro su fondo chiaro. Evita colori tenui, fondi fotografici e versioni invertite (chiaro su scuro), che alcuni telefoni leggono male.',
                'Margine: lascia attorno al codice un bordo vuoto dello stesso colore dello sfondo, largo almeno quattro quadratini.',
                'Materiale: carta opaca o plastificazione antiriflesso. Le superfici lucide sotto le luci del locale creano riflessi che impediscono la lettura.',
                'Indirizzo corto: più l’indirizzo è breve, meno fitto è il codice e più facile da leggere.',
                'Logo al centro: si può fare, ma con un livello di correzione d’errore alto e senza coprire troppo il codice. Provalo sempre prima di stampare in serie.',
                'Una riga di testo accanto, come «Inquadra per il menu», aiuta chi non è abituato.',
            ],
        },
        {
            h2: 'Aggiornare prezzi e piatti',
            paras: [
                'Il vantaggio del menu QR si vede soprattutto dopo: cambiare un prezzo, aggiungere un piatto del giorno o togliere qualcosa che è finito. ' +
                    'Stabilisci chi lo fa e quando: per esempio, prezzi e novità una volta alla settimana, piatti esauriti in tempo reale durante il servizio.',
                'Il QR stampato non deve cambiare: punta sempre allo stesso indirizzo, ed è il contenuto a essere aggiornato. ' +
                    'Per questo conviene che il codice porti a un indirizzo che controlli tu o il tuo fornitore di menu, e non a un servizio di accorciamento link che potrebbe scadere o diventare a pagamento.',
            ],
        },
        {
            h2: 'Errori da evitare',
            paras: [],
            list: [
                'Caricare il PDF del menu cartaceo e considerarlo finito.',
                'Non provare il QR con telefoni diversi, sia iPhone sia Android, e con la luce reale del locale.',
                'Lasciare online piatti che non fai più o prezzi vecchi: il cliente si sente ingannato.',
                'Obbligare a scaricare un’app o a registrarsi solo per leggere il menu.',
                'Togliere del tutto il menu cartaceo: c’è chi non ha il telefono con sé o non vuole usarlo, e per gli allergeni serve comunque una documentazione scritta.',
                'Usare un generatore di QR che dopo un periodo di prova disattiva il codice: ti ritrovi a ristampare tutto.',
            ],
        },
        {
            h2: 'Quanto costa',
            paras: [
                'I costi variano molto in base a cosa serve. Un QR statico che porta a un PDF si crea gratis con molti generatori, ma ha tutti i limiti visti sopra. ' +
                    'Le piattaforme di menu digitale con pannello di modifica, foto, allergeni e lingue di solito hanno un canone mensile contenuto, a volte con un periodo di prova gratuito. ' +
                    'Le soluzioni che includono ordini dal tavolo, comande in cucina e cassa costano di più, perché fanno un lavoro diverso.',
                'Nel confronto guarda anche le commissioni sugli ordini, il costo di stampa di segnatavolo e adesivi e quanto tempo serve per tenere il menu aggiornato.',
            ],
        },
    ],
    faq: [
        {
            q: 'Il cliente deve scaricare un’app per leggere il menu QR?',
            a: 'No, se il menu è una pagina web: basta inquadrare il QR con la fotocamera del telefono e il menu si apre nel browser, su iPhone e Android.',
        },
        {
            q: 'Se cambio i prezzi devo ristampare i QR?',
            a: 'No. Il QR porta sempre allo stesso indirizzo: aggiorni il menu online e il codice stampato resta valido. Va ristampato solo se cambia l’indirizzo.',
        },
        {
            q: 'Quanto deve essere grande il QR sul tavolo?',
            a: 'Come regola empirica la distanza di lettura non dovrebbe superare circa dieci volte il lato del codice. Sul tavolo 3-4 cm di lato vanno bene; in vetrina o su un cartello a muro serve molto più grande.',
        },
        {
            q: 'Posso eliminare del tutto il menu cartaceo?',
            a: 'Meglio di no. Alcuni clienti preferiscono la carta e, per gli allergeni, le norme italiane chiedono che le informazioni risultino anche da una documentazione scritta facilmente reperibile: il QR non può essere l’unico strumento.',
        },
        {
            q: 'Meglio un QR per tavolo o uno per tutto il locale?',
            a: 'Se il QR serve solo a consultare il menu, uno per tutto il locale basta. Se vuoi che i clienti ordinino dal telefono, serve un QR per ogni tavolo, così l’ordine arriva associato al tavolo giusto.',
        },
    ],
    sources: [SRC_DLGS_ART19, SRC_NOTA_2015, SRC_REG_EURLEX],
    product: {
        text:
            'Con DineUp carichi piatti, foto, varianti e allergeni, stampi il QR del menu da mettere sui tavoli e scarichi il menu in PDF con la stessa grafica. ' +
            'Prezzi e piatti esauriti si aggiornano subito su tutti i telefoni e i piatti si traducono in automatico. ' +
            'Per gli allergeni il QR non basta da solo: affiancalo sempre alla documentazione scritta, come spiegato sopra.',
        path: '/menu-digitale',
    },
};

/* ------------------------------------------------------------------ */
/* English                                                             */
/* ------------------------------------------------------------------ */

const EN_ALLERGENS: Guide = {
    slug: 'restaurant-menu-allergens',
    path: '/en/guides/restaurant-menu-allergens',
    lang: 'en',
    title: 'Restaurant menu allergens: EU rules explained | DineUp',
    description:
        'Allergen rules for restaurant menus under EU Regulation 1169/2011: the 14 allergens, Article 44, ' +
        'national rules and a practical checklist.',
    h1: 'Allergens on restaurant menus: what EU Regulation 1169/2011 requires',
    lead:
        'Anyone serving food in the European Union must tell customers which of the 14 regulated allergens their dishes contain. ' +
        'This guide explains what EU Regulation 1169/2011 says, why the details depend on the country you operate in, ' +
        'and how to organise allergen information in a restaurant, pizzeria or bar.',
    updated: '2026-12-23',
    readMinutes: 8,
    sections: [
        {
            h2: 'Who the rules apply to',
            paras: [
                'Regulation (EU) No 1169/2011 on the provision of food information to consumers has applied since 13 December 2014. ' +
                    'It does not only cover packaged food. It defines a “mass caterer” as any establishment, including a vehicle or a fixed or mobile stall, where food is prepared in the course of a business to be ready for consumption by the final consumer, ' +
                    'and it names restaurants, canteens, schools, hospitals and catering enterprises as examples (Article 2(2)(d)).',
                'In practice that covers restaurants, cafés, bars, pubs, pizzerias, bakeries and ice cream shops that serve food, hotel restaurants, food trucks and caterers. ' +
                    'If you prepare food that customers eat on site or take away, allergen information is part of your job.',
            ],
        },
        {
            h2: 'What Regulation 1169/2011 requires',
            paras: [
                'Among the mandatory particulars, Article 9(1)(c) lists any ingredient or processing aid listed in Annex II, or derived from a substance or product listed there, ' +
                    'that is used in the manufacture or preparation of a food and is still present in the finished product, even in an altered form. ' +
                    'Hidden ingredients count: the butter in a sauce, the flour used to thicken a stew, the nuts in a pesto.',
                'The regulation also makes clear that food information can be provided through a label, other accompanying material or any other means, “including modern technology tools or verbal communication” (Article 2(2)(a)). ' +
                    'That is the legal basis for allergen information on menus, boards, staff answers and digital menus.',
                'For pictograms there is a useful detail: mandatory particulars are to be indicated with words and numbers, and may additionally be expressed by pictograms or symbols (Article 9(2)). ' +
                    'Allergen icons are helpful, but pair them with the allergen name or a written key.',
            ],
        },
        {
            h2: 'Article 44: non-prepacked food',
            paras: [
                'Dishes served in a restaurant are non-prepacked food. For this category Article 44(1) says two things: providing allergen information under Article 9(1)(c) is mandatory, ' +
                    'while the other particulars are not mandatory unless a Member State adopts national measures requiring them.',
                'Article 44(2) then allows each Member State to adopt national measures on the means through which this information must be made available and, where appropriate, its form of expression and presentation. ' +
                    'Member States must communicate these measures to the European Commission (Article 44(3)).',
                'This is the key point for any business operating in more than one country: the obligation to inform customers about allergens is the same everywhere in the EU, but how you must do it can differ. ' +
                    'National rules can differ, for example on whether information given verbally by staff is enough or must also be in writing, and on how it must be displayed. ' +
                    'The European Commission’s consumer pages state that for non-prepacked foods allergen information can be communicated verbally, but there must be clear indications on how consumers can obtain it, and it must be available in written form upon request. ' +
                    'Always check the national rules where your venue is located.',
            ],
        },
        {
            h2: 'The 14 allergens in Annex II',
            paras: [
                'Annex II lists the substances or products causing allergies or intolerances. The cereals entry was reworded by Delegated Regulation (EU) No 78/2014, which mentions spelt and khorasan wheat as types of wheat. ' +
                    'Several entries carry specific exemptions, such as certain glucose syrups or fully refined soybean oil: for borderline cases, the official text prevails.',
            ],
            table: {
                head: ['#', 'Allergen (Annex II)', 'Where it often turns up in a kitchen'],
                rows: [
                    ['1', 'Cereals containing gluten: wheat (such as spelt and khorasan wheat), rye, barley, oats or their hybridised strains, and products thereof', 'Bread, pasta, pizza dough, breadcrumbs, batters, beer, thickened sauces'],
                    ['2', 'Crustaceans and products thereof', 'Prawns, langoustines, lobster, shellfish stock and bisque'],
                    ['3', 'Eggs and products thereof', 'Fresh egg pasta, mayonnaise, breading, desserts'],
                    ['4', 'Fish and products thereof', 'Anchovies in dressings, fish sauce, fish stock'],
                    ['5', 'Peanuts and products thereof', 'Peanut butter, satay, some snacks and oils'],
                    ['6', 'Soybeans and products thereof', 'Soy sauce, tofu, lecithin, some ready-made mixes'],
                    ['7', 'Milk and products thereof (including lactose)', 'Cheese, butter, cream, mozzarella, ice cream'],
                    ['8', 'Nuts: almonds, hazelnuts, walnuts, cashews, pecan nuts, Brazil nuts, pistachio nuts, macadamia or Queensland nuts', 'Pesto, praline, spreads, cakes, cocktails'],
                    ['9', 'Celery and products thereof', 'Stocks, soups, sauces, salads'],
                    ['10', 'Mustard and products thereof', 'Dressings, marinades, sauces'],
                    ['11', 'Sesame seeds and products thereof', 'Bread rolls, breadsticks, tahini, hummus'],
                    ['12', 'Sulphur dioxide and sulphites at concentrations of more than 10 mg/kg or 10 mg/litre (as total SO2)', 'Wine, some vinegars, dried fruit, treated shellfish'],
                    ['13', 'Lupin and products thereof', 'Lupin flour in some breads and gluten-free products'],
                    ['14', 'Molluscs and products thereof', 'Mussels, clams, squid, octopus, cuttlefish'],
                ],
            },
        },
        {
            h2: 'National rules: Italy as an example',
            paras: [
                'To show how Article 44(2) works in practice, here is one country. In Italy, Legislative Decree 231/2017 requires mass caterers to indicate Annex II allergens for each dish before it is served, ' +
                    'on a menu, register, sign or other equivalent system, including a digital one. If a digital system is used, the same information must also be available in easily accessible written documentation. ' +
                    'Alternatively, a notice can refer customers to staff, again backed by written documentation. Fines for failing to indicate allergens range from €3,000 to €24,000. ' +
                    'A Ministry of Health note of 6 February 2015 adds that apps, barcodes and QR codes cannot be the only tool, because not every customer can use them.',
                'Other Member States have made different choices, so do not assume the Italian model applies elsewhere. Your national food safety authority or local inspectors are the right reference.',
            ],
        },
        {
            h2: 'Takeaway and online orders',
            paras: [
                'If customers order online for collection or delivery, distance-selling rules apply. For non-prepacked food sold by means of distance communication, Article 14(2) requires the Article 44 particulars to be made available ' +
                    'before the purchase is concluded and at the moment of delivery. The Commission’s guidance adds that the information can appear on the material supporting the sale, such as a web page, ' +
                    'or be provided through other clearly identified means at no extra cost to the consumer.',
            ],
        },
        {
            h2: 'A practical method for your venue',
            paras: [
                'The hard part is not printing icons on the menu, it is knowing for certain what is in every dish. This method works for a full kitchen as well as for a bar with a small menu.',
            ],
            list: [
                'Write down every recipe: ingredients, sauces, stocks, garnishes, and shared items such as frying oil.',
                'Check the labels and technical sheets of everything you buy in: stock cubes, dessert mixes, cured meats, ice cream and bases often contain allergens you would not expect. Keep the supplier sheets on file.',
                'Build an allergen matrix: the 14 allergens as columns, your dishes as rows. It becomes your written reference for staff, customers and inspectors.',
                'Show allergens on the menu next to each dish, by name or with icons plus a written key.',
                'Train every member of staff to know where the information is and how to answer. A wrong answer given with confidence is worse than “let me check”.',
                'Update the matrix whenever a recipe or supplier changes, and date each version.',
            ],
        },
        {
            h2: 'Tips for restaurants, pizzerias and bars',
            paras: [
                'In restaurants the main risk lies in base preparations: stocks, mother sauces, flavoured butters. If a stock contains celery and crustaceans, every dish built on it does too. ' +
                    'Daily specials on a blackboard need allergen information just like the printed menu.',
                'In pizzerias, doughs and toppings matter most. A dough with mixed flours, a pistachio cream or a lactose-free mozzarella changes the picture. Treat extras as ingredients: add anchovies and the pizza contains fish.',
                'In bars, remember breakfast and aperitivo food: pastries, sandwiches, snacks, syrups and spreads. Wine and some cocktails can contain sulphites, so a “contains sulphites” note on the drinks list is a good habit.',
            ],
        },
        {
            h2: 'How a digital menu helps',
            paras: [
                'A digital menu does not replace your written records, but it makes them easier to keep consistent. When allergens are linked to each dish, changing a recipe means updating one record, ' +
                    'and customers see the information next to the dish without having to ask. Translated menus also help international guests understand what they are ordering.',
                'Keep two things in mind. Not every customer has or wants to use a phone, and some national rules require the information to be available in writing as well. ' +
                    'A printed allergen matrix or an up-to-date paper menu alongside the QR code covers both.',
            ],
        },
        {
            h2: 'Disclaimer',
            paras: [
                'This guide is for general information only and is not legal advice. Rules can change and national requirements differ between Member States: ' +
                    'for your specific situation, contact your national food safety authority, your trade association or a qualified adviser. References are current as of the date shown above.',
            ],
        },
    ],
    faq: [
        {
            q: 'How many allergens must a restaurant declare in the EU?',
            a: 'Fourteen categories, listed in Annex II of Regulation (EU) No 1169/2011: cereals containing gluten, crustaceans, eggs, fish, peanuts, soybeans, milk, nuts, celery, mustard, sesame, sulphites above 10 mg/kg or 10 mg/litre, lupin and molluscs.',
        },
        {
            q: 'Is verbal allergen information allowed?',
            a: 'The regulation allows food information to be given verbally, but Article 44(2) lets each Member State decide the means. The European Commission says verbal information needs clear indications on how to obtain it and must be available in writing on request. Some countries set stricter conditions.',
        },
        {
            q: 'Can I show allergens only through a QR code menu?',
            a: 'It depends on national rules. In Italy, for example, digital systems are allowed only if the same information is also available in easily accessible written documentation. Keeping a printed allergen matrix alongside the QR code is the safe choice everywhere.',
        },
        {
            q: 'Do allergen rules apply to takeaway and delivery?',
            a: 'Yes. For non-prepacked food sold at a distance, Article 14(2) requires allergen information to be available before the purchase is concluded and at the moment of delivery.',
        },
        {
            q: 'Are allergen icons enough?',
            a: 'The regulation requires mandatory particulars to be indicated with words and numbers, with pictograms or symbols as an addition. Use icons together with the allergen name or a written key.',
        },
    ],
    sources: [SRC_REG_EURLEX, SRC_REG_EN_ART44, SRC_REG_EN_ANNEX, SRC_EC_ALLERGIES, SRC_EC_DISTANCE, SRC_DLGS_ART19, SRC_DLGS_ART23],
    product: {
        text:
            'If you want allergens shown next to every dish, DineUp lets you choose which of the 14 allergens of EU Regulation 1169/2011 each dish contains, ' +
            'and its print-ready PDF menu always matches the digital one. ' +
            'A digital menu does not replace written allergen documentation, though: keep it available in the room for guests and inspectors.',
        path: '/en/digital-menu',
    },
};

const EN_QR_MENU: Guide = {
    slug: 'how-to-create-a-qr-code-menu',
    path: '/en/guides/how-to-create-a-qr-code-menu',
    lang: 'en',
    title: 'How to create a QR code menu for your restaurant | DineUp',
    description:
        'A practical guide to QR code menus: one code or one per table, PDF or digital menu, photos, allergens, ' +
        'print size, updates and common mistakes.',
    h1: 'How to create a QR code menu for your restaurant',
    lead:
        'A QR code menu saves reprints and lets you change prices and dishes in seconds, but only if it is done properly. ' +
        'This guide walks through every step: choosing the type of menu, preparing the content, printing codes that scan first time and avoiding the usual mistakes.',
    updated: '2026-12-23',
    readMinutes: 8,
    sections: [
        {
            h2: 'What a QR code menu is',
            paras: [
                'A QR code menu is a menu customers read on their phone: they point the camera at the code and a page with your dishes and prices opens. ' +
                    'The QR code itself is just a web address printed as a pattern of squares. All the value is in what sits behind it.',
                'For the venue the benefits are practical: no reprints when a price changes, sold-out dishes removed in real time, photos and descriptions that help guests choose, and several languages for tourists. ' +
                    'For guests, what matters is that it opens instantly, is easy to read and does not ask them to download anything.',
            ],
        },
        {
            h2: 'One code for the venue or one per table',
            paras: ['The first decision is what the QR code should do. There are two approaches, and you can use both.'],
            list: [
                'One code for the whole venue: the same code on every table, in the window and at the counter. It is for browsing the menu only. It is the simplest option and works well if staff take the orders.',
                'One code per table: each table has its own code, which opens the menu already linked to that table. You need this if guests will order from their phones or call staff, because the kitchen needs to know where an order comes from.',
            ],
        },
        {
            h2: 'PDF or a real digital menu',
            paras: [
                'Many venues start by uploading a PDF of the printed menu and linking a QR code to it. It works, but the limits are obvious: guests have to pinch and zoom, the file can be slow to load, and every change means producing a new PDF.',
                'A real digital menu is a web page designed for a phone screen: browsable categories, text readable without zooming, photos, allergens and prices edited from a dashboard. ' +
                    'You can mark a dish as sold out during service and the change shows immediately. A PDF is still useful as a printable version, just not as your main menu.',
            ],
            table: {
                head: ['', 'PDF menu', 'Digital menu'],
                rows: [
                    ['Reading on a phone', 'Needs zooming', 'Designed for the screen'],
                    ['Changing a price', 'Re-export and re-upload the file', 'Instant edit'],
                    ['Sold-out dishes', 'Not possible', 'Hidden or flagged in real time'],
                    ['Photos and allergens', 'Static, if any', 'Per dish'],
                    ['Languages', 'One file per language', 'Guests pick their language'],
                ],
            },
        },
        {
            h2: 'What to include',
            paras: ['A good digital menu is not a copy of the paper one: it is easier to scroll and tells guests more. For each dish, aim for:'],
            list: [
                'A clear name and a short description that says what is actually on the plate.',
                'The price, including options and extras (size, dough, toppings) with their own prices.',
                'Allergens: the 14 listed in EU Regulation 1169/2011, shown next to the dish.',
                'A photo, at least for the dishes you want to sell more of.',
                'Categories in service order: starters, mains, pizzas, desserts, drinks. A few well-named categories are easier to browse than many.',
            ],
        },
        {
            h2: 'Photos that help sell',
            paras: [
                'A good photo does more than a long description. You do not need professional gear: daylight from a window, a clean plate, a top-down or 45-degree angle and a plain background. ' +
                    'Fewer photos in a consistent style beat one photo per dish in mixed quality.',
                'Compress images before uploading so the menu opens quickly even on a weak connection, and make sure every photo shows the dish as it really arrives at the table.',
            ],
        },
        {
            h2: 'Allergens: keep a non-digital option',
            paras: [
                'Showing allergens in the digital menu is convenient for guests, but in the EU the way allergen information must be provided is decided at national level (Article 44(2) of Regulation 1169/2011), and some countries do not accept a digital tool on its own. ' +
                    'Italy, for instance, requires the same information to be available in easily accessible written documentation when a digital system is used, and its Ministry of Health has stated that a QR code cannot be the only tool.',
                'Keep a printed allergen matrix or an up-to-date paper menu in the room as well. Our guide to restaurant menu allergens explains the rules in more detail.',
            ],
        },
        {
            h2: 'Several languages for international guests',
            paras: [
                'If you serve tourists, a multilingual menu cuts down questions to staff and ordering mistakes. The advantage of digital is that guests choose the language on their phone, with no stack of translated paper menus.',
                'If you use automatic translation, check the names of traditional dishes: it is often better to keep the original name and translate only the description. ' +
                    'Mandatory information, such as allergens, must still be available in the language required where you operate.',
            ],
        },
        {
            h2: 'Where to place the QR code',
            paras: ['The code should be where guests look for the menu at the moment they want it, without getting up.'],
            list: [
                'On the table: a table tent, sticker or coaster. This is the most natural spot.',
                'At the entrance or in the window, so passers-by can check the menu before coming in.',
                'At the counter and the till, for guests who order standing or take away.',
                'On flyers, business cards and takeaway bags, so people can find you again.',
            ],
        },
        {
            h2: 'Size, contrast and printing',
            paras: ['A code that does not scan first time makes a poor impression. Some practical rules:'],
            list: [
                'Size: as a rule of thumb, the scanning distance should be no more than about ten times the width of the code. On a table, 3–4 cm per side works well; in a window it needs to be much larger.',
                'Contrast: dark code on a light background. Avoid pale colours, photo backgrounds and inverted codes (light on dark), which some phones struggle with.',
                'Margin: leave an empty border around the code, in the background colour, at least four modules wide.',
                'Material: matte paper or anti-glare lamination. Glossy surfaces under restaurant lighting cause reflections that block scanning.',
                'Short address: the shorter the URL, the less dense the code and the easier it is to scan.',
                'Logo in the centre: possible, but use a high error-correction level and do not cover too much of the code. Always test before printing in bulk.',
                'A line of text next to it, such as “Scan for the menu”, helps guests who are less used to QR codes.',
            ],
        },
        {
            h2: 'Keeping prices and dishes up to date',
            paras: [
                'The real benefit of a QR menu shows up later: changing a price, adding a daily special or removing something that has run out. ' +
                    'Decide who updates it and when, for example prices and new dishes once a week, sold-out items in real time during service.',
                'The printed code should never change: it always points to the same address, and the content behind it is what gets updated. ' +
                    'Make sure the code leads to an address controlled by you or your menu provider, not to a link-shortening service that might expire or start charging.',
            ],
        },
        {
            h2: 'Common mistakes',
            paras: [],
            list: [
                'Uploading a PDF of the paper menu and calling it done.',
                'Not testing the code with different phones, both iPhone and Android, under the real lighting of the room.',
                'Leaving dishes you no longer make, or old prices, online: guests feel misled.',
                'Forcing guests to download an app or create an account just to read the menu.',
                'Dropping the paper menu completely: some guests have no phone with them or prefer not to use it, and allergen rules may require written information anyway.',
                'Using a QR generator that switches the code off after a trial period, so you end up reprinting everything.',
            ],
        },
        {
            h2: 'How much it costs',
            paras: [
                'Costs vary widely with what you need. A static QR code pointing to a PDF can be made for free with many generators, with all the limits described above. ' +
                    'Digital menu platforms with a dashboard, photos, allergens and languages usually charge a modest monthly fee, sometimes with a free trial. ' +
                    'Systems that add table ordering, kitchen tickets and a till cost more, because they do a different job.',
                'When comparing, also look at commission on orders, the cost of printing table tents and stickers, and how much time it takes to keep the menu current.',
            ],
        },
    ],
    faq: [
        {
            q: 'Do guests need an app to read a QR code menu?',
            a: 'No, as long as the menu is a web page: they scan the code with their phone camera and the menu opens in the browser, on iPhone and Android.',
        },
        {
            q: 'Do I need to reprint the QR codes when prices change?',
            a: 'No. The code always points to the same address: you update the menu online and the printed code keeps working. You only reprint if the address itself changes.',
        },
        {
            q: 'How big should a QR code be on a table?',
            a: 'As a rule of thumb, the scanning distance should be no more than about ten times the width of the code. On a table, 3–4 cm per side is fine; in a window or on a wall sign it needs to be much larger.',
        },
        {
            q: 'Can I get rid of the paper menu entirely?',
            a: 'It is better not to. Some guests prefer paper, the European Commission notes that allergen information for non-prepacked food must be available in writing on request, and some national rules go further, so a QR code should not be your only channel.',
        },
        {
            q: 'One QR code per table or one for the whole venue?',
            a: 'If the code is only for browsing the menu, one for the venue is enough. If guests will order from their phones, you need one per table so each order is linked to the right table.',
        },
    ],
    sources: [SRC_REG_EN_ART44, SRC_EC_ALLERGIES, SRC_DLGS_ART19],
    product: {
        text:
            'With DineUp you add dishes, photos, options and allergens, print a menu QR code for your tables and download a matching PDF menu. ' +
            'Prices and sold-out items update instantly on every phone, and dishes are translated automatically. ' +
            'For allergens, a QR code should never be the only tool: always keep written allergen information alongside it, as explained above.',
        path: '/en/digital-menu',
    },
};

export const GUIDES: Guide[] = [IT_ALLERGENI, IT_MENU_QR, EN_ALLERGENS, EN_QR_MENU];
