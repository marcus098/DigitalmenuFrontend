import React, {useState} from 'react';
import {X, AlertTriangle, LogOut, Receipt, Users} from 'lucide-react';
import {tableLabel} from '../../Dashboard/tableLabel';
import {orderTotal, useTableOrders} from '../../Hooks/useTableOrders';
import {useT, useUiLocale} from '../../uiLang';

interface CloseTableModalProps {
    table: { id: string; name: string; seats?: number };
    onCancel: () => void;
    /** Chiude davvero il tavolo; null = riuscito (il modale si chiude), altrimenti il motivo, mostrato qui */
    onConfirm: () => Promise<string | null>;
}

const eurFmt = (locale: string) => (n: number) => new Intl.NumberFormat(locale, {style: 'currency', currency: 'EUR'}).format(n);

/**
 * Conferma di chiusura del tavolo. È sempre raggiungibile a tavolo occupato: ordini non serviti o conto
 * non incassato non nascondono l'azione, compaiono come avviso qui prima di confermare.
 * Unica eccezione: ordini già pagati online e mai accettati. Annullarli sarebbe perdere i soldi del cliente, quindi il
 * server non chiude finché qualcuno non li accetta o li rifiuta.
 */
const CloseTableModal: React.FC<CloseTableModalProps> = ({table, onCancel, onConfirm}) => {
    const {orders, comands, total, toCollect: collectAll, unfinished, loading, error} = useTableOrders(Number(table.id), true);
    const [submitting, setSubmitting] = useState(false);
    const [refused, setRefused] = useState<string | null>(null);
    const t = useT();
    const locale = useUiLocale();
    const eur = eurFmt(locale);
    // Già pagati (o con la carta autorizzata) e mai accettati: vanno accettati o rifiutati prima di chiudere
    const toDecide = comands.filter(c => c.status === 'AWAIT' && (c.paid || c.paymentAuthorized));
    // Ordini da QR mai accettati (AWAIT): alla chiusura vengono annullati, gli altri segnati come completati
    const waiting = orders.filter(o => o.status === 'AWAIT').length;
    const toCancel = waiting - toDecide.length;
    const toComplete = unfinished - waiting;
    // Gli ordini QR mai accettati vengono annullati: non restano da incassare in Cassa
    const paidOrCheckout = new Set(comands.filter(c => c.paid || c.checkout).map(c => c.id));
    const cancelledAmount = orders.filter(o => o.status === 'AWAIT' && !paidOrCheckout.has(o.id)).reduce((s, o) => s + orderTotal(o), 0);
    const toCollect = Math.max(0, collectAll - cancelledAmount);

    const confirm = async () => {
        if (submitting) return;
        setSubmitting(true);
        setRefused(null);
        const reason = await onConfirm();
        setSubmitting(false);
        if (reason === null) onCancel();
        else setRefused(reason);
    };

    const timeAndTotal = (id: string | null, createdAt: string) => {
        const order = orders.find(o => o.id === id);
        const time = new Date(createdAt).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'});
        return order ? `${time} (${eur(orderTotal(order))})` : time;
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => !submitting && onCancel()}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}
                 role="dialog" aria-modal="true" aria-labelledby="close-table-title">
                <div className="flex justify-between items-center p-5 border-b border-zinc-200">
                    <h2 id="close-table-title" className="text-lg font-bold text-zinc-800">{t('Chiudi', 'Close')} {tableLabel(table.name, Number(table.id))}</h2>
                    <button onClick={onCancel} disabled={submitting} aria-label={t('Annulla', 'Cancel')} className="p-1 text-zinc-500 hover:text-zinc-700 disabled:opacity-50"><X className="w-5 h-5"/></button>
                </div>

                <div className="p-5 space-y-4">
                    <p className="text-sm text-zinc-600">
                        {t("Il tavolo tornerà libero, il codice d'accesso non sarà più valido e i clienti collegati verranno scollegati.", 'The table will be free again, the access code will no longer be valid and connected customers will be disconnected.')}
                    </p>

                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-2">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 flex items-center justify-center gap-1"><Users className="w-3 h-3"/>{t('Coperti', 'Covers')}</p>
                            <p className="text-lg font-bold text-zinc-800">{table.seats || '-'}</p>
                        </div>
                        <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-2">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">{t('Ordini', 'Orders')}</p>
                            <p className="text-lg font-bold text-zinc-800">{loading ? '...' : orders.length}</p>
                        </div>
                        <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-2">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 flex items-center justify-center gap-1"><Receipt className="w-3 h-3"/>{t('Totale', 'Total')}</p>
                            <p className="text-lg font-bold text-zinc-800">{loading ? '...' : eur(total)}</p>
                        </div>
                    </div>

                    {!loading && toDecide.length > 0 && !refused && (
                        <div className="rounded-xl bg-red-50 border border-red-300 p-3 flex gap-2 text-sm text-red-900">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
                            <span>
                                {toDecide.length === 1 ? <b>{t('1 ordine è già pagato online e non ancora accettato', '1 order is already paid online and not accepted yet')}</b> : <b>{t(`${toDecide.length} ordini sono già pagati online e non ancora accettati`, `${toDecide.length} orders are already paid online and not accepted yet`)}</b>}
                                {': '}{toDecide.map(c => timeAndTotal(c.id, c.createdAt)).join(', ')}.{' '}
                                {t('Il tavolo si chiude solo dopo: nella pagina Ordini scegli "In cucina" per accettare, oppure "In attesa" e poi "Cancella" per rifiutare.', 'The table can only be closed afterwards: on the Orders page choose "To kitchen" to accept, or "On hold" and then "Delete" to reject.')}
                                {toDecide.some(c => c.paid && !c.paymentAuthorized) && ' ' + t('Se rifiuti un ordine già incassato, rimborsa il cliente dalla Cassa.', 'If you reject an order that was already collected, refund the customer from the Till.')}
                            </span>
                        </div>
                    )}
                    {!loading && toComplete > 0 && (
                        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 flex gap-2 text-sm text-amber-900">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
                            <span>
                                {toComplete === 1 ? <b>{t('1 ordine non è ancora stato servito', '1 order has not been served yet')}</b> : <b>{t(`${toComplete} ordini non sono ancora stati serviti`, `${toComplete} orders have not been served yet`)}</b>}
                                {' '}{t('(accettati o in cucina): chiudendo il tavolo verranno segnati come completati.', '(accepted or in the kitchen): closing the table will mark them as completed.')}
                            </span>
                        </div>
                    )}
                    {!loading && toCancel > 0 && (
                        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 flex gap-2 text-sm text-amber-900">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
                            <span>
                                {toCancel === 1 ? <b>{t('1 ordine dal QR non è mai stato accettato', '1 QR order was never accepted')}</b> : <b>{t(`${toCancel} ordini dal QR non sono mai stati accettati`, `${toCancel} QR orders were never accepted`)}</b>}
                                {t(': chiudendo il tavolo verranno annullati.', ': closing the table will cancel them.')}
                            </span>
                        </div>
                    )}
                    {!loading && toCollect > 0 && (
                        <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 flex gap-2 text-sm text-amber-900">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
                            <span>
                                <b>{t(`Conto non ancora incassato: ${eur(toCollect)}.`, `Bill not yet collected: ${eur(toCollect)}.`)}</b> {t('Dopo la chiusura resterà in Cassa tra le comande da incassare.', 'After closing it will stay in the Till among the orders to collect.')}
                            </span>
                        </div>
                    )}
                    {error && (
                        <p className="text-xs text-zinc-500">{t('Non è stato possibile verificare tutti gli ordini del tavolo: puoi comunque chiuderlo.', "Not all of the table's orders could be checked: you can still close it.")}</p>
                    )}

                    {refused && (
                        <div role="alert" className="rounded-xl bg-red-50 border border-red-300 p-3 flex gap-2 text-sm text-red-900">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0"/>
                            <span>{refused}</span>
                        </div>
                    )}

                    <div className="flex gap-2 pt-2">
                        <button onClick={onCancel} disabled={submitting}
                                className="flex-1 py-2.5 bg-zinc-200 text-zinc-800 font-semibold rounded-lg disabled:opacity-50">{t('Annulla', 'Cancel')}</button>
                        <button onClick={confirm} disabled={submitting}
                                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white font-bold rounded-lg disabled:opacity-50">
                            <LogOut className="w-4 h-4"/>
                            {submitting ? t('Chiusura...', 'Closing...') : toDecide.length === 0 && (unfinished > 0 || toCollect > 0) ? t('Chiudi comunque', 'Close anyway') : t('Chiudi tavolo', 'Close table')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CloseTableModal;
