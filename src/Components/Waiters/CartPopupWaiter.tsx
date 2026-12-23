import React, { useRef, useState } from "react";
import {sendWaiterComandApi} from "../../Utilities/api";
import {AddComandWaiter} from "../../types";
import {CartLine} from "../../Utilities/variants";
import {convertCartToAddComandWaiterOrder, saveCart} from "../../Utilities/Utilities";
import {useNotification} from "../../Context/NotificationContext";
import {useParams} from "react-router";
import {useData} from "../../Context/DataContext";
import {Bike, ShoppingBag, UtensilsCrossed} from "lucide-react";
import {useT} from "../../uiLang";

interface CartPopupWaiter {
    cart: CartLine[]
    close: () => void
}

const CartPopupWaiter: React.FC<CartPopupWaiter> = ({cart, close}) => {
    const t = useT()
    const options = [
        { id: 1, label: t("Da Tavolo", "At table"), value: "table", Icon: UtensilsCrossed },
        { id: 2, label: t("Asporto", "Takeaway"), value: "takeaway", Icon: ShoppingBag },
        { id: 3, label: t("Domicilio", "Delivery"), value: "delivery", Icon: Bike },
    ];

    const [selected, setSelected] = useState<number>(0);
    const [tableNumber, setTableNumber] = useState<number>(-1);
    const [seats, setSeats] = useState<number>(1);
    const [customerName, setCustomerName] = useState<string>("");
    const [phone, setPhone] = useState<string>("");
    const [address, setAddress] = useState<string>("");
    const [time, setTime] = useState<string>("");
    // Evita comande doppie se il cameriere tocca "Conferma" due volte mentre la richiesta è in corso
    const [sending, setSending] = useState(false);
    const sendingRef = useRef(false);
    const { addNotification } = useNotification()
    const { localname } = useParams()
    const { tablesMap } = useData()
    const tables = Array.from(tablesMap.values())
        .sort((a, b) => a.name.localeCompare(b.name, 'it', { numeric: true, sensitivity: 'base' }))
    const selectedTable = tables.find(tb => tb.id === tableNumber)

    const resetForm = () => {
        setSelected(0);
        setTableNumber(-1);
        setSeats(1);
        setCustomerName("");
        setPhone("");
        setAddress("");
        setTime("");
        close()
    };

    const handleConfirm = async () => {
        if (sendingRef.current) return
        sendingRef.current = true
        setSending(true)
        try {
            await submitOrder()
        } finally {
            sendingRef.current = false
            setSending(false)
        }
    };

    const submitOrder = async () => {
        let order: AddComandWaiter = convertCartToAddComandWaiterOrder(cart)
        if (selected === 1) {
            if (tableNumber <= 0) {
                addNotification({message: t("Il tavolo è vuoto", "No table selected"), type: "error"})
            } else{
                order.comandWaiterType = "TABLE"
                order.idTable = tableNumber
                order.seats = seats > 0 ? seats : 1
                const response = await sendWaiterComandApi(order)
                if(response.success){
                    saveCart([], "waiter")
                    addNotification({message: t("Ordine aggiunto!", "Order added!"), type: "success"})
                    window.location.href = "/" + localname + "/Dashboard/Home"
                    resetForm();
                }else{
                    addNotification({message: t("Errore", "Error"), type: "error"})
                }
            }
        } else if (selected === 2) {
            if (customerName.trim() === "" || phone.trim() === "" || time.trim() === ""){
                addNotification({message: t("Inserire tutti i campi", "Fill in all fields"), type: "error"})
                return
            }
            order.comandWaiterType = "TAKE_AWAY"
            order.name = customerName
            order.phone = phone
            order.time = time
            const response = await sendWaiterComandApi(order)
            if(response.success){
                saveCart([], "waiter")
                addNotification({message: t("Ordine aggiunto!", "Order added!"), type: "success"})
                window.location.href = "/" + localname + "/Dashboard/Home"
                resetForm();
            }else{
                addNotification({message: t("Errore", "Error"), type: "error"})
            }
        } else if (selected === 3) {
            if (customerName.trim() === "" || phone.trim() === "" || address.trim() === "" || time.trim() === "") {
                addNotification({message: t("Inserire tutti i campi", "Fill in all fields"), type: "error"})
                return
            }
            order.comandWaiterType = "HOME"
            order.name = customerName
            order.phone = phone
            order.address = address
            order.time = time
            const response = await sendWaiterComandApi(order)
            if(response.success){
                saveCart([], "waiter")
                addNotification({message: t("Ordine aggiunto!", "Order added!"), type: "success"})
                window.location.href = "/" + localname + "/Dashboard/Home"
                resetForm();
            }else{
                addNotification({message: t("Errore", "Error"), type: "error"})
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            {selected === 0 && (
                <div
                    className="rounded-2xl shadow-lg p-6 w-[90%] max-w-md"
                    style={{ background: 'var(--menu-card)' }}
                >
                    <h2 className="text-xl font-semibold mb-4 text-center" style={{ color: 'var(--menu-text)' }}>
                        {t('Scegli il tipo di ordine', 'Choose the order type')}
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                        {options.map((option) => (
                            <div
                                key={option.value}
                                onClick={() => setSelected(option.id)}
                                className="menu-clickable-row flex items-center justify-center rounded-xl p-4 cursor-pointer transition"
                                style={{ border: '1px solid var(--menu-border)' }}
                            >
                                <div className="w-12 h-12 rounded-full mr-4 flex items-center justify-center" style={{ background: 'var(--menu-surface)', color: 'var(--menu-accent)' }}>
                                    <option.Icon className="w-6 h-6" aria-hidden="true" />
                                </div>
                                <span className="text-lg font-medium" style={{ color: 'var(--menu-text)' }}>{option.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {selected === 1 && (
                <div
                    className="rounded-2xl shadow-lg p-6 w-[90%] max-w-md"
                    style={{ background: 'var(--menu-card)' }}
                >
                    <h2 className="text-xl font-semibold mb-4 text-center" style={{ color: 'var(--menu-text)' }}>
                        {t('Seleziona il tavolo', 'Select the table')}
                    </h2>
                    <select
                        className="dark-input rounded-lg px-4 py-2 w-full mb-4"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(Number(e.target.value))}
                    >
                        <option value={-1}>{t('-- Scegli tavolo --', '-- Choose table --')}</option>
                        {tables.map(tb => (
                            <option key={tb.id} value={tb.id}>
                                {tb.name}{tb.busy ? t(" (occupato)", " (occupied)") : ""}
                            </option>
                        ))}
                    </select>
                    {selectedTable && !selectedTable.busy && (
                        <div className="mb-4">
                            <label className="block text-sm mb-1" style={{ color: 'var(--menu-muted)' }}>{t('Numero coperti', 'Number of covers')}</label>
                            <input
                                type="number"
                                min={1}
                                className="dark-input rounded-lg px-4 py-2 w-full"
                                value={seats}
                                onChange={(e) => setSeats(Math.max(1, Number(e.target.value)))}
                            />
                        </div>
                    )}
                    <div className="flex justify-between">
                        <button
                            onClick={resetForm}
                            className="text-sm hover:underline"
                            style={{ color: 'var(--menu-muted)' }}
                        >
                            {t('Indietro', 'Back')}
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={sending}
                            className="px-4 py-2 rounded-lg font-semibold hover:opacity-90 disabled:opacity-60 disabled:cursor-wait"
                            style={{ background: 'var(--menu-accent)', color: 'var(--menu-accent-text)' }}
                        >
                            {sending ? t("Invio…", "Sending…") : t("Conferma", "Confirm")}
                        </button>
                    </div>
                </div>
            )}

            {(selected === 2 || selected === 3) && (
                <div
                    className="rounded-2xl shadow-lg p-6 w-[90%] max-w-md"
                    style={{ background: 'var(--menu-card)' }}
                >
                    <h2 className="text-xl font-semibold mb-4 text-center" style={{ color: 'var(--menu-text)' }}>
                        {t('Inserisci i dati del cliente', 'Enter the customer details')}
                    </h2>
                    <input
                        type="text"
                        placeholder={t('Nome', 'Name')}
                        className="dark-input rounded-lg px-4 py-2 w-full mb-3"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder={t('Telefono', 'Phone')}
                        className="dark-input rounded-lg px-4 py-2 w-full mb-3"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                    {selected === 3 && (
                        <input
                            type="text"
                            placeholder={t('Indirizzo', 'Address')}
                            className="dark-input rounded-lg px-4 py-2 w-full mb-3"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                        />
                    )}
                    <input
                        type="time"
                        placeholder={t('Orario', 'Time')}
                        className="dark-input rounded-lg px-4 py-2 w-full mb-4"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                    />
                    <div className="flex justify-between">
                        <button
                            onClick={resetForm}
                            className="text-sm hover:underline"
                            style={{ color: 'var(--menu-muted)' }}
                        >
                            {t('Indietro', 'Back')}
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={sending}
                            className="px-4 py-2 rounded-lg font-semibold hover:opacity-90 disabled:opacity-60 disabled:cursor-wait"
                            style={{ background: 'var(--menu-accent)', color: 'var(--menu-accent-text)' }}
                        >
                            {sending ? t("Invio…", "Sending…") : t("Conferma", "Confirm")}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CartPopupWaiter;
