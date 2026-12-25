import { useData } from '../Context/DataContext';
import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router';
import { useLoginContext } from '../Context/LoginContext';
import {
    Menu, Bell, X, Plus, UserCircle, LogOut, Settings,
    LayoutDashboard, UtensilsCrossed, LayoutGrid, ClipboardList,
    CalendarDays, Receipt, Palette, Lock, BarChart2, Users, FileBarChart, ChevronDown, Clock, CreditCard, Printer, Languages, Bike, Award, QrCode,
} from 'lucide-react';
import { IS_ADMIN, IS_DELIVERY, IS_WAITER } from '../types';
import { useDeliveryEnabled } from '../Hooks/useDeliveryEnabled';
import { useEntitlements } from '../Context/EntitlementsContext';
import { modulesForPage } from '../Dashboard/pageModules';
import { useT } from '../uiLang';
import UiLangToggle from './UiLangToggle';

/* ── Navigation definition ─────────────────────────── */
const PRIMARY_LINKS = [
    { name: 'Dashboard',    short: 'Home',        nameEn: 'Dashboard',     shortEn: 'Home',         icon: LayoutDashboard, href: 'Home',             waiter: true  },
    { name: 'Gestione Menu', short: 'Menu',        nameEn: 'Menu management', shortEn: 'Menu',       icon: UtensilsCrossed, href: 'Menu',             waiter: true  },
    { name: 'Gestione Sala', short: 'Sala',        nameEn: 'Floor management', shortEn: 'Floor',     icon: LayoutGrid,      href: 'Tables',           waiter: true  },
    { name: 'Ordini',        short: 'Ordini',      nameEn: 'Orders',        shortEn: 'Orders',       icon: ClipboardList,   href: 'Orders',           waiter: true  },
    { name: 'Prenotazioni',  short: 'Prenotazioni',nameEn: 'Reservations',  shortEn: 'Reservations', icon: CalendarDays,    href: 'Reservations',     waiter: true  },
    { name: 'Cassa',         short: 'Cassa',       nameEn: 'Till',          shortEn: 'Till',         icon: Receipt,         href: 'Cassa',            waiter: false },
];

/** Vista rider: titolare, camerieri e rider (solo se la consegna a domicilio è attiva). */
const DELIVERY_LINK = { name: 'Consegne', short: 'Consegne', nameEn: 'Deliveries', shortEn: 'Deliveries', icon: Bike, href: 'Consegne', waiter: true };

const ADMIN_MORE_LINKS = [
    { name: 'Template',         nameEn: 'Template',          icon: Palette,      href: 'Layout'          },
    { name: 'QR del menu',      nameEn: 'Menu QR code',      icon: QrCode,       href: 'QRCode'          },
    { name: 'Lingue del menu',  nameEn: 'Menu languages',    icon: Languages,    href: 'Languages'       },
    { name: 'Slot Asporto',     nameEn: 'Takeaway slots',    icon: Clock,        href: 'Slots'           },
    { name: 'Domicilio',        nameEn: 'Home delivery',     icon: Bike,         href: 'Delivery'        },
    { name: 'Stampanti',        nameEn: 'Printers',          icon: Printer,      href: 'Printers'        },
    { name: 'Analytics',        nameEn: 'Analytics',         icon: BarChart2,    href: 'Analytics'       },
    { name: 'Tessere fedeltà',  nameEn: 'Loyalty cards',     icon: Award,        href: 'Cards'           },
    { name: 'Camerieri',        nameEn: 'Waiters',           icon: Users,        href: 'Waiters'         },
    { name: 'Report Camerieri', nameEn: 'Waiter reports',    icon: FileBarChart, href: 'WaiterAnalytics' },
    { name: 'Pagamenti online', nameEn: 'Online payments',   icon: CreditCard,   href: 'PaymentsSettings' },
];

/* ── Component ─────────────────────────────────────── */
const Header: React.FC = () => {
    const { user, logout, checkVariable, impersonation } = useLoginContext();
    const t = useT();
    const logoutLabel = impersonation ? t('Esci dal supporto', 'Leave support session') : 'Logout';
    const { localname } = useParams();
    const navigate = useNavigate();
    // Nome del locale impostato in Personalizza Aspetto; lo slug resta solo come ripiego.
    const { styles } = useData();
    const venueName = styles?.restaurantName?.trim() || user?.localname;

    const [isMobileOpen,  setIsMobileOpen]  = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isMoreOpen,    setIsMoreOpen]    = useState(false);
    const [moreAnchor,    setMoreAnchor]    = useState<{ top: number; left: number } | null>(null);

    const profileRef = useRef<HTMLDivElement>(null);
    const moreBtnRef = useRef<HTMLButtonElement>(null);
    const morePanelRef = useRef<HTMLDivElement>(null);

    /* close dropdowns on outside click */
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(e.target as Node))
                setIsProfileOpen(false);
            const target = e.target as Node;
            const insideBtn   = moreBtnRef.current?.contains(target);
            const insidePanel = morePanelRef.current?.contains(target);
            if (!insideBtn && !insidePanel) setIsMoreOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    /* recompute dropdown anchor on open / scroll / resize */
    useEffect(() => {
        if (!isMoreOpen) return;
        const update = () => {
            const rect = moreBtnRef.current?.getBoundingClientRect();
            if (rect) setMoreAnchor({ top: rect.bottom + 6, left: rect.left });
        };
        update();
        window.addEventListener('scroll', update, true);
        window.addEventListener('resize', update);
        return () => {
            window.removeEventListener('scroll', update, true);
            window.removeEventListener('resize', update);
        };
    }, [isMoreOpen]);

    const isAdmin  = checkVariable(IS_ADMIN);
    const isWaiter = checkVariable(IS_WAITER);

    const isRider  = checkVariable(IS_DELIVERY) && !isAdmin && !isWaiter;
    const { hasAny, has } = useEntitlements();
    const deliveryEnabled = useDeliveryEnabled((isAdmin || isWaiter) && has('ONLINE'));
    /** Sezione fuori dal pacchetto del locale: nascosta nella barra, col lucchetto nel menu "Altro". */
    const locked = (href: string) => !hasAny(modulesForPage(href));

    const visiblePrimary = isRider
        ? [DELIVERY_LINK]
        : [...PRIMARY_LINKS.filter(l => (isAdmin || (l.waiter && isWaiter)) && !locked(l.href)),
            ...(deliveryEnabled ? [DELIVERY_LINK] : [])];

    /* ── Shared nav link style ── */
    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        [
            'relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold',
            'transition-colors duration-150 whitespace-nowrap group',
            isActive
                ? 'text-primary-600 bg-primary-50'
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100',
        ].join(' ');

    return (
        <>
            <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
                <div className="max-w-[1400px] mx-auto px-4">
                    <div className="flex items-center h-14 gap-3">

                        {/* ── Logo ── */}
                        <NavLink
                            to={`/${localname}/Dashboard/${isRider ? 'Consegne' : 'Home'}`}
                            className="flex-shrink-0 flex items-center gap-2"
                        >
                            <span className="text-base font-extrabold text-primary-600 tracking-tight leading-none">
                                {venueName}
                            </span>
                        </NavLink>

                        {/* ── Divider ── */}
                        <div className="hidden md:block w-px h-5 bg-gray-200 flex-shrink-0" />

                        {/* ── Desktop nav (scrollable) ── */}
                        <nav
                            className="hidden md:flex flex-1 min-w-0 items-center gap-1 overflow-x-auto"
                            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                        >
                            {visiblePrimary.map(link => (
                                <NavLink
                                    key={link.href}
                                    to={`/${localname}/Dashboard/${link.href}`}
                                    className={navLinkClass}
                                    end
                                >
                                    <link.icon className="w-4 h-4 flex-shrink-0" />
                                    <span>{t(link.short, link.shortEn)}</span>
                                </NavLink>
                            ))}

                            {isAdmin && (
                                <button
                                    ref={moreBtnRef}
                                    onClick={() => setIsMoreOpen(v => !v)}
                                    className={[
                                        'flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold flex-shrink-0',
                                        'transition-colors duration-150',
                                        isMoreOpen
                                            ? 'text-primary-600 bg-primary-50'
                                            : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100',
                                    ].join(' ')}
                                >
                                    {t('Altro', 'More')}
                                    <ChevronDown
                                        className={`w-3.5 h-3.5 transition-transform ${isMoreOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>
                            )}
                        </nav>

                        {/* Dropdown rendered as fixed so it escapes the scrollable nav */}
                        {isAdmin && isMoreOpen && moreAnchor && (
                            <div
                                ref={morePanelRef}
                                className="fixed w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-[60]"
                                style={{ top: moreAnchor.top, left: moreAnchor.left }}
                            >
                                {ADMIN_MORE_LINKS.map(link => (
                                    <NavLink
                                        key={link.href}
                                        to={`/${localname}/Dashboard/${link.href}`}
                                        onClick={() => setIsMoreOpen(false)}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                                                isActive
                                                    ? 'text-primary-600 bg-primary-50'
                                                    : 'text-gray-600 hover:bg-gray-50'
                                            }`
                                        }
                                        end
                                    >
                                        <link.icon className="w-4 h-4 flex-shrink-0 text-gray-400" />
                                        {t(link.name, link.nameEn)}
                                        {locked(link.href) && <Lock className="ml-auto h-3.5 w-3.5 flex-shrink-0 text-gray-400" aria-label={t('Non incluso nel pacchetto', 'Not included in your plan')} />}
                                    </NavLink>
                                ))}
                            </div>
                        )}

                        {/* ── Right actions ── */}
                        <div className="flex items-center gap-2 ml-auto flex-shrink-0">
                            {/* Nuovo Ordine (non per il rider) */}
                            {!isRider && (
                            <button
                                onClick={() => navigate(`/Waiters/${localname}/Categories`)}
                                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-500 text-white text-sm font-semibold hover:bg-primary-600 active:scale-95 transition-all"
                            >
                                <Plus className="w-4 h-4" />
                                <span className="hidden lg:inline">{t('Nuovo Ordine', 'New order')}</span>
                            </button>
                            )}

                            {/* Lingua dell'interfaccia */}
                            <UiLangToggle className="hidden md:inline-flex" />

                            {/* Bell */}
                            <button aria-label={t('Notifiche', 'Notifications')} className="w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                                <Bell className="w-5 h-5" />
                            </button>

                            {/* Profile */}
                            <div ref={profileRef} className="relative">
                                <button
                                    onClick={() => setIsProfileOpen(v => !v)}
                                    aria-label={t('Profilo', 'Profile')}
                                    className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                                >
                                    <UserCircle className="w-7 h-7 text-gray-400" />
                                </button>

                                {isProfileOpen && (
                                    <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                                        <div className="px-4 py-3 border-b border-gray-100">
                                            <p className="text-sm font-semibold text-gray-800 truncate">{user?.name}</p>
                                            <p className="text-xs text-gray-400 truncate mt-0.5">{user?.email}</p>
                                        </div>
                                        <NavLink
                                            to={`/${localname}/Dashboard/Profile`}
                                            onClick={() => setIsProfileOpen(false)}
                                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                                        >
                                            <Settings className="w-4 h-4 text-gray-400" />
                                            {t('Il Mio Profilo', 'My profile')}
                                        </NavLink>
                                        <button
                                            onClick={() => { logout(); if (!impersonation) navigate('/login'); }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            {logoutLabel}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Hamburger (mobile only) */}
                            <button
                                className="md:hidden w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                                onClick={() => setIsMobileOpen(true)}
                                aria-label={t('Apri menu', 'Open menu')}
                            >
                                <Menu className="w-5 h-5 text-gray-600" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* ── Mobile drawer ── */}
            {isMobileOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/40 z-50"
                    onClick={() => setIsMobileOpen(false)}
                >
                    <div
                        className="fixed top-0 left-0 h-full w-72 bg-white shadow-xl flex flex-col"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Drawer header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                            <span className="text-base font-extrabold text-primary-600">{venueName}</span>
                            <button
                                onClick={() => setIsMobileOpen(false)}
                                aria-label={t('Chiudi menu', 'Close menu')}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        {/* User info */}
                        <div className="px-5 py-3 bg-gray-50 border-b border-gray-100">
                            <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                        </div>

                        {/* Nav links */}
                        <nav className="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-1">
                            {visiblePrimary.map(link => (
                                <NavLink
                                    key={link.href}
                                    to={`/${localname}/Dashboard/${link.href}`}
                                    onClick={() => setIsMobileOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                                            isActive
                                                ? 'bg-primary-50 text-primary-600'
                                                : 'text-gray-600 hover:bg-gray-100'
                                        }`
                                    }
                                    end
                                >
                                    <link.icon className="w-5 h-5 flex-shrink-0" />
                                    {t(link.name, link.nameEn)}
                                </NavLink>
                            ))}

                            {isAdmin && (
                                <>
                                    <div className="mt-2 mb-1 px-4">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                            {t('Gestione', 'Management')}
                                        </span>
                                    </div>
                                    {ADMIN_MORE_LINKS.map(link => (
                                        <NavLink
                                            key={link.href}
                                            to={`/${localname}/Dashboard/${link.href}`}
                                            onClick={() => setIsMobileOpen(false)}
                                            className={({ isActive }) =>
                                                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                                                    isActive
                                                        ? 'bg-primary-50 text-primary-600'
                                                        : 'text-gray-600 hover:bg-gray-100'
                                                }`
                                            }
                                            end
                                        >
                                            <link.icon className="w-5 h-5 flex-shrink-0" />
                                            {t(link.name, link.nameEn)}
                                        {locked(link.href) && <Lock className="ml-auto h-3.5 w-3.5 flex-shrink-0 text-gray-400" aria-label={t('Non incluso nel pacchetto', 'Not included in your plan')} />}
                                        </NavLink>
                                    ))}
                                </>
                            )}
                        </nav>

                        {/* Bottom actions */}
                        <div className="px-3 py-3 border-t border-gray-100 flex flex-col gap-1">
                            <div className="flex items-center justify-between px-4 py-2">
                                <span className="text-sm font-semibold text-gray-600">{t('Lingua', 'Language')}</span>
                                <UiLangToggle />
                            </div>
                            {!isRider && (
                            <button
                                onClick={() => { navigate(`/Waiters/${localname}/Categories`); setIsMobileOpen(false); }}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                                {t('Nuovo Ordine', 'New order')}
                            </button>
                            )}
                            <NavLink
                                to={`/${localname}/Dashboard/Profile`}
                                onClick={() => setIsMobileOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                <Settings className="w-5 h-5" />
                                {t('Il Mio Profilo', 'My profile')}
                            </NavLink>
                            <button
                                onClick={() => { logout(); if (!impersonation) navigate('/login'); }}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                            >
                                <LogOut className="w-5 h-5" />
                                {logoutLabel}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Header;
