import React, { useState } from "react";
import {Orders, orderTotalCents} from "../Dashboard/Pages/OrderPage";
import {formatDateTime} from "../Utilities/Utilities";
import {tableLabel} from "../Dashboard/tableLabel";
import SelectedVariantChips from "./Dashboard/SelectedVariantChips";
import DeliveryInfo, {DeliveryBadge} from "./Dashboard/delivery/DeliveryInfo";
import {slotTimeLabel} from "./Dashboard/delivery/deliveryUtils";
import {isOrderEditable, STATUS_LABEL} from "./Dashboard/orderEditing";
import {refundState, refundStateText} from "./Dashboard/orderRefund";
import {useT} from "../uiLang";

/** Il formato unico ("default"/"Standard") non va mostrato. */
const showOption = (name?: string) => !!name && !["default", "standard"].includes(name.trim().toLowerCase());


interface OrderCardProps {
    order: Orders;
    onStatusChange: (orderId: string, newStatus: 'PROGRESS' | 'COMPLETED' | 'DELETED' | 'PENDING') => void;
    /** Slot per il pulsante "Ristampa": il pulsante viene mostrato solo se la callback è fornita. */
    onPrint?: (orderId: string) => void;
    onDetailsClick: (order: Orders) => void;
    /** Stampa dal tablet attiva: su AWAIT/PENDING mostra "Accetta e stampa" (→ PROGRESS + stampa RawBT). */
    onAcceptAndPrint?: (orderId: string) => void;
    /** Ticket tablet scaricato oltre la finestra del tocco: mostra "Tocca per stampare". */
    pendingPrint?: boolean;
    onPrintPending?: (orderId: string) => void;
    /** Staff: "Modifica" sugli ordini aperti (righe, quantità, note, varianti, nuovi prodotti) */
    onEdit?: (order: Orders) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({
                                                 order,
                                                 onStatusChange,
                                                 onPrint,
                                                 onDetailsClick,
                                                 onAcceptAndPrint,
                                                 pendingPrint,
                                                 onPrintPending,
                                                 onEdit,
                                             }) => {
    const t = useT();
    const [expanded, setExpanded] = useState(false);
    const delivery = order.delivery;
    const refund = refundState(order.raw);

    return (
        <div
            className={`border rounded-lg p-4 shadow-md ${
                order.status === "AWAIT"
                    ? "bg-amber-50 border-2 border-amber-500"
                    : order.status === "AWAIT_APPROVAL"
                    ? "bg-orange-50 border-2 border-orange-500"
                    : order.status === "AWAIT_PAYMENT"
                    ? "bg-gray-50 border-dashed border-gray-400"
                    : order.status === "PENDING"
                        ? "bg-blue-50"
                        : order.status === "PROGRESS"
                            ? "bg-yellow-50"
                            : order.status === "DELETED"
                                ? "bg-red-50"
                                : "bg-green-50"
            }`}
        >
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 min-w-0">
                    <h6 className="font-bold truncate">{t('Ordine', 'Order')} #{order.id.substring(0, 17)}...</h6>
                    {delivery && <DeliveryBadge/>}
                    {order.paid && (
                        <span className="shrink-0 inline-block px-2 py-0.5 rounded-full text-xs font-bold bg-green-600 text-white" title={t('Pagato online', 'Paid online')}>
                            {t('Pagato', 'Paid')}
                        </span>
                    )}
                </div>
                {onPrint && (
                <button onClick={() => onPrint(order.id)} title={t('Ristampa', 'Reprint')} aria-label={t('Ristampa', 'Reprint')}>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-gray-600 hover:text-gray-800"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 9V3h12v6M6 18h12v3H6v-3zM6 14h12v4H6v-4z"
                        />
                    </svg>
                </button>
                )}
            </div>
            {refund && (
                <p className={`text-sm font-semibold ${refund === 'failed' ? 'text-red-700' : 'text-purple-700'}`}>{refundStateText(refund)}</p>
            )}
            {order.createdAt && <p className="text-sm text-black-500">{formatDateTime(order.createdAt)}</p>}
            {order.tableName && <p className="text-sm text-gray-500">{tableLabel(order.tableName)}</p>}
            {order.name && <p className="text-sm text-gray-500">{t('Nome:', 'Name:')} {order.name}</p>}
            {order.takenBy && <p className="text-sm text-gray-500">{t('Preso da:', 'Taken by:')} <span className="font-semibold text-gray-700">{order.takenBy}</span></p>}
            {delivery ? (
                <DeliveryInfo delivery={delivery} phone={order.phone} time={order.time}
                              totalCents={orderTotalCents(order)} paid={order.paid} compact/>
            ) : (
                <>
                    {order.address && <p className="text-sm text-gray-500">{t('Indirizzo:', 'Address:')} {order.address}</p>}
                    {order.phone && <p className="text-sm text-gray-500">{t('Tel:', 'Phone:')} {order.phone}</p>}
                    {order.time && <p className="text-sm text-gray-500">{t('Ora:', 'Time:')} {slotTimeLabel(order.time)}</p>}
                </>
            )}
            {/* Comande precedenti a takenBy: solo l'id dell'operatore (0 = ordine del cliente, non si mostra) */}
            {!delivery && !order.takenBy && order.userId && order.userId !== "0" && order.userId.length < 5 && (
                <p className="text-sm text-gray-500">{t('Preso da: operatore', 'Taken by: operator')} #{order.userId}</p>
            )}

            {/* Prodotti */}
            <div className="mt-4">
                {(expanded ? order.items : order.items.slice(0, 3)).map(
                    (item, index) => (
                        <div key={index} className="mb-2">
                            <p>
                                <strong>{item.productName} {' x '} {item.quantity}</strong>
                                {showOption(item.option) && <span className="font-semibold text-gray-700"> · {item.option}</span>}
                                {' '}({item.categoryName}) - €
                                {(item.total || 0).toFixed(2)}
                            </p>
                            <SelectedVariantChips variants={item.variants} />
                            {item.additionalIngredients.length > 0 && (
                                <p className="text-sm text-green-600">
                                    + {item.additionalIngredients.join(", ")}
                                </p>
                            )}
                            {item.removedIngredients.length > 0 && (
                                <p className="text-sm text-red-600">
                                    - {item.removedIngredients.join(", ")}
                                </p>
                            )}
                            {item.notes && (
                                <p className="text-sm italic text-gray-600">
                                    {t('Note:', 'Notes:')} {item.notes}
                                </p>
                            )}
                        </div>
                    )
                )}

                {/* Pulsante Mostra/Nascondi */}
                {order.items.length > 3 && (
                    <button
                        onClick={() => setExpanded(!expanded)}
                        className="text-blue-500 text-sm mt-2 underline"
                    >
                        {expanded ? t("Mostra meno", "Show less") : t(`Mostra altri (${order.items.length - 3})`, `Show more (${order.items.length - 3})`)}
                    </button>
                )}
            </div>


            {/* Azioni */}
            <div className="mt-4">
                {/* Stato attuale compatto */}
                <div className="text-center mb-2">
    <span
        className={`inline-block px-3 py-0.5 rounded-full text-xs font-semibold text-white ${
            order.status === "AWAIT"
                ? "bg-amber-500"
                : order.status === "AWAIT_APPROVAL"
                ? "bg-orange-600"
                : order.status === "AWAIT_PAYMENT"
                ? "bg-gray-500"
                : order.status === "PENDING"
                    ? "bg-blue-500"
                    : order.status === "PROGRESS"
                        ? "bg-yellow-500"
                        : order.status === "COMPLETED"
                            ? "bg-green-600"
                            : order.status === "DELETED"
                                ? "bg-red-600"
                                : "bg-gray-400"
        }`}
    >
      {t('Stato:', 'Status:')} {STATUS_LABEL[order.status] ?? order.status}
    </span>
                </div>

                {pendingPrint && onPrintPending && (
                    <button
                        onClick={() => onPrintPending(order.id)}
                        className="w-full mb-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold px-3 py-2 rounded animate-pulse"
                    >
                        {t('Tocca per stampare', 'Tap to print')}
                    </button>
                )}
                {onAcceptAndPrint && (order.status === "AWAIT" || order.status === "PENDING") && (
                    <button
                        onClick={() => onAcceptAndPrint(order.id)}
                        className="w-full mb-2 bg-green-600 hover:bg-green-700 text-white text-sm font-bold px-3 py-2 rounded"
                    >
                        {t('Accetta e stampa', 'Accept and print')}
                    </button>
                )}

                {/* Pulsanti in fila, piccoli e stretti */}
                <div className="flex justify-center gap-2 flex-wrap">
                    {order.status === "AWAIT" && (
                        <>
                            <button
                                onClick={() => onStatusChange(order.id, "PENDING")}
                                className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded"
                            >
                                {t('In attesa', 'On hold')}
                            </button>
                            <button
                                onClick={() => onStatusChange(order.id, "PROGRESS")}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs px-3 py-1 rounded"
                            >
                                {t('In cucina', 'To kitchen')}
                            </button>
                            <button
                                onClick={() => onStatusChange(order.id, "DELETED")}
                                className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded"
                            >
                                {t('Rifiuta', 'Reject')}
                            </button>
                        </>
                    )}

                    {order.status === "PENDING" && (
                        <>
                            <button
                                onClick={() => onStatusChange(order.id, "PROGRESS")}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs px-3 py-1 rounded"
                            >
                                {t('In cucina', 'To kitchen')}
                            </button>
                            <button
                                onClick={() => onStatusChange(order.id, "COMPLETED")}
                                className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1 rounded"
                            >
                                {t('Completa', 'Complete')}
                            </button>
                            <button
                                onClick={() => onStatusChange(order.id, "DELETED")}
                                className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded"
                            >
                                {t('Cancella', 'Delete')}
                            </button>
                        </>
                    )}

                    {order.status === "PROGRESS" && (
                        <>
                            <button
                                onClick={() => onStatusChange(order.id, "COMPLETED")}
                                className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1 rounded"
                            >
                                {t('Completa', 'Complete')}
                            </button>
                            <button
                                onClick={() => onStatusChange(order.id, "DELETED")}
                                className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded"
                            >
                                {t('Cancella', 'Delete')}
                            </button>
                        </>
                    )}

                    {(order.status === "COMPLETED" || order.status === "DELETED") && (
                        <span className="italic text-gray-600 text-xs">{t('Nessuna azione disponibile', 'No actions available')}</span>
                    )}
                    {order.status === "AWAIT_APPROVAL" && (
                        <span className="italic text-orange-700 text-xs">{t('Accetta o rifiuta dalla sezione "Da approvare"', 'Accept or reject from the "To approve" section')}</span>
                    )}
                    {order.status === "AWAIT_PAYMENT" && (
                        <span className="italic text-gray-600 text-xs">{t('In attesa del pagamento del cliente', 'Waiting for the customer to pay')}</span>
                    )}
                </div>

                {/* Dettagli / Modifica */}
                <div className="mt-3 flex justify-center gap-4">
                    <button
                        onClick={() => onDetailsClick(order)}
                        className="text-blue-500 text-sm underline"
                    >
                        {t('Dettagli', 'Details')}
                    </button>
                    {onEdit && isOrderEditable(order) && (
                        <button
                            onClick={() => onEdit(order)}
                            className="text-blue-500 text-sm underline font-semibold"
                        >
                            {t('Modifica', 'Edit')}
                        </button>
                    )}
                </div>
            </div>



        </div>
    );
};

export default OrderCard;
