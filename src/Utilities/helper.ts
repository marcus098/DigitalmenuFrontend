import {clientInstance, instance} from "./api";

export interface RequestConfig {
    method: string;
    url: string;
    data?: any;
    headers?: {
        'Content-Type'?: string;
    };
    timeout?: number;
    onUploadProgress?: (e: { loaded: number; total?: number }) => void;
}

interface ApiCallInterface {
    method: string;
    url: string;
    data?: any;
    isFormData?: boolean,
    fixed?: boolean
    webflux?: boolean
    /** Timeout in millisecondi (default: nessuno) */
    timeout?: number
    /** Avanzamento dell'upload in percentuale (0-100), per i form con file. */
    onUploadProgress?: (percent: number) => void
}

interface ClientApiCallInterface {
    method: string;
    url: string;
    data?: any;
    fixed?: boolean
    webflux?: boolean
}

const apiUrl = process.env.REACT_APP_BACKEND_URL_BASE;
const apiUrlWebflux = process.env.REACT_APP_BACKEND_WEBFLUX_URL_BASE

export const apiCall = async <T>(apiCallInterface: ApiCallInterface): Promise<ApiCallResult<T>> => {
    let localApiUrl = apiCallInterface.webflux ? apiUrlWebflux : apiUrl;
    if (!apiCallInterface.fixed) {
        const numbers = parseInt(process.env.REACT_APP_BACKEND_NUMBER || "", 10);
        if (numbers > 0) {
            const ports: string[] = (process.env.REACT_APP_BACKEND_PORTS || "").split("|").filter((port: string) => port !== "");

            const selectedRandom = Math.floor(Math.random() * numbers);

            localApiUrl = process.env.REACT_APP_BACKEND_URL_BASE + ports[selectedRandom];
        }
    }

    try {
        const config: RequestConfig = {
            method: apiCallInterface.method,
            url: localApiUrl + apiCallInterface.url,
            data: apiCallInterface.data
        };
        if (apiCallInterface.timeout) config.timeout = apiCallInterface.timeout;
        const onProgress = apiCallInterface.onUploadProgress;
        if (onProgress) config.onUploadProgress = e => { if (e.total) onProgress(Math.round((e.loaded / e.total) * 100)); };

        if (apiCallInterface.isFormData) {
            config.headers = {
                'Content-Type': 'multipart/form-data'
            };
        }

        const response = await instance(config);

        const apiResponse = response.data as T

        return {
            success: response.status < 400,
            status: response.status,
            message: response.statusText,
            reloadToken: (apiResponse as any).reloadToken || null,
            newToken: (apiResponse as any).newToken || null,
            data: apiResponse,
        };
    } catch (error: any) {
        const status = error.response?.status ?? -1;
        // Alcuni errori 400 del backend arrivano come testo semplice (messaggio già leggibile)
        const body = error.response?.data;
        const textMessage = typeof body === 'string' && body.length > 0 && body.length < 300 ? body : undefined;
        const message = body?.message || textMessage || error.message || "Unknown error";

        return {
            success: false,
            status,
            message,
            // Codice applicativo dell'errore, se il server lo invia ({message, code})
            ...(typeof body?.code === 'string' ? {code: body.code} : {}),
            reloadToken: false,
            data: null,
        };
    }
};


export type ApiCallResult<T> = {
    success: boolean;
    status: number;
    message?: string;
    /** Codice dell'errore inviato dal server (es. VERSION_CONFLICT, MODULE_NOT_ACTIVE) */
    code?: string;
    reloadToken?: boolean;
    newToken?: string;
    data: T | null;
};


/** Messaggio del server se è scritto per chi legge (errori 4xx con un testo), altrimenti `fallback`. */
export const serverMessage = (response: { status: number; message?: string }, fallback: string): string =>
    response.status >= 400 && response.status < 500 && response.message && !/^(Request failed|<)/.test(response.message)
        ? response.message : fallback;

export const clientApiCall = async <T>(
    apiCallInterface: ClientApiCallInterface
): Promise<ApiCallResult<T>> => {
    let localApiUrl = apiCallInterface.webflux ? apiUrlWebflux : apiUrl;

    if (!apiCallInterface.fixed) {
        const numbers = parseInt(process.env.REACT_APP_BACKEND_NUMBER || "", 10);
        if (numbers > 0) {
            const ports = (process.env.REACT_APP_BACKEND_PORTS || "").split("|");
            const selectedRandom = Math.floor(Math.random() * numbers);
            localApiUrl = process.env.REACT_APP_BACKEND_URL_BASE + ports[selectedRandom];
        }
    }

    try {
        const config = {
            method: apiCallInterface.method,
            url: localApiUrl + apiCallInterface.url,
            data: apiCallInterface.data,
        };
        const response = await clientInstance(config);
        const apiResponse = response.data as T;
        return {
            success: response.status < 400,
            status: response.status,
            message: response.statusText,
            reloadToken: (apiResponse as any).reloadToken || false,
            newToken: (apiResponse as any).newToken || null,
            data: apiResponse,
        };
    } catch (error: any) {
        const status = error.response?.status ?? -1;
        const body = error.response?.data;
        const message = body?.message || error.message || "Unknown error";
        const code = body?.code ?? body?.error;

        return {
            success: false,
            status,
            message,
            ...(typeof code === 'string' ? {code} : {}),
            reloadToken: false,
            data: null,
        };
    }
};
