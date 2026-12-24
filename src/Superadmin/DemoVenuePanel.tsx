import React, { useState } from 'react';
import { CheckCircle2, Copy, Trash2, UserCheck } from 'lucide-react';
import { activateDemoVenue, deleteDemoVenue } from './superadminApi';
import { ErrorBox, Modal } from './components';

interface Props {
    id: number;
    name: string;
    /** Nota sul piano "DEMO": locale preparato per un potenziale cliente. */
    isDemo: boolean;
    onActivated: () => void;
    onDeleted: () => void;
}

const EMPTY = { ownerName: '', ownerSurname: '', ownerEmail: '', ownerPhone: '' };

/** Locale demo: lo si passa al titolare vero quando accetta, o lo si elimina se non è interessato. */
const DemoVenuePanel: React.FC<Props> = ({ id, name, isDemo, onActivated, onDeleted }) => {
    const [open, setOpen] = useState<'activate' | 'delete' | null>(null);
    const [form, setForm] = useState(EMPTY);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // le credenziali restano a schermo finché non si chiude: il server non le può più mostrare
    const [done, setDone] = useState<{ email: string; password: string } | null>(null);
    const [copied, setCopied] = useState(false);

    if (!isDemo && !done) return null;

    const show = (what: 'activate' | 'delete') => { setError(null); setOpen(what); };
    const close = () => { if (!busy) setOpen(null); };
    const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

    const activate = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const res = await activateDemoVenue(id, form);
        setBusy(false);
        if (!res.ok || !res.data) { setError(res.message || 'Attivazione non riuscita'); return; }
        setDone(res.data);
        setOpen(null);
        onActivated();
    };

    const remove = async () => {
        setBusy(true);
        setError(null);
        const res = await deleteDemoVenue(id);
        setBusy(false);
        if (res.ok) onDeleted();
        else setError(res.message || 'Eliminazione non riuscita');
    };

    const copy = async () => {
        if (!done) return;
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/login\nEmail: ${done.email}\nPassword provvisoria: ${done.password}`);
            setCopied(true);
        } catch { /* appunti non disponibili: i dati restano selezionabili a schermo */ }
    };

    if (done) {
        return (
            <section role="status" className="mb-6 rounded-xl border border-green-300 bg-green-50 p-5 md:p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-green-900"><CheckCircle2 className="w-5 h-5" /> Locale passato al titolare</h2>
                <p className="mt-1 text-sm text-green-900">Copia questi dati adesso: la password provvisoria non si potrà più rivedere.</p>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm text-gray-800">
                    <dt className="text-gray-600">Email</dt><dd className="font-semibold break-all select-all">{done.email}</dd>
                    <dt className="text-gray-600">Password provvisoria</dt><dd className="font-mono font-semibold select-all">{done.password}</dd>
                </dl>
                <p className="mt-4 text-sm font-semibold text-green-900">Da fare prima di aprire il sito a tutti:</p>
                <ul className="mt-1 list-disc pl-5 text-sm text-green-900 space-y-0.5">
                    <li>il titolare cambia la password dal Profilo;</li>
                    <li>controlla piatti, prezzi e orari e inserisce gli allergeni;</li>
                    <li>si caricano le foto e si toglie la barra «Anteprima di DineUp»;</li>
                    <li>si sceglie il pacchetto e si toglie la password dal sito.</li>
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={copy} className="btn-primary inline-flex items-center gap-2 text-sm"><Copy className="w-4 h-4" /> {copied ? 'Copiato' : 'Copia dati di accesso'}</button>
                    <button type="button" onClick={() => setDone(null)} className="btn-secondary text-sm">Ho finito</button>
                </div>
            </section>
        );
    }

    return (
        <section className="mb-6 flex flex-col gap-4 rounded-xl border border-yellow-300 bg-yellow-50 p-5 md:flex-row md:items-center md:justify-between">
            <div>
                <h2 className="text-lg font-bold text-gray-800">Locale demo</h2>
                <p className="text-sm text-gray-600">Preparato per una proposta. Se il cliente accetta passagli l’account; se non gli interessa eliminalo.</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
                <button type="button" onClick={() => show('activate')} className="btn-primary inline-flex items-center gap-2 text-sm"><UserCheck className="w-4 h-4" /> Passa al titolare</button>
                <button type="button" onClick={() => show('delete')} className="btn-secondary inline-flex items-center gap-2 text-sm"><Trash2 className="w-4 h-4" /> Elimina</button>
            </div>

            {open === 'activate' && (
                <Modal title={`Passa «${name}» al titolare`} onClose={close}>
                    <form onSubmit={activate} className="space-y-4">
                        <p className="text-sm text-gray-600">Il titolare entrerà con la sua email e una password provvisoria che ti mostriamo alla fine. Non parte nessuna email.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label className="block"><span className="label-style">Nome *</span><input className="input-style mt-1" autoFocus required maxLength={100} value={form.ownerName} onChange={set('ownerName')} /></label>
                            <label className="block"><span className="label-style">Cognome</span><input className="input-style mt-1" maxLength={100} value={form.ownerSurname} onChange={set('ownerSurname')} /></label>
                            <label className="block sm:col-span-2"><span className="label-style">Email del titolare *</span><input type="email" className="input-style mt-1" required value={form.ownerEmail} onChange={set('ownerEmail')} /></label>
                            <label className="block sm:col-span-2"><span className="label-style">Telefono</span><input type="tel" className="input-style mt-1" maxLength={30} value={form.ownerPhone} onChange={set('ownerPhone')} /></label>
                        </div>
                        {error && <ErrorBox>{error}</ErrorBox>}
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={close} disabled={busy} className="btn-secondary">Annulla</button>
                            <button type="submit" disabled={busy || !form.ownerName.trim() || !form.ownerEmail.trim()} className="btn-primary disabled:opacity-50">{busy ? 'Attivazione…' : 'Passa al titolare'}</button>
                        </div>
                    </form>
                </Modal>
            )}
            {open === 'delete' && (
                <Modal title={`Elimina «${name}»`} onClose={close}>
                    <p className="text-sm text-gray-600">Il sito smette subito di rispondere e il locale sparisce dagli elenchi attivi. Il nome torna libero.</p>
                    {error && <div className="mt-3"><ErrorBox>{error}</ErrorBox></div>}
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" onClick={close} disabled={busy} className="btn-secondary">Annulla</button>
                        <button type="button" onClick={remove} disabled={busy} className="btn-primary-danger disabled:opacity-50">{busy ? 'Eliminazione…' : 'Elimina il locale demo'}</button>
                    </div>
                </Modal>
            )}
        </section>
    );
};

export default DemoVenuePanel;
