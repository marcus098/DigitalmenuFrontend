import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import QRCode from 'react-qr-code';
import { Download, Printer } from 'lucide-react';
import { useData } from '../../Context/DataContext';
import { useEntitlements } from '../../Context/EntitlementsContext';
import { useLoginContext } from '../../Context/LoginContext';
import { useNotification } from '../../Context/NotificationContext';
import { IS_ADMIN } from '../../types';
import { getSitePasswordApi } from '../../Utilities/api';
import { useT } from '../../uiLang';
import { downloadQrPng, printQr, qrBaseUrl } from './qrCode';

/**
 * QR generale del menu pubblico (senza tavolo), per tutti i pacchetti: anteprima, stampa e PNG da scaricare.
 * tablesLink = mostra il rimando alla pagina con i QR dei singoli tavoli (solo con il modulo Sala).
 */
const MenuQrCard: React.FC<{ tablesLink?: boolean }> = ({ tablesLink }) => {
    const { styles } = useData();
    const { user, checkVariable } = useLoginContext();
    const { loaded, has } = useEntitlements();
    const { addNotification } = useNotification();
    const t = useT();
    const box = useRef<HTMLDivElement>(null);
    const [siteProtected, setSiteProtected] = useState(false);
    const localname = user?.localname ?? '';
    const isAdmin = checkVariable(IS_ADMIN);
    const url = `${qrBaseUrl()}/${localname}/Categories`;
    const svg = () => box.current?.querySelector('svg') ?? null;

    useEffect(() => {
        if (isAdmin) getSitePasswordApi().then(r => setSiteProtected(!!(r.success && r.data?.protected)));
    }, [isAdmin]);

    const print = () => {
        const opened = printQr(svg(), {
            title: styles?.restaurantName?.trim() || localname, url, width: 320,
            note: t('Inquadra il QR per vedere il menu', 'Scan the QR code to see the menu'),
        });
        if (!opened) addNotification({ type: 'error', message: t('Il browser ha bloccato la finestra di stampa: consenti le finestre popup e riprova', 'The browser blocked the print window: allow pop-ups and try again') });
    };

    const download = async () => {
        try {
            await downloadQrPng(svg()!, `qr-menu-${localname}.png`);
        } catch {
            addNotification({ type: 'error', message: t('QR non scaricato: riprova', 'QR code not downloaded: please try again') });
        }
    };

    if (!localname) return null;
    return (
        <section aria-label={t('QR del menu', 'Menu QR code')} className="flex flex-wrap items-center gap-4 bg-white border border-zinc-200 rounded-2xl shadow-sm p-4">
            <div ref={box} className="flex-shrink-0 mx-auto sm:mx-0">
                <QRCode value={url} size={160} level="M" />
            </div>
            <div className="flex-1 basis-56 min-w-0">
                <p className="font-bold text-zinc-800">{t('QR del menu', 'Menu QR code')}</p>
                <p className="mt-1 text-sm text-zinc-600">
                    {t('Uno solo per tutto il locale: apre il menu sul telefono del cliente. Mettilo sui tavoli, al bancone o in vetrina; se cambi piatti o prezzi non va ristampato.',
                        "One for the whole venue: it opens the menu on the customer's phone. Put it on tables, at the counter or in the window; no need to reprint it when dishes or prices change.")}
                </p>
                {loaded && has('SALA') && (
                    <p className="mt-1 text-sm text-zinc-600">
                        {t('Per ricevere ordini dal tavolo servono invece i QR dei tavoli, uno per tavolo.', 'To take orders from the table you need the table QR codes instead, one per table.')}
                        {tablesLink && <>{' '}<Link to={`/${localname}/Dashboard/QRCode`} className="font-semibold text-primary-600 hover:underline">{t('Vai ai QR dei tavoli', 'Go to the table QR codes')}</Link></>}
                    </p>
                )}
                {siteProtected && (
                    <p className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-900">
                        {t('Il sito è protetto da password: chi inquadra il QR deve inserirla per vedere il menu. La togli da Template, scheda Layout.',
                            'The site is password protected: anyone who scans the QR code must enter it to see the menu. You can remove it in Template, Layout tab.')}
                    </p>
                )}
                <p className="mt-2 text-xs text-zinc-400 break-all">{url}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={print} className="btn-primary text-sm flex items-center gap-1.5">
                        <Printer className="w-4 h-4" /> {t('Stampa QR', 'Print QR code')}
                    </button>
                    <button type="button" onClick={download} className="btn-secondary text-sm flex items-center gap-1.5 border border-gray-300">
                        <Download className="w-4 h-4" /> {t('Scarica immagine', 'Download image')}
                    </button>
                </div>
            </div>
        </section>
    );
};

export default MenuQrCard;
