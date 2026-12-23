import React, { useEffect, useState } from 'react';
import { BellRing, ChefHat, CreditCard, QrCode, Sparkles, type LucideIcon } from 'lucide-react';
import { AI_NAME } from './brand';
import { useLang } from './lang';

/*
 * "Schede app": le notifiche/card di DineUp che appaiono sopra le foto e i video.
 * Sono componenti HTML veri (testo selezionabile, leggibile dagli screen reader).
 */

const Head: React.FC<{ icon: LucideIcon; title: string; sub: string }> = ({ icon: Icon, title, sub }) => (
    <div className="ac-hd">
        <span className="ac-ic"><Icon size={21} strokeWidth={2.2} aria-hidden="true" /></span>
        <div className="min-w-0">
            <div className="ac-ttl">{title}</div>
            <div className="ac-sub">{sub}</div>
        </div>
    </div>
);

type CardProps = { className?: string };

export const QrCard: React.FC<CardProps> = ({ className = '' }) => {
    const en = useLang() === 'en';
    return (
        <div className={`acard ${className}`}>
            <Head icon={QrCode} title={en ? 'Table 7 menu' : 'Menu del tavolo 7'} sub={en ? 'Table QR · no app to download' : 'QR del tavolo · senza app da scaricare'} />
            <div className="ac-hr" />
            <div className="ac-row"><span>Carbonara</span><span>{en ? '€13.00' : '13,00 €'}</span></div>
            <div className="ac-row"><span>{en ? 'Rosemary sliced steak' : 'Tagliata al rosmarino'}</span><span>{en ? '€22.00' : '22,00 €'}</span></div>
            <span className="pill p-dk">{en ? 'Order from your phone →' : 'Ordina dal telefono →'}</span>
        </div>
    );
};

export const OrderCard: React.FC<CardProps> = ({ className = '' }) => {
    const en = useLang() === 'en';
    return (
        <div className={`acard ${className}`}>
            <Head icon={BellRing} title={en ? 'New order · Table 7' : 'Nuovo ordine · Tavolo 7'} sub={en ? 'just now · from the table QR' : 'adesso · dal QR del tavolo'} />
            <div className="ac-hr" />
            <div className="ac-row"><span>2× Carbonara</span><span>{en ? '€26.00' : '26,00 €'}</span></div>
            <div className="ac-row"><span>1× {en ? 'Rosemary sliced steak' : 'Tagliata al rosmarino'}</span><span>{en ? '€22.00' : '22,00 €'}</span></div>
            <div className="ac-row"><span>1× {en ? 'House red' : 'Rosso della casa'}</span><span>{en ? '€18.00' : '18,00 €'}</span></div>
            <span className="pill p-or"><span className="live-dot" aria-hidden="true" />{en ? 'Sent to the kitchen' : 'Inviato in cucina'}</span>
        </div>
    );
};

/** Il cronometro avanza solo quando la scheda è visibile (`live`). */
export const KitchenCard: React.FC<CardProps & { live?: boolean }> = ({ className = '', live = false }) => {
    const en = useLang() === 'en';
    const [sec, setSec] = useState(252);
    useEffect(() => {
        if (!live) return;
        const t = window.setInterval(() => setSec(s => s + 1), 1000);
        return () => window.clearInterval(t);
    }, [live]);
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return (
        <div className={`acard ${className}`}>
            <Head icon={ChefHat} title={en ? 'Ticket printed' : 'Comanda stampata'} sub={en ? 'Table 7 · 3 dishes · kitchen' : 'Tavolo 7 · 3 piatti · cucina'} />
            <div className="ac-hr" />
            <div className="ac-row">
                <span>{en ? 'Being prepared' : 'In preparazione'}</span>
                <span style={{ color: 'var(--orange-text)' }}
                      aria-label={en ? `for ${Number(mm)} minutes and ${Number(ss)} seconds` : `da ${Number(mm)} minuti e ${Number(ss)} secondi`}>⏱ {mm}:{ss}</span>
            </div>
            <span className="pill p-ok">{en ? '✓ Kitchen printer' : '✓ Stampante cucina'}</span>
        </div>
    );
};

export const PayCard: React.FC<CardProps> = ({ className = '' }) => {
    const en = useLang() === 'en';
    return (
        <div className={`acard ${className}`}>
            <Head icon={CreditCard} title={en ? 'Bill closed · Table 7' : 'Conto chiuso · Tavolo 7'} sub={en ? 'contactless card · receipt sent' : 'carta contactless · scontrino inviato'} />
            <div className="ac-hr" />
            <div className="ac-big">{en ? '€86.50' : '86,50 €'}</div>
            <div className="flex flex-wrap gap-2">
                <span className="pill p-ok">{en ? '✓ Paid' : '✓ Pagato'}</span>
                <span className="pill p-or">{en ? '+12 loyalty points' : '+12 punti fedeltà'}</span>
            </div>
        </div>
    );
};

export const AiCard: React.FC<CardProps & { compact?: boolean }> = ({ className = '', compact = false }) => {
    const en = useLang() === 'en';
    return (
        <div className={`acard is-ai ${className}`}>
            <Head icon={Sparkles} title={en ? `${AI_NAME} · How yesterday went` : `${AI_NAME} · Com'è andata ieri`} sub={en ? '7:00 am summary' : 'riepilogo delle 7:00'} />
            <div className="ac-hr" />
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                <span className="ac-big">{en ? '€1,840' : '1.840 €'}</span>
                <span className="pill p-ok">{en ? '+12% vs last Saturday' : '+12% vs sabato scorso'}</span>
            </div>
            {!compact && (
                <>
                    <div className="ac-row"><span>{en ? 'Best seller' : 'Piatto più venduto'}</span><span>Carbonara · 38</span></div>
                    <div className="ac-row"><span>{en ? 'Covers' : 'Coperti'}</span><span>112</span></div>
                    <div className="ac-row"><span>{en ? 'Bookings tonight' : 'Prenotazioni stasera'}</span><span>{en ? '24 covers' : '24 coperti'}</span></div>
                </>
            )}
            <p className="text-[14px] font-semibold leading-snug">
                <span aria-hidden="true">💡 </span>
                {en ? 'Tiramisù ran out at 10:10 pm: make more on Saturdays.' : 'Il tiramisù è finito alle 22:10: il sabato preparane di più.'}
            </p>
        </div>
    );
};
