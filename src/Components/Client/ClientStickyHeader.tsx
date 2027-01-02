import { useCanOrder } from '../../Utilities/entitlements';
import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { ReceiptText, ShieldAlert, ShoppingBag } from 'lucide-react';
import { useData } from '../../Context/DataContext';
import { LANGUAGE_NATIVE, useMenuT } from '../../Client/menuI18n';
import { useVenueOptions } from '../../Client/venueOptions';
import { useHtmlLang } from '../../Client/landing/lingua';
import { getTableSession } from '../../Utilities/Utilities';

/** Cliente al tavolo (QR scansionato o sessione di gruppo): solo lui ha una cronologia ordini da consultare. */
const isAtTable = (): boolean => {
    try {
        return !!getTableSession() || !!localStorage.getItem('rf_table_id');
    } catch {
        return false;
    }
};

interface ClientStickyHeaderProps {
    restaurantName: string;
    onAllergenClick: () => void;
    onCartClick: () => void;
    cartItemCount?: number;
    allergenFilterCount?: number;
    primaryColor?: string;
}

/**
 * Barra superiore del menu pubblico: nome del locale nel font dei titoli del
 * template, lingua, filtro allergeni e carrello. Fondo pieno con un filetto sotto,
 * come l'intestazione di una pagina di menu.
 */
const ClientStickyHeader: React.FC<ClientStickyHeaderProps> = ({
    restaurantName,
    onAllergenClick,
    onCartClick,
    cartItemCount = 0,
    allergenFilterCount = 0,
    primaryColor,
}) => {
    const { menuLang, menuLanguages, setMenuLang, allergenStatus } = useData();
    const t = useMenuT();
    const { notice } = useVenueOptions();
    useHtmlLang(menuLang);
    const { localname } = useParams();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    // Accesso alla cronologia ordini: solo al tavolo, mai nell'area camerieri né sulla cronologia stessa
    // Menu di sola consultazione (pacchetto senza ordini): niente carrello né cronologia
    const { canOrder } = useCanOrder();
    const showHistory = canOrder && !!localname && !pathname.startsWith('/Waiters') && !pathname.endsWith('/history') && isAtTable();
    return (
        <>
        {/* Avviso del sito ripetuto sul menu (es. anteprima con prezzi da confermare): scorre via, la barra resta */}
        {notice && (
            <p role="note" className="px-4 py-2 text-center text-xs font-semibold" style={{ background: 'var(--menu-text)', color: 'var(--menu-bg)', fontFamily: 'var(--menu-font-body)' }}>{notice}</p>
        )}
        <header
            className="sticky top-0 z-30 menu-page"
            style={{ borderBottom: '1px solid var(--menu-rule)', height: 57 }}
        >
            <div className="max-w-4xl mx-auto h-full px-4 flex justify-between items-center gap-3">
                <span
                    className="menu-h truncate min-w-0"
                    style={{ fontSize: 'clamp(1.1rem, 4.4vw, 1.4rem)', lineHeight: 1.2 }}
                >
                    {restaurantName}
                </span>

                <div className="flex items-center gap-2 flex-shrink-0">
                    {menuLanguages.length > 0 && (
                        <select
                            value={menuLang}
                            onChange={e => setMenuLang(e.target.value)}
                            aria-label={t('language')}
                            className="menu-focus text-xs font-semibold uppercase"
                            style={{
                                height: 40,
                                padding: '0 6px',
                                borderRadius: 'var(--menu-radius)',
                                border: '1px solid var(--menu-rule)',
                                background: 'transparent',
                                color: 'var(--menu-text)',
                                fontFamily: 'var(--menu-font-body)',
                            }}
                        >
                            <option value="it">IT · Italiano</option>
                            {menuLanguages.map(l => (
                                <option key={l.code} value={l.code}>{l.code.toUpperCase()} · {LANGUAGE_NATIVE[l.code] ?? l.label}</option>
                            ))}
                        </select>
                    )}
                    {/* Con piatti senza allergeni il filtro li mostrerebbe come sicuri: meglio non averlo */}
                    {allergenStatus === 'complete' && (
                        <button
                            type="button"
                            onClick={onAllergenClick}
                            aria-label={t('allergensFilter')}
                            className="menu-focus relative flex items-center gap-1.5 transition-colors active:opacity-80"
                            style={{
                                height: 40,
                                padding: '0 12px',
                                borderRadius: 'var(--menu-radius)',
                                border: '1px solid var(--menu-rule)',
                                background: allergenFilterCount > 0 ? 'color-mix(in srgb, #dc2626 14%, transparent)' : 'transparent',
                                color: 'var(--menu-text)',
                                fontFamily: 'var(--menu-font-body)',
                            }}
                        >
                            <ShieldAlert className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                            <span className="hidden sm:inline text-xs font-semibold tracking-wide">{t('allergens')}</span>
                            {allergenFilterCount > 0 && (
                                <span
                                    className="absolute -top-1.5 -right-1.5 w-4 h-4 text-[10px] font-bold text-white rounded-full flex items-center justify-center"
                                    style={{ background: '#dc2626' }}
                                >
                                    {allergenFilterCount}
                                </span>
                            )}
                        </button>
                    )}

                    {showHistory && (
                        <button
                            type="button"
                            onClick={() => navigate(`/${localname}/history`)}
                            aria-label={t('myOrders')}
                            title={t('myOrders')}
                            className="menu-focus flex items-center gap-1.5 transition-colors active:opacity-80"
                            style={{
                                height: 40,
                                padding: '0 12px',
                                borderRadius: 'var(--menu-radius)',
                                border: '1px solid var(--menu-rule)',
                                background: 'transparent',
                                color: 'var(--menu-text)',
                                fontFamily: 'var(--menu-font-body)',
                            }}
                        >
                            <ReceiptText className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                            <span className="hidden sm:inline text-xs font-semibold tracking-wide">{t('myOrders')}</span>
                        </button>
                    )}

                    {canOrder && (
                    <button
                        type="button"
                        onClick={onCartClick}
                        aria-label={cartItemCount > 0 ? `${t('order')}, ${cartItemCount}` : t('order')}
                        className="menu-focus relative flex items-center gap-1.5 transition-opacity active:opacity-80"
                        style={{
                            height: 40,
                            padding: '0 14px',
                            borderRadius: 'var(--menu-radius)',
                            background: primaryColor || 'var(--menu-accent)',
                            color: 'var(--menu-accent-text)',
                            fontFamily: 'var(--menu-font-body)',
                        }}
                    >
                        <ShoppingBag className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                        <span className="hidden sm:inline text-xs font-semibold tracking-wide">{t('order')}</span>
                        {cartItemCount > 0 && (
                            <span className="menu-price text-sm font-bold" style={{ color: 'var(--menu-accent-text)' }}>
                                {cartItemCount}
                            </span>
                        )}
                    </button>
                    )}
                </div>
            </div>
        </header>
        {/* Carrello già pieno, ma il locale non riceve più ordini: si dice, invece di farlo sparire e basta */}
        {!canOrder && cartItemCount > 0 && (
            <p role="status" className="px-4 py-2.5 text-center text-sm" style={{ background: 'var(--menu-surface)', color: 'var(--menu-text)', fontFamily: 'var(--menu-font-body)', borderBottom: '1px solid var(--menu-rule)' }}>
                {t('ordersClosed')}
            </p>
        )}
        </>
    );
};

export default ClientStickyHeader;
