import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useData } from '../../Context/DataContext';
import { clearTableSession, emptyCart, getOrCreateClientSessionId, getTableSession } from '../../Utilities/Utilities';
import { useTableSessionSSE } from '../../Hooks/useTableSessionSSE';
import { TableSessionState } from '../../types';
import { Comand } from '../../ComandType';
import { getClientOrderApi } from '../../Utilities/api';
import ComandLines from '../../Components/Client/ComandLines';
import OrdersClosed from '../../Components/Client/OrdersClosed';
import { useVenueModules } from '../../Utilities/entitlements';
import { useMenuT } from '../menuI18n';
import { Check, ChefHat, Clock, PartyPopper, ReceiptText } from 'lucide-react';

const COMAND_STATUS_LABEL: Record<string, string> = {
    AWAIT: 'Inviato',
    PENDING: 'Inviato',
    PROGRESS: 'In preparazione',
    COMPLETED: 'Pronto!',
    AWAIT_PAYMENT: 'Da pagare',
    AWAIT_APPROVAL: 'In attesa di conferma',
    DELETED: 'Annullato',
};

/** Comande per cui il carrello è già stato svuotato dopo l'invio. */
const CART_CLEARED_KEY = 'rf_cart_cleared_comands';

const TableLivePage: React.FC = () => {
    const { localname } = useParams();
    const navigate = useNavigate();
    const { styles } = useData();
    const venueModules = useVenueModules();
    const t = useMenuT();
    // Ordini chiusi: chi è al tavolo vede ancora quello che ha già ordinato, ma non può aggiungere né pagare
    const canOrder = venueModules.has('SALA');
    const canPay = venueModules.has('ONLINE');

    const stored = useMemo(() => getTableSession(), []);
    const clientSessionId = useMemo(() => getOrCreateClientSessionId(), []);
    const [state, setState] = useState<TableSessionState | null>(null);
    const [loaded, setLoaded] = useState<boolean>(false);
    const [onlyMine, setOnlyMine] = useState<boolean>(false);

    const primaryColor = styles?.primary?.trim() || 'var(--menu-accent)';

    useEffect(() => {
        if (!stored) {
            navigate(`/${localname ?? ''}`, { replace: true });
        }
    }, [stored, localname, navigate]);

    const onState = useCallback((s: TableSessionState) => {
        setState(s);
        setLoaded(true);
        // La mia bozza è diventata una comanda: svuoto il carrello UNA volta per comanda
        // (se poi il cliente aggiunge altro, tornando qui non deve perdere il nuovo carrello)
        const mine = (s.comands ?? []).filter(c => c.clientSessionId === clientSessionId).map(c => c.comandId);
        if (mine.length > 0) {
            try {
                const handled: string[] = JSON.parse(localStorage.getItem(CART_CLEARED_KEY) || '[]');
                const fresh = mine.filter(id => !handled.includes(id));
                if (fresh.length > 0) {
                    emptyCart();
                    localStorage.setItem(CART_CLEARED_KEY, JSON.stringify([...handled, ...fresh].slice(-50)));
                }
            } catch {
                /* noop */
            }
        }
    }, [clientSessionId]);

    useTableSessionSSE(stored?.sessionId ?? null, clientSessionId, onState);

    // Dettaglio delle comande (righe, varianti, prezzi del server): lo stato del tavolo ha solo id e stato
    const [details, setDetails] = useState<Record<string, Comand>>({});
    const comandIdsKey = (state?.comands ?? []).map(c => c.comandId).join(',');
    useEffect(() => {
        const missing = comandIdsKey ? comandIdsKey.split(',').filter(id => !details[id]) : [];
        if (missing.length === 0) return;
        let cancelled = false;
        Promise.all(missing.map(id => getClientOrderApi(id).then(r => [id, r.success ? r.data : null] as const)))
            .then(results => {
                if (cancelled) return;
                setDetails(prev => {
                    const next = { ...prev };
                    results.forEach(([id, data]) => { if (data) next[id] = data; });
                    return next;
                });
            });
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [comandIdsKey]);

    if (!canOrder && !state) return <OrdersClosed />;

    if (!stored || !loaded || !state) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--menu-bg)' }}>
                <p style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>Caricamento stato tavolo...</p>
            </div>
        );
    }

    if (state.status === 'CLOSED') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--menu-bg)' }}>
                <div className="max-w-sm w-full text-center p-6 rounded-2xl" style={{ background: 'var(--menu-surface)', border: '1px solid var(--menu-border)' }}>
                    <PartyPopper className="w-12 h-12 mx-auto mb-3" style={{ color: primaryColor }} />
                    <h1 className="font-semibold mb-2" style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-display)', fontSize: '1.3rem' }}>
                        Sessione chiusa
                    </h1>
                    <p className="text-sm mb-5" style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>
                        Il cameriere ha chiuso il tavolo. Grazie e arrivederci!
                    </p>
                    <button
                        onClick={() => { clearTableSession(); navigate(`/${localname}`); }}
                        className="px-5 py-2.5 rounded-full text-sm font-semibold"
                        style={{ background: primaryColor, color: 'var(--menu-accent-text)', fontFamily: 'var(--menu-font-body)' }}
                    >
                        Home
                    </button>
                </div>
            </div>
        );
    }

    const clients = state.clients ?? [];
    const comands = state.comands ?? [];
    const clientLabelById = new Map(clients.map(c => [c.clientSessionId, c.label]));
    const filteredComands = onlyMine
        ? comands.filter(c => c.clientSessionId === clientSessionId)
        : comands;

    const allCompleted = comands.length > 0 && comands.every(c => c.status === 'COMPLETED');

    return (
        <div className="min-h-screen px-4 pt-6 pb-12" style={{ background: 'var(--menu-bg)' }}>
            <div className="max-w-md mx-auto">
                <h1 className="font-semibold mb-1" style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-display)', fontSize: '1.7rem' }}>
                    Stato tavolo
                </h1>
                <p className="text-sm mb-5" style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>
                    {state.tableName} · {clients.length} {clients.length === 1 ? 'persona' : 'persone'}
                </p>

                <div
                    className="inline-flex rounded-full p-1 mb-5"
                    style={{ background: 'var(--menu-input-bg)', border: '1px solid var(--menu-border)' }}
                >
                    <button
                        onClick={() => setOnlyMine(false)}
                        className="px-4 py-1.5 rounded-full text-xs font-semibold"
                        style={{
                            background: !onlyMine ? primaryColor : 'transparent',
                            color: !onlyMine ? 'var(--menu-accent-text)' : 'var(--menu-text)',
                            fontFamily: 'var(--menu-font-body)',
                            border: 'none',
                            cursor: 'pointer',
                        }}
                    >
                        Tutti
                    </button>
                    <button
                        onClick={() => setOnlyMine(true)}
                        className="px-4 py-1.5 rounded-full text-xs font-semibold"
                        style={{
                            background: onlyMine ? primaryColor : 'transparent',
                            color: onlyMine ? 'var(--menu-accent-text)' : 'var(--menu-text)',
                            fontFamily: 'var(--menu-font-body)',
                            border: 'none',
                            cursor: 'pointer',
                        }}
                    >
                        Solo i miei
                    </button>
                </div>

                {filteredComands.length === 0 ? (
                    <div className="text-center py-12 rounded-2xl" style={{ background: 'var(--menu-surface)', border: '1px solid var(--menu-border)' }}>
                        <p className="text-sm" style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>
                            Nessun ordine.
                        </p>
                    </div>
                ) : (
                    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--menu-surface)', border: '1px solid var(--menu-border)' }}>
                        {filteredComands.map((c, idx) => {
                            const label = clientLabelById.get(c.clientSessionId) ?? 'Cliente';
                            const statusLabel = c.status === 'AWAIT_PAYMENT' && !canPay ? t('notSent') : COMAND_STATUS_LABEL[c.status] ?? c.status;
                            const isMine = c.clientSessionId === clientSessionId;
                            const Icon = c.status === 'COMPLETED' ? Check : c.status === 'PROGRESS' ? ChefHat : Clock;
                            return (
                                <div
                                    key={c.comandId}
                                    className="px-4 py-3"
                                    style={{ borderTop: idx === 0 ? 'none' : '1px solid var(--menu-border)' }}
                                >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Icon className="w-5 h-5" style={{ color: c.status === 'COMPLETED' ? '#22c55e' : primaryColor }} />
                                        <div>
                                            <p className="text-sm font-semibold" style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-body)' }}>
                                                {label}{isMine ? ' (tu)' : ''}
                                            </p>
                                            <p className="text-xs font-mono" style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>
                                                #{c.comandId.split('_')[0]}
                                            </p>
                                        </div>
                                    </div>
                                    {isMine && c.status === 'AWAIT_PAYMENT' && canPay ? (
                                        <button
                                            onClick={() => navigate(`/${localname}/payment/${c.comandId}`)}
                                            className="text-xs font-bold px-3 py-1.5 rounded-full"
                                            style={{ background: primaryColor, color: 'var(--menu-accent-text)', fontFamily: 'var(--menu-font-body)' }}
                                        >
                                            Paga
                                        </button>
                                    ) : (
                                    <span
                                        className="text-xs font-semibold px-2 py-1 rounded-full"
                                        style={{
                                            background: c.status === 'COMPLETED' ? 'rgba(34,197,94,0.15)' : 'var(--menu-input-bg)',
                                            color: c.status === 'COMPLETED' ? '#22c55e' : 'var(--menu-text)',
                                            fontFamily: 'var(--menu-font-body)',
                                        }}
                                    >
                                        {statusLabel}
                                    </span>
                                    )}
                                </div>
                                {details[c.comandId] && (
                                    <div className="mt-2 pl-8">
                                        <ComandLines comand={details[c.comandId]} compact />
                                    </div>
                                )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {allCompleted && (
                    <div className="mt-6 text-center p-5 rounded-2xl" style={{ background: 'color-mix(in srgb, #22c55e 12%, transparent)', border: '1px dashed #22c55e' }}>
                        <PartyPopper className="w-10 h-10 mx-auto mb-2" style={{ color: '#22c55e' }} />
                        <p className="font-semibold" style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-display)' }}>
                            Tutto pronto, buon appetito!
                        </p>
                    </div>
                )}

                {!canOrder && (
                    <p role="status" className="mt-6 text-sm text-center" style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-body)' }}>
                        {t('ordersClosed')}
                    </p>
                )}
                <button
                    onClick={() => navigate(`/${localname}/Categories${canOrder ? `?table=${stored.tableId}` : ''}`)}
                    className="w-full mt-6 py-3 rounded-2xl text-sm font-semibold"
                    style={{
                        background: primaryColor,
                        color: 'var(--menu-accent-text)',
                        fontFamily: 'var(--menu-font-body)',
                        border: 'none',
                        cursor: 'pointer',
                    }}
                >
                    {canOrder ? 'Aggiungi altro ordine' : t('backToMenu')}
                </button>

                <button
                    onClick={() => navigate(`/${localname}/history`)}
                    className="w-full mt-3 py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2"
                    style={{
                        background: 'transparent',
                        color: 'var(--menu-text)',
                        fontFamily: 'var(--menu-font-body)',
                        border: '1px solid var(--menu-border)',
                        cursor: 'pointer',
                    }}
                >
                    <ReceiptText className="w-4 h-4" aria-hidden="true" />
                    Dettaglio ordini
                </button>
            </div>
        </div>
    );
};

export default TableLivePage;
