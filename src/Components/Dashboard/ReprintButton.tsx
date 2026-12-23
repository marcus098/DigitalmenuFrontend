import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { useNotification } from '../../Context/NotificationContext';
import { reprintComandApi } from '../../Utilities/printApi';
import { useT } from '../../uiLang';

type Props = {
    comandId: string;
    /** Stampante specifica; se assente ristampa su tutte le stampanti con prodotti della comanda. */
    printerId?: string;
    className?: string;
    compact?: boolean;
};

const ReprintButton: React.FC<Props> = ({ comandId, printerId, className, compact }) => {
    const { addNotification } = useNotification();
    const t = useT();
    const [busy, setBusy] = useState(false);

    const onClick = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (busy) return;
        setBusy(true);
        const res = await reprintComandApi(comandId, printerId);
        setBusy(false);
        if (res.success && res.data) {
            const n = res.data.enqueued;
            addNotification(n > 0
                ? { message: n === 1 ? t('Ristampa inviata', 'Reprint sent') : t(`Ristampa inviata a ${n} stampanti`, `Reprint sent to ${n} printers`), type: 'success' }
                : { message: t('Nessuna stampante configurata per questa comanda', 'No printer configured for this ticket'), type: 'error' });
        } else {
            addNotification({ message: t('Errore ristampa comanda', 'Ticket reprint failed'), type: 'error' });
        }
    };

    return (
        <button onClick={onClick} disabled={busy} title={t('Ristampa comanda', 'Reprint ticket')}
                className={className ?? 'inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-gray-200 hover:border-primary hover:text-primary rounded-md px-2.5 py-1.5 disabled:opacity-50'}>
            <Printer className="w-3.5 h-3.5" />
            {!compact && (busy ? t('Invio…', 'Sending…') : t('Ristampa', 'Reprint'))}
        </button>
    );
};

export default ReprintButton;
