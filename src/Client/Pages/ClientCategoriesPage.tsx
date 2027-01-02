// src/pages/client/ClientCategoriesPage.tsx

import React, { lazy, Suspense, useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useData } from '../../Context/DataContext';
import CustomLoading from '../../Components/CustomLoading';
import ClientStickyHeader from '../../Components/Client/ClientStickyHeader';
import ClientCategoriesList from '../../Components/Client/ClientCategoriesList';
import AllergenModal from '../../Components/Client/AllergenModal';
import useCartCount from '../../Utilities/useCartCount';
import { clearTableSession, getTableSession, resolveImageUrl } from '../../Utilities/Utilities';
import { lookupTableSessionApi } from '../../Utilities/api';
import { useMenuLook } from '../../Components/Client/MenuThemeProvider';
import OrderChannelPicker from '../../Components/Client/OrderChannelPicker';
import useDeliverySettings from '../../Hooks/useDeliverySettings';
import { getOrderChannel, OrderChannel, setOrderChannel } from '../delivery/deliveryUtils';
import { MenuMastheadTitle, MenuRule } from '../../Components/Client/MenuPrimitives';
import MenuSearch from '../../Components/Client/MenuSearch';
import { useCanOrder } from '../../Utilities/entitlements';
import { isSito } from '../siti/elenco';
import { useMenuT } from '../menuI18n';
import { useVenueOptions } from '../venueOptions';
import { MenuAllergenFooter } from '../../Components/Client/MenuAllergens';

// Stili d'autore: testata illustrata e portate in grande (caricate solo da chi li usa)
const TestataMenu = lazy(() => import('../siti/TestataMenu'));
const Portate = lazy(() => import('../siti/TestataMenu').then(m => ({ default: m.Portate })));

const ClientCategoriesPage: React.FC = () => {
    const { loading, categoriesMap, waiters, setSelectedAllergens, styles, allergenStatus } = useData();
    const cartCount = useCartCount(waiters ? 'waiter' : undefined);
    const { localname } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [isAllergenModalOpen, setIsAllergenModalOpen] = useState(false);
    const [tableGateState, setTableGateState] = useState<'idle' | 'checking' | 'closed' | 'ok'>('idle');

    const primaryColor = styles?.primary?.trim() || 'var(--menu-accent)';
    const { look, template } = useMenuLook();
    const t = useMenuT();
    const { description, address } = useVenueOptions();
    const stile = isSito(template) ? template : null;
    const { canOrder } = useCanOrder();
    const centered = look.align === 'center';

    // Senza tavolo: il cliente sceglie asporto o consegna a domicilio (se il locale la offre)
    const noTable = !waiters && !searchParams.get('table') && !localStorage.getItem('rf_table_id') && !getTableSession();
    const { settings: deliverySettings, deliveryEnabled } = useDeliverySettings(noTable ? localname : undefined);
    const [channel, setChannel] = useState<OrderChannel>(() => (localname ? getOrderChannel(localname) : 'TAKEAWAY'));
    const changeChannel = (c: OrderChannel) => { if (localname) setOrderChannel(localname, c); setChannel(c); };

    useEffect(() => {
        const tableId = searchParams.get('table');
        if (tableId) localStorage.setItem('rf_table_id', tableId);

        if (!tableId || !localname || waiters) {
            setTableGateState('ok');
            return;
        }

        let cancelled = false;
        setTableGateState('checking');
        (async () => {
            const result = await lookupTableSessionApi(Number(tableId), localname);
            if (cancelled) return;
            if (!result.success || !result.data) {
                setTableGateState('ok');
                return;
            }
            const lookup = result.data;
            if (!lookup.busy) {
                clearTableSession();
                setTableGateState('closed');
                return;
            }
            const stored = getTableSession();
            const matches = stored && lookup.sessionId && stored.sessionId === lookup.sessionId && stored.tableId === Number(tableId);
            if (matches) {
                localStorage.setItem('rf_table_id', tableId);
                setTableGateState('ok');
            } else {
                clearTableSession();
                navigate(`/${localname}/table-access?table=${tableId}`, { replace: true });
            }
        })();

        return () => { cancelled = true; };
    }, [searchParams, localname, waiters, navigate]);

    const handleCategorySelect = (categoryId: number) => {
        const waitersUrl = waiters ? 'waiters/' : '';
        navigate(`/${waitersUrl}${localname}/products/${categoryId}`);
    };

    if (loading || tableGateState === 'checking') return <CustomLoading />;

    if (tableGateState === 'closed') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--menu-bg)' }}>
                <div className="max-w-sm w-full text-center p-6" style={{ borderRadius: 'var(--menu-radius)', background: 'var(--menu-surface)', border: '1px solid var(--menu-border)' }}>
                    <h1 className="font-semibold mb-2" style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-display)', fontSize: '1.4rem' }}>
                        Tavolo non aperto
                    </h1>
                    <p className="text-sm mb-5" style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>
                        Chiama il cameriere per ricevere la password e iniziare a ordinare.
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold"
                        style={{ borderRadius: 'var(--menu-radius)', background: primaryColor, color: 'var(--menu-accent-text)', fontFamily: 'var(--menu-font-body)' }}
                    >
                        Riprova
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="menu-page" style={{ minHeight: '100vh' }}>
            <div className="max-w-4xl mx-auto" style={{ minHeight: '100vh' }}>
                <ClientStickyHeader
                    restaurantName={styles?.restaurantName || localname || ''}
                    onAllergenClick={() => setIsAllergenModalOpen(true)}
                    onCartClick={() => navigate(waiters ? `/Waiters/${localname}/cart` : `/${localname}/cart`)}
                    cartItemCount={cartCount}
                    primaryColor={primaryColor}
                />

                <main>
                    {/* Senza foto di copertina la testata "sopra la foto" non ha senso (e l'immagine di riserva
                        non esiste): si usa la testata tipografica del template. */}
                    {stile ? (
                        <Suspense fallback={<div style={{ minHeight: 300 }} />}>
                            <TestataMenu k={stile} nome={styles?.restaurantName || localname || ''} motto={description} indirizzo={address} />
                        </Suspense>
                    ) : look.hero === 'overlay' && !!styles?.heroImageUrl && styles.heroImageUrl !== 'DELETE' ? (
                        /* Foto con il nome del locale sopra */
                        <div className="relative overflow-hidden" style={{ height: 'clamp(200px, 42vw, 300px)' }}>
                            <img
                                src={resolveImageUrl(styles?.heroImageUrl, '/images/restaurant-background.jpg')}
                                alt=""
                                className="absolute inset-0 w-full h-full object-cover menu-hero-img"
                            />
                            <div className="absolute inset-0" style={{ background: 'var(--menu-hero-gradient)' }} />
                            <div className="absolute bottom-0 left-0 right-0 px-5 pb-6 menu-fade-up" style={{ animationDelay: '0.1s' }}>
                                <h1 className="menu-h" style={{ fontSize: 'clamp(2rem, 9vw, 3.2rem)' }}>
                                    {styles?.restaurantName || localname}
                                </h1>
                                {address && (
                                    <p className="mt-1.5" style={{ color: 'var(--menu-text)', opacity: 0.85, fontSize: '0.8rem' }}>
                                        {address}
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        /* Testata tipografica, foto (se presente) come fascia separata */
                        <>
                            {styles?.heroImageUrl && styles.heroImageUrl !== 'DELETE' && (
                                <div className="px-4 md:px-6 pt-4">
                                    <div className="overflow-hidden" style={{ height: 'clamp(140px, 34vw, 240px)', borderRadius: 'var(--menu-radius)' }}>
                                        <img
                                            src={resolveImageUrl(styles.heroImageUrl, '/images/restaurant-background.jpg')}
                                            alt=""
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                </div>
                            )}
                            <div className={`px-5 md:px-6 pt-8 pb-2 menu-fade-up ${centered ? 'text-center' : ''}`}>
                                {look.headerStyle === 'plain' ? (
                                    <h1 className="menu-h" style={{ fontSize: 'clamp(2.2rem, 10vw, 3.6rem)', textAlign: centered ? 'center' : 'left' }}>
                                        {styles?.restaurantName || localname}
                                    </h1>
                                ) : (
                                    <MenuMastheadTitle
                                        name={styles?.restaurantName || localname || ''}
                                        fontSize="clamp(2.2rem, 10vw, 3.6rem)"
                                        centered={centered}
                                    />
                                )}
                                {description && (
                                    <p className="mt-3" style={{ color: 'var(--menu-muted)', fontSize: '0.95rem', fontStyle: 'italic' }}>
                                        {description}
                                    </p>
                                )}
                                {address && (
                                    <p className="menu-label mt-3">{address}</p>
                                )}
                            </div>
                        </>
                    )}

                    {noTable && canOrder && deliveryEnabled && deliverySettings && tableGateState === 'ok' && (
                        <div className="px-4 md:px-6 pt-6">
                            <OrderChannelPicker settings={deliverySettings} value={channel} onChange={changeChannel} />
                        </div>
                    )}

                    {/* Ricerca su tutto il menu, poi l'indice */}
                    <div className="px-4 md:px-6 pt-6 pb-12">
                        <MenuSearch centered={centered} className="mb-6">
                            {!stile && <MenuRule className="mb-5" />}
                            <h2
                                className="menu-label mb-2"
                                style={{ textAlign: centered ? 'center' : 'left', color: 'var(--menu-emph)' }}
                            >
                                {t('menuTitle')}
                            </h2>
                            {stile ? (
                                <Suspense fallback={null}><Portate categorie={Array.from(categoriesMap.values())} onApri={handleCategorySelect} /></Suspense>
                            ) : (
                                <ClientCategoriesList
                                    categories={Array.from(categoriesMap.values())}
                                    onSelectCategory={handleCategorySelect}
                                />
                            )}
                        </MenuSearch>
                        {allergenStatus !== 'complete' && <MenuAllergenFooter align={centered ? 'center' : 'left'} className="mt-8" />}
                    </div>
                </main>
            </div>

            <AllergenModal
                isOpen={isAllergenModalOpen}
                onClose={() => setIsAllergenModalOpen(false)}
                onApplyFilters={selected => {
                    setSelectedAllergens(selected);
                    setIsAllergenModalOpen(false);
                }}
            />
        </div>
    );
};

export default ClientCategoriesPage;
