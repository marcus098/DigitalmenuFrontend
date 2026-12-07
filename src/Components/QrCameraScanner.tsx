import React from 'react';
import { Scanner, setZXingModuleOverrides, type IDetectedBarcode, type IScannerError } from '@yudiel/react-qr-scanner';
// Decoder servito dal nostro dominio: senza BarcodeDetector nativo (es. Chrome desktop su Windows, Firefox)
// la libreria lo scaricherebbe altrimenti da una CDN esterna.
import zxingReaderWasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';

setZXingModuleOverrides({
    locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? zxingReaderWasmUrl : prefix + path),
});

type Props = {
    /** Testo del primo QR letto. */
    onCode: (text: string) => void;
    onError?: (error: IScannerError) => void;
    style?: React.CSSProperties;
};

/** Fotocamera posteriore che legge solo QR code, senza segnale acustico. */
const QrCameraScanner: React.FC<Props> = ({ onCode, onError, style }) => (
    <Scanner
        onScan={(codes: IDetectedBarcode[]) => {
            const text = codes.find(c => c.rawValue)?.rawValue;
            if (text) onCode(text);
        }}
        onError={onError}
        constraints={{ facingMode: 'environment' }}
        formats={['qr_code']}
        sound={false}
        styles={{ container: style, video: { objectFit: 'cover' } }}
    />
);

export default QrCameraScanner;
