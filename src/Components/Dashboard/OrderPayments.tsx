import React, { useCallback, useEffect, useState } from 'react';
import { IS_ADMIN, PaymentDto } from '../../types';
import { getComandPaymentsApi } from '../../Utilities/api';
import { useLoginContext } from '../../Context/LoginContext';
import { formatEurCents } from './delivery/deliveryUtils';
import PaymentActionDialog, { isRefundablePayment, isVoidable } from './PaymentActionDialog';
import { refundState, refundStateText } from './orderRefund';
import { Comand } from '../../ComandType';
import { useT } from '../../uiLang';

const STATUS: Record<string, { label: string; labelEn: string; badge: string }> = {
    AUTHORIZED:         { label: 'Autorizzato, non incassato', labelEn: 'Authorised, not captured', badge: 'bg-indigo-100 text-indigo-700' },
    COMPLETED:          { label: 'Incassato',                  labelEn: 'Collected',                badge: 'bg-green-100 text-green-700' },
    PENDING:            { label: 'In attesa',                  labelEn: 'Pending',                  badge: 'bg-yellow-100 text-yellow-700' },
    FAILED:             { label: 'Fallito',                    labelEn: 'Failed',                   badge: 'bg-red-100 text-red-600' },
    CANCELED:           { label: 'Annullato',                  labelEn: 'Cancelled',                badge: 'bg-gray-100 text-gray-500' },
    REFUNDED:           { label: 'Rimborsato',                 labelEn: 'Refunded',                 badge: 'bg-purple-100 text-purple-700' },
    PARTIALLY_REFUNDED: { label: 'Rimborsato in parte',        labelEn: 'Partially refunded',       badge: 'bg-purple-50 text-purple-700' },
};

/**
 * Pagamenti online di una comanda nel dettaglio ordine, con "Annulla pagamento" (autorizzazione non incassata,
 * gratis) e "Rimborsa" (dopo l'incasso, commissione persa). Le azioni sono riservate al titolare.
 * Non mostra nulla se la comanda non ha pagamenti online.
 */
const OrderPayments: React.FC<{ comandId: string; comand?: Comand }> = ({ comandId, comand }) => {
    const { checkVariable } = useLoginContext();
    const t = useT();
    const isAdmin = checkVariable(IS_ADMIN);
    const [payments, setPayments] = useState<PaymentDto[]>([]);
    const [action, setAction] = useState<{ p: PaymentDto; mode: 'cancel' | 'refund' } | null>(null);

    const load = useCallback(async () => {
        const res = await getComandPaymentsApi(comandId);
        if (res.success && res.data) setPayments(res.data.data ?? []);
    }, [comandId]);

    useEffect(() => { load(); }, [load]);

    // Solo i pagamenti significativi: i tentativi aperti o falliti non interessano allo staff
    // Lo stato del rimborso può stare solo sulla comanda: vale per i pagamenti ancora da restituire
    const shown = payments.filter(p => p.status !== 'PENDING' && p.status !== 'FAILED')
        .map(p => (p.refundRequested ?? p.refundFailed) == null && ['AUTHORIZED', 'COMPLETED', 'PARTIALLY_REFUNDED'].includes(p.status)
            ? { ...p, refundRequested: comand?.refundRequested, refundFailed: comand?.refundFailed } : p);
    if (shown.length === 0) return null;

    return (
        <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-sm font-bold text-gray-800 mb-2">{t('Pagamento online', 'Online payment')}</p>
            <ul className="space-y-2">
                {shown.map(p => {
                    const st = STATUS[p.status] ?? { label: p.status, labelEn: p.status, badge: 'bg-gray-100 text-gray-600' };
                    const refund = refundState(p);
                    return (
                        <li key={p.id} className="text-sm">
                            <div className="flex items-center justify-between gap-2">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${st.badge}`}>{t(st.label, st.labelEn)}</span>
                                <span className="font-bold text-gray-900">
                                    {formatEurCents(p.amountCents)}
                                    {(p.refundedCents ?? 0) > 0 && (
                                        <span className="ml-1 text-xs font-semibold text-purple-600">−{formatEurCents(p.refundedCents ?? 0)}</span>
                                    )}
                                </span>
                            </div>
                            {refund && (
                                <p className={`text-xs font-semibold mt-1 ${refund === 'failed' ? 'text-red-700' : 'text-purple-700'}`}>{refundStateText(refund)}</p>
                            )}
                            {isVoidable(p) && !refund && (
                                <p className="text-xs text-gray-500 mt-1">
                                    {t("Verrà incassato quando metti l'ordine in preparazione o lo completi.", 'It will be captured when you start preparing the order or complete it.')}
                                </p>
                            )}
                            {isAdmin && (isVoidable(p) || isRefundablePayment(p)) && (
                                <div className="mt-2 flex gap-2">
                                    {isVoidable(p) && (
                                        <button onClick={() => setAction({ p, mode: 'cancel' })}
                                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100">
                                            {t('Annulla pagamento', 'Cancel payment')}
                                        </button>
                                    )}
                                    {isRefundablePayment(p) && (
                                        <button onClick={() => setAction({ p, mode: 'refund' })}
                                                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100">
                                            {t('Rimborsa', 'Refund')}
                                        </button>
                                    )}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
            {action && (
                <PaymentActionDialog
                    payment={action.p}
                    mode={action.mode}
                    onClose={() => setAction(null)}
                    onDone={() => {
                        setAction(null);
                        load();
                        // Rimborsi Stripe: lo stato REFUNDED arriva dal webhook
                        setTimeout(load, 4000);
                    }}
                />
            )}
        </div>
    );
};

export default OrderPayments;
