import {
    Beer, Bike, CalendarCheck, Clock, CreditCard, FileText, Globe, HeartHandshake, Languages, LayoutGrid, Martini,
    Pizza, Printer, QrCode, RefreshCw, ShieldCheck, Smartphone, Sparkles, Users, Wheat, type LucideIcon,
} from 'lucide-react';
import type { Lang } from './lang';

/**
 * Pagine dedicate del sito vetrina, una per ricerca che fanno i titolari di locali, in italiano
 * e in inglese (le coppie di percorsi sono in PAGE_PAIRS, lang.ts).
 * Testi allineati al listino (Pricing.tsx) e alle funzioni reali: se cambiano prezzi o moduli,
 * aggiornare anche qui. Le rotte sono in App.tsx e nella sitemap (public/sitemap.xml);
 * i percorsi sono riservati come nomi locale nel backend (AuthService.RESERVED_LOCALNAMES).
 */
export type SeoPageData = {
    path: string;
    lang: Lang;
    /** <title>: parola chiave in testa, marca in coda, entro ~60 caratteri. */
    title: string;
    /** Meta description, entro ~155 caratteri. */
    description: string;
    eyebrow: string;
    h1: string;
    lead: string;
    image: { src: string; alt: string };
    stepsTitle: string;
    steps: { t: string; d: string }[];
    featuresTitle: string;
    features: { icon: LucideIcon; t: string; d: string }[];
    price: { title: string; text: string };
    faq: { q: string; a: string }[];
};

/* ------------------------------------------------------------------ */
/* Italiano                                                            */
/* ------------------------------------------------------------------ */

const IT_PAGES: SeoPageData[] = [
    {
        path: '/menu-digitale',
        lang: 'it',
        title: 'Menu digitale con QR per ristoranti e bar | DineUp',
        description:
            'Il menu digitale del tuo locale: QR sui tavoli, foto, allergeni e traduzione automatica. ' +
            'Prezzi e piatti esauriti aggiornati subito. 6 mesi gratis.',
        eyebrow: 'Menu digitale con QR',
        h1: 'Menu digitale con QR per ristoranti, pizzerie e bar',
        lead:
            'Il cliente inquadra il QR sul tavolo e sfoglia il menu dal telefono, senza scaricare app. ' +
            'Tu lo aggiorni dalla dashboard o dal telefono in pochi secondi: prezzi, piatti esauriti, foto e allergeni.',
        image: { src: '/landing/qr.webp', alt: 'Un cliente inquadra il QR sul tavolo e apre il menu sul telefono' },
        stepsTitle: 'Online in tre passi',
        steps: [
            { t: 'Carichi il menu', d: 'Categorie, piatti, prezzi, foto e allergeni. Se preferisci, lo prepariamo insieme partendo dal menu che hai già.' },
            { t: 'Stampi il QR', d: 'Il QR del menu da mettere sui tavoli è pronto da stampare, e c’è anche il menu in PDF con la stessa grafica.' },
            { t: 'Lo aggiorni quando vuoi', d: 'Un piatto finito si segna esaurito con un tocco: la modifica arriva subito su tutti i telefoni.' },
        ],
        featuresTitle: 'Cosa trovi nel menu digitale',
        features: [
            { icon: Smartphone, t: 'Si apre nel browser', d: 'Funziona su qualsiasi smartphone, senza app da scaricare e senza registrazioni per il cliente.' },
            { icon: Wheat, t: 'Foto, varianti e allergeni', d: 'Per ogni piatto descrizione, foto, varianti, aggiunte e i 14 allergeni del Regolamento UE 1169/2011.' },
            { icon: Languages, t: 'In più lingue', d: 'I piatti si traducono in automatico e il cliente sceglie la sua lingua. Utile con i turisti.' },
            { icon: RefreshCw, t: 'Sempre aggiornato', d: 'Prezzi e piatti esauriti cambiano in tempo reale su tutti i QR: niente da ristampare.' },
            { icon: FileText, t: 'Anche da stampare', d: 'Il menu in PDF pronto da stampare, sempre allineato a quello digitale.' },
            { icon: Globe, t: 'Con il sito del locale', d: 'Un sito vetrina con template personalizzabili: orari, contatti, foto e menu già collegati.' },
        ],
        price: {
            title: 'Il menu digitale è nel piano Base',
            text: 'I primi 6 mesi sono gratis, poi 5 € al mese oppure 50 € all’anno (prezzo finale). Non serve la carta di credito per iniziare.',
        },
        faq: [
            { q: 'Il cliente deve scaricare un’app?', a: 'No. Inquadra il QR con la fotocamera e il menu si apre nel browser del telefono, su iPhone e Android.' },
            { q: 'Posso cambiare menu e prezzi durante il servizio?', a: 'Sì. Le modifiche dalla dashboard o dal telefono arrivano subito su tutti i QR. Un piatto finito si segna esaurito con un tocco e lo rimetti disponibile quando torna.' },
            { q: 'Il menu digitale sostituisce quello cartaceo?', a: 'Può anche affiancarlo: da DineUp scarichi il menu in PDF pronto da stampare, sempre uguale a quello digitale.' },
            { q: 'Come vengono indicati gli allergeni?', a: 'Per ogni piatto scegli quali dei 14 allergeni del Regolamento UE 1169/2011 contiene, e il cliente li vede nel menu accanto al piatto.' },
            { q: 'Quanto costa il menu digitale?', a: 'È nel piano Base: i primi 6 mesi sono gratis, poi 5 € al mese o 50 € all’anno, prezzo finale. Nessuna commissione.' },
        ],
    },
    {
        path: '/ordini-al-tavolo',
        lang: 'it',
        title: 'App per ordinare al tavolo con QR | DineUp',
        description:
            'Ordini al tavolo dal telefono del cliente: QR per ogni tavolo, ordini di gruppo sullo stesso conto, ' +
            'comande stampate in cucina per reparto. Senza app.',
        eyebrow: 'Ordini al tavolo',
        h1: 'Ordini al tavolo con QR, senza app da scaricare',
        lead:
            'Il cliente ordina dal suo telefono, il tavolo condivide lo stesso conto e la comanda arriva subito ' +
            'in cucina e al bar. I camerieri seguono tutto dall’app DineUp Sala.',
        image: { src: '/landing/sala.webp', alt: 'La sala di un ristorante durante il servizio' },
        stepsTitle: 'Come funziona l’ordine dal tavolo',
        steps: [
            { t: 'Il cliente inquadra il QR del tavolo', d: 'Ogni tavolo ha il suo QR: il menu si apre già collegato a quel tavolo.' },
            { t: 'Ordina, anche in gruppo', d: 'Ognuno aggiunge i suoi piatti allo stesso conto e l’ordine parte quando il tavolo è pronto.' },
            { t: 'La comanda va in cucina', d: 'Si stampa da sola ed è divisa per reparto: cucina, bar, pizzeria. Il cameriere riceve la notifica quando un piatto è pronto.' },
        ],
        featuresTitle: 'Cosa cambia in sala',
        features: [
            { icon: QrCode, t: 'QR per ogni tavolo', d: 'Ogni tavolo ha il suo QR, con la mappa della sala e lo stato dei tavoli in tempo reale.' },
            { icon: Users, t: 'Ordini di gruppo', d: 'Più telefoni sullo stesso conto: niente ordini doppi, niente conti da dividere a mano.' },
            { icon: Printer, t: 'Comande per reparto', d: 'Stampanti Star CloudPRNT, termiche ESC/POS in rete o un tablet Android con RawBT.' },
            { icon: Smartphone, t: 'App DineUp Sala', d: 'I camerieri prendono gli ordini al tavolo dal telefono e ricevono la notifica dei piatti pronti.' },
            { icon: CreditCard, t: 'Conto pronto in cassa', d: 'Conto per tavolo, sconti e chiusura in un tocco. Quello già pagato online è già scalato.' },
            { icon: LayoutGrid, t: 'Pagamenti sul tuo conto', d: 'Con il modulo Online il cliente può pagare dal telefono sul tuo Stripe o SumUp. A noi non va nessuna percentuale.' },
        ],
        price: {
            title: 'Gli ordini al tavolo sono nel modulo Sala',
            text: '39 € al mese con il piano Base compreso, oppure 390 € all’anno. Con il pacchetto Completo, a 70 € al mese, hai anche prenotazioni, asporto, fedeltà e AxiomAI.',
        },
        faq: [
            { q: 'Serve un’app per i clienti?', a: 'No. Il cliente inquadra il QR del tavolo e ordina dal browser del telefono.' },
            { q: 'Il cameriere può ancora prendere l’ordine a voce?', a: 'Sì. Con l’app DineUp Sala il cameriere inserisce l’ordine dal telefono e arriva in cucina come quelli fatti dal QR.' },
            { q: 'Che stampanti servono?', a: 'Stampanti Star con CloudPRNT, stampanti termiche ESC/POS in rete locale, oppure un tablet Android con l’app RawBT collegato alla stampante. Puoi averne più di una, ognuna con le sue categorie.' },
            { q: 'Il cliente deve pagare dal telefono?', a: 'No. I pagamenti online sono facoltativi e fanno parte del modulo Online: senza, il conto si chiude in cassa come sempre.' },
            { q: 'Quanto costa?', a: 'Il modulo Sala costa 39 € al mese, prezzo finale, con il piano Base compreso; 390 € all’anno con il pagamento annuale. Nessuna commissione sugli ordini.' },
        ],
    },
    {
        path: '/gestionale-ristorante',
        lang: 'it',
        title: 'Gestionale ristorante: comande, cassa, prenotazioni | DineUp',
        description:
            'Gestione comande, cassa, prenotazioni, asporto e consegne del ristorante in un’unica app. ' +
            'Comande stampate per reparto e riepilogo ogni mattina.',
        eyebrow: 'Gestionale per ristoranti',
        h1: 'Gestionale per ristoranti: comande, cassa e prenotazioni in un’unica app',
        lead:
            'Dalla comanda al conto, dalla prenotazione all’asporto: DineUp collega sala, cucina e cassa. ' +
            'E ogni mattina AxiomAI ti racconta com’è andata la sera prima.',
        image: { src: '/landing/cucina.webp', alt: 'Una cucina professionale con le comande in arrivo' },
        stepsTitle: 'Come si parte',
        steps: [
            { t: 'Ci racconti il locale', d: 'Tavoli, reparti, stampanti, asporto. Bastano dieci minuti.' },
            { t: 'Prepariamo tutto insieme', d: 'Menu, QR sui tavoli, stampanti e inviti allo staff.' },
            { t: 'Primo servizio', d: 'Il primo ordine parte dal tavolo. Noi restiamo a portata di telefono.' },
        ],
        featuresTitle: 'Tutto il locale, in un posto solo',
        features: [
            { icon: Printer, t: 'Gestione comande', d: 'Le comande si stampano da sole e ogni reparto riceve solo i suoi piatti.' },
            { icon: CreditCard, t: 'Cassa', d: 'Conto per tavolo, sconti, chiusura in un tocco, storico degli ordini e andamento degli incassi.' },
            { icon: CalendarCheck, t: 'Prenotazioni', d: 'Dal sito del locale o inserite dallo staff, con calendario, conferme e no-show.' },
            { icon: Bike, t: 'Asporto e consegne', d: 'Fasce orarie con capienza, zone e costi di consegna, numero del cliente verificato via SMS.' },
            { icon: HeartHandshake, t: 'Fedeltà', d: 'Tessera digitale con QR, punti caricati alla chiusura del conto e premi decisi da te.' },
            { icon: Sparkles, t: 'AxiomAI', d: 'Ogni mattina il riepilogo della sera prima, con incasso, comande e piatti più venduti.' },
        ],
        price: {
            title: 'Paghi solo i moduli che usi',
            text: 'Si parte dal piano Base, 6 mesi gratis e poi 5 € al mese, e si aggiungono i moduli: Sala 39 €, Online 19 €, Fedeltà 15 € al mese, oppure tutto con il Completo a 70 € al mese. Prezzi finali, nessuna commissione sugli ordini.',
        },
        faq: [
            { q: 'Posso usare solo una parte di DineUp?', a: 'Sì. Si parte dal menu digitale e si aggiungono i moduli che servono: Sala per ordini al tavolo, comande e cassa; Online per prenotazioni, asporto e consegne; Fedeltà per la tessera clienti.' },
            { q: 'Serve installare qualcosa?', a: 'No. La dashboard si usa dal browser, il menu si gestisce anche dall’app DineUp e i camerieri usano DineUp Sala dal browser dello smartphone.' },
            { q: 'Dove finiscono i soldi dei pagamenti online?', a: 'Sul tuo account Stripe o SumUp, quindi sul tuo conto. DineUp crea l’ordine e verifica il pagamento, ma non incassa e non trattiene nulla.' },
            { q: 'Funziona con le stampanti che ho già?', a: 'Con stampanti Star CloudPRNT, stampanti termiche ESC/POS in rete locale oppure tramite un tablet Android con l’app RawBT. Ogni stampante riceve le sue categorie.' },
            { q: 'Quanto costa?', a: 'Base 5 € al mese dopo 6 mesi gratis; Sala 39 €, Online 19 €, Fedeltà 15 € al mese con la Base compresa; Completo 70 € al mese. Con l’annuale hai 2 mesi gratis. Prezzi finali, senza IVA da aggiungere.' },
        ],
    },
    {
        path: '/menu-digitale-pizzeria',
        lang: 'it',
        title: 'Menu digitale per pizzeria: QR, asporto e consegne | DineUp',
        description:
            'Menu QR per pizzeria con varianti, aggiunte e allergeni. Asporto a fasce orarie con capienza, ' +
            'consegne per zona e comande divise tra forno e cucina.',
        eyebrow: 'Menu digitale per pizzeria',
        h1: 'Menu digitale per pizzeria: dal QR sul tavolo all’asporto',
        lead:
            'Pizze, impasti e aggiunte in un menu QR che il cliente apre dal telefono, senza scaricare app. ' +
            'Gli ordini da asporto arrivano a fasce orarie, così il forno non va in affanno, e le comande delle pizze ' +
            'si stampano separate da quelle della cucina.',
        image: { src: '/landing/cucina.webp', alt: 'La cucina di una pizzeria durante il servizio' },
        stepsTitle: 'La pizzeria online in tre passi',
        steps: [
            { t: 'Carichi pizze e varianti', d: 'Pizze, prezzi, foto e allergeni, con le varianti e le aggiunte che proponi già. Se vuoi, lo prepariamo insieme partendo dal tuo menu.' },
            { t: 'Metti il QR sui tavoli', d: 'Il QR è pronto da stampare e il menu c’è anche in PDF. Il cliente lo apre nel browser del telefono.' },
            { t: 'Apri asporto e consegne', d: 'Decidi fasce orarie, capienza e zone di consegna: i clienti ordinano dal sito della pizzeria.' },
        ],
        featuresTitle: 'Pensato per chi lavora con il forno',
        features: [
            { icon: Pizza, t: 'Varianti e aggiunte', d: 'Impasto integrale, doppia mozzarella, senza cipolla: per ogni pizza le varianti e le aggiunte con il loro prezzo.' },
            { icon: Wheat, t: 'Allergeni in chiaro', d: 'Per ogni pizza i 14 allergeni del Regolamento UE 1169/2011, visibili al cliente accanto al piatto.' },
            { icon: Printer, t: 'Comande per reparto', d: 'Ogni stampante riceve le sue categorie: le pizze al forno, i primi in cucina, le bevande al bar.' },
            { icon: Clock, t: 'Asporto a fasce orarie', d: 'Ogni fascia ha la sua capienza e puoi mettere in pausa gli ordini quando la cucina è piena.' },
            { icon: Bike, t: 'Consegne a domicilio', d: 'Zone e costi di consegna, consegna gratis sopra una soglia, giro dei rider pianificato e pagamento alla consegna.' },
            { icon: ShieldCheck, t: 'Niente ordini falsi', d: 'Il numero del cliente viene verificato con un codice via SMS prima che l’ordine arrivi in pizzeria.' },
        ],
        price: {
            title: 'Menu nel piano Base, asporto nel modulo Online',
            text: 'Il menu digitale è nel piano Base: 6 mesi gratis, poi 5 € al mese. Asporto e consegne sono nel modulo Online, 19 € al mese; ordini al tavolo e comande per reparto nel modulo Sala, 39 € al mese. Base compresa, prezzi finali e nessuna commissione sugli ordini.',
        },
        faq: [
            { q: 'Posso indicare impasti diversi e aggiunte a pagamento?', a: 'Sì. Per ogni pizza imposti varianti e aggiunte, ognuna con il suo prezzo: per esempio l’impasto integrale o la doppia mozzarella. Il cliente le sceglie direttamente dal menu.' },
            { q: 'Le comande delle pizze vanno al forno e non in cucina?', a: 'Sì, con il modulo Sala. Ogni stampante riceve solo le categorie che le assegni: le pizze alla stampante del forno, gli altri piatti a quella della cucina, le bevande al bar.' },
            { q: 'Come evito troppi asporti alla stessa ora?', a: 'Gli ordini da asporto si fanno a fasce orarie e ogni fascia ha una capienza massima. Se il forno è pieno, metti in pausa gli ordini con un tocco. Puoi anche segnare i giorni di chiusura.' },
            { q: 'Posso fare le consegne a domicilio?', a: 'Sì, con il modulo Online. Imposti zone e costi di consegna, la consegna gratis sopra una soglia e il pagamento alla consegna; il giro dei rider viene pianificato. Il numero del cliente è verificato via SMS.' },
            { q: 'Quanto costa il menu digitale per pizzeria?', a: 'Il menu è nel piano Base: 6 mesi gratis, poi 5 € al mese o 50 € all’anno. Asporto e consegne con il modulo Online a 19 € al mese, Base compresa. Prezzi finali, senza IVA da aggiungere, e nessuna commissione sugli ordini.' },
        ],
    },
    {
        path: '/menu-digitale-bar',
        lang: 'it',
        title: 'Menu digitale per bar e pub con QR | DineUp',
        description:
            'Menu QR per bar, pub e cocktail bar: carta dei drink con foto, prezzi aggiornati in tempo reale, ' +
            'birre esaurite con un tocco, più lingue. 6 mesi gratis.',
        eyebrow: 'Menu digitale per bar',
        h1: 'Menu digitale per bar, pub e cocktail bar',
        lead:
            'La carta dei cocktail, le birre alla spina e gli stuzzichini in un menu QR che il cliente apre dal telefono. ' +
            'Cambi un prezzo o togli una birra finita e il menu si aggiorna subito, su tutti i tavoli.',
        image: { src: '/landing/sala.webp', alt: 'I tavoli di un locale pieni di clienti durante la serata' },
        stepsTitle: 'La carta dei drink online in tre passi',
        steps: [
            { t: 'Carichi la carta', d: 'Cocktail, birre, vini e cibo, con foto, descrizioni e prezzi. Se vuoi, la prepariamo insieme partendo da quella che hai.' },
            { t: 'Metti il QR sui tavoli', d: 'Il QR è pronto da stampare: il cliente inquadra e sfoglia la carta, senza scaricare app.' },
            { t: 'La aggiorni durante la serata', d: 'Una birra alla spina finisce? La segni esaurita con un tocco e sparisce dagli ordini.' },
        ],
        featuresTitle: 'Cosa trovi nel menu del bar',
        features: [
            { icon: Martini, t: 'Carta dei drink con foto', d: 'Ogni cocktail con foto, descrizione, ingredienti, varianti e allergeni: si sceglie anche con gli occhi.' },
            { icon: RefreshCw, t: 'Prezzi in tempo reale', d: 'Cambi un prezzo dalla dashboard o dal telefono e il menu si aggiorna subito su tutti i QR, senza ristampare nulla.' },
            { icon: Beer, t: 'Spine esaurite con un tocco', d: 'Il fusto è finito? Segni la birra esaurita e la rimetti disponibile quando cambi fusto.' },
            { icon: Languages, t: 'Per i turisti', d: 'La carta si traduce in automatico e il cliente sceglie la sua lingua.' },
            { icon: QrCode, t: 'Ordini dal tavolo', d: 'Con il modulo Sala il cliente ordina dal telefono e la comanda si stampa da sola sulla stampante del bar.' },
            { icon: HeartHandshake, t: 'Tessera fedeltà', d: 'Tessera digitale con QR, punti caricati alla chiusura del conto e premi decisi da te.' },
        ],
        price: {
            title: 'Il menu del bar è nel piano Base',
            text: 'I primi 6 mesi sono gratis, poi 5 € al mese o 50 € all’anno. Gli ordini dal tavolo sono nel modulo Sala, 39 € al mese, e la tessera fedeltà nel modulo Fedeltà, 15 € al mese, Base compresa. Prezzi finali, senza IVA da aggiungere.',
        },
        faq: [
            { q: 'Va bene anche per un pub o una birreria?', a: 'Sì. Il menu si organizza per categorie a tua scelta: birre alla spina, in bottiglia, cocktail, vini, cucina. Ogni voce ha foto, descrizione, prezzo e allergeni.' },
            { q: 'Posso cambiare i prezzi durante la serata?', a: 'Sì. Le modifiche dalla dashboard o dall’app DineUp arrivano in tempo reale su tutti i QR, senza ristampare il menu.' },
            { q: 'I clienti stranieri capiscono il menu?', a: 'Sì. Le voci del menu si traducono in automatico e il cliente sceglie la sua lingua dal telefono.' },
            { q: 'Le ordinazioni arrivano al bancone?', a: 'Con il modulo Sala sì: il cliente ordina dal QR del tavolo e la comanda si stampa sulla stampante del bar. Puoi avere più stampanti, ognuna con le sue categorie, per esempio bar e cucina.' },
            { q: 'Quanto costa il menu digitale per bar?', a: 'È nel piano Base: i primi 6 mesi sono gratis, poi 5 € al mese o 50 € all’anno. Ordini dal tavolo con il modulo Sala a 39 € al mese, tessera fedeltà con il modulo Fedeltà a 15 € al mese. Prezzi finali, senza IVA da aggiungere.' },
        ],
    },
];

/* ------------------------------------------------------------------ */
/* English                                                             */
/* ------------------------------------------------------------------ */

const EN_PAGES: SeoPageData[] = [
    {
        path: '/en/digital-menu',
        lang: 'en',
        title: 'Digital menu for restaurants with QR code | DineUp',
        description:
            'A QR code menu for your restaurant, bar or pizzeria: photos, allergens and auto translation. ' +
            'Prices and sold-out dishes update instantly. 6 months free.',
        eyebrow: 'QR code digital menu',
        h1: 'A QR code digital menu for restaurants, pizzerias and bars',
        lead:
            'Guests scan the QR code on the table and browse your menu on their phone, with no app to download. ' +
            'You update it from the dashboard or your phone in seconds: prices, sold-out dishes, photos and allergens.',
        image: { src: '/landing/qr.webp', alt: 'A guest scans the QR code on the table and opens the menu on their phone' },
        stepsTitle: 'Up and running in three steps',
        steps: [
            { t: 'Add your menu', d: 'Categories, dishes, prices, photos and allergens. If you prefer, we’ll set it up with you from the menu you already have.' },
            { t: 'Print the QR code', d: 'The menu QR code for your tables is ready to print, and there’s a matching PDF menu too.' },
            { t: 'Update it whenever you like', d: 'Mark a dish as sold out with one tap and the change reaches every phone straight away.' },
        ],
        featuresTitle: 'What’s in the digital menu',
        features: [
            { icon: Smartphone, t: 'Opens in the browser', d: 'Works on any smartphone, with no app to download and no sign-up for your guests.' },
            { icon: Wheat, t: 'Photos, options and allergens', d: 'Each dish gets a description, photo, options, extras and the 14 allergens of EU Regulation 1169/2011.' },
            { icon: Languages, t: 'Multilingual', d: 'Dishes are translated automatically and guests pick their own language. Ideal for tourists.' },
            { icon: RefreshCw, t: 'Always up to date', d: 'Prices and sold-out items change in real time on every QR code, so there’s nothing to reprint.' },
            { icon: FileText, t: 'Printable too', d: 'A print-ready PDF menu that always matches the digital one.' },
            { icon: Globe, t: 'With your own website', d: 'A website for your venue with customisable templates: opening hours, contact details, photos and menu, all linked up.' },
        ],
        price: {
            title: 'The digital menu is in the Base plan',
            text: 'Free for the first 6 months, then €5 a month or €50 a year (no VAT added). No credit card needed to get started.',
        },
        faq: [
            { q: 'Do guests need to download an app?', a: 'No. They scan the QR code with their camera and the menu opens in their phone’s browser, on iPhone and Android.' },
            { q: 'Can I change the menu and prices during service?', a: 'Yes. Changes made from the dashboard or your phone reach every QR code instantly. Mark a dish as sold out with one tap and switch it back on when it’s available again.' },
            { q: 'Does a digital menu replace the printed one?', a: 'It can sit alongside it: DineUp gives you a print-ready PDF menu that always matches the digital version.' },
            { q: 'How are allergens shown?', a: 'For each dish you choose which of the 14 allergens of EU Regulation 1169/2011 it contains, and guests see them next to the dish.' },
            { q: 'How much does the digital menu cost?', a: 'It’s in the Base plan: free for the first 6 months, then €5 a month or €50 a year, no VAT added. No commission.' },
        ],
    },
    {
        path: '/en/qr-table-ordering',
        lang: 'en',
        title: 'QR code ordering at the table | DineUp',
        description:
            'Let guests order at the table from their own phone: a QR code per table, group orders on one bill, ' +
            'tickets printed by station. No app to download.',
        eyebrow: 'Order at table',
        h1: 'QR code table ordering, with no app to download',
        lead:
            'Guests order from their own phone, the whole table shares one bill and the ticket goes straight ' +
            'to the kitchen and the bar. Your staff follow everything from the DineUp Sala waiter app.',
        image: { src: '/landing/sala.webp', alt: 'A restaurant dining room during service' },
        stepsTitle: 'How ordering at the table works',
        steps: [
            { t: 'The guest scans the table’s QR code', d: 'Every table has its own QR code, so the menu opens already linked to that table.' },
            { t: 'They order, even as a group', d: 'Everyone adds their dishes to the same bill and the order goes through when the table is ready.' },
            { t: 'The ticket goes to the kitchen', d: 'It prints automatically, split by station: kitchen, bar, pizza oven. The waiter is notified when a dish is ready.' },
        ],
        featuresTitle: 'What changes on the floor',
        features: [
            { icon: QrCode, t: 'A QR code for every table', d: 'Each table has its own QR code, with a floor plan and live table status.' },
            { icon: Users, t: 'Group orders', d: 'Several phones on the same bill: no duplicate orders and no splitting bills by hand.' },
            { icon: Printer, t: 'Tickets by station', d: 'Star CloudPRNT printers, ESC/POS network thermal printers or an Android tablet running RawBT.' },
            { icon: Smartphone, t: 'DineUp Sala waiter app', d: 'Waiters take orders at the table on their phone and get notified when dishes are ready.' },
            { icon: CreditCard, t: 'Bill ready at the till', d: 'Bill per table, discounts and one-tap close. Anything already paid online is deducted.' },
            { icon: LayoutGrid, t: 'Payments to your account', d: 'With the Online module, guests can pay from their phone through your own Stripe or SumUp account. We take no percentage.' },
        ],
        price: {
            title: 'Table ordering is in the Sala module',
            text: '€39 a month including the Base plan, or €390 a year. With the Complete package, at €70 a month, you also get bookings, takeaway, loyalty and AxiomAI. No VAT added.',
        },
        faq: [
            { q: 'Do guests need an app?', a: 'No. They scan the table’s QR code and order from their phone’s browser.' },
            { q: 'Can waiters still take orders in person?', a: 'Yes. With the DineUp Sala waiter app, staff enter the order on their phone and it reaches the kitchen just like a QR order.' },
            { q: 'Which printers do I need?', a: 'Star printers with CloudPRNT, ESC/POS thermal printers on your local network, or an Android tablet running the RawBT app connected to the printer. You can have more than one, each with its own categories.' },
            { q: 'Do guests have to pay on their phone?', a: 'No. Online payments are optional and come with the Online module: without it, the bill is settled at the till as usual.' },
            { q: 'How much does it cost?', a: 'The Sala module is €39 a month, no VAT added, including the Base plan, or €390 a year with annual billing. No commission on orders.' },
        ],
    },
    {
        path: '/en/restaurant-management-software',
        lang: 'en',
        title: 'Restaurant management software: orders & till | DineUp',
        description:
            'Restaurant management software for orders, till, bookings, takeaway and delivery in one app. ' +
            'Tickets printed by station and a recap every morning.',
        eyebrow: 'Restaurant management software',
        h1: 'Restaurant management software: orders, till and bookings in one app',
        lead:
            'From ticket to bill, from booking to takeaway: DineUp connects your floor, kitchen and till. ' +
            'And every morning AxiomAI tells you how last night went.',
        image: { src: '/landing/cucina.webp', alt: 'A professional kitchen with tickets coming in' },
        stepsTitle: 'How to get started',
        steps: [
            { t: 'Tell us about your venue', d: 'Tables, stations, printers, takeaway. Ten minutes is all it takes.' },
            { t: 'We set it up together', d: 'Menu, table QR codes, printers and staff invitations.' },
            { t: 'Your first service', d: 'The first order comes in from the table. We’re just a phone call away.' },
        ],
        featuresTitle: 'Your whole venue in one place',
        features: [
            { icon: Printer, t: 'Order tickets', d: 'Tickets print automatically and each station only gets its own dishes.' },
            { icon: CreditCard, t: 'Till', d: 'Bill per table, discounts, one-tap close, order history and takings at a glance.' },
            { icon: CalendarCheck, t: 'Bookings', d: 'From your website or entered by staff, with a calendar, confirmations and no-show tracking.' },
            { icon: Bike, t: 'Takeaway and delivery', d: 'Time slots with capacity, delivery zones and fees, and the customer’s number verified by SMS.' },
            { icon: HeartHandshake, t: 'Loyalty', d: 'A digital loyalty card with a QR code, points added when the bill is closed and rewards you choose.' },
            { icon: Sparkles, t: 'AxiomAI', d: 'Every morning, a recap of the night before: takings, orders and best-selling dishes.' },
        ],
        price: {
            title: 'Only pay for the modules you use',
            text: 'Start with the Base plan, free for 6 months and then €5 a month, and add modules: Sala €39, Online €19, Loyalty €15 a month, or everything with Complete at €70 a month. No VAT added, no commission on orders.',
        },
        faq: [
            { q: 'Can I use just part of DineUp?', a: 'Yes. Start with the digital menu and add the modules you need: Sala for table ordering, tickets and till; Online for bookings, takeaway and delivery; Loyalty for the customer card.' },
            { q: 'Do I need to install anything?', a: 'No. The dashboard runs in the browser, you can also manage the menu from the DineUp app, and waiters use the DineUp Sala waiter app in their smartphone’s browser.' },
            { q: 'Where does the money from online payments go?', a: 'To your own Stripe or SumUp account, and from there to your bank. DineUp creates the order and checks the payment, but never collects or keeps any of it.' },
            { q: 'Does it work with the printers I already have?', a: 'It works with Star CloudPRNT printers, ESC/POS thermal printers on your local network, or through an Android tablet running the RawBT app. Each printer gets its own categories.' },
            { q: 'How much does it cost?', a: 'Base is €5 a month after 6 months free; Sala €39, Online €19 and Loyalty €15 a month, Base included; Complete €70 a month. Pay annually and get 2 months free. Final prices, no VAT added.' },
        ],
    },
    {
        path: '/en/pizzeria-digital-menu',
        lang: 'en',
        title: 'Digital menu for pizzerias: QR, takeaway, delivery | DineUp',
        description:
            'A QR code menu for your pizzeria with options, extras and allergens. Takeaway by time slot with capacity, ' +
            'delivery zones and tickets split by station.',
        eyebrow: 'Digital menu for pizzerias',
        h1: 'A digital menu for pizzerias, from table QR code to takeaway',
        lead:
            'Pizzas, bases and toppings in a QR code menu guests open on their phone, with no app to download. ' +
            'Takeaway orders come in by time slot so the oven never gets swamped, and pizza tickets print ' +
            'separately from the kitchen’s.',
        image: { src: '/landing/cucina.webp', alt: 'A pizzeria kitchen during service' },
        stepsTitle: 'Your pizzeria online in three steps',
        steps: [
            { t: 'Add your pizzas and options', d: 'Pizzas, prices, photos and allergens, with the options and extras you already offer. If you like, we’ll set it up with you from your current menu.' },
            { t: 'Put the QR code on the tables', d: 'The QR code is ready to print and the menu comes as a PDF too. Guests open it in their phone’s browser.' },
            { t: 'Open for takeaway and delivery', d: 'Set your time slots, capacity and delivery zones, and customers order from your pizzeria’s website.' },
        ],
        featuresTitle: 'Built for kitchens that run on an oven',
        features: [
            { icon: Pizza, t: 'Options and extras', d: 'Wholemeal base, double mozzarella, no onion: each pizza has its own options and extras, each with its price.' },
            { icon: Wheat, t: 'Clear allergen info', d: 'The 14 allergens of EU Regulation 1169/2011 for every pizza, shown to guests next to the dish.' },
            { icon: Printer, t: 'Tickets by station', d: 'Each printer gets its own categories: pizzas to the oven, starters to the kitchen, drinks to the bar.' },
            { icon: Clock, t: 'Takeaway by time slot', d: 'Every slot has its own capacity, and you can pause orders when the kitchen is full.' },
            { icon: Bike, t: 'Home delivery', d: 'Delivery zones and fees, free delivery over a set amount, planned rider rounds and cash on delivery.' },
            { icon: ShieldCheck, t: 'No fake orders', d: 'The customer’s number is verified with an SMS code before the order reaches your pizzeria.' },
        ],
        price: {
            title: 'Menu in Base, takeaway in the Online module',
            text: 'The digital menu is in the Base plan: free for 6 months, then €5 a month. Takeaway and delivery are in the Online module at €19 a month; table ordering and tickets by station in the Sala module at €39 a month. Base included, no VAT added, no commission on orders.',
        },
        faq: [
            { q: 'Can I offer different bases and paid extras?', a: 'Yes. For each pizza you set options and extras, each with its own price, such as a wholemeal base or double mozzarella. Guests choose them straight from the menu.' },
            { q: 'Do pizza tickets go to the oven rather than the kitchen?', a: 'Yes, with the Sala module. Each printer only gets the categories you assign: pizzas to the oven printer, other dishes to the kitchen, drinks to the bar.' },
            { q: 'How do I avoid too many takeaway orders at once?', a: 'Takeaway orders are placed in time slots, and each slot has a maximum capacity. If the oven is full, pause orders with one tap. You can also set the days you’re closed.' },
            { q: 'Can I offer home delivery?', a: 'Yes, with the Online module. You set delivery zones and fees, free delivery over a set amount and cash on delivery, and rider rounds are planned for you. The customer’s number is verified by SMS.' },
            { q: 'How much does a digital menu for a pizzeria cost?', a: 'The menu is in the Base plan: free for 6 months, then €5 a month or €50 a year. Takeaway and delivery come with the Online module at €19 a month, Base included. Final prices, no VAT added, no commission on orders.' },
        ],
    },
    {
        path: '/en/bar-digital-menu',
        lang: 'en',
        title: 'Bar QR menu: digital drinks menu for bars and pubs | DineUp',
        description:
            'A QR code menu for bars, pubs and cocktail bars: drinks with photos, real-time prices, ' +
            'sold-out beers with one tap, multiple languages. 6 months free.',
        eyebrow: 'Digital menu for bars',
        h1: 'A digital menu for bars, pubs and cocktail bars',
        lead:
            'Your cocktail list, draught beers and bar snacks in a QR code menu guests open on their phone. ' +
            'Change a price or take off a beer that’s run out and the menu updates instantly, on every table.',
        image: { src: '/landing/sala.webp', alt: 'Busy tables in a venue during the evening' },
        stepsTitle: 'Your drinks menu online in three steps',
        steps: [
            { t: 'Add your drinks list', d: 'Cocktails, beers, wines and food, with photos, descriptions and prices. If you like, we’ll set it up with you from your current list.' },
            { t: 'Put the QR code on the tables', d: 'The QR code is ready to print: guests scan it and browse the menu, with no app to download.' },
            { t: 'Update it through the night', d: 'A draught beer has run out? Mark it sold out with one tap and it can no longer be ordered.' },
        ],
        featuresTitle: 'What’s in your bar menu',
        features: [
            { icon: Martini, t: 'Drinks menu with photos', d: 'Every cocktail with a photo, description, ingredients, options and allergens, so guests choose with their eyes too.' },
            { icon: RefreshCw, t: 'Real-time prices', d: 'Change a price from the dashboard or your phone and every QR code updates instantly, with nothing to reprint.' },
            { icon: Beer, t: 'Sold-out taps in one tap', d: 'Keg run dry? Mark the beer as sold out and switch it back on when the new keg goes in.' },
            { icon: Languages, t: 'Ready for tourists', d: 'The menu is translated automatically and guests pick their own language.' },
            { icon: QrCode, t: 'Order from the table', d: 'With the Sala module guests order from their phone and the ticket prints automatically on the bar printer.' },
            { icon: HeartHandshake, t: 'Loyalty card', d: 'A digital loyalty card with a QR code, points added when the bill is closed and rewards you choose.' },
        ],
        price: {
            title: 'The bar menu is in the Base plan',
            text: 'Free for the first 6 months, then €5 a month or €50 a year. Table ordering is in the Sala module at €39 a month, and the loyalty card in the Loyalty module at €15 a month, Base included. No VAT added.',
        },
        faq: [
            { q: 'Does it work for a pub or a beer bar?', a: 'Yes. You organise the menu into your own categories: draught, bottled, cocktails, wines, food. Each item has a photo, description, price and allergens.' },
            { q: 'Can I change prices during the evening?', a: 'Yes. Changes made from the dashboard or the DineUp app reach every QR code in real time, with no menu to reprint.' },
            { q: 'Will foreign guests understand the menu?', a: 'Yes. Menu items are translated automatically and guests choose their language on their phone.' },
            { q: 'Do orders reach the bar?', a: 'With the Sala module, yes: guests order from the table’s QR code and the ticket prints on the bar printer. You can have several printers, each with its own categories, such as bar and kitchen.' },
            { q: 'How much does a bar digital menu cost?', a: 'It’s in the Base plan: free for the first 6 months, then €5 a month or €50 a year. Table ordering with the Sala module at €39 a month, loyalty card with the Loyalty module at €15 a month. Final prices, no VAT added.' },
        ],
    },
];

export const SEO_PAGE_DATA: SeoPageData[] = [...IT_PAGES, ...EN_PAGES];
