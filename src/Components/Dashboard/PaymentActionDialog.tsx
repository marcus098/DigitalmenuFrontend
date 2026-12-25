import React, { useState } from 'react';
import { PaymentDto } from '../../types';
import { cancelPaymentApi, refundPaymentApi } from '../../Utilities/api';
import { useNotification } from '../../Context/NotificationContext';
import { formatEurCents } from './delivery/deliveryUtils';
import { refundState } from './orderRefund';
import { useT } from '../../uiLang';

/**
 * Azioni dello staff su un pagamento online, con le commissioni spiegate:
 * - "Annulla pagamento" su un'autorizzazione carta non ancora incassata: gratis, il cliente non viene addebitato;
 * - "Rimborsa" su un pagamento incassato: il cliente riavrà i soldi, ma la commissione del provider non torna.
 */

/** Pagamento carta solo autorizzato (non incassato): si annulla senza commissioni. */
export const isVoidable = (p: PaymentDto) => p.status === 'AUTHORIZED' && !p.capturedUpfront && refundState(p) !== 'pending';
/**
 * Pagamento incassato: solo rimborso, la commissione non torna. (Un ordine SumUp "su richiesta" già addebitato si
 * rimborsa rifiutando l'ordine: a mano solo se quel rimborso non è riuscito.) Mai mentre il server sta già rimborsando.
 */
export const isRefundablePayment = (p: PaymentDto) => refundState(p) !== 'pending'
    && (p.status === 'COMPLETED' || p.status === 'PARTIALLY_REFUNDED'
        || (p.status === 'AUTHORIZED' && !!p.capturedUpfront && refundState(p) === 'failed'));

const refundedOf = (p: PaymentDto) => p.refundedCents ?? 0;
const netCents = (p: PaymentDto) => p.amountCents - refundedOf(p);
const providerName = (p: PaymentDto) => (p.provider === 'SUMUP' ? 'SumUp' : 'Stripe');

const apiError = (message: string | undefined, fallback: string) =>
    message && !message.startsWith('Request failed') ? message : fallback;

interface Props {
    payment: PaymentDto;
    mode: 'cancel' | 'refund';
    onClose: () => void;
    /** Operazione riuscita: lo stato definitivo può arrivare in differita (webhook del provider). */
    onDone: () => void;
}

const PaymentActionDialog: React.FC<Props> = ({ payment, mode, onClose, onDone }) => {
    const { addNotification } = useNotification();
    const t = useT();
    const [busy, setBusy] = useState(false);
    const [amount, setAmount] = useState((netCents(payment) / 100).toFixed(2));
    const order = payment.comandId ? t(`Ordine ${payment.comandId.slice(0, 8)}… · `, `Order ${payment.comandId.slice(0, 8)}… · `) : '';

    const confirm = async () => {
        if (mode === 'cancel') {
            setBusy(true);
            const res = await cancelPaymentApi(payment.id);
            setBusy(false);
            if (res.success) {
                addNotification({ type: 'success', message: t('Pagamento annullato: nessun addebito al cliente, nessuna commissione', 'Payment cancelled: the customer is not charged and no fee applies') });
                onDone();
            } else {
                addNotification({ type: 'error', message: apiError(res.message, t("Impossibile annullare il pagamento", "Could not cancel the payment")) });
            }
            return;
        }
        const remaining = netCents(payment);
        const cents = Math.round(parseFloat(amount.replace(',', '.')) * 100);
        if (!Number.isFinite(cents) || cents <= 0 || cents > remaining) {
            addNotification({ type: 'warning', message: t(`Importo non valido (massimo ${formatEurCents(remaining)})`, `Invalid amount (maximum ${formatEurCents(remaining)})`) });
            return;
        }
        setBusy(true);
        const res = await refundPaymentApi(payment.id, cents === remaining ? undefined : cents);
        setBusy(false);
        if (res.success) {
            addNotification({ type: 'success', message: t('Rimborso avviato: lo stato si aggiornerà a breve', 'Refund started: the status will update shortly') });
            onDone();
        } else {
            addNotification({ type: 'error', message: apiError(res.message, t('Errore durante il rimborso', 'Refund failed')) });
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => !busy && onClose()}>
            <div role="dialog" aria-modal="true" aria-labelledby="payment-action-title"
                 className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto"
                 onClick={e => e.stopPropagation()}>
                {mode === 'cancel' ? (
                    <>
                        <h3 id="payment-action-title" className="text-xl font-bold text-gray-800 mb-1">{t('Annullare il pagamento?', 'Cancel the payment?')}</h3>
                        <p className="text-sm text-gray-500 mb-4">
                            {order}{formatEurCents(payment.amountCents)} {t('autorizzati sulla carta del cliente, non ancora incassati.', "authorised on the customer's card, not yet captured.")}
                        </p>
                        <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-800">
                            <strong>{t('Nessuna commissione.', 'No fee.')}</strong> {t("L'autorizzazione viene rilasciata: il cliente non viene addebitato e l'importo bloccato torna disponibile sulla sua carta.", 'The authorisation is released: the customer is not charged and the held amount becomes available on their card again.')}
                        </div>
                        <p className="text-xs text-gray-500 mt-3">
                            {t("L'ordine non viene eliminato ma non risulterà più pagato online: se lo prepari comunque, incassalo in altro modo. L'operazione non è annullabile.", "The order is not deleted but will no longer show as paid online: if you still prepare it, collect payment another way. This cannot be undone.")}
                        </p>
                    </>
                ) : (
                    <>
                        <h3 id="payment-action-title" className="text-xl font-bold text-gray-800 mb-1">{t('Rimborsare il pagamento?', 'Refund the payment?')}</h3>
                        <p className="text-sm text-gray-500 mb-4">
                            {order}{t('pagato', 'paid')} {formatEurCents(payment.amountCents)}
                            {refundedOf(payment) > 0 ? t(`, già rimborsati ${formatEurCents(refundedOf(payment))}`, `, already refunded ${formatEurCents(refundedOf(payment))}`) : ''}.
                            {' '}{t("Il cliente riceverà l'importo sul metodo di pagamento usato (di solito in 5-10 giorni lavorativi).", 'The customer will receive the amount on the payment method used (usually within 5-10 working days).')}
                        </p>
                        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900 mb-4">
                            <strong>{t('La commissione non viene restituita.', 'The fee is not returned.')}</strong>{' '}
                            {payment.provider === 'SUMUP'
                                ? t("Il pagamento è già stato incassato: SumUp trattiene la commissione dell'incasso originale (salvo rimborso prima del versamento sul tuo conto). Serve saldo SumUp sufficiente.", "The payment has already been captured: SumUp keeps the fee of the original charge (unless refunded before the payout to your account). A sufficient SumUp balance is required.")
                                : t("Il pagamento è già stato incassato: Stripe trattiene la commissione dell'incasso originale.", "The payment has already been captured: Stripe keeps the fee of the original charge.")}
                        </div>
                        <label className="label-style" htmlFor="refund-amount">{t('Importo da rimborsare (€)', 'Amount to refund (€)')}</label>
                        <input
                            id="refund-amount"
                            type="number"
                            inputMode="decimal"
                            min="0.01"
                            step="0.01"
                            max={(netCents(payment) / 100).toFixed(2)}
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            className="input-style"
                        />
                        <p className="text-xs text-gray-400 mt-1">
                            {t('Massimo', 'Maximum')} {formatEurCents(netCents(payment))} · {providerName(payment)} · {t("l'operazione non è annullabile.", 'this cannot be undone.')}
                        </p>
                    </>
                )}
                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={onClose} disabled={busy} className="btn-secondary">{t('Indietro', 'Back')}</button>
                    <button
                        onClick={confirm}
                        disabled={busy}
                        className={`px-4 py-2 rounded-lg font-semibold text-white disabled:opacity-50 ${
                            mode === 'cancel' ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-600 hover:bg-purple-700'
                        }`}
                    >
                        {busy ? t('Attendere…', 'Please wait…') : mode === 'cancel' ? t('Annulla pagamento', 'Cancel payment') : t('Rimborsa', 'Refund')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PaymentActionDialog;
