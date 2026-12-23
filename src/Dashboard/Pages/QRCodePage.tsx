import React, { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import { useData } from '../../Context/DataContext';
import { useLoginContext } from '../../Context/LoginContext';
import { EslConfigDto } from '../../types';
import { escapeHtml } from '../../Utilities/Utilities';
import { getEslConfigsApi, saveEslConfigApi, deleteEslConfigApi, pushEslTagApi } from '../../Utilities/api';
import { useNotification } from '../../Context/NotificationContext';
import { useT } from '../../uiLang';

/**
 * Indirizzo pubblico del menu usato nei QR. REACT_APP_URL se configurato; se manca (o è vuoto)
 * si usa l'origine della pagina. In sviluppo locale, se REACT_APP_URL punta a un localhost diverso
 * da quello in uso (es. :3000 mentre Vite gira su :5173), vince l'origine corrente.
 */
const qrBaseUrl = (): string => {
    const origin = window.location.origin;
    const env = (process.env.REACT_APP_URL || '').trim().replace(/\/+$/, '');
    if (!env) return origin;
    const isLocal = (u: string) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(u);
    if (isLocal(env) && isLocal(origin) && env !== origin) return origin;
    return env;
};

const QRCodePage: React.FC = () => {
    const { tablesMap } = useData();
    const { user } = useLoginContext();
    const { addNotification } = useNotification();
    const t = useT();
    const localname = user?.localname ?? '';
    const baseUrl = qrBaseUrl();
    // Tutti i tavoli (liberi e occupati), in ordine di nome: "Tavolo 2" prima di "Tavolo 10"
    const tables = Array.from(tablesMap.values())
        .filter((t: any) => !t.deleted)
        .sort((a, b) => a.name.localeCompare(b.name, 'it', { numeric: true, sensitivity: 'base' }));

    const [eslConfigs, setEslConfigs] = useState<Map<number, EslConfigDto>>(new Map());
    const [expandedEsl, setExpandedEsl] = useState<number | null>(null);
    const [eslForm, setEslForm] = useState<{ mac: string; apUrl: string }>({ mac: '', apUrl: '' });
    const [eslSaving, setEslSaving] = useState(false);
    const [eslPushing, setEslPushing] = useState<number | null>(null);

    useEffect(() => {
        getEslConfigsApi().then(r => {
            if (r.success && r.data) {
                const list: EslConfigDto[] = (r.data as any).data ?? r.data;
                const map = new Map<number, EslConfigDto>();
                list.forEach(c => map.set(c.tableId, c));
                setEslConfigs(map);
            }
        });
    }, []);

    const openEsl = (tableId: number) => {
        const existing = eslConfigs.get(tableId);
        setEslForm({ mac: existing?.eslTagMac ?? '', apUrl: existing?.eslApUrl ?? '' });
        setExpandedEsl(expandedEsl === tableId ? null : tableId);
    };

    const saveEsl = async (tableId: number) => {
        setEslSaving(true);
        const r = await saveEslConfigApi(tableId, eslForm.mac.trim(), eslForm.apUrl.trim());
        setEslSaving(false);
        if (r.success && r.data) {
            const cfg: EslConfigDto = (r.data as any).data ?? r.data;
            setEslConfigs(prev => new Map(prev).set(tableId, cfg));
            addNotification({ type: 'success', message: t('Configurazione ESL salvata', 'ESL configuration saved') });
            setExpandedEsl(null);
        } else {
            addNotification({ type: 'error', message: t('Errore salvataggio ESL', 'Error saving ESL') });
        }
    };

    const pushEsl = async (tableId: number) => {
        setEslPushing(tableId);
        const r = await pushEslTagApi(tableId);
        setEslPushing(null);
        const ok = r.success && ((r.data as any)?.data?.success ?? (r.data as any)?.success);
        addNotification({ type: ok ? 'success' : 'error', message: ok ? t('QR inviato al tag e-ink!', 'QR sent to the e-ink tag!') : t('Errore invio al tag. Verifica la connessione AP.', 'Error sending to the tag. Check the AP connection.') });
    };

    const removeEsl = async (tableId: number) => {
        await deleteEslConfigApi(tableId);
        setEslConfigs(prev => { const m = new Map(prev); m.delete(tableId); return m; });
        addNotification({ type: 'success', message: t('Config ESL rimossa', 'ESL config removed') });
    };

    return (
        <div className="container mx-auto p-6 max-w-4xl">
            <h1 className="text-3xl font-bold mb-1">{t("QR Code Tavoli", "Table QR Codes")}</h1>
            <p className="text-zinc-500 mb-2 text-sm">{t("Ogni QR code reindirizza al menù con il tavolo già associato.", "Each QR code opens the menu with the table already linked.")}</p>
            <p className="text-zinc-400 mb-8 text-xs">
                <span className="font-semibold text-amber-600">E-Ink:</span> {t("espandi il pannello ESL di un tavolo per associare il MAC del tag OpenEPaperLink — il QR verrà inviato automaticamente ogni volta che il tavolo viene occupato.", "expand a table's ESL panel to link the MAC of the OpenEPaperLink tag — the QR will be sent automatically every time the table is seated.")}
            </p>

            {tables.length === 0 ? (
                <div className="text-center py-16 text-zinc-400">
                    <p className="text-lg font-semibold">{t("Nessun tavolo configurato.", "No tables set up.")}</p>
                    <p className="mt-1 text-sm">{t("Aggiungi i tavoli dalla sezione Tavoli per generare i QR code.", "Add tables from the Tables section to generate QR codes.")}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tables.map(table => {
                        const url = `${baseUrl}/${localname}/Categories?table=${table.id}`;
                        const eslCfg = eslConfigs.get(table.id);
                        const hasEsl = !!(eslCfg?.eslTagMac);
                        const isExpanded = expandedEsl === table.id;

                        return (
                            <div key={table.id} className="flex flex-col bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
                                {/* QR section */}
                                <div className="flex flex-col items-center p-4">
                                    <div className="flex items-center gap-2 mb-3 w-full justify-between">
                                        <p className="font-bold text-zinc-800">{table.name}</p>
                                        {hasEsl && (
                                            <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">E-INK ✓</span>
                                        )}
                                    </div>
                                    <QRCode id={`qr-${table.id}`} value={url} size={160} />
                                    <p className="mt-3 text-xs text-zinc-400 text-center break-all">{url}</p>
                                    <button
                                        onClick={() => {
                                            const svg = document.getElementById(`qr-${table.id}`);
                                            const dataUrl = svg
                                                ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
                                                : '';
                                            const w = window.open('', '_blank');
                                            if (w) {
                                                w.document.write(`<html><body style="text-align:center;font-family:sans-serif;padding:20px"><h2>${escapeHtml(table.name)}</h2><img src="${escapeHtml(dataUrl)}" width="200"/><p style="font-size:11px;color:#888">${escapeHtml(url)}</p></body></html>`);
                                                w.document.close();
                                                w.print();
                                            }
                                        }}
                                        className="mt-3 text-xs text-amber-600 font-semibold hover:underline"
                                    >
                                        {t("Stampa", "Print")}
                                    </button>
                                </div>

                                {/* ESL toggle bar */}
                                <div className="border-t border-zinc-100">
                                    <button
                                        onClick={() => openEsl(table.id)}
                                        className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-zinc-500 hover:bg-zinc-50 transition-colors"
                                    >
                                        <span>🏷️ {t("Config E-Ink (ESL)", "E-Ink config (ESL)")}</span>
                                        <span>{isExpanded ? '▲' : '▼'}</span>
                                    </button>

                                    {isExpanded && (
                                        <div className="px-4 pb-4 space-y-2 bg-zinc-50 border-t border-zinc-100">
                                            <div className="mt-2">
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">{t("MAC address tag", "Tag MAC address")}</label>
                                                <input
                                                    type="text"
                                                    placeholder="AA:BB:CC:DD:EE:FF"
                                                    value={eslForm.mac}
                                                    onChange={e => setEslForm(f => ({ ...f, mac: e.target.value }))}
                                                    className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-400"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">{t("AP URL (lascia vuoto per default)", "AP URL (leave empty for default)")}</label>
                                                <input
                                                    type="text"
                                                    placeholder="http://192.168.1.50"
                                                    value={eslForm.apUrl}
                                                    onChange={e => setEslForm(f => ({ ...f, apUrl: e.target.value }))}
                                                    className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-400"
                                                />
                                            </div>
                                            <div className="flex gap-2 pt-1">
                                                <button
                                                    onClick={() => saveEsl(table.id)}
                                                    disabled={eslSaving || !eslForm.mac.trim()}
                                                    className="flex-1 py-1.5 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600 disabled:opacity-50 transition-colors"
                                                >
                                                    {eslSaving ? t('Salvando…', 'Saving…') : t('Salva', 'Save')}
                                                </button>
                                                {hasEsl && (
                                                    <>
                                                        <button
                                                            onClick={() => pushEsl(table.id)}
                                                            disabled={eslPushing === table.id}
                                                            className="flex-1 py-1.5 bg-blue-500 text-white text-xs font-bold rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
                                                        >
                                                            {eslPushing === table.id ? t('Invio…', 'Sending…') : t('📡 Invia QR', '📡 Send QR')}
                                                        </button>
                                                        <button
                                                            onClick={() => removeEsl(table.id)}
                                                            className="py-1.5 px-2 bg-red-50 text-red-500 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors"
                                                        >
                                                            ✕
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default QRCodePage;
