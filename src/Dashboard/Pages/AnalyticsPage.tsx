import React, { useEffect, useMemo, useState } from 'react';
import { useData } from '../../Context/DataContext';
import { getCheckoutSummaryApi, getPaymentsApi, getTopProductsApi } from '../../Utilities/api';
import { CheckoutDaySummary, PaymentDto, TopProductDto } from '../../types';
import CustomLoading from '../../Components/CustomLoading';
import AiInsightCard from '../../Components/Dashboard/AiInsightCard';
import { useAiInsights } from '../../Hooks/useAiInsights';
import { useLoginContext } from '../../Context/LoginContext';
import { IS_ADMIN } from '../../types';
import {
    ArrowTrendingUpIcon, ShoppingCartIcon, ReceiptPercentIcon, CurrencyEuroIcon,
} from '@heroicons/react/24/outline';
import { useT, useUiLocale } from '../../uiLang';

const formatEurIn = (locale: string, cents: number) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100);

// Data locale (non UTC): un incasso delle 00:30 appartiene a oggi, non a ieri
const isoDate = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Incassato al netto dei rimborsi
const netPaymentCents = (p: PaymentDto) =>
    p.status === 'COMPLETED' || p.status === 'PARTIALLY_REFUNDED' ? p.amountCents - (p.refundedCents ?? 0) : 0;

const last7Days = (): { date: Date; iso: string }[] => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push({
            date: d,
            iso: isoDate(d),
        });
    }
    return days;
};

const AnalyticsPage: React.FC = () => {
    const { loading, comands, productsMap, categoriesMap } = useData();
    const [payments, setPayments] = useState<PaymentDto[]>([]);
    const [cassa, setCassa] = useState<CheckoutDaySummary[]>([]);
    const [paymentsLoading, setPaymentsLoading] = useState(true);
    const [topProducts, setTopProducts] = useState<TopProductDto[]>([]);
    const { checkVariable } = useLoginContext();
    const isAdmin = checkVariable(IS_ADMIN);
    // Riepilogo settimanale e consigli sul menu (AxiomAI): solo per il titolare
    const ai = useAiInsights(isAdmin, ['weekly', 'menuTips']);
    const t = useT();
    const locale = useUiLocale();
    const formatEur = (cents: number) => formatEurIn(locale, cents);
    const dayLabel = (d: Date) => d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric' });

    const days = useMemo(() => last7Days(), []);

    useEffect(() => {
        const from = days[0].iso, to = days[days.length - 1].iso;
        // Solo i pagamenti dei 7 giorni mostrati, non tutto lo storico
        Promise.all([
            getPaymentsApi(from, to),
            getCheckoutSummaryApi(from, to),
            getTopProductsApi(from, to, 8),
        ]).then(([pr, cr, tr]) => {
            if (pr.success && pr.data) setPayments((pr.data as any).data ?? pr.data);
            if (cr.success && cr.data) setCassa(cr.data);
            if (tr.success && Array.isArray(tr.data)) setTopProducts(tr.data);
            setPaymentsLoading(false);
        });
    }, [days]);

    // Incasso per giorno = pagamenti online (netti) + conti chiusi in cassa con l'importo davvero incassato
    // (sconti e prezzo finale inclusi). I conti già pagati online non sono contati due volte (lo esclude il backend).
    const revenueByDay = useMemo(() => {
        const map: Record<string, { online: number; cassa: number; discount: number }> = {};
        days.forEach(d => { map[d.iso] = { online: 0, cassa: 0, discount: 0 }; });
        payments.forEach(p => {
            const d = p.createdAt ? isoDate(new Date(p.createdAt)) : null;
            if (d && map[d]) map[d].online += netPaymentCents(p);
        });
        cassa.forEach(c => {
            if (map[c.date]) {
                map[c.date].cassa += c.totalCents;
                map[c.date].discount += c.discountCents;
            }
        });
        return days.map(d => ({ ...d, ...map[d.iso], cents: map[d.iso].online + map[d.iso].cassa }));
    }, [payments, cassa, days]);

    // Orders per day from comands (all statuses)
    const ordersByDay = useMemo(() => {
        const map: Record<string, number> = {};
        days.forEach(d => { map[d.iso] = 0; });
        comands.forEach(c => {
            const d = c.updatedAt ? c.updatedAt.split('T')[0] : null;
            if (d && map[d] !== undefined) map[d]++;
        });
        // Le comande in memoria sono solo quelle attive (di oggi): per i giorni passati si contano
        // i conti chiusi in cassa e i pagamenti online, altrimenti il grafico era vuoto tranne oggi.
        const closed: Record<string, number> = {};
        cassa.forEach(c => { if (map[c.date] !== undefined) closed[c.date] = (closed[c.date] ?? 0) + ((c as any).count ?? 0); });
        payments.forEach(p => {
            const d = p.createdAt ? isoDate(new Date(p.createdAt)) : null;
            if (d && map[d] !== undefined) closed[d] = (closed[d] ?? 0) + 1;
        });
        return days.map(d => ({ ...d, count: Math.max(map[d.iso], closed[d.iso] ?? 0) }));
    }, [comands, days, cassa, payments]);

    // Top categories by product count
    const topCategories = useMemo(() => {
        const map = new Map<number, { name: string; count: number }>();
        categoriesMap.forEach((cat, id) => map.set(id, { name: cat.name, count: 0 }));
        productsMap.forEach(p => {
            const entry = map.get(p.idCategory);
            if (entry) entry.count++;
        });
        return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 6);
    }, [productsMap, categoriesMap]);

    const maxRevenue = useMemo(() => Math.max(...revenueByDay.map(d => d.cents), 1), [revenueByDay]);
    const maxOrders  = useMemo(() => Math.max(...ordersByDay.map(d => d.count), 1), [ordersByDay]);
    const maxCatCount = useMemo(() => Math.max(...topCategories.map(c => c.count), 1), [topCategories]);

    const weekRevenue   = useMemo(() => revenueByDay.reduce((s, d) => s + d.cents, 0), [revenueByDay]);
    const weekDiscounts = useMemo(() => revenueByDay.reduce((s, d) => s + d.discount, 0), [revenueByDay]);
    const totalOrders   = comands.length;
    const totalProducts = productsMap.size;

    if (loading || paymentsLoading) return <CustomLoading isFullPage />;

    return (
        <div className="p-4 sm:p-6 bg-slate-50 min-h-screen">

            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-black text-gray-900">Analytics</h1>
                <p className="text-gray-400 text-sm mt-0.5">{t('Panoramica degli ultimi 7 giorni', 'Overview of the last 7 days')}</p>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    { label: t('Incassato (7 giorni)', 'Takings (7 days)'), value: formatEur(weekRevenue), icon: CurrencyEuroIcon, color: 'bg-emerald-500' },
                    { label: t('Sconti concessi (7 giorni)', 'Discounts given (7 days)'), value: formatEur(weekDiscounts), icon: ReceiptPercentIcon, color: 'bg-rose-500' },
                    { label: t('Ordini Attivi', 'Active orders'), value: totalOrders, icon: ShoppingCartIcon, color: 'bg-amber-500' },
                    { label: t('Prodotti a Menu', 'Products on menu'), value: totalProducts, icon: ArrowTrendingUpIcon, color: 'bg-blue-500' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                            <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-black text-gray-900 leading-tight">{value}</p>
                            <p className="text-sm text-gray-500">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

                {/* Revenue chart */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-1">{t('Incassato (€) — ultimi 7 giorni', 'Takings (€) — last 7 days')}</h2>
                    <p className="text-xs text-gray-400 mb-4">{t('Pagamenti online + conti chiusi in cassa, al netto di sconti e rimborsi.', 'Online payments + bills closed at the till, net of discounts and refunds.')}</p>
                    <div className="flex items-end gap-2 h-40">
                        {revenueByDay.map(d => {
                            const pct = maxRevenue > 0 ? (d.cents / maxRevenue) * 100 : 0;
                            return (
                                <div key={d.iso} className="flex-1 h-full flex flex-col justify-end items-center gap-1 group min-w-0">
                                    <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                                          title={`Online ${formatEur(d.online)} · ${t('Cassa', 'Till')} ${formatEur(d.cassa)}${d.discount ? ` · ${t('Sconti', 'Discounts')} ${formatEur(d.discount)}` : ''}`}>
                                        {formatEur(d.cents)}
                                    </span>
                                    <div className="w-full flex-1 min-h-0 flex items-end"><div className="w-full rounded-t-lg bg-emerald-500 transition-all" style={{ height: `${Math.max(pct, 4)}%` }} /></div>
                                    <span className="text-[10px] text-gray-400 text-center leading-tight">{dayLabel(d.date)}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Orders chart */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-5">{t('Ordini — ultimi 7 giorni', 'Orders — last 7 days')}</h2>
                    <div className="flex items-end gap-2 h-40">
                        {ordersByDay.map(d => {
                            const pct = maxOrders > 0 ? (d.count / maxOrders) * 100 : 0;
                            return (
                                <div key={d.iso} className="flex-1 h-full flex flex-col justify-end items-center gap-1 group min-w-0">
                                    <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {d.count}
                                    </span>
                                    <div className="w-full flex-1 min-h-0 flex items-end"><div className="w-full rounded-t-lg bg-amber-400 transition-all" style={{ height: `${Math.max(pct, 4)}%` }} /></div>
                                    <span className="text-[10px] text-gray-400 text-center leading-tight">{dayLabel(d.date)}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {isAdmin && ai.available && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <AiInsightCard
                        title={t('La settimana', 'The week')}
                        insight={ai.data?.weekly ?? null}
                        loading={ai.loading}
                        error={ai.errors.weekly ?? ai.loadError}
                        refreshing={ai.refreshing.weekly}
                        pollTimedOut={ai.pollTimedOut}
                        onRefresh={() => ai.refresh('weekly')}
                        onReload={ai.reload}
                    />
                    <AiInsightCard
                        title={t('Consigli sul menu', 'Menu tips')}
                        insight={ai.data?.menuTips ?? null}
                        loading={ai.loading}
                        error={ai.errors.menuTips ?? ai.loadError}
                        refreshing={ai.refreshing.menuTips}
                        pollTimedOut={ai.pollTimedOut}
                        onRefresh={() => ai.refresh('menuTips')}
                        onReload={ai.reload}
                    />
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Più venduti (comande servite, calcolati dal backend) */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-5">{t('Più venduti — ultimi 7 giorni', 'Best sellers — last 7 days')}</h2>
                {topProducts.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-8">{t('Nessun ordine servito in questi giorni', 'No orders served in these days')}</p>
                ) : (
                    <div className="space-y-3">
                        {topProducts.map((p, i) => (
                            <div key={p.idProduct}>
                                <div className="flex justify-between gap-3 text-sm mb-1">
                                    <span className="font-semibold text-gray-700 truncate">
                                        {i + 1}. {productsMap.get(p.idProduct)?.name ?? p.name ?? t(`Prodotto ${p.idProduct}`, `Product ${p.idProduct}`)}
                                    </span>
                                    <span className="text-gray-400 whitespace-nowrap">{p.quantity}× · {formatEur(p.revenueCents)}</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2">
                                    <div className="h-2 rounded-full bg-emerald-500 transition-all"
                                         style={{ width: `${Math.max(4, (p.quantity / Math.max(1, topProducts[0].quantity)) * 100)}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Top categories */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-5">{t('Prodotti per Categoria', 'Products by category')}</h2>
                {topCategories.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-8">{t('Nessuna categoria trovata', 'No categories found')}</p>
                ) : (
                    <div className="space-y-3">
                        {topCategories.map(cat => {
                            const pct = maxCatCount > 0 ? (cat.count / maxCatCount) * 100 : 0;
                            return (
                                <div key={cat.name}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-semibold text-gray-700">{cat.name}</span>
                                        <span className="text-gray-400">{t(`${cat.count} prodotti`, `${cat.count} products`)}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2">
                                        <div
                                            className="h-2 rounded-full bg-primary transition-all"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;
