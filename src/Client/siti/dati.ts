import { useMemo } from 'react';
import { useData } from '../../Context/DataContext';
import { resolveImageUrl } from '../../Utilities/Utilities';
import { useCanOrder } from '../../Utilities/entitlements';
import type { CategoryDto, ProductDto } from '../../types';
import type { LandingProps } from '../landing/LandingPrimitives';
import {
    AboutSection, AnnouncementSection, ContactSection, DayHours, FeaturesSection, GallerySection, HeroSection, HighlightsSection,
    HoursSection, LandingButton, LandingConfig, LandingSection, LocationSection, mailHref, mapsSearchUrl, OfferSection,
    ReservationsSection, safeHttpsUrl, safeImageSrc, safeLinkHref, SectionType, telHref, TestimonialsSection, TextSection,
    toVideoEmbed, VideoSection, whatsappHref,
} from '../landing/landingConfig';
import { giorno, maiuscola, sitoTesto, SitoTestoKey, useSitoLocale, useSitoT } from '../landing/lingua';

/**
 * Dati di un sito d'autore, già pronti da disegnare. I testi e le foto sono quelli delle sezioni
 * (si modificano nello stesso editor); quello che manca si ricava dal menu, così il sito è bello
 * anche il primo giorno, quando ci sono solo il nome e i piatti.
 */

export interface SitoProps extends LandingProps { config: LandingConfig }
export interface Foto { url: string; alt: string; caption?: string }
export interface Piatto { id: number; nome: string; desc: string; prezzo: number; da: boolean; foto: string; disegno?: string; apri: () => void }
export interface Portata { id: number; nome: string; desc: string; piatti: Piatto[]; apri: () => void }
export interface Azione { label: string; onClick?: () => void; href?: string; tipo: LandingButton['action'] }
export interface RigaOrario { giorni: string; testo: string; chiuso: boolean; oggi: boolean }
export interface Contatto { tipo: 'tel' | 'wa' | 'mail' | 'mappa' | 'ig' | 'fb' | 'tt' | 'ta'; label: string; valore: string; href: string }

export const fotoUrl = (src: string | undefined | null): string => {
    const s = safeImageSrc(src);
    return !s ? '' : s.startsWith('blob:') ? s : resolveImageUrl(s, '');
};
const fotoPiatto = (src: string | undefined | null): string => {
    const s = (src || '').trim();
    if (!s) return '';
    if (/^https:\/\//i.test(s) || s.startsWith('blob:')) return s;
    return /^[a-z][a-z0-9+.-]*:/i.test(s) ? '' : `${process.env.REACT_APP_BUCKET_URL ?? ''}${s}`;
};
const foto = (i: { src: string; alt: string; caption?: string } | null | undefined): Foto | null => {
    const url = fotoUrl(i?.src);
    return url ? { url, alt: i?.alt || '', caption: i?.caption?.trim() || undefined } : null;
};

export const euro = (v: number): string => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ','));

/** Giorni con lo stesso orario in una riga sola: "Mar – Dom". */
export function orariInRighe(days: DayHours[] | null, oggi: number, lang = 'it'): RigaOrario[] {
    const breve = (i: number) => maiuscola(giorno(i, lang, 'short'));
    if (!days) return [];
    const out: (RigaOrario & { a: number; b: number })[] = [];
    days.forEach((d, i) => {
        const testo = d.closed ? sitoTesto('closed', lang) : d.text.trim();
        if (!testo) return;
        const prec = out[out.length - 1];
        if (prec && prec.testo === testo && prec.b === i - 1) { prec.b = i; prec.oggi = prec.oggi || i === oggi; }
        else out.push({ giorni: '', testo, chiuso: d.closed, oggi: i === oggi, a: i, b: i });
    });
    return out.map(r => ({
        ...r,
        giorni: r.a === 0 && r.b === 6 ? sitoTesto('everyDay', lang) : r.a === r.b ? maiuscola(giorno(r.a, lang)) : `${breve(r.a)} – ${breve(r.b)}`,
    }));
}

/**
 * Il primo paragrafo va in grande: se è lungo ci va solo l'inizio (una o due frasi), il resto diventa testo normale.
 * Chi incolla la sua storia tutta di fila non si ritrova tre schermate di titolo.
 */
function apertura(p: string[]): string[] {
    if (!p[0] || p[0].length <= 150) return p;
    const frasi = p[0].match(/[^.!?…]+[.!?…]+["»”']*\s*|[^.!?…]+$/g) || [p[0]];
    let testa = frasi[0], n = 1;
    while (n < frasi.length && (testa + frasi[n]).trim().length <= 130) testa += frasi[n++];
    const resto = frasi.slice(n).join('').trim();
    return resto ? [testa.trim(), resto, ...p.slice(1)] : p;
}

const NOMI_AZIONE: Record<Exclude<LandingButton['action'], 'whatsapp'>, SitoTestoKey> = {
    menu: 'theMenu', reserve: 'book', call: 'call', link: 'more', takeaway: 'takeaway',
};

export function useSito(p: SitoProps) {
    const { productsMap } = useData();
    const { canOrder } = useCanOrder();
    const { config } = p;
    const { lang } = useSitoLocale();
    const t = useSitoT();

    return useMemo(() => {
        const una = <S extends LandingSection>(type: SectionType) => config.sections.find(s => s.type === type && s.enabled) as S | undefined;
        const tutte = <S extends LandingSection>(type: SectionType) => config.sections.filter(s => s.type === type && s.enabled) as S[];

        const apriCat = (id: number) => () => p.navigate(`/${p.localname}/Products/${id}`);
        const piatto = (x: ProductDto): Piatto => ({
            id: x.id, nome: x.name, desc: (x.description || '').trim(), prezzo: x.options?.length ? x.options[0].price : 0,
            da: (x.options?.length || 0) > 1, foto: fotoPiatto(x.image), apri: apriCat(x.idCategory),
        });
        const tuttiPiatti = Array.from(productsMap.values()) as ProductDto[];
        const portate: Portata[] = p.categories.filter((c: CategoryDto) => c.id > 0 && c.available).map((c: CategoryDto) => ({
            id: c.id, nome: c.name, desc: (c.description || '').trim(), apri: apriCat(c.id),
            piatti: tuttiPiatti.filter(x => x.idCategory === c.id && x.available).map(piatto),
        })).filter((c: Portata) => c.piatti.length > 0);

        const hero = una<HeroSection>('hero');
        const about = una<AboutSection>('about');
        const gallery = una<GallerySection>('gallery');
        const high = una<HighlightsSection>('highlights');
        const recs = una<TestimonialsSection>('testimonials');
        // gli orari servono anche se la sezione è nascosta (avviso "Aperto ora")
        const hours = config.sections.find((s): s is HoursSection => s.type === 'hours');
        const loc = una<LocationSection>('location');
        const res = una<ReservationsSection>('reservations');
        const con = config.sections.find((s): s is ContactSection => s.type === 'contact');
        const avviso = una<AnnouncementSection>('announcement');

        const scelti = (high?.productIds || []).map(id => productsMap.get(id)).filter((x): x is ProductDto => !!x && x.available)
            .map(x => ({ ...piatto(x), disegno: high?.drawings[String(x.id)] }));
        // Nessun piatto scelto: il primo di ogni portata, poi i secondi (mai una sezione vuota)
        const auto: Piatto[] = [];
        for (let i = 0; i < 3 && auto.length < 6; i++) for (const c of portate) if (c.piatti[i] && auto.length < 6) auto.push(c.piatti[i]);
        const evidenza = scelti.length ? scelti : auto;

        const prenotazioni = p.showBooking && res ? res : null;
        const azione = (b: LandingButton): Azione | null => {
            const label = b.label.trim() || (b.action === 'whatsapp' ? 'WhatsApp' : t(NOMI_AZIONE[b.action]));
            switch (b.action) {
                case 'menu': return { label, tipo: b.action, onClick: p.goToMenu };
                case 'takeaway': return p.goToTakeaway ? { label, tipo: b.action, onClick: p.goToTakeaway } : null;
                case 'reserve': return prenotazioni ? { label, tipo: b.action, onClick: () => p.scrollTo('sec-prenota') } : null;
                case 'call': { const h = telHref(p.phone); return h ? { label, tipo: b.action, href: h } : null; }
                case 'whatsapp': { const h = whatsappHref(p.whatsapp); return h ? { label, tipo: b.action, href: h } : null; }
                case 'link': { const h = safeLinkHref(b.href); return h ? { label, tipo: b.action, href: h } : null; }
            }
        };
        const azioni = (hero?.buttons || []).map(azione).filter((x): x is Azione => !!x);
        if (!azioni.length) azioni.push({ label: t('theMenu'), tipo: 'menu', onClick: p.goToMenu });
        if (hero?.showTakeaway && p.goToTakeaway && !azioni.some(a => a.tipo === 'takeaway')) azioni.push({ label: t('takeaway'), tipo: 'takeaway', onClick: p.goToTakeaway });
        if (hero?.showTakeaway && p.goToDelivery) azioni.push({ label: t('delivery'), tipo: 'takeaway', onClick: p.goToDelivery });

        const contatti: Contatto[] = [];
        const add = (tipo: Contatto['tipo'], label: string, valore: string, href: string | null) => { if (href) contatti.push({ tipo, label, valore, href }); };
        add('tel', t('phone'), p.phone, telHref(p.phone));
        add('wa', 'WhatsApp', p.whatsapp, whatsappHref(p.whatsapp));
        add('mail', 'Email', (con?.email || '').trim(), mailHref(con?.email));
        add('ig', 'Instagram', 'Instagram', safeHttpsUrl(p.instagramUrl));
        add('fb', 'Facebook', 'Facebook', safeHttpsUrl(p.facebookUrl));
        add('tt', 'TikTok', 'TikTok', safeHttpsUrl(p.tiktokUrl));
        add('ta', 'TripAdvisor', 'TripAdvisor', safeHttpsUrl(con?.tripadvisorUrl));

        const immagini = (gallery?.items || []).map(foto).filter((x): x is Foto => !!x);
        const haOrari = !!hours && hours.days.some(d => d.closed || d.text.trim());
        const indirizzo = p.address.trim();
        const storia = about && (about.text.trim() || foto(about.image)) ? {
            titolo: about.title.trim(), testo: about.text.trim(),
            paragrafi: apertura(about.text.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean)), foto: foto(about.image),
        } : null;

        return {
            nome: hero?.title.trim() || p.name,
            motto: hero?.subtitle.trim() || p.description.trim(),
            fotoHero: (hero?.images || []).map(foto).filter((x): x is Foto => !!x),
            logo: foto(hero?.logo)?.url || p.logoImg,
            azioni, portate, evidenza, evidenzaScelta: scelti.length > 0,
            titoloEvidenza: high?.title.trim() || '', mostraPrezzi: high?.showPrices !== false,
            storia, galleria: immagini, titoloGalleria: gallery?.title.trim() || '',
            recensioni: (recs?.items || []).filter(r => r.text.trim()),
            giorni: haOrari ? hours!.days : null, notaOrari: hours?.enabled ? hours.note.trim() : '', orariLiberi: p.hours.trim(),
            indirizzo, mappa: indirizzo ? mapsSearchUrl(indirizzo) : '', comeArrivare: loc?.text.trim() || '',
            contatti,
            prenota: prenotazioni ? { titolo: prenotazioni.title.trim() || t('bookTable'), testo: prenotazioni.text.trim() } : null,
            avviso: avviso && avviso.text.trim() ? { testo: avviso.text.trim(), label: avviso.linkLabel.trim(), href: safeHttpsUrl(avviso.href) } : null,
            punti: (una<FeaturesSection>('features')?.items || []).filter(f => f.title.trim()),
            formula: (() => { const o = una<OfferSection>('offer'); return o && (o.title.trim() || o.price.trim()) ? { ...o, foto: foto(o.image) } : null; })(),
            testi: tutte<TextSection>('text').filter(t => t.title.trim() || t.text.trim()),
            video: tutte<VideoSection>('video').map(v => ({ titolo: v.title.trim(), nota: v.caption.trim(), src: toVideoEmbed(v.videoUrl) })).filter(v => !!v.src),
            ordina: canOrder, t, lang,
        };
    }, [config, p, productsMap, canOrder, t, lang]);
}
export type Sito = ReturnType<typeof useSito>;
