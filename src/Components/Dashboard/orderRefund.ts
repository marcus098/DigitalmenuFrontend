import { PaymentDto } from '../../types';
import type { Orders } from '../../Dashboard/Pages/OrderPage';
import { getComandPaymentsApi } from '../../Utilities/api';
import { formatEurCents } from './delivery/deliveryUtils';
import { tr } from '../../uiLang';

/**
 * Annullando o rifiutando un ordine pagato online il server restituisce i soldi da solo: qui le frasi che lo dicono
 * prima di confermare e lo stato del rimborso.
 */

interface RefundFlags { refundRequested?: boolean | null; refundFailed?: boolean | null; status?: string }

/** Di una comanda o di un pagamento: 'pending' = rimborso in corso (non se ne può avviare un altro), 'failed' = da rimborsare a mano. */
export const refundState = (x?: RefundFlags | null): 'pending' | 'failed' | null =>
    !x || x.status === 'REFUNDED' || x.status === 'CANCELED' ? null : x.refundFailed ? 'failed' : x.refundRequested ? 'pending' : null;

export const refundStateText = (state: 'pending' | 'failed'): string =>
    state === 'failed' ? tr('Rimborso non riuscito: rimborsa a mano', 'Refund failed: refund it manually') : tr('Rimborso in corso', 'Refund in progress');

export const hasOnlinePayment = (o: Orders) => !!(o.paid || o.paymentAuthorized);

/** Oltre questo tempo la conferma non aspetta più i pagamenti e usa il totale dell'ordine. */
const PAYMENTS_WAIT_MS = 5000;

/**
 * Che cosa succede ai soldi del cliente se l'ordine viene annullato ('' = niente da restituire). Vale l'elenco dei
 * pagamenti: `paymentAuthorized` in memoria può essere vecchio (l'incasso parte quando l'ordine va in cucina).
 */
export const cancelMoneyNote = async (order: Orders, orderTotalCents: number): Promise<string> => {
    if (!hasOnlinePayment(order)) return '';
    const payments = await Promise.race([
        getComandPaymentsApi(order.id).then(r => (r.success && Array.isArray(r.data?.data) ? r.data!.data : null)),
        new Promise<null>(resolve => setTimeout(() => resolve(null), PAYMENTS_WAIT_MS)),
    ]);
    let charged = 0;
    let held = false;
    const known = (payments ?? []).filter(p => p.status !== 'PENDING' && p.status !== 'FAILED');
    known.forEach((p: PaymentDto) => {
        if (p.status === 'AUTHORIZED' && !p.capturedUpfront) held = true;
        else if (p.status === 'AUTHORIZED' || p.status === 'COMPLETED' || p.status === 'PARTIALLY_REFUNDED') charged += p.amountCents - (p.refundedCents ?? 0);
    });
    if (known.length === 0) {
        if (order.paymentAuthorized && order.status !== 'PROGRESS') held = true;
        else charged = orderTotalCents;
    }
    // Già completato una volta (poi riaperto) o con il conto chiuso: il server non rimborsa da solo
    const served = !!order.raw?.checkout || !!order.raw?.history?.some(h => h.to === 'COMPLETED');
    return [
        charged > 0 && (served
            ? tr(`Il cliente ha già pagato ${formatEurCents(charged)}. L'ordine era già stato completato, quindi il rimborso non parte da solo: fallo dalla Cassa.`,
                `The customer has already paid ${formatEurCents(charged)}. The order had already been completed, so the refund does not start by itself: do it from the Till.`)
            : tr(`Il cliente ha già pagato ${formatEurCents(charged)}: annullando l'ordine viene rimborsato.`,
                `The customer has already paid ${formatEurCents(charged)}: cancelling the order refunds them.`)),
        held && tr('La somma bloccata sulla carta viene liberata, il cliente non paga niente.',
            'The amount held on the card is released, the customer pays nothing.'),
    ].filter(Boolean).join(' ');
};
