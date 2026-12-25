import { escapeHtml } from '../../Utilities/Utilities';

/**
 * Indirizzo pubblico del menu usato nei QR. REACT_APP_URL se configurato; se manca (o è vuoto)
 * si usa l'origine della pagina. In sviluppo locale, se REACT_APP_URL punta a un localhost diverso
 * da quello in uso (es. :3000 mentre Vite gira su :5173), vince l'origine corrente.
 */
export const qrBaseUrl = (): string => {
    const origin = window.location.origin;
    const env = (process.env.REACT_APP_URL || '').trim().replace(/\/+$/, '');
    if (!env) return origin;
    const isLocal = (u: string) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(u);
    if (isLocal(env) && isLocal(origin) && env !== origin) return origin;
    return env;
};

const svgDataUrl = (svg: Element) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));

/** Apre la finestra di stampa con il QR. false = finestra bloccata dal browser. */
export const printQr = (svg: Element | null, o: { title: string; url: string; width: number; note?: string }): boolean => {
    const w = window.open('', '_blank');
    if (!w) return false;
    w.document.write(`<html><body style="text-align:center;font-family:sans-serif;padding:20px"><h2>${escapeHtml(o.title)}</h2><img src="${escapeHtml(svg ? svgDataUrl(svg) : '')}" width="${o.width}"/>${o.note ? `<p style="font-size:18px;font-weight:bold">${escapeHtml(o.note)}</p>` : ''}<p style="font-size:11px;color:#888">${escapeHtml(o.url)}</p></body></html>`);
    w.document.close();
    w.print();
    return true;
};

const PNG_SIDE = 1200;
/** Moduli bianchi attorno al codice, necessari ai lettori */
const QUIET_ZONE = 4;

/** Scarica il QR in PNG, su fondo bianco e abbastanza grande per la stampa. */
export const downloadQrPng = async (svg: SVGSVGElement, fileName: string) => {
    const modules = svg.viewBox.baseVal.width;
    const margin = Math.round(PNG_SIDE * QUIET_ZONE / (modules + QUIET_ZONE * 2));
    const side = PNG_SIDE - margin * 2;
    const copy = svg.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('width', String(side));
    copy.setAttribute('height', String(side));
    const img = new Image();
    img.src = svgDataUrl(copy);
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = PNG_SIDE;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PNG_SIDE, PNG_SIDE);
    ctx.drawImage(img, margin, margin, side, side);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
