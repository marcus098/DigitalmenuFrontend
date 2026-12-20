import {
    Bike, CalendarCheck, CreditCard, FileText, Globe, HeartHandshake, Languages, LayoutGrid, Printer, QrCode,
    RefreshCw, Smartphone, Sparkles, Users, Wheat, type LucideIcon,
} from 'lucide-react';

/**
 * Pagine dedicate del sito vetrina, una per ricerca che fanno i titolari di locali.
 * Testi allineati al listino (Pricing.tsx) e alle funzioni reali: se cambiano prezzi o moduli,
 * aggiornare anche qui. Le rotte sono in App.tsx e nella sitemap (public/sitemap.xml);
 * i percorsi sono riservati come nomi locale nel backend (AuthService.RESERVED_LOCALNAMES).
 */
export type SeoPageData = {
    path: string;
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

export const SEO_PAGE_DATA: SeoPageData[] = [
    {
        path: '/menu-digitale',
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
            { t: 'Stampi il QR', d: 'Il QR da mettere sui tavoli è pronto da stampare, e c’è anche il menu in PDF con la stessa grafica.' },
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
            text: 'I primi 6 mesi sono gratis, poi 5 € al mese oppure 50 € all’anno (IVA esclusa). Non serve la carta di credito per iniziare.',
        },
        faq: [
            { q: 'Il cliente deve scaricare un’app?', a: 'No. Inquadra il QR con la fotocamera e il menu si apre nel browser del telefono, su iPhone e Android.' },
            { q: 'Posso cambiare menu e prezzi durante il servizio?', a: 'Sì. Le modifiche dalla dashboard o dal telefono arrivano subito su tutti i QR. Un piatto finito si segna esaurito con un tocco e lo rimetti disponibile quando torna.' },
            { q: 'Il menu digitale sostituisce quello cartaceo?', a: 'Può anche affiancarlo: da DineUp scarichi il menu in PDF pronto da stampare, sempre uguale a quello digitale.' },
            { q: 'Come vengono indicati gli allergeni?', a: 'Per ogni piatto scegli quali dei 14 allergeni del Regolamento UE 1169/2011 contiene, e il cliente li vede nel menu accanto al piatto.' },
            { q: 'Quanto costa il menu digitale?', a: 'È nel piano Base: i primi 6 mesi sono gratis, poi 5 € al mese o 50 € all’anno, IVA esclusa. Nessuna commissione.' },
        ],
    },
    {
        path: '/ordini-al-tavolo',
        title: 'App per ordinare al tavolo con QR | DineUp',
        description:
            'Ordini al tavolo dal telefono del cliente: QR per ogni tavolo, ordini di gruppo sullo stesso conto, ' +
            'comande stampate in cucina per reparto. Senza app da scaricare.',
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
            { icon: LayoutGrid, t: 'Pagamenti sul tuo conto', d: 'Se vuoi, il cliente paga dal telefono sul tuo Stripe o SumUp. A noi non va nessuna percentuale.' },
        ],
        price: {
            title: 'Gli ordini al tavolo sono nel modulo Sala',
            text: '39 € al mese con il piano Base compreso, oppure 390 € all’anno. Con il pacchetto Completo, a 70 € al mese, hai anche prenotazioni, asporto, fedeltà e AxiomAI.',
        },
        faq: [
            { q: 'Serve un’app per i clienti?', a: 'No. Il cliente inquadra il QR del tavolo e ordina dal browser del telefono.' },
            { q: 'Il cameriere può ancora prendere l’ordine a voce?', a: 'Sì. Con l’app DineUp Sala il cameriere inserisce l’ordine dal telefono e arriva in cucina come quelli fatti dal QR.' },
            { q: 'Che stampanti servono?', a: 'Stampanti Star con CloudPRNT, stampanti termiche ESC/POS in rete locale, oppure un tablet Android con l’app RawBT collegato alla stampante. Puoi averne più di una, ognuna con le sue categorie.' },
            { q: 'Il cliente deve pagare dal telefono?', a: 'No, i pagamenti online sono facoltativi. Il conto si può chiudere in cassa come sempre.' },
            { q: 'Quanto costa?', a: 'Il modulo Sala costa 39 € al mese, IVA esclusa, con il piano Base compreso; 390 € all’anno con il pagamento annuale. Nessuna commissione sugli ordini.' },
        ],
    },
    {
        path: '/gestionale-ristorante',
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
            text: 'Si parte dal piano Base, 6 mesi gratis e poi 5 € al mese, e si aggiungono i moduli: Sala 39 €, Online 19 €, Fedeltà 15 € al mese, oppure tutto con il Completo a 70 € al mese. IVA esclusa, nessuna commissione sugli ordini.',
        },
        faq: [
            { q: 'Posso usare solo una parte di DineUp?', a: 'Sì. Si parte dal menu digitale e si aggiungono i moduli che servono: Sala per ordini al tavolo, comande e cassa; Online per prenotazioni, asporto e consegne; Fedeltà per la tessera clienti.' },
            { q: 'Serve installare qualcosa?', a: 'No. La dashboard si usa dal browser, il menu si gestisce anche dall’app DineUp e i camerieri usano DineUp Sala dal browser dello smartphone.' },
            { q: 'Dove finiscono i soldi dei pagamenti online?', a: 'Sul tuo account Stripe o SumUp, quindi sul tuo conto. DineUp crea l’ordine e verifica il pagamento, ma non incassa e non trattiene nulla.' },
            { q: 'Funziona con le stampanti che ho già?', a: 'Con stampanti Star CloudPRNT, stampanti termiche ESC/POS in rete locale oppure tramite un tablet Android con l’app RawBT. Ogni stampante riceve le sue categorie.' },
            { q: 'Quanto costa?', a: 'Base 5 € al mese dopo 6 mesi gratis; Sala 39 €, Online 19 €, Fedeltà 15 € al mese con la Base compresa; Completo 70 € al mese. Con l’annuale hai 2 mesi gratis. Prezzi IVA esclusa.' },
        ],
    },
];
