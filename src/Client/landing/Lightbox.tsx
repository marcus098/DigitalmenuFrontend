import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

/**
 * Foto a schermo intero per le gallerie del sito vetrina: frecce, Esc, tasti ← →,
 * scorrimento col dito. Il fuoco resta dentro la finestra e torna alla foto da cui si è partiti.
 * Niente animazioni (solo una dissolvenza breve, tolta con "riduci movimento").
 */

export interface LightboxImage { url: string; alt: string; caption?: string }

/** Avvolge una foto della galleria in un pulsante che apre la lightbox (se onOpen è presente). */
export const Zoomable: React.FC<{ onOpen?: () => void; label: string; className?: string; children: React.ReactNode }> = ({ onOpen, label, className, children }) => {
    if (!onOpen) return <>{children}</>;
    return (
        <button type="button" onClick={onOpen} className={`menu-focus lp-zoom ${className || ''}`} aria-label={label} aria-haspopup="dialog">
            {children}
        </button>
    );
};

export const Lightbox: React.FC<{ items: LightboxImage[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }> = ({ items, index, onClose, onIndex }) => {
    const open = index !== null && index >= 0 && index < items.length;
    const dialogRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const returnTo = useRef<HTMLElement | null>(null);
    const touch = useRef<{ x: number; y: number } | null>(null);
    const n = items.length;

    const go = useCallback((dir: 1 | -1) => {
        if (index === null || n < 2) return;
        onIndex((index + dir + n) % n);
    }, [index, n, onIndex]);

    // Apertura: ricorda chi aveva il fuoco, blocca lo scorrimento della pagina
    useEffect(() => {
        if (!open) return;
        returnTo.current = document.activeElement as HTMLElement | null;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closeRef.current?.focus();
        return () => {
            document.body.style.overflow = prevOverflow;
            returnTo.current?.focus?.();
        };
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') { e.preventDefault(); onClose(); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
            else if (e.key === 'Tab') {
                // trappola del fuoco: solo i pulsanti della finestra
                const els = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button') || []);
                if (!els.length) return;
                const first = els[0], last = els[els.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, go, onClose]);

    if (!open || typeof document === 'undefined') return null;
    const im = items[index!];
    const caption = im.caption?.trim() || im.alt;

    return createPortal(
        <div
            ref={dialogRef}
            className="lp-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Foto ${index! + 1} di ${n}`}
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}
            onTouchStart={e => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }}
            onTouchEnd={e => {
                const s = touch.current;
                touch.current = null;
                if (!s) return;
                const t = e.changedTouches[0];
                const dx = t.clientX - s.x, dy = t.clientY - s.y;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
            }}
        >
            <button ref={closeRef} type="button" onClick={onClose} className="lp-lightbox-btn lp-lightbox-close" aria-label="Chiudi">
                <X className="w-5 h-5" aria-hidden="true" />
            </button>
            {n > 1 && (
                <button type="button" onClick={() => go(-1)} className="lp-lightbox-btn lp-lightbox-prev" aria-label="Foto precedente">
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
            )}
            <figure className="lp-lightbox-figure" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
                <img key={im.url} src={im.url} alt={im.alt} />
                {(caption || n > 1) && (
                    <figcaption>
                        {n > 1 && <span className="lp-lightbox-count" aria-hidden="true">{index! + 1} / {n}</span>}
                        {caption && <span>{caption}</span>}
                    </figcaption>
                )}
            </figure>
            {n > 1 && (
                <button type="button" onClick={() => go(1)} className="lp-lightbox-btn lp-lightbox-next" aria-label="Foto successiva">
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
            )}
        </div>,
        document.body,
    );
};

/** Stato della lightbox per una galleria: indice aperto + funzioni. */
export function useLightbox(enabled: boolean) {
    const [index, setIndex] = useState<number | null>(null);
    return {
        index,
        setIndex,
        close: () => setIndex(null),
        openAt: (i: number) => (enabled ? () => setIndex(i) : undefined),
    };
}
