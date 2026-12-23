import React, { useEffect, useState } from 'react';
import { Cog6ToothIcon } from '@heroicons/react/24/outline';
import { LoyaltyExpiryPolicy, LoyaltyProgramType, LoyaltySettings } from '../../types';
import { getLoyaltySettingsApi, resetAllCardsApi, updateLoyaltySettingsApi } from '../../Utilities/api';
import { useNotification } from '../../Context/NotificationContext';
import { getUiLang, tr, useT } from '../../uiLang';

const toInput = (n: number | null | undefined) => (n == null ? '' : String(n).replace('.', ','));

const parseNum = (v: string): number | null | undefined => {
    if (v.trim() === '') return null;
    const n = parseFloat(v.replace(',', '.'));
    return Number.isFinite(n) ? n : undefined; // undefined = non valido
};

const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto',
    'settembre', 'ottobre', 'novembre', 'dicembre'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'];
/** Nomi dei mesi nella lingua dell'interfaccia (letta a ogni chiamata). */
const monthNames = () => (getUiLang() === 'en' ? MONTHS_EN : MONTHS);
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const expiryLabel = (s: LoyaltySettings | null): string | null => {
    if (!s || !s.expiryPolicy || s.expiryPolicy === 'NONE') return null;
    if (s.expiryPolicy === 'YEARLY' && s.expiryMonth && s.expiryDay)
        return tr(`saldi azzerati ogni ${s.expiryDay} ${MONTHS[s.expiryMonth - 1]}`, `balances reset every ${s.expiryDay} ${MONTHS_EN[s.expiryMonth - 1]}`);
    if (s.expiryPolicy === 'INACTIVITY' && s.inactivityMonths)
        return tr(`saldi azzerati dopo ${s.inactivityMonths} ${s.inactivityMonths === 1 ? 'mese' : 'mesi'} senza movimenti`,
            `balances reset after ${s.inactivityMonths} ${s.inactivityMonths === 1 ? 'month' : 'months'} without activity`);
    return null;
};

const Segmented = <T extends string>({ value, options, onChange }: {
    value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) => (
    <div className="flex p-1 gap-1 bg-gray-100 rounded-lg">
        {options.map(o => (
            <button key={o.value} type="button" onClick={() => onChange(o.value)}
                    className={`flex-1 px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                        value === o.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                {o.label}
            </button>
        ))}
    </div>
);

type ProgramChoice = LoyaltyProgramType | 'ANY';

/**
 * Regole delle tessere a livello di locale. Valgono per tutte le tessere, anche quelle già emesse:
 * cambiando "1 punto ogni X €" non serve riemettere le carte.
 */
const LoyaltySettingsPanel: React.FC<{
    onLoaded?: (s: LoyaltySettings) => void;
    onSaved?: (s: LoyaltySettings) => void;
    /** Dopo "azzera tutte": la pagina ricarica le tessere */
    onCardsReset?: () => void;
}> = ({ onLoaded, onSaved, onCardsReset }) => {
    const { addNotification } = useNotification();
    const t = useT();
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState<LoyaltySettings | null>(null);

    const [program, setProgram] = useState<ProgramChoice>('ANY');
    const [eurosPerPoint, setEurosPerPoint] = useState('');
    const [pointValue, setPointValue] = useState('');
    const [stampsForPrize, setStampsForPrize] = useState('');
    const [stampsPrize, setStampsPrize] = useState('');
    const [minSpend, setMinSpend] = useState('');
    const [oneVisitPerDay, setOneVisitPerDay] = useState(false);
    const [expiry, setExpiry] = useState<LoyaltyExpiryPolicy>('NONE');
    const [expiryMonth, setExpiryMonth] = useState(1);
    const [expiryDay, setExpiryDay] = useState(1);
    const [inactivityMonths, setInactivityMonths] = useState('12');

    const [confirmReset, setConfirmReset] = useState(false);
    const [resetting, setResetting] = useState(false);

    const fill = (s: LoyaltySettings) => {
        setSaved(s);
        setProgram(s.programType ?? 'ANY');
        setEurosPerPoint(toInput(s.eurosPerPoint));
        setPointValue(toInput(s.pointValue));
        setStampsForPrize(s.stampsForPrize == null ? '' : String(s.stampsForPrize));
        setStampsPrize(s.stampsPrize ?? '');
        setMinSpend(toInput(s.minSpendForVisit));
        setOneVisitPerDay(!!s.oneVisitPerDay);
        setExpiry(s.expiryPolicy ?? 'NONE');
        setExpiryMonth(s.expiryMonth ?? 1);
        setExpiryDay(s.expiryDay ?? 1);
        setInactivityMonths(s.inactivityMonths == null ? '12' : String(s.inactivityMonths));
    };

    useEffect(() => {
        getLoyaltySettingsApi().then(r => {
            if (r.success && r.data?.data) {
                fill(r.data.data);
                onLoaded?.(r.data.data);
                // Primo utilizzo: apri il pannello per invitare a impostare le regole
                if (r.data.data.eurosPerPoint == null && r.data.data.stampsForPrize == null) setOpen(true);
            }
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const usesPoints = program !== 'VISITS';
    const usesVisits = program !== 'POINTS';

    const save = async () => {
        const epp = parseNum(eurosPerPoint);
        const pv = parseNum(pointValue);
        const ms = parseNum(minSpend);
        const sfp = stampsForPrize.trim() === '' ? null : Number(stampsForPrize);
        const im = Number(inactivityMonths);
        const warn = (message: string) => addNotification({ type: 'warning', message });
        if (epp === undefined || (epp !== null && epp <= 0)) return warn(t('"1 punto ogni" deve essere un importo maggiore di zero', '"1 point every" must be an amount greater than zero'));
        if (pv === undefined || (pv !== null && pv < 0)) return warn(t('Valore del punto non valido', 'Invalid point value'));
        if (sfp !== null && (!Number.isInteger(sfp) || sfp < 1)) return warn(t('Le visite per il premio devono essere un numero intero maggiore di zero', 'Visits for the reward must be a whole number greater than zero'));
        if (ms === undefined || (ms !== null && ms < 0)) return warn(t('Spesa minima non valida', 'Invalid minimum spend'));
        if (expiry === 'INACTIVITY' && (!Number.isInteger(im) || im < 1 || im > 60)) return warn(t('I mesi di inattività vanno da 1 a 60', 'Inactivity months must be between 1 and 60'));
        if (program === 'POINTS' && epp === null) return warn(t('Imposta quanti € servono per 1 punto', 'Set how many € are needed for 1 point'));
        if (program === 'VISITS' && sfp === null) return warn(t('Imposta quante visite servono per il premio', 'Set how many visits are needed for the reward'));

        setSaving(true);
        const res = await updateLoyaltySettingsApi({
            programType: program === 'ANY' ? null : program,
            eurosPerPoint: epp, pointValue: pv, stampsForPrize: sfp,
            stampsPrize: stampsPrize.trim() || null,
            minSpendForVisit: ms, oneVisitPerDay,
            expiryPolicy: expiry,
            expiryMonth: expiry === 'YEARLY' ? expiryMonth : null,
            expiryDay: expiry === 'YEARLY' ? expiryDay : null,
            inactivityMonths: expiry === 'INACTIVITY' ? im : null,
        });
        setSaving(false);
        if (res.success && res.data?.data) {
            fill(res.data.data);
            onSaved?.(res.data.data);
            addNotification({ type: 'success', message: t('Regole tessere salvate: valgono per tutte le tessere', 'Card rules saved: they apply to all cards') });
            setOpen(false);
        } else {
            addNotification({ type: 'error', message: res.message && !res.message.startsWith('Request failed') ? res.message : t('Errore nel salvataggio', 'Error while saving') });
        }
    };

    const resetAll = async () => {
        setResetting(true);
        const res = await resetAllCardsApi();
        setResetting(false);
        setConfirmReset(false);
        if (res.success) {
            const n = res.data?.data ?? 0;
            addNotification({ type: 'success', message: n === 0 ? t('Nessuna tessera aveva un saldo', 'No card had a balance') : t(`Azzerate ${n} tessere`, `${n} cards reset`) });
            onCardsReset?.();
        } else {
            addNotification({ type: 'error', message: t('Errore durante l\'azzeramento', 'Error while resetting') });
        }
    };

    const summary = saved ? [
        saved.programType === 'POINTS' ? t('Tessere a punti', 'Points cards') : saved.programType === 'VISITS' ? t('Tessere a visite', 'Visit cards') : null,
        saved.programType !== 'VISITS' && saved.eurosPerPoint != null && t(`1 punto ogni ${toInput(saved.eurosPerPoint)} €`, `1 point every ${toInput(saved.eurosPerPoint)} €`),
        saved.programType !== 'POINTS' && saved.stampsForPrize != null
            && t(`premio a ${saved.stampsForPrize} visite`, `reward after ${saved.stampsForPrize} visits`) + (saved.stampsPrize ? ` (${saved.stampsPrize})` : ''),
        expiryLabel(saved),
    ].filter(Boolean).join(' · ') : '';

    return (
        <div className="bg-white rounded-xl shadow-lg mb-6">
            <button onClick={() => setOpen(o => !o)}
                    className="w-full flex items-center justify-between gap-3 p-4 text-left">
                <span className="flex items-center gap-3 min-w-0">
                    <Cog6ToothIcon className="w-5 h-5 text-gray-500 shrink-0" />
                    <span className="min-w-0">
                        <span className="block font-semibold text-gray-800">{t('Regole tessere', 'Card rules')}</span>
                        <span className="block text-sm text-gray-500 truncate">
                            {summary || t('Non impostate: scegli punti o visite e quando si ottiene il premio', 'Not set: choose points or visits and when the reward is earned')}
                        </span>
                    </span>
                </span>
                <span className="text-sm font-semibold text-primary shrink-0">{open ? t('Chiudi', 'Close') : t('Modifica', 'Edit')}</span>
            </button>

            {open && (
                <div className="border-t border-gray-100 p-4 space-y-6">
                    <p className="text-sm text-gray-500">
                        {t('Valgono per tutte le tessere del locale, anche quelle già consegnate ai clienti. Se cambi una regola, si applica da subito.', 'They apply to all of the venue\'s cards, including those already given to customers. If you change a rule, it applies immediately.')}
                    </p>

                    <section className="space-y-2">
                        <h4 className="font-semibold text-gray-700">{t('Come funziona la tessera', 'How the card works')}</h4>
                        <Segmented<ProgramChoice> value={program} onChange={setProgram} options={[
                            { value: 'VISITS', label: t('A visite', 'Visit-based') },
                            { value: 'POINTS', label: t('A punti', 'Points-based') },
                            { value: 'ANY', label: t('Scelgo ogni volta', 'Choose each time') },
                        ]} />
                        <p className="text-xs text-gray-500">
                            {program === 'VISITS' && t('Ogni conto chiuso con la tessera vale una visita; raggiunto il numero di visite il cliente ha il premio. Semplice da spiegare, niente calcoli.', 'Each bill closed with the card counts as one visit; once the number of visits is reached, the customer gets the reward. Easy to explain, no maths.')}
                            {program === 'POINTS' && t('Il cliente accumula punti in base a quanto spende e li usa come sconto.', 'The customer earns points based on how much they spend and uses them as a discount.')}
                            {program === 'ANY' && t('Alla creazione di ogni tessera scegli se è a punti o a visite.', 'When creating each card, choose whether it is points- or visit-based.')}
                            {program !== 'ANY' && t(' Le tessere già emesse dell\'altro tipo continuano a funzionare.', ' Cards of the other type already issued keep working.')}
                        </p>
                    </section>

                    <div className={`grid grid-cols-1 ${usesPoints && usesVisits ? 'md:grid-cols-2' : ''} gap-5`}>
                        {usesVisits && (
                            <fieldset className="space-y-3">
                                <legend className="font-semibold text-gray-700 mb-1">{t('Tessere a visite', 'Visit cards')}</legend>
                                <div className="grid grid-cols-2 gap-3">
                                    <label className="block">
                                        <span className="label-style">{t('Visite per il premio', 'Visits for the reward')}</span>
                                        <input type="number" min={1} value={stampsForPrize} placeholder={t('es. 10', 'e.g. 10')}
                                               onChange={e => setStampsForPrize(e.target.value)}
                                               className="input-style w-full" />
                                    </label>
                                    <label className="block">
                                        <span className="label-style">{t('Spesa minima (€)', 'Minimum spend (€)')}</span>
                                        <input type="text" inputMode="decimal" value={minSpend} placeholder={t('nessuna', 'none')}
                                               onChange={e => setMinSpend(e.target.value.replace(/[^0-9.,]/g, ''))}
                                               className="input-style w-full" />
                                    </label>
                                </div>
                                <label className="block">
                                    <span className="label-style">{t('Premio', 'Reward')}</span>
                                    <input type="text" maxLength={120} value={stampsPrize} placeholder={t('es. Pizza omaggio', 'e.g. Free pizza')}
                                           onChange={e => setStampsPrize(e.target.value)}
                                           className="input-style w-full" />
                                </label>
                                <label className="flex items-start gap-2 text-sm text-gray-700 cursor-pointer">
                                    <input type="checkbox" className="mt-0.5" checked={oneVisitPerDay}
                                           onChange={e => setOneVisitPerDay(e.target.checked)} />
                                    <span>
                                        {t('Al massimo una visita al giorno', 'At most one visit per day')}
                                        <span className="block text-xs text-gray-500">{t('Evita che un tavolo diviso in più conti conti più visite.', 'Prevents a table split into several bills from counting as several visits.')}</span>
                                    </span>
                                </label>
                            </fieldset>
                        )}
                        {usesPoints && (
                            <fieldset className="space-y-3">
                                <legend className="font-semibold text-gray-700 mb-1">{t('Tessere a punti', 'Points cards')}</legend>
                                <label className="block">
                                    <span className="label-style">{t('1 punto ogni (€ spesi)', '1 point every (€ spent)')}</span>
                                    <input type="text" inputMode="decimal" value={eurosPerPoint} placeholder={t('es. 1', 'e.g. 1')}
                                           onChange={e => setEurosPerPoint(e.target.value.replace(/[^0-9.,]/g, ''))}
                                           className="input-style w-full" />
                                </label>
                                <label className="block">
                                    <span className="label-style">{t('Valore di 1 punto quando si usa in cassa (€)', 'Value of 1 point when used at the till (€)')}</span>
                                    <input type="text" inputMode="decimal" value={pointValue} placeholder={t('es. 0,05 (100 punti = 5 €)', 'e.g. 0.05 (100 points = €5)')}
                                           onChange={e => setPointValue(e.target.value.replace(/[^0-9.,]/g, ''))}
                                           className="input-style w-full" />
                                    <span className="block text-xs text-gray-400 mt-1">{t("Vuoto = il valore lo decide l'operatore a ogni riscatto.", 'Empty = staff decide the value at each redemption.')}</span>
                                </label>
                            </fieldset>
                        )}
                    </div>

                    <section className="space-y-2">
                        <h4 className="font-semibold text-gray-700">{t('Scadenza dei saldi', 'Balance expiry')}</h4>
                        <Segmented<LoyaltyExpiryPolicy> value={expiry} onChange={setExpiry} options={[
                            { value: 'NONE', label: t('Non scadono', 'Never expire') },
                            { value: 'YEARLY', label: t('Ogni anno', 'Every year') },
                            { value: 'INACTIVITY', label: t('Se inattiva', 'If inactive') },
                        ]} />
                        {expiry === 'YEARLY' && (
                            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-700">
                                <span>{t('Azzera punti e visite il', 'Reset points and visits on')}</span>
                                <select value={expiryDay} onChange={e => setExpiryDay(Number(e.target.value))}
                                        className="input-style !w-auto py-1">
                                    {Array.from({ length: DAYS_IN_MONTH[expiryMonth - 1] }, (_, i) => i + 1).map(d =>
                                        <option key={d} value={d}>{d}</option>)}
                                </select>
                                <select value={expiryMonth}
                                        onChange={e => {
                                            const m = Number(e.target.value);
                                            setExpiryMonth(m);
                                            setExpiryDay(d => Math.min(d, DAYS_IN_MONTH[m - 1]));
                                        }}
                                        className="input-style !w-auto py-1">
                                    {monthNames().map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                                </select>
                                <span>{t('di ogni anno.', 'every year.')}</span>
                            </div>
                        )}
                        {expiry === 'INACTIVITY' && (
                            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-700">
                                <span>{t('Azzera il saldo dopo', 'Reset the balance after')}</span>
                                <input type="number" min={1} max={60} value={inactivityMonths}
                                       onChange={e => setInactivityMonths(e.target.value)}
                                       className="input-style !w-20 py-1" />
                                <span>{t('mesi senza visite né movimenti.', 'months without visits or activity.')}</span>
                            </div>
                        )}
                        {expiry !== 'NONE' && (
                            <p className="text-xs text-gray-500">
                                {t('Attivando la scadenza i saldi attuali non vengono toccati subito: il conteggio parte da oggi. Ogni azzeramento resta nello storico della tessera.',
                                    'Turning on expiry does not touch current balances straight away: the count starts today. Every reset stays in the card history.')}
                            </p>
                        )}
                    </section>

                    <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-gray-100">
                        {confirmReset ? (
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                <span className="text-red-700 font-semibold">{t('Azzerare punti e visite di tutte le tessere?', 'Reset points and visits on all cards?')}</span>
                                <button onClick={resetAll} disabled={resetting}
                                        className="px-3 py-1.5 rounded-md bg-red-600 text-white font-semibold disabled:opacity-60">
                                    {resetting ? t('Azzeramento…', 'Resetting…') : t('Sì, azzera tutte', 'Yes, reset all')}
                                </button>
                                <button onClick={() => setConfirmReset(false)} className="px-3 py-1.5 text-gray-600 font-semibold">{t('Annulla', 'Cancel')}</button>
                            </div>
                        ) : (
                            <button onClick={() => setConfirmReset(true)}
                                    className="text-sm font-semibold text-red-600 hover:text-red-700 text-left">
                                {t('Azzera tutte le tessere ora', 'Reset all cards now')}
                            </button>
                        )}
                        <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">
                            {saving ? t('Salvataggio…', 'Saving…') : t('Salva regole', 'Save rules')}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LoyaltySettingsPanel;
