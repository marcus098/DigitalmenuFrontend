import React, {useContext, useEffect, useRef, useState} from "react";
import OrderModal from "../../Components/OrderModal";
import OrderCard from "../../Components/OrderCard";
import OrderEditModal from "../../Components/Dashboard/OrderEditModal";
import {IS_ADMIN, IS_WAITER} from "../../types";
import {useData} from "../../Context/DataContext";
import {getCompletedApi, getDeletedApi} from "../../Utilities/api";
import {useNotification} from "../../Context/NotificationContext";
import CustomLoading from "../../Components/CustomLoading";
import {reprintComandApi} from "../../Utilities/printApi";
import {getTakeawayPauseApi, pauseTakeawayApi, resumeTakeawayApi, TakeawayPauseStatus} from "../../Utilities/api";
import {localIsoDate} from "../../Utilities/dates";
import {LoginContext} from "../../Context/LoginContext";
import {useTabletPrinting} from "../../Hooks/useTabletPrinting";
import {Comand, SelectedVariant} from "../../ComandType";
import SelectedVariantChips from "../../Components/Dashboard/SelectedVariantChips";
import DeletePopup from "../../Components/DeletePopup";
import {cancelMoneyNote, hasOnlinePayment} from "../../Components/Dashboard/orderRefund";
import {ComandDelivery} from "../../deliveryTypes";
import {useT, useUiLocale} from "../../uiLang";

/** Countdown "m:ss" verso una scadenza ISO; "scaduto" se passata. */
const Countdown: React.FC<{ deadline?: string }> = ({deadline}) => {
    const t = useT()
    const [now, setNow] = useState(Date.now())
    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(t)
    }, [])
    if (!deadline) return null
    const ms = new Date(deadline).getTime() - now
    if (Number.isNaN(ms)) return null
    if (ms <= 0) return <span className="font-mono font-bold text-red-700">{t('scaduto', 'expired')}</span>
    const s = Math.floor(ms / 1000)
    return (
        <span className={`font-mono font-bold ${s < 120 ? 'text-red-700' : 'text-orange-700'}`}>
            {Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}
        </span>
    )
}

export interface OrderItem {
    productName: string;
    categoryName: string;
    total: number;
    additionalIngredients: string[];
    removedIngredients: string[];
    notes: string;
    option?: string
    quantity: number
    /** Varianti scelte (impasto, mozzarella, ...): quelle highlight vanno in evidenza */
    variants?: SelectedVariant[]
}

export interface Orders {
    id: string;
    userId: string;
    tableName?: string;
    status: 'PROGRESS' | 'COMPLETED' | 'DELETED' | 'AWAIT' | 'PENDING' | 'AWAIT_PAYMENT' | 'AWAIT_APPROVAL';
    items: OrderItem[];
    time?: string
    address?: string
    phone?: string
    name?: string
    createdAt: string
    /** Pagato online (Stripe o SumUp) */
    paid?: boolean
    /** Ordine "su richiesta": scadenza entro cui accettare/rifiutare */
    approvalDeadline?: string
    approvalRequired?: boolean
    /** Importo autorizzato, incassato all'accettazione */
    paymentAuthorized?: boolean
    /** Consegna a domicilio: snapshot indirizzo/tariffa/pagamento/fase */
    delivery?: ComandDelivery
    orderType?: string
    /** Totale calcolato dal server (prodotti + consegna), centesimi */
    totalCents?: number
    /** Nome del cameriere/operatore che ha preso l'ordine (assente = ordine del cliente) */
    takenBy?: string
    /** Comanda originale del server: righe con gli id, versione, storico, chiusura conto */
    raw?: Comand
}

/** Totale di un ordine in centesimi (server se presente, altrimenti prodotti + consegna). */
export const orderTotalCents = (o: Orders): number =>
    typeof o.totalCents === 'number' && o.totalCents > 0 ? o.totalCents
        : Math.round(o.items.reduce((s, it) => s + (it.total || 0) * it.quantity, 0) * 100) + (o.delivery?.feeCents ?? 0)


type StatusFilter = 'ALL' | 'AWAIT' | 'PENDING' | 'PROGRESS' | 'COMPLETED' | 'DELETED'

// Classi Tailwind scritte per intero: con `bg-${color}-600` il purge non le generava e il filtro attivo non si vedeva
const STATUS_FILTERS: { label: string, labelEn: string, value: StatusFilter, active: string, idle: string }[] = [
    {label: 'Tutti', labelEn: 'All', value: 'ALL', active: 'bg-gray-700 text-white border-gray-700', idle: 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'},
    {label: 'Nuovi', labelEn: 'New', value: 'AWAIT', active: 'bg-amber-500 text-white border-amber-500', idle: 'bg-white text-amber-700 border-amber-300 hover:bg-amber-50'},
    {label: 'In attesa', labelEn: 'On hold', value: 'PENDING', active: 'bg-blue-600 text-white border-blue-600', idle: 'bg-white text-blue-700 border-blue-300 hover:bg-blue-50'},
    {label: 'In cucina', labelEn: 'In the kitchen', value: 'PROGRESS', active: 'bg-yellow-500 text-white border-yellow-500', idle: 'bg-white text-yellow-700 border-yellow-300 hover:bg-yellow-50'},
    {label: 'Completati', labelEn: 'Completed', value: 'COMPLETED', active: 'bg-green-600 text-white border-green-600', idle: 'bg-white text-green-700 border-green-300 hover:bg-green-50'},
    {label: 'Cancellati', labelEn: 'Deleted', value: 'DELETED', active: 'bg-red-600 text-white border-red-600', idle: 'bg-white text-red-700 border-red-300 hover:bg-red-50'},
]

const isHistorical = (s: StatusFilter) => s === 'COMPLETED' || s === 'DELETED'

/** Giorno locale (YYYY-MM-DD) di una data ISO del server. */
const isSameDay = (iso: string | undefined, day: string): boolean => {
    if (!iso) return false
    const d = new Date(iso)
    return Number.isNaN(d.getTime()) ? iso.startsWith(day) : localIsoDate(d) === day
}

const OrdersPage: React.FC = () => {
    const { comands, tablesMap, mapRawOrderToOrder, changeComandStatus, approveComand, rejectComand, orderEventTick } = useData()
    const loginCtx = useContext(LoginContext)
    const [pause, setPause] = useState<TakeawayPauseStatus | null>(null)
    const [pauseBusy, setPauseBusy] = useState(false)
    const [busyId, setBusyId] = useState<string | null>(null)
    // Annullamento da confermare: note = che cosa succede ai soldi del cliente (null = lo sto ancora leggendo)
    const [cancelling, setCancelling] = useState<{ order: Orders, note: string | null } | null>(null)
    const [cancelBusy, setCancelBusy] = useState(false)
    const [singleOrder, setSingleOrder] = useState<Orders | null>(null)
    // Ordine in modifica (righe): solo staff, ordini aperti
    const [editOrder, setEditOrder] = useState<Orders | null>(null)
    const canEdit = !!loginCtx && (loginCtx.checkVariable(IS_ADMIN) || loginCtx.checkVariable(IS_WAITER))
    const [ordersList, setOrdersList] = useState<Orders[]>([]);
    const [filterStatus, setFilterStatus] = useState<StatusFilter>('ALL');
    // '' = tutti i giorni (solo per gli ordini aperti); completati/cancellati si leggono sempre per giorno (default oggi)
    const [filterDate, setFilterDate] = useState<string>('')
    const historicalDate = filterDate || localIsoDate()
    // Solo l'ultima richiesta dello storico può aggiornare la lista (cambi rapidi di filtro/data)
    const historicalReq = useRef(0)
    const [myLoading, setMyLoading] = useState<boolean>(false)
    const [historicalOrders, setHistoricalOrders] = useState<Orders[]>([]);
    // Solo consegne a domicilio
    const [onlyDelivery, setOnlyDelivery] = useState(false)

    const { addNotification } = useNotification()
    const t = useT()
    const locale = useUiLocale()
    const tablet = useTabletPrinting()

    const handleReprint = async (comandId: string) => {
        if (tablet.configured) {
            // Stampa dal tablet (sincrona rispetto al tocco); la coda server solo se ci sono anche stampanti Star/bridge.
            const jobs: Promise<unknown>[] = []
            if (tablet.tabletPrintEnabled) jobs.push(tablet.run(comandId, true))
            if (tablet.queuedPrinters) {
                jobs.push(reprintComandApi(comandId).then(res => {
                    if (!res.success) addNotification({message: t("Errore invio stampa", "Print send failed"), type: "error"})
                    else if (!tablet.tabletPrintEnabled) addNotification({message: t("Comanda inviata in stampa", "Ticket sent to print"), type: "success"})
                }))
            }
            if (jobs.length === 0) {
                addNotification({message: tablet.unavailableReason || t("Nessuna stampante attiva", "No active printer"), type: "error"})
            }
            await Promise.all(jobs)
            return
        }
        const res = await reprintComandApi(comandId)
        if (res.success && (res.data as any)?.enqueued !== 0) {
            addNotification({message: t("Comanda inviata in stampa", "Ticket sent to print"), type: "success"})
        } else if (res.success) {
            addNotification({message: t("Nessuna stampante attiva per questa comanda", "No active printer for this ticket"), type: "error"})
        } else {
            addNotification({message: t("Errore invio stampa", "Print send failed"), type: "error"})
        }
    }

    useEffect(() => {
        setOrdersList([...mapRawOrderToOrder()])
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [comands, tablesMap]);

    // Stato "Sospendi asporto" (accesso rapido nei momenti di punta)
    useEffect(() => {
        getTakeawayPauseApi().then(r => { if (r.success && r.data) setPause(r.data) })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loginCtx?.user?.idAgency]);

    const togglePause = async () => {
        setPauseBusy(true)
        const r = pause?.paused ? await resumeTakeawayApi() : await pauseTakeawayApi()
        setPauseBusy(false)
        if (r.success && r.data) {
            setPause(r.data)
            addNotification({message: r.data.paused ? t("Asporto sospeso", "Takeaway paused") : t("Asporto riattivato", "Takeaway resumed"), type: "success"})
        } else {
            addNotification({message: t("Errore aggiornamento asporto", "Error updating takeaway"), type: "error"})
        }
    }

    const handleApprove = async (id: string) => {
        setBusyId(id)
        await approveComand(id)
        setBusyId(null)
    }

    /** "Da approvare" con stampa dal tablet: approvazione e download del ticket in parallelo. */
    const handleApproveAndPrint = async (id: string) => {
        setBusyId(id)
        await tablet.run(id, false, () => approveComand(id))
        setBusyId(null)
    }

    /** Nuovo ordine (AWAIT/PENDING) → In cucina + stampa dal tablet. */
    const handleAcceptAndPrint = (id: string) => {
        void tablet.run(id, false, () => changeComandStatus(id, "PROGRESS"))
    }

    const handleReject = async (order: Orders) => {
        const id = order.id
        setBusyId(id)
        const note = await cancelMoneyNote(order, orderTotalCents(order))
        setBusyId(null)
        const reason = window.prompt((note && note + "\n\n") + t("Motivo del rifiuto (facoltativo, verrà mostrato al cliente):", "Reason for rejection (optional, shown to the customer):"), "")
        if (reason === null) return
        setBusyId(id)
        await rejectComand(id, reason.trim() || undefined)
        setBusyId(null)
    }

    // Ordini "su richiesta": sezione dedicata in cima, ordinati per scadenza
    const toApprove = ordersList
        .filter(o => o.status === 'AWAIT_APPROVAL')
        .sort((a, b) => (a.approvalDeadline || '').localeCompare(b.approvalDeadline || ''))

    const loadHistorical = async (completed: boolean, silent: boolean) => {
        const req = ++historicalReq.current
        if (!silent) setMyLoading(true)
        const response = completed ? await getCompletedApi(historicalDate) : await getDeletedApi(historicalDate)
        if (req !== historicalReq.current) return
        if (response.success) {
            setHistoricalOrders(mapRawOrderToOrder(response.data || []) || [])
        } else {
            addNotification({message: t("Errore caricamento", "Loading error"), type: "error"})
        }
        setMyLoading(false)
    }

    useEffect(() => {
        if (isHistorical(filterStatus)) {
            loadHistorical(filterStatus === 'COMPLETED', false)
        } else {
            historicalReq.current++
            setMyLoading(false)
            setHistoricalOrders([])
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterStatus, historicalDate]);

    // Un ordine completato/cancellato mentre si guarda lo storico: si rilegge senza overlay
    useEffect(() => {
        if (orderEventTick > 0 && isHistorical(filterStatus)) loadHistorical(filterStatus === 'COMPLETED', true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [orderEventTick]);

    const handleChangeStatus = async (value: string, newStatus: "PROGRESS" | "COMPLETED" | "DELETED" | "PENDING") => {
        const order = ordersList.find(o => o.id === value)
        // Rifiutare un ordine nuovo o annullarne uno pagato online: prima si conferma
        if (newStatus === "DELETED" && order && (order.status === "AWAIT" || hasOnlinePayment(order))) {
            setCancelling({order, note: hasOnlinePayment(order) ? null : ''})
            const note = await cancelMoneyNote(order, orderTotalCents(order))
            setCancelling(c => c?.order.id === order.id ? {...c, note} : c)
            return
        }
        await changeComandStatus(value, newStatus)
    }

    const confirmCancel = async () => {
        if (!cancelling || cancelBusy) return
        setCancelBusy(true)
        await changeComandStatus(cancelling.order.id, "DELETED")
        setCancelBusy(false)
        setCancelling(null)
    }

    // Storico: il server filtra già per stato e giorno. Ordini aperti: stato e (se scelto) giorno di creazione.
    const filteredByStatus = isHistorical(filterStatus)
        ? historicalOrders.filter(o => o.status === filterStatus)
        : ordersList.filter(o => o.status !== 'AWAIT_APPROVAL' && o.status !== 'AWAIT_PAYMENT'
            && (filterStatus === 'ALL' || o.status === filterStatus)
            && (!filterDate || isSameDay(o.createdAt, filterDate)));
    const deliveryCount = filteredByStatus.filter(o => !!o.delivery).length
    const filteredOrders = onlyDelivery ? filteredByStatus.filter(o => !!o.delivery) : filteredByStatus


    return (
        <div className="p-4">
            {myLoading && <CustomLoading isFullPage={true} isTransparent={true} message={"Loading..."}/>}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h1 className="text-2xl font-bold">{t('Gestione Ordini', 'Order Management')}</h1>
                {pause && (
                    <button
                        onClick={togglePause}
                        disabled={pauseBusy}
                        className={`px-4 py-2 rounded-lg text-sm font-bold shadow-sm disabled:opacity-50 ${
                            pause.paused ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-white border border-red-300 text-red-700 hover:bg-red-50'
                        }`}
                        title={t('Blocca temporaneamente i nuovi ordini da asporto online', 'Temporarily block new online takeaway orders')}
                    >
                        {pause.paused
                            ? `${t('Asporto sospeso', 'Takeaway paused')}${pause.pausedUntil ? t(' fino alle ', ' until ') + new Date(pause.pausedUntil).toLocaleTimeString(locale, {hour: '2-digit', minute: '2-digit'}) : ''} — ${t('Riprendi', 'Resume')}`
                            : t('Sospendi asporto', 'Pause takeaway')}
                    </button>
                )}
            </div>

            {toApprove.length > 0 && (
                <div className="mb-8 rounded-xl border-2 border-orange-400 bg-orange-50 p-4 shadow">
                    <h2 className="text-lg font-bold text-orange-800 mb-1">{t('Da approvare', 'To approve')} ({toApprove.length})</h2>
                    <p className="text-sm text-orange-700 mb-4">
                        {t('Ordini da asporto "su richiesta" oltre la capacità dello slot: senza risposta entro la scadenza vengono rifiutati automaticamente.', '"On request" takeaway orders beyond the slot capacity: without a reply before the deadline they are rejected automatically.')}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {toApprove.map(order => (
                            <div key={order.id} className="rounded-lg border border-orange-300 bg-white p-4">
                                <div className="flex justify-between items-start gap-2">
                                    <div className="min-w-0">
                                        <p className="font-bold truncate">{order.name || t('Cliente', 'Customer')}</p>
                                        {order.time && <p className="text-sm text-gray-600">{t('Ritiro:', 'Pickup:')} {order.time.replace('T', ' ')}</p>}
                                        {order.phone && <p className="text-sm text-gray-600">{t('Tel:', 'Phone:')} {order.phone}</p>}
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-xs text-gray-500">{t('Scade tra', 'Expires in')}</p>
                                        <Countdown deadline={order.approvalDeadline}/>
                                    </div>
                                </div>
                                <ul className="mt-3 text-sm space-y-0.5">
                                    {order.items.map((it, i) => (
                                        <li key={i}>
                                            <strong>{it.quantity}×</strong> {it.productName}{it.option && it.option !== 'Default' ? ` (${it.option})` : ''}
                                            <SelectedVariantChips variants={it.variants} showDelta={false}/>
                                        </li>
                                    ))}
                                </ul>
                                {order.paymentAuthorized && (
                                    <p className="mt-2 inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                                        {t('Pagamento autorizzato: incassato se accetti', 'Payment authorised: captured if you accept')}
                                    </p>
                                )}
                                <div className="mt-4 flex gap-2">
                                    <button
                                        onClick={() => tablet.tabletPrintEnabled ? handleApproveAndPrint(order.id) : handleApprove(order.id)}
                                        disabled={busyId === order.id}
                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-bold px-3 py-2 rounded disabled:opacity-50"
                                    >
                                        {tablet.tabletPrintEnabled ? t('Accetta e stampa', 'Accept and print') : t('Accetta', 'Accept')}
                                    </button>
                                    <button
                                        onClick={() => handleReject(order)}
                                        disabled={busyId === order.id}
                                        className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-bold px-3 py-2 rounded disabled:opacity-50"
                                    >
                                        {t('Rifiuta', 'Reject')}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="mb-6 flex flex-wrap items-center gap-2">
                {STATUS_FILTERS.map(({label, labelEn, value, active, idle}) => (
                    <button
                        key={value}
                        onClick={() => setFilterStatus(value)}
                        aria-pressed={filterStatus === value}
                        className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
                            filterStatus === value ? active : idle
                        }`}
                    >
                        {t(label, labelEn)}
                    </button>
                ))}

                {(deliveryCount > 0 || onlyDelivery) && (
                    <button
                        onClick={() => setOnlyDelivery(v => !v)}
                        aria-pressed={onlyDelivery}
                        className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
                            onlyDelivery ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-violet-700 border-violet-300 hover:bg-violet-50'
                        }`}
                    >
                        {t('Solo domicilio', 'Delivery only')} ({deliveryCount})
                    </button>
                )}

                <label className="flex items-center gap-2 text-sm text-gray-600">
                    {t('Giorno', 'Day')}
                    <input
                        type="date"
                        value={isHistorical(filterStatus) ? historicalDate : filterDate}
                        max={localIsoDate()}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </label>
                {filterDate && (
                    <button
                        onClick={() => setFilterDate('')}
                        className="px-3 py-2 rounded-full text-sm font-semibold border bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                    >
                        {isHistorical(filterStatus) ? t('Oggi', 'Today') : t('Tutti i giorni', 'All days')}
                    </button>
                )}
            </div>

            {filteredOrders.length === 0 && !myLoading && (
                <p className="text-sm text-gray-500">{t('Nessun ordine per i filtri selezionati.', 'No orders for the selected filters.')}</p>
            )}


            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredOrders.map((order) => (
                    <OrderCard
                        key={order.id}
                        order={order}
                        onStatusChange={handleChangeStatus}
                        onDetailsClick={setSingleOrder}
                        onPrint={handleReprint}
                        onAcceptAndPrint={tablet.tabletPrintEnabled ? handleAcceptAndPrint : undefined}
                        pendingPrint={tablet.isPending(order.id)}
                        onPrintPending={tablet.printPending}
                        onEdit={canEdit ? setEditOrder : undefined}
                    />
                ))}
            </div>

            {cancelling && (
                <DeletePopup
                    itemName=""
                    text={<>
                        {cancelling.order.status === "AWAIT" ? t("Rifiutare l'ordine?", "Reject the order?") : t("Annullare l'ordine?", "Cancel the order?")}
                        <span role="status" className="block mt-2 text-sm font-normal text-gray-700">
                            {cancelling.note ?? t("Controllo il pagamento…", "Checking the payment…")}
                        </span>
                    </>}
                    confirmLabel={cancelling.order.status === "AWAIT" ? t("Rifiuta", "Reject") : t("Annulla ordine", "Cancel order")}
                    cancelLabel={t("Indietro", "Back")}
                    busy={cancelBusy || cancelling.note === null}
                    onConfirm={confirmCancel}
                    onCancel={() => setCancelling(null)}
                />
            )}

            {singleOrder && (
                <OrderModal
                    // Versione aggiornata (modifiche e tempo reale) dell'ordine aperto nei dettagli
                    order={ordersList.find(o => o.id === singleOrder.id) ?? historicalOrders.find(o => o.id === singleOrder.id) ?? singleOrder}
                    onClose={() => setSingleOrder(null)}
                    onEdit={canEdit ? setEditOrder : undefined}
                />
            )}
            {editOrder && (
                <OrderEditModal
                    key={editOrder.id}
                    order={ordersList.find(o => o.id === editOrder.id) ?? editOrder}
                    onClose={() => setEditOrder(null)}
                />
            )}
        </div>
    );
};

export default OrdersPage;