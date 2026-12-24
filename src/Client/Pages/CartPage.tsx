import { MODULE_NOT_ACTIVE, useCanOrder } from '../../Utilities/entitlements';
import React, { useEffect, useMemo, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { useNavigate, useParams } from 'react-router';
import { useNotification } from '../../Context/NotificationContext';
import { useData } from '../../Context/DataContext';
import { getCartMap, saveCart, emptyCart, CART_UPDATED_EVENT, getTableSession, getOrCreateClientSessionId, cartToAddComandOrders } from '../../Utilities/Utilities';
import { sendClientOrderApi, sendTakeawayOrderApi, setReadyApi, getPublicTakeawaySlotsApi, getPublicPaymentsConfigApi, getPublicTakeawayStatusApi, type Slot } from '../../Utilities/api';
import { CreatedOrderResponse, PublicPaymentsConfig } from '../../types';
import { CartLine, cartLineKey } from '../../Utilities/variants';

import CustomLoading from '../../Components/CustomLoading';
import ClientStickyHeader from '../../Components/Client/ClientStickyHeader';
import AllergenModal from '../../Components/Client/AllergenModal';
import ModernCartItem from '../../Components/Client/ModernCartItem';
import CartPopupWaiter from '../../Components/Waiters/CartPopupWaiter';
import ShimmerButton from '../../Components/ui/ShimmerButton';
import useCartCount from '../../Utilities/useCartCount';
import { localIsoDate } from '../../Utilities/dates';
import { ArrowLeft, ShoppingBasket, CheckCircle, Bike } from 'lucide-react';
import useDeliverySettings from '../../Hooks/useDeliverySettings';
import OrdersClosed from '../../Components/Client/OrdersClosed';
import OrderChannelPicker from '../../Components/Client/OrderChannelPicker';
import SlotPicker from '../../Components/Client/SlotPicker';
import PhoneVerification from '../../Components/Client/PhoneVerification';
import { CHANNEL_CHANGED_EVENT, forgetPhoneToken, getOrderChannel, OrderChannel, phoneVerificationOn, setOrderChannel } from '../delivery/deliveryUtils';
import { useDeliveryT } from '../delivery/deliveryI18n';

interface CartPageProps {
    waiter: boolean;
}


const pageVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.07, delayChildren: 0.05 },
    },
};

const slideUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    },
};

const CartPage: React.FC<CartPageProps> = ({ waiter }) => {
    const [cart, setCart] = useState<CartLine[]>([]);
    const [isAllergenModalOpen, setIsAllergenModalOpen] = useState(false);
    const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [takeawayForm, setTakeawayForm] = useState({ name: '', phone: '', time: '' });
    const [takeawaySlots, setTakeawaySlots] = useState<{ date: string; label: string; slots: Slot[] }[]>([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [paymentsConfig, setPaymentsConfig] = useState<PublicPaymentsConfig | null>(null);
    const [takeawayPaused, setTakeawayPaused] = useState(false);

    const navigate = useNavigate();
    const { localname } = useParams();
    const { addNotification } = useNotification();
    const { loading, setSelectedAllergens, styles } = useData();
    const cartCount = useCartCount(waiter ? 'waiter' : undefined);
    // Locale con il menu di sola consultazione: al posto del carrello l'avviso (OrdersClosed)
    const { canOrder } = useCanOrder();

    const primaryColor = styles?.primary?.trim() || 'var(--menu-accent)';
    const tableSession = !waiter ? getTableSession() : null;
    const isGroupSession = !waiter && !!tableSession;
    const isTakeaway = !waiter && !isGroupSession && !localStorage.getItem('rf_table_id');

    // Consegna a domicilio: scelta del canale (solo senza tavolo) e OTP opzionale per l'asporto
    const dt = useDeliveryT();
    const { settings: deliverySettings, deliveryEnabled } = useDeliverySettings(isTakeaway ? localname : undefined);
    const [channel, setChannel] = useState<OrderChannel>(() => (localname ? getOrderChannel(localname) : 'TAKEAWAY'));
    useEffect(() => {
        if (!localname) return;
        const sync = () => setChannel(getOrderChannel(localname));
        window.addEventListener(CHANNEL_CHANGED_EVENT, sync);
        return () => window.removeEventListener(CHANNEL_CHANGED_EVENT, sync);
    }, [localname]);
    const isDelivery = isTakeaway && deliveryEnabled && channel === 'DELIVERY';
    const changeChannel = (c: OrderChannel) => { if (localname) setOrderChannel(localname, c); setChannel(c); };
    const takeawayOtp = isTakeaway && !!deliverySettings?.requirePhoneOtpTakeaway && phoneVerificationOn(deliverySettings);
    const [takeawayToken, setTakeawayToken] = useState<{ token: string | null; phone: string | null }>({ token: null, phone: null });
    const [otpKey, setOtpKey] = useState(0);

    useEffect(() => {
        const storageKey = waiter ? 'waiter' : undefined;
        const cartFromStorage = getCartMap(storageKey);
        setCart(cartFromStorage ? Object.values(cartFromStorage) : []);
    }, [waiter]);

    // Prepagamento obbligatorio? (il server lo applica comunque: qui serve per testi e redirect)
    useEffect(() => {
        if (waiter || !localname) return;
        getPublicPaymentsConfigApi(localname).then(r => { if (r.success && r.data) setPaymentsConfig(r.data); });
    }, [waiter, localname]);
    const prepaymentRequired = !!(isTakeaway ? paymentsConfig?.prepaymentTakeaway : paymentsConfig?.prepaymentTable);

    // Carica slot disponibili per asporto (oggi + prossimi 2 giorni).
    useEffect(() => {
        if (!isTakeaway || !localname) return;
        let cancelled = false;
        (async () => {
            setSlotsLoading(true);
            const status = await getPublicTakeawayStatusApi(localname);
            if (cancelled) return;
            if (status.success && status.data?.paused) {
                setTakeawayPaused(true);
                setTakeawaySlots([]);
                setSlotsLoading(false);
                return;
            }
            setTakeawayPaused(false);
            const days = [0, 1, 2].map(d => {
                const dt = new Date();
                dt.setDate(dt.getDate() + d);
                return {
                    iso: localIsoDate(dt),
                    label: d === 0 ? 'Oggi' : d === 1 ? 'Domani' : dt.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'short' }),
                };
            });
            const results = await Promise.all(
                days.map(async d => {
                    const r = await getPublicTakeawaySlotsApi(localname, d.iso);
                    return { date: d.iso, label: d.label, slots: (r.success && r.data) ? r.data : [] };
                })
            );
            // Il server restituisce solo slot prenotabili (liberi o "su richiesta"): chiusi/pieni restano nascosti
            if (!cancelled) setTakeawaySlots(results
                .map(r => ({ ...r, slots: r.slots.filter(s => s.status === 'AVAILABLE' || s.status === 'ON_REQUEST') }))
                .filter(r => r.slots.length > 0));
            setSlotsLoading(false);
        })();
        return () => { cancelled = true; };
    }, [isTakeaway, localname]);

    const updateCartStateAndStorage = (newCart: CartLine[]) => {
        const storageKey = waiter ? 'waiter' : undefined;
        if (saveCart(newCart, storageKey)) {
            setCart(newCart);
        } else {
            addNotification({ message: 'Errore nel salvataggio del carrello', type: 'error' });
        }
    };

    // Righe identificate dalla chiave completa (prodotto, formato, varianti, extra, rimozioni, nota):
    // due Margherite con impasti diversi sono righe distinte
    const removeItem = (key: string) =>
        updateCartStateAndStorage(cart.filter(i => cartLineKey(i) !== key));

    const updateItemQuantity = (key: string, qty: number) => {
        if (qty < 1) return;
        updateCartStateAndStorage(
            cart.map(i => (cartLineKey(i) === key ? { ...i, quantity: qty } : i))
        );
    };

    /** Prepagamento obbligatorio → subito al pagamento (l'ordine parte solo dopo); altrimenti stato ordine. */
    const goAfterOrder = (created: CreatedOrderResponse | string) => {
        const id = typeof created === 'string' ? created : created.id;
        const pay = typeof created !== 'string' && created.paymentRequired;
        navigate(pay ? `/${localname}/payment/${id}` : `/${localname}/order-status/${id}`);
    };

    const showOrderError = (result: { status: number; message?: string; code?: string }, fallback = "Errore nell'invio dell'ordine. Riprova.") => {
        // Il locale non riceve più ordini: la pagina mostra già l'avviso
        if (result.code === MODULE_NOT_ACTIVE) return;
        const readable = (result.status === 409 || result.status === 400) && result.message && !result.message.startsWith('Request failed');
        addNotification({ message: readable ? result.message! : fallback, type: 'error' });
    };

    const selectedSlot = useMemo(() => {
        if (!takeawayForm.time) return null;
        const [d, t] = takeawayForm.time.split('T');
        return takeawaySlots.find(x => x.date === d)?.slots.find(s => s.time === t) ?? null;
    }, [takeawayForm.time, takeawaySlots]);

    const handleOrder = async () => {
        if (waiter) { setIsOrderModalOpen(true); return; }

        const orders = cartToAddComandOrders(cart);

        // Group session: mark me as ready instead of submitting directly.
        if (isGroupSession && tableSession) {
            if (cart.length === 0) {
                addNotification({ message: 'Aggiungi qualcosa al carrello prima di segnarti pronto.', type: 'error' });
                return;
            }
            setIsSubmitting(true);
            const clientSessionId = getOrCreateClientSessionId();
            const result = await setReadyApi(tableSession.sessionId, clientSessionId, orders);
            setIsSubmitting(false);
            if (result.success && result.data) {
                navigate(`/${localname}/table-session`);
            } else {
                showOrderError({ status: 0, code: result.code }, "Errore nell'invio del 'pronto'. Riprova.");
            }
            return;
        }

        if (isTakeaway) {
            if (!takeawayForm.name.trim() || !takeawayForm.phone.trim()) {
                addNotification({ message: 'Inserisci nome e telefono per procedere', type: 'error' });
                return;
            }
            if (!takeawayForm.time) {
                addNotification({ message: "Scegli un orario di ritiro disponibile", type: 'error' });
                return;
            }
            if (takeawayOtp && !takeawayToken.token) {
                addNotification({ message: dt('verifyFirst'), type: 'error' });
                return;
            }
            setIsSubmitting(true);
            const result = await sendTakeawayOrderApi(localname!, {
                customerName: takeawayForm.name,
                customerPhone: takeawayOtp && takeawayToken.phone ? takeawayToken.phone : takeawayForm.phone,
                pickupTime: takeawayForm.time || undefined,
                ...(takeawayOtp && takeawayToken.token ? { phoneToken: takeawayToken.token } : {}),
                orders,
            });
            setIsSubmitting(false);
            if (!result.success && result.status === 401 && takeawayOtp && takeawayToken.phone) {
                // token scaduto o revocato: si richiede di nuovo l'SMS
                forgetPhoneToken(takeawayToken.phone);
                setTakeawayToken({ token: null, phone: null });
                setOtpKey(k => k + 1);
                addNotification({ message: dt('verifyFirst'), type: 'error' });
                return;
            }
            if (result.success && result.data) {
                emptyCart();
                window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT));
                goAfterOrder(result.data);
            } else {
                showOrderError(result);
            }
            return;
        }

        const rawTableId = localStorage.getItem('rf_table_id');
        if (!rawTableId) {
            addNotification({ message: 'Scansiona il QR code del tuo tavolo per ordinare', type: 'error' });
            return;
        }
        setIsSubmitting(true);
        const result = await sendClientOrderApi(Number(rawTableId), localname!, getOrCreateClientSessionId(), orders);
        setIsSubmitting(false);
        if (result.success && result.data) {
            emptyCart();
            window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT));
            goAfterOrder(result.data);
        } else {
            showOrderError(result);
        }
    };

    const total = useMemo(
        () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
        [cart]
    );

    if (loading) return <CustomLoading />;
    if (!waiter && !canOrder) return <OrdersClosed />;

    return (
        <div style={{ background: 'var(--menu-bg)', minHeight: '100vh' }}>
            <div className="max-w-4xl mx-auto" style={{ minHeight: '100vh' }}>
                <ClientStickyHeader
                    restaurantName={styles?.restaurantName || localname || ''}
                    onAllergenClick={() => setIsAllergenModalOpen(true)}
                    onCartClick={() => {}}
                    cartItemCount={cartCount}
                    primaryColor={primaryColor}
                />

                <motion.main
                    className="px-4 md:px-6 pt-7 pb-16"
                    variants={pageVariants}
                    initial="hidden"
                    animate="show"
                >
                    <motion.button
                        variants={slideUp}
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-sm font-medium mb-6"
                        style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                        whileHover={{ x: -3 } as any}
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Continua a ordinare
                    </motion.button>

                    <motion.h1
                        variants={slideUp}
                        className="font-semibold mb-1"
                        style={{
                            color: 'var(--menu-text)',
                            fontFamily: 'var(--menu-font-display)',
                            fontSize: 'clamp(2rem, 6vw, 2.8rem)',
                            lineHeight: 1.1,
                        }}
                    >
                        Il Tuo Ordine
                    </motion.h1>

                    {cart.length > 0 && (
                        <motion.p
                            variants={slideUp}
                            className="mb-6"
                            style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)', fontSize: '0.82rem' }}
                        >
                            {cart.length} {cart.length === 1 ? 'prodotto' : 'prodotti'} selezionati
                        </motion.p>
                    )}

                    <motion.div
                        variants={slideUp}
                        className="mb-6"
                        style={{ height: 1, background: 'var(--menu-border)' }}
                    />

                    {cart.length === 0 ? (
                        <motion.div
                            variants={slideUp}
                            className="flex flex-col items-center justify-center py-20 text-center"
                        >
                            <motion.div
                                animate={{ y: [0, -8, 0] }}
                                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                            >
                                <ShoppingBasket
                                    className="w-20 h-20 mx-auto mb-5"
                                    style={{ color: 'var(--menu-muted)', opacity: 0.4 }}
                                />
                            </motion.div>
                            <h2
                                className="font-semibold"
                                style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-display)', fontSize: '1.6rem' }}
                            >
                                Il carrello è vuoto
                            </h2>
                            <p
                                className="mt-2"
                                style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)', fontSize: '0.85rem' }}
                            >
                                Aggiungi qualcosa di delizioso dal menù!
                            </p>
                        </motion.div>
                    ) : (
                        <>
                            <div className="flex flex-col gap-3">
                                {cart.map(item => {
                                    const key = cartLineKey(item);
                                    return (
                                        <ModernCartItem
                                            key={key}
                                            item={item}
                                            onRemove={() => removeItem(key)}
                                            onQuantityChange={qty => updateItemQuantity(key, qty)}
                                        />
                                    );
                                })}
                            </div>

                            <motion.div
                                variants={slideUp}
                                className="mt-8 pt-6"
                                style={{ borderTop: '1px solid var(--menu-border)' }}
                            >
                                {isTakeaway && deliveryEnabled && deliverySettings && (
                                    <OrderChannelPicker settings={deliverySettings} value={isDelivery ? 'DELIVERY' : 'TAKEAWAY'} onChange={changeChannel} className="mb-5" />
                                )}
                                {/* Takeaway form */}
                                {prepaymentRequired && !isGroupSession && !isDelivery && (
                                    <p className="mb-4 text-xs" style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>
                                        Il locale richiede il pagamento online anticipato: dopo l'invio verrai portato al pagamento
                                        (l'ordine viene annullato se non paghi entro 15 minuti).
                                    </p>
                                )}
                                {isTakeaway && !isDelivery && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mb-6 p-4 rounded-2xl"
                                        style={{
                                            background: 'var(--menu-surface)',
                                            border: '1px solid var(--menu-border)',
                                        }}
                                    >
                                        <p
                                            className="text-xs font-bold uppercase tracking-widest mb-3"
                                            style={{ color: 'var(--menu-accent)', fontFamily: 'var(--menu-font-body)' }}
                                        >
                                            Asporto — Dati di contatto
                                        </p>
                                        <div className="space-y-2">
                                            {takeawayOtp ? (
                                                <div className="mb-2">
                                                    <PhoneVerification
                                                        key={otpKey}
                                                        localname={localname!}
                                                        idPrefix="rf-takeaway-otp"
                                                        intro={dt('phoneOtpTakeaway')}
                                                        name={takeawayForm.name}
                                                        phone={takeawayForm.phone}
                                                        onNameChange={v => setTakeawayForm(f => ({ ...f, name: v }))}
                                                        onPhoneChange={v => setTakeawayForm(f => ({ ...f, phone: v }))}
                                                        onToken={(token, phone) => setTakeawayToken({ token, phone })}
                                                    />
                                                </div>
                                            ) : (<>
                                            <input
                                                type="text"
                                                placeholder="Nome e Cognome *"
                                                value={takeawayForm.name}
                                                onChange={e =>
                                                    setTakeawayForm(f => ({ ...f, name: e.target.value }))
                                                }
                                                className="dark-input"
                                            />
                                            <input
                                                type="tel"
                                                placeholder="Telefono *"
                                                value={takeawayForm.phone}
                                                onChange={e =>
                                                    setTakeawayForm(f => ({ ...f, phone: e.target.value }))
                                                }
                                                className="dark-input"
                                            />
                                            </>)}
                                            {slotsLoading ? (
                                                <p className="text-xs" style={{ color: 'var(--menu-muted)' }}>Caricamento orari disponibili…</p>
                                            ) : takeawayPaused ? (
                                                <p className="text-sm font-semibold" style={{ color: 'var(--menu-accent)' }}>
                                                    Asporto momentaneamente sospeso. Riprova tra poco.
                                                </p>
                                            ) : takeawaySlots.length === 0 ? (
                                                <p className="text-xs" style={{ color: 'var(--menu-muted)' }}>
                                                    Nessun orario disponibile per l'asporto. Contattaci telefonicamente.
                                                </p>
                                            ) : (
                                                <SlotPicker
                                                    mode="pickup"
                                                    days={takeawaySlots}
                                                    value={takeawayForm.time}
                                                    onChange={v => setTakeawayForm(f => ({ ...f, time: v }))}
                                                />
                                            )}
                                            {selectedSlot?.status === 'ON_REQUEST' && (
                                                <p className="text-xs p-2 rounded-lg" style={{ color: 'var(--menu-text)', background: 'var(--menu-input-bg)' }}>
                                                    Orario <strong>su richiesta</strong>: il locale deve confermare l'ordine entro 10 minuti.
                                                    {prepaymentRequired
                                                        ? paymentsConfig?.provider === 'SUMUP'
                                                            ? " L'importo verrà addebitato subito e rimborsato automaticamente se il locale non accetta."
                                                            : " L'importo verrà solo autorizzato e addebitato se il locale accetta."
                                                        : ' Se non viene confermato, l\'ordine viene annullato.'}
                                                </p>
                                            )}
                                        </div>
                                    </motion.div>
                                )}

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between" style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>
                                        <span>Subtotale</span>
                                        <span>€{total.toFixed(2).replace(".", ",")}</span>
                                    </div>
                                    <div
                                        className="flex justify-between font-bold"
                                        style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-display)', fontSize: '1.5rem' }}
                                    >
                                        <span>Totale</span>
                                        <span>€{total.toFixed(2).replace(".", ",")}</span>
                                    </div>
                                </div>

                                {isDelivery ? (
                                <ShimmerButton
                                    onClick={() => navigate(`/${localname}/delivery`)}
                                    className="w-full py-4 rounded-2xl"
                                    style={{
                                        background: primaryColor,
                                        color: 'var(--menu-accent-text)',
                                        boxShadow: `0 8px 24px ${primaryColor}44`,
                                        fontSize: '1rem',
                                        fontFamily: 'var(--menu-font-body)',
                                    }}
                                >
                                    <Bike className="w-5 h-5" />
                                    {dt('continueDelivery')}
                                </ShimmerButton>
                                ) : (
                                <ShimmerButton
                                    onClick={handleOrder}
                                    disabled={isSubmitting || (isTakeaway && takeawayPaused)}
                                    className="w-full py-4 rounded-2xl"
                                    style={{
                                        background: primaryColor,
                                        color: 'var(--menu-accent-text)',
                                        boxShadow: `0 8px 24px ${primaryColor}44`,
                                        fontSize: '1rem',
                                        fontFamily: 'var(--menu-font-body)',
                                    }}
                                >
                                    <CheckCircle className="w-5 h-5" />
                                    {isSubmitting
                                        ? 'Invio in corso...'
                                        : isGroupSession
                                        ? 'Sono pronto'
                                        : prepaymentRequired
                                        ? 'Ordina e paga'
                                        : isTakeaway
                                        ? 'Invia Ordine Asporto'
                                        : 'Conferma Ordine'}
                                </ShimmerButton>
                                )}
                            </motion.div>
                        </>
                    )}
                </motion.main>
            </div>

            <AllergenModal
                isOpen={isAllergenModalOpen}
                onClose={() => setIsAllergenModalOpen(false)}
                onApplyFilters={selected => {
                    setSelectedAllergens(selected);
                    setIsAllergenModalOpen(false);
                }}
            />

            {waiter && isOrderModalOpen && (
                <CartPopupWaiter cart={cart} close={() => setIsOrderModalOpen(false)} />
            )}
        </div>
    );
};

export default CartPage;
