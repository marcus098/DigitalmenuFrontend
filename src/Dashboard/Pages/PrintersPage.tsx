import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Printer, Plus, Pencil, Trash2, KeyRound, Copy, Check, X, RefreshCw, Send, ListChecks, AlertCircle, Wifi, WifiOff, Tablet, ExternalLink,
} from 'lucide-react';
import { useNotification } from '../../Context/NotificationContext';
import { useData } from '../../Context/DataContext';
import CustomLoading from '../../Components/CustomLoading';
import {
    getPrintersApi, createPrinterApi, updatePrinterApi, deletePrinterApi, regeneratePrinterTokenApi,
    testPrinterApi, getPrinterJobsApi, getTabletTestApi,
    type PrinterDto, type PrinterRequest, type PrintJobDto, type PrinterType, type PrintOn, type PrintJobStatus,
} from '../../Utilities/printApi';
import { isAndroid, printCached, printWhenReady, hasCached, RAWBT_PLAY_URL, type FetchOutcome } from '../../Utilities/rawbt';
import { invalidateTabletStatus } from '../../Hooks/useTabletPrinting';
import { useT, useUiLocale } from '../../uiLang';

type T = (it: string, en: string) => string;

// ─── Constants ────────────────────────────────────────────────────────────────

const TYPE_LABEL = (t: T): Record<PrinterType, string> => ({
    STAR_CLOUDPRNT: 'Star CloudPRNT',
    ESCPOS_BRIDGE: 'ESC/POS (bridge)',
    TABLET_RAWBT: t('Tablet Android (RawBT)', 'Android tablet (RawBT)'),
});

const testKey = (printerId: string) => `test:${printerId}`;

const PRINT_ON_LABEL = (t: T): Record<PrintOn, string> => ({
    CREATED: t('Alla creazione della comanda', 'When the order is created'),
    ACCEPTED: t("Quando la comanda è accettata (in preparazione)", 'When the order is accepted (in preparation)'),
});

const JOB_STATUS: Record<PrintJobStatus, { label: string; en: string; cls: string }> = {
    PENDING: { label: 'In coda',   en: 'Queued',  cls: 'bg-gray-100 text-gray-700' },
    SENT:    { label: 'Inviato',   en: 'Sent',    cls: 'bg-amber-100 text-amber-700' },
    PRINTED: { label: 'Stampato',  en: 'Printed', cls: 'bg-emerald-100 text-emerald-700' },
    FAILED:  { label: 'Fallito',   en: 'Failed',  cls: 'bg-red-100 text-red-700' },
};

const JOB_KIND = (t: T): Record<string, string> => ({ NEW_ORDER: t('Comanda', 'Order'), REPRINT: t('Ristampa', 'Reprint'), TEST: 'Test' });

const emptyForm = (): PrinterRequest => ({
    name: '',
    type: 'ESCPOS_BRIDGE',
    macAddress: '',
    paperWidth: 80,
    categoryFilter: [],
    printOn: 'CREATED',
    copies: 1,
    enabled: true,
});

const fmtDateTime = (iso?: string, locale: string = 'it-IT') =>
    iso ? new Date(iso).toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';

// ─── Page ─────────────────────────────────────────────────────────────────────

const PrintersPage: React.FC = () => {
    const { addNotification } = useNotification();
    const { categoriesMap } = useData();
    const t = useT();
    const locale = useUiLocale();

    const [printers, setPrinters] = useState<PrinterDto[]>([]);
    const [loading, setLoading] = useState(true);

    const [editing, setEditing] = useState<PrinterDto | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [form, setForm] = useState<PrinterRequest>(emptyForm());
    const [saving, setSaving] = useState(false);

    const [revealed, setRevealed] = useState<PrinterDto | null>(null);

    const [jobsFor, setJobsFor] = useState<PrinterDto | null>(null);
    const [jobs, setJobs] = useState<PrintJobDto[]>([]);
    const [loadingJobs, setLoadingJobs] = useState(false);
    // Stampa di prova tablet scaricata oltre la finestra del tocco → "Tocca per stampare"
    const [testPending, setTestPending] = useState<string | null>(null);
    const android = isAndroid();

    const categories = useMemo(
        () => Array.from(categoriesMap.values()).sort((a, b) => (a.progressiveNumber ?? 0) - (b.progressiveNumber ?? 0)),
        [categoriesMap]
    );
    const categoryName = useCallback((v: string) => {
        const c = categoriesMap.get(Number(v));
        return c ? c.name : v;
    }, [categoriesMap]);

    // ── Load ──
    const refresh = useCallback(async () => {
        const res = await getPrintersApi();
        if (res.success && res.data) setPrinters(res.data);
        else addNotification({ message: t('Errore caricamento stampanti', 'Error loading printers'), type: 'error' });
        setLoading(false);
    }, [addNotification, t]);

    useEffect(() => { refresh(); }, [refresh]);

    // stato online/ultimo contatto aggiornato periodicamente
    useEffect(() => {
        const timer = setInterval(refresh, 30000);
        return () => clearInterval(timer);
    }, [refresh]);

    const refreshJobs = useCallback(async (p: PrinterDto, silent = false) => {
        if (!silent) setLoadingJobs(true);
        const res = await getPrinterJobsApi(p.id, 20);
        if (res.success && res.data) setJobs(res.data);
        setLoadingJobs(false);
    }, []);

    useEffect(() => {
        if (!jobsFor) return;
        refreshJobs(jobsFor);
        const timer = setInterval(() => refreshJobs(jobsFor, true), 5000);
        return () => clearInterval(timer);
    }, [jobsFor, refreshJobs]);

    // ── Form ──
    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm());
        setFormOpen(true);
    };

    const openEdit = (p: PrinterDto) => {
        setEditing(p);
        setForm({
            name: p.name,
            type: p.type,
            macAddress: p.macAddress || '',
            paperWidth: p.paperWidth,
            categoryFilter: [...(p.categoryFilter || [])],
            printOn: p.printOn,
            copies: p.copies,
            enabled: p.enabled,
        });
        setFormOpen(true);
    };

    const toggleCategory = (id: string) => {
        setForm(f => ({
            ...f,
            categoryFilter: f.categoryFilter.includes(id) ? f.categoryFilter.filter(x => x !== id) : [...f.categoryFilter, id],
        }));
    };

    const handleSave = async () => {
        if (!form.name.trim()) {
            addNotification({ message: t('Inserisci un nome per la stampante', 'Enter a name for the printer'), type: 'error' });
            return;
        }
        setSaving(true);
        const payload: PrinterRequest = { ...form, name: form.name.trim(), macAddress: form.type === 'STAR_CLOUDPRNT' ? form.macAddress : '' };
        const res = editing ? await updatePrinterApi(editing.id, payload) : await createPrinterApi(payload);
        setSaving(false);
        if (res.success && res.data) {
            setFormOpen(false);
            invalidateTabletStatus();
            if (!editing && res.data.type !== 'TABLET_RAWBT') setRevealed(res.data); // token mostrato una sola volta
            addNotification({ message: editing ? t('Stampante aggiornata', 'Printer updated') : t('Stampante creata', 'Printer created'), type: 'success' });
            refresh();
        } else {
            addNotification({ message: res.status === 400 ? t('Dati non validi (controlla il MAC address)', 'Invalid data (check the MAC address)') : t('Errore salvataggio stampante', 'Error saving the printer'), type: 'error' });
        }
    };

    // ── Azioni ──
    const handleDelete = async (p: PrinterDto) => {
        if (!window.confirm(t(`Eliminare la stampante "${p.name}"? I job in coda verranno persi.`, `Delete the printer "${p.name}"? Queued jobs will be lost.`))) return;
        const res = await deletePrinterApi(p.id);
        if (res.success) {
            if (jobsFor?.id === p.id) setJobsFor(null);
            invalidateTabletStatus();
            addNotification({ message: t('Stampante eliminata', 'Printer deleted'), type: 'success' });
            refresh();
        } else addNotification({ message: t('Errore eliminazione stampante', 'Error deleting the printer'), type: 'error' });
    };

    const handleRegenerate = async (p: PrinterDto) => {
        if (!window.confirm(t(`Generare un nuovo token per "${p.name}"? Il vecchio token smetterà di funzionare e andrà aggiornata la configurazione della stampante/bridge.`, `Generate a new token for "${p.name}"? The old token will stop working and the printer/bridge configuration must be updated.`))) return;
        const res = await regeneratePrinterTokenApi(p.id);
        if (res.success && res.data) {
            setRevealed(res.data);
            refresh();
        } else addNotification({ message: t('Errore rigenerazione token', 'Error regenerating the token'), type: 'error' });
    };

    const handleTest = async (p: PrinterDto) => {
        const res = await testPrinterApi(p.id);
        if (res.success) {
            addNotification({ message: t(`Stampa di prova inviata a "${p.name}"`, `Test print sent to "${p.name}"`), type: 'success' });
            setJobsFor(p);
            refreshJobs(p, true);
        } else addNotification({ message: t('Errore invio stampa di prova', 'Error sending the test print'), type: 'error' });
    };

    /** Prova tablet: scarica l'ESC/POS e apre RawBT entro la finestra del tocco (altrimenti "Tocca per stampare"). */
    const handleTabletTest = async (p: PrinterDto) => {
        const key = testKey(p.id);
        if (testPending === p.id && hasCached(key)) {
            printCached(key);
            setTestPending(null);
            return;
        }
        const tapAt = performance.now();
        const ticket: Promise<FetchOutcome> = getTabletTestApi(p.id).then((res): FetchOutcome =>
            res.success && res.data?.escposBase64
                ? { kind: 'ok', b64: res.data.escposBase64, tickets: 1 }
                : { kind: 'error', message: t('Errore preparazione stampa di prova', 'Error preparing the test print') });
        const r = await printWhenReady(key, ticket, tapAt);
        if (r.outcome === 'deferred') {
            setTestPending(p.id);
            addNotification({ message: t('Stampa pronta: tocca "Tocca per stampare"', 'Print ready: tap "Tap to print"'), type: 'warning' });
        } else if (r.outcome === 'error') {
            addNotification({ message: r.message || t('Errore stampa di prova', 'Test print error'), type: 'error' });
        } else {
            setTestPending(null);
            if (jobsFor?.id === p.id) refreshJobs(p, true);
        }
    };

    if (loading) return <CustomLoading isFullPage />;

    return (
        <div className="p-4 md:p-6 bg-slate-50 min-h-screen">
            <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">{t('Stampanti comande', 'Ticket printers')}</h1>
                    <p className="text-gray-500 mt-1 text-sm max-w-xl">
                        {t('Stampa automatica delle comande in cucina/bar (non fiscale). Le stampanti Star CloudPRNT si collegano direttamente al server; le stampanti ESC/POS di rete usano il piccolo programma "print bridge" sul PC cassa.',
                           'Automatic printing of tickets in the kitchen/bar (non-fiscal). Star CloudPRNT printers connect directly to the server; network ESC/POS printers use the small "print bridge" program on the till PC.')}
                    </p>
                    <p className="text-gray-500 mt-1 text-sm max-w-xl">
                        {t('Con', 'With')} <b>{t('Tablet Android (RawBT)', 'Android tablet (RawBT)')}</b> {t('invece non stampa nulla in automatico: la comanda esce quando sul tablet si tocca', 'nothing prints automatically: the ticket prints when you tap')}{' '}
                        <b>{t('"Accetta e stampa"', '"Accept and print"')}</b> {t('o', 'or')} <b>{t('"Ristampa"', '"Reprint"')}</b> {t('nella pagina Ordini.', 'on the tablet in the Orders page.')}
                    </p>
                </div>
                <button onClick={openCreate} className="btn-primary flex items-center gap-2">
                    <Plus className="w-5 h-5" /> {t('Aggiungi stampante', 'Add printer')}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ── Lista stampanti ── */}
                <div className="space-y-4">
                    {printers.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm p-10 text-center">
                            <Printer className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                            <p className="text-sm text-gray-600 font-semibold">{t('Nessuna stampante configurata', 'No printers configured')}</p>
                            <p className="text-xs text-gray-400 mt-1">{t('Aggiungi la stampante della cucina per ricevere le comande su carta.', 'Add the kitchen printer to receive tickets on paper.')}</p>
                        </div>
                    ) : printers.map(p => (
                        <div key={p.id} className={`bg-white rounded-xl shadow-sm p-5 border ${jobsFor?.id === p.id ? 'border-primary' : 'border-transparent'}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                        <Printer className="w-5 h-5 text-primary" />
                                    </div>
                                    <div className="min-w-0">
                                        <h2 className="text-lg font-bold text-gray-800 truncate">{p.name}</h2>
                                        <div className="flex flex-wrap items-center gap-2 mt-0.5">
                                            <span className="text-[11px] font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{TYPE_LABEL(t)[p.type]}</span>
                                            <span className="text-[11px] text-gray-500">{p.paperWidth} mm</span>
                                            {!p.enabled && <span className="text-[11px] font-semibold bg-red-50 text-red-600 px-2 py-0.5 rounded">{t('Disattivata', 'Disabled')}</span>}
                                        </div>
                                    </div>
                                </div>
                                {p.type === 'TABLET_RAWBT' ? (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 text-gray-500">
                                        <Tablet className="w-4 h-4" /> {t('Dal tablet', 'From tablet')}
                                    </span>
                                ) : (
                                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${p.online ? 'text-emerald-600' : 'text-gray-400'}`}
                                      title={p.lastSeenAt ? t(`Ultimo contatto: ${fmtDateTime(p.lastSeenAt, locale)}`, `Last seen: ${fmtDateTime(p.lastSeenAt, locale)}`) : t('Mai collegata', 'Never connected')}>
                                    {p.online ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
                                    {p.online ? 'Online' : 'Offline'}
                                </span>
                                )}
                            </div>

                            <div className="mt-4 text-xs text-gray-600 space-y-1">
                                <div>{t('Stampa', 'Prints')}: <span className="font-semibold">
                                    {p.type === 'TABLET_RAWBT' ? t('Solo dal tablet ("Accetta e stampa" / "Ristampa")', 'From the tablet only ("Accept and print" / "Reprint")') : PRINT_ON_LABEL(t)[p.printOn]}
                                </span></div>
                                <div>{t('Copie', 'Copies')}: <span className="font-semibold">{p.copies}</span></div>
                                <div>
                                    {t('Categorie', 'Categories')}:{' '}
                                    <span className="font-semibold">
                                        {p.categoryFilter?.length ? p.categoryFilter.map(categoryName).join(', ') : t('Tutte', 'All')}
                                    </span>
                                </div>
                                {p.type !== 'TABLET_RAWBT' && <div>{t('Ultimo contatto', 'Last seen')}: <span className="font-semibold">{fmtDateTime(p.lastSeenAt, locale)}</span></div>}
                                {p.tokenHint && <div>Token: <span className="font-mono">••••{p.tokenHint}</span></div>}
                            </div>

                            <div className="flex flex-wrap gap-2 mt-4">
                                {p.type === 'TABLET_RAWBT' ? (
                                    <ActionButton onClick={() => handleTabletTest(p)} icon={<Send className="w-3.5 h-3.5" />}
                                                  label={testPending === p.id ? t('Tocca per stampare', 'Tap to print') : t('Stampa di prova', 'Test print')}
                                                  disabled={!android}
                                                  title={android ? undefined : t('Disponibile solo dal tablet Android con RawBT', 'Only available from the Android tablet with RawBT')} />
                                ) : (
                                    <ActionButton onClick={() => handleTest(p)} icon={<Send className="w-3.5 h-3.5" />} label={t('Stampa di prova', 'Test print')} />
                                )}
                                <ActionButton onClick={() => setJobsFor(p)} icon={<ListChecks className="w-3.5 h-3.5" />} label={t('Ultimi job', 'Recent jobs')} />
                                <ActionButton onClick={() => openEdit(p)} icon={<Pencil className="w-3.5 h-3.5" />} label={t('Modifica', 'Edit')} />
                                {p.type !== 'TABLET_RAWBT' && (
                                    <ActionButton onClick={() => handleRegenerate(p)} icon={<KeyRound className="w-3.5 h-3.5" />} label={t('Rigenera token', 'Regenerate token')} />
                                )}
                                <ActionButton onClick={() => handleDelete(p)} icon={<Trash2 className="w-3.5 h-3.5" />} label={t('Elimina', 'Delete')} danger />
                            </div>
                            {p.type === 'TABLET_RAWBT' && !android && (
                                <p className="text-[11px] text-gray-400 mt-2">{t('La stampa di prova funziona aprendo questa pagina in Chrome sul tablet Android con RawBT.', 'The test print works by opening this page in Chrome on the Android tablet with RawBT.')}</p>
                            )}
                        </div>
                    ))}
                </div>

                {/* ── Ultimi job ── */}
                <div className="bg-white rounded-xl shadow-sm p-6 h-fit">
                    <div className="flex items-center justify-between gap-2 mb-5">
                        <div className="flex items-center gap-2">
                            <ListChecks className="w-5 h-5 text-primary" />
                            <h2 className="text-lg font-bold text-gray-800">
                                {t('Ultimi job', 'Recent jobs')}{jobsFor ? ` — ${jobsFor.name}` : ''}
                            </h2>
                        </div>
                        {jobsFor && (
                            <button onClick={() => refreshJobs(jobsFor)} className="p-1.5 text-gray-500 hover:text-primary hover:bg-primary/5 rounded" title={t('Aggiorna', 'Refresh')}>
                                <RefreshCw className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {!jobsFor ? (
                        <div className="py-12 text-center">
                            <AlertCircle className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">{t('Seleziona "Ultimi job" su una stampante.', 'Select "Recent jobs" on a printer.')}</p>
                        </div>
                    ) : loadingJobs ? (
                        <div className="py-12 text-center text-gray-400 text-sm">{t('Caricamento…', 'Loading…')}</div>
                    ) : jobs.length === 0 ? (
                        <div className="py-12 text-center text-gray-400 text-sm">{t('Nessun job per questa stampante.', 'No jobs for this printer.')}</div>
                    ) : (
                        <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
                            {jobs.map(j => (
                                <details key={j.id} className="border border-gray-200 rounded-lg px-3 py-2">
                                    <summary className="flex items-center justify-between gap-2 cursor-pointer list-none">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${JOB_STATUS[j.status].cls}`}>
                                                {t(JOB_STATUS[j.status].label, JOB_STATUS[j.status].en)}
                                            </span>
                                            <span className="text-xs font-semibold text-gray-700">{JOB_KIND(t)[j.kind] || j.kind}</span>
                                            {j.attempts > 1 && <span className="text-[10px] text-amber-600">{j.attempts} {t('tentativi', 'attempts')}</span>}
                                        </div>
                                        <span className="text-xs text-gray-500 shrink-0">{fmtDateTime(j.createdAt, locale)}</span>
                                    </summary>
                                    {j.lastError && <p className="text-xs text-red-600 mt-2">{t('Errore', 'Error')}: {j.lastError}</p>}
                                    {j.preview && (
                                        <pre className="mt-2 text-[11px] leading-tight bg-gray-50 border border-gray-100 rounded p-2 overflow-x-auto font-mono text-gray-700">
                                            {j.preview}
                                        </pre>
                                    )}
                                </details>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {formOpen && (
                <Modal title={editing ? t('Modifica stampante', 'Edit printer') : t('Nuova stampante', 'New printer')} onClose={() => setFormOpen(false)}>
                    <div className="space-y-4">
                        <div>
                            <label className="label-style text-xs">{t('Nome', 'Name')}</label>
                            <input className="input-style mt-1" value={form.name} maxLength={60} placeholder={t('es. Cucina, Pizzeria, Bar', 'e.g. Kitchen, Pizzeria, Bar')}
                                   onChange={e => setForm({ ...form, name: e.target.value })} />
                        </div>

                        <div>
                            <label className="label-style text-xs">{t('Tipo di stampante', 'Printer type')}</label>
                            <select className="input-style mt-1" value={form.type}
                                    onChange={e => setForm({ ...form, type: e.target.value as PrinterType })}>
                                <option value="ESCPOS_BRIDGE">{t('ESC/POS di rete tramite bridge (Rongta, Xprinter, …)', 'Network ESC/POS via bridge (Rongta, Xprinter, …)')}</option>
                                <option value="STAR_CLOUDPRNT">Star CloudPRNT (mC-Print2/3, TSP143IV)</option>
                                <option value="TABLET_RAWBT">{t('Tablet Android (RawBT) — Bluetooth, USB o WiFi', 'Android tablet (RawBT) — Bluetooth, USB or WiFi')}</option>
                            </select>
                        </div>

                        {form.type === 'TABLET_RAWBT' && <TabletSetupBox />}

                        {form.type === 'STAR_CLOUDPRNT' && (
                            <div>
                                <label className="label-style text-xs">{t('MAC address (facoltativo)', 'MAC address (optional)')}</label>
                                <input className="input-style mt-1 font-mono" value={form.macAddress || ''} placeholder="00:11:62:AA:BB:CC"
                                       onChange={e => setForm({ ...form, macAddress: e.target.value })} />
                                <p className="text-[11px] text-gray-400 mt-1">{t('Se vuoto viene memorizzato al primo collegamento della stampante.', 'If empty, it is stored when the printer first connects.')}</p>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="label-style text-xs">{t('Larghezza carta', 'Paper width')}</label>
                                <select className="input-style mt-1" value={form.paperWidth}
                                        onChange={e => setForm({ ...form, paperWidth: parseInt(e.target.value, 10) })}>
                                    <option value={80}>{t('80 mm (48 caratteri)', '80 mm (48 characters)')}</option>
                                    <option value={58}>{t('58 mm (32 caratteri)', '58 mm (32 characters)')}</option>
                                </select>
                            </div>
                            <div>
                                <label className="label-style text-xs">{t('Copie', 'Copies')}</label>
                                <input type="number" min={1} max={5} className="input-style mt-1" value={form.copies}
                                       onChange={e => setForm({ ...form, copies: Math.max(1, Math.min(5, parseInt(e.target.value, 10) || 1)) })} />
                            </div>
                        </div>

                        {form.type !== 'TABLET_RAWBT' && <div>
                            <label className="label-style text-xs">{t('Quando stampare', 'When to print')}</label>
                            <select className="input-style mt-1" value={form.printOn}
                                    onChange={e => setForm({ ...form, printOn: e.target.value as PrintOn })}>
                                <option value="CREATED">{PRINT_ON_LABEL(t).CREATED}</option>
                                <option value="ACCEPTED">{PRINT_ON_LABEL(t).ACCEPTED}</option>
                            </select>
                        </div>}

                        <div>
                            <div className="flex items-center justify-between">
                                <label className="label-style text-xs">{t('Categorie da stampare', 'Categories to print')}</label>
                                {form.categoryFilter.length > 0 && (
                                    <button className="text-[11px] font-semibold text-primary" onClick={() => setForm({ ...form, categoryFilter: [] })}>
                                        {t('Tutte', 'All')}
                                    </button>
                                )}
                            </div>
                            <p className="text-[11px] text-gray-400 mb-2">{t('Nessuna selezione = tutte le categorie. Es. "Pizze" sulla stampante pizzeria, "Bevande" sul bar.', 'No selection = all categories. E.g. "Pizzas" on the pizzeria printer, "Drinks" on the bar one.')}</p>
                            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                                {categories.map(c => {
                                    const id = String(c.id);
                                    const active = form.categoryFilter.includes(id);
                                    return (
                                        <button key={c.id} type="button" onClick={() => toggleCategory(id)}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                                    active ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }`}>
                                            {c.name}
                                        </button>
                                    );
                                })}
                                {categories.length === 0 && <span className="text-xs text-gray-400">{t('Nessuna categoria nel menu.', 'No categories in the menu.')}</span>}
                            </div>
                        </div>

                        <label className="flex items-center gap-2 text-sm text-gray-700">
                            <input type="checkbox" checked={form.enabled} onChange={e => setForm({ ...form, enabled: e.target.checked })} />
                            {t('Stampante attiva', 'Printer enabled')}
                        </label>

                        <div className="flex justify-end gap-2 pt-2">
                            <button className="btn-secondary text-sm" onClick={() => setFormOpen(false)}>{t('Annulla', 'Cancel')}</button>
                            <button className="btn-primary text-sm disabled:opacity-50" disabled={saving} onClick={handleSave}>
                                {saving ? t('Salvataggio…', 'Saving…') : t('Salva', 'Save')}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {revealed && (
                <Modal title={t(`Configurazione "${revealed.name}"`, `Setup "${revealed.name}"`)} onClose={() => setRevealed(null)}>
                    <div className="space-y-4">
                        <div className="flex items-start gap-2 bg-amber-50 text-amber-800 text-xs rounded-lg p-3">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{t('Il token viene mostrato', 'The token is shown')} <b>{t('una sola volta', 'only once')}</b>. {t('Copialo ora: se lo perdi dovrai rigenerarlo.', 'Copy it now: if you lose it you will have to regenerate it.')}</span>
                        </div>

                        {revealed.type === 'STAR_CLOUDPRNT' ? (
                            <>
                                <CopyField label={t('URL CloudPRNT (Server URL)', 'CloudPRNT URL (Server URL)')} value={revealed.setupUrl || ''} />
                                <ol className="text-xs text-gray-600 list-decimal pl-5 space-y-1">
                                    <li>{t("Apri la pagina web della stampante (indirizzo IP stampato nell'autotest) ed effettua il login.", "Open the printer's web page (IP address printed on the self-test) and log in.")}</li>
                                    <li>{t('Vai in', 'Go to')} <b>CloudPRNT</b>, {t("abilita il servizio e incolla l'URL qui sopra come", 'enable the service and paste the URL above as')} <b>Server URL</b>.</li>
                                    <li>{t('Imposta un intervallo di poll di 3-5 secondi, salva e riavvia la stampante.', 'Set a poll interval of 3-5 seconds, save and restart the printer.')}</li>
                                    <li>{t('Torna qui e premi "Stampa di prova".', 'Come back here and press "Test print".')}</li>
                                </ol>
                            </>
                        ) : (
                            <>
                                <CopyField label="Device token" value={revealed.deviceToken || ''} />
                                <CopyField
                                    label={t('config.json del print bridge', 'print bridge config.json')}
                                    multiline
                                    value={JSON.stringify({
                                        serverUrl: revealed.setupUrl || '',
                                        deviceToken: revealed.deviceToken || '',
                                        printer: { host: '192.168.1.50', port: 9100 },
                                        pollIntervalMs: 2500,
                                    }, null, 2)}
                                />
                                <p className="text-xs text-gray-600">
                                    {t('Sostituisci', 'Replace')} <span className="font-mono">host</span> {t("con l'IP della stampante, salva il file accanto a", "with the printer's IP, save the file next to")}
                                    <span className="font-mono"> bridge.js</span> {t('sul PC cassa e avvia il bridge (vedi README del print bridge).', 'on the till PC and start the bridge (see the print bridge README).')}
                                </p>
                            </>
                        )}

                        <div className="flex justify-end">
                            <button className="btn-primary text-sm" onClick={() => setRevealed(null)}>{t('Ho copiato i dati', "I've copied the details")}</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const TabletSetupBox: React.FC = () => {
    const t = useT();
    return (
    <div className="bg-sky-50 border border-sky-100 text-sky-900 text-xs rounded-lg p-3 space-y-2">
        <p className="font-semibold flex items-center gap-1.5"><Tablet className="w-4 h-4" /> {t('Stampa dal tablet Android', 'Printing from an Android tablet')}</p>
        <ol className="list-decimal pl-5 space-y-1">
            <li>
                {t('Installa', 'Install')} <b>RawBT</b> {t('dal Play Store sul tablet:', 'from the Play Store on the tablet:')}{' '}
                <a href={RAWBT_PLAY_URL} target="_blank" rel="noopener noreferrer" className="underline font-semibold inline-flex items-center gap-0.5">
                    {t('apri Play Store', 'open Play Store')} <ExternalLink className="w-3 h-3" />
                </a>
            </li>
            <li>
                {t('Nelle impostazioni di RawBT scegli la stampante', 'In the RawBT settings choose the printer')} (<b>Bluetooth</b>, <b>WiFi</b> IP:9100 {t('o', 'or')} <b>USB</b>),
                {t('il driver', 'the')} <b>ESC/POS</b> {t('e la stessa larghezza carta impostata qui.', 'driver and the same paper width set here.')}
            </li>
            <li>{t('Apri questa dashboard in', 'Open this dashboard in')} <b>Chrome</b> {t('sullo stesso tablet.', 'on the same tablet.')}</li>
            <li>{t('Salva e premi', 'Save and press')} <b>{t('"Stampa di prova"', '"Test print"')}</b> {t('dal tablet.', 'from the tablet.')}</li>
        </ol>
        <p className="text-sky-800">
            {t('Non stampa nulla in automatico: le comande escono toccando "Accetta e stampa" o "Ristampa" nella pagina Ordini.', 'Nothing prints automatically: tickets print when you tap "Accept and print" or "Reprint" in the Orders page.')}
            {' '}{t('Più stampanti tablet (es. cucina e bar con categorie diverse) escono come scontrini separati sulla stampante di RawBT.', 'Several tablet printers (e.g. kitchen and bar with different categories) print as separate tickets on the RawBT printer.')}
        </p>
    </div>
    );
};

const ActionButton: React.FC<{ onClick: () => void; icon: React.ReactNode; label: string; danger?: boolean; disabled?: boolean; title?: string }> =
    ({ onClick, icon, label, danger, disabled, title }) => (
    <button onClick={onClick} disabled={disabled} title={title}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-md px-2.5 py-1.5 transition-colors disabled:opacity-50 disabled:pointer-events-none ${
                danger ? 'hover:border-red-400 hover:text-red-700' : 'hover:border-primary hover:text-primary'
            }`}>
        {icon} {label}
    </button>
);

const CopyField: React.FC<{ label: string; value: string; multiline?: boolean }> = ({ label, value, multiline }) => {
    const t = useT();
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt(t('Copia manualmente:', 'Copy manually:'), value);
        }
    };
    return (
        <div>
            <label className="label-style text-xs">{label}</label>
            <div className="flex items-start gap-2 mt-1">
                {multiline ? (
                    <pre className="flex-1 text-[11px] bg-gray-50 border border-gray-200 rounded-lg p-2 overflow-x-auto font-mono">{value}</pre>
                ) : (
                    <input readOnly value={value} className="input-style flex-1 font-mono text-xs" onFocus={e => e.target.select()} />
                )}
                <button onClick={copy} className="btn-secondary text-xs inline-flex items-center gap-1 shrink-0">
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? t('Copiato', 'Copied') : t('Copia', 'Copy')}
                </button>
            </div>
        </div>
    );
};

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => {
    const t = useT();
    return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-800">{title}</h2>
                <button onClick={onClose} aria-label={t('Chiudi', 'Close')} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded">
                    <X className="w-5 h-5" />
                </button>
            </div>
            {children}
        </div>
    </div>
    );
};

export default PrintersPage;
