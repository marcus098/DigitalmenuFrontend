import axios from "axios";
import {
    AddCard,
    AddComandOrder,
    AddComandWaiter,
    AddIngredient, AddTable,
    ApiResponse, CardDto, CardMovement, PublicCardStatus, CheckoutDaySummary, CheckoutEntry, CheckoutResult, LoyaltySettings,
    CategoryDto, FileDto, FolderDto, IdWithOrder,
    IngredientDto,
    JoinResponse,
    ListToExport,
    LoginResponse,
    OpenTableSessionResponse,
    PaymentDto, PaymentIntentResponse, PublicPaymentsConfig, ProviderSettings, PaymentProvider, SumUpSyncResponse, PrepaymentSettings, CreatedOrderResponse,
    ProductDto, ReservationDto, Response, StaffReservationRequest, SignupWaiter, StyleDto, TableDto, TableLookup, TableSessionState, UpdateIngredient, UpdateStyle, UpdateTables, WaiterDto, WaiterSessionState,
    TopProductDto, AiInsight, AiInsightRefreshKind, AiInsightsResponse, AiProductDescriptionRequest,
    AiLandingTextRequest, AiLandingTextResponse,
} from "../types";
import {deleteCookie, getCookie} from "./Utilities";
import {apiCall, ApiCallResult, clientApiCall} from "./helper";
import {tr} from "../uiLang";
import {installSiteAccess} from "./siteAccess";
import {endImpersonation, getImpersonationToken, IMPERSONATION_FORBIDDEN_EVENT, isImpersonating} from "./impersonation";
import {UserProfile} from "../Dashboard/Pages/ProfilePage";
import {CheckoutRequest, Comand, ComandItemChange} from "../ComandType";
import {DeliverySettings, DeliveryStage, GeoResult, DeliveryAddress, DeliveryPaymentChoice, DeliveryOrderResponse} from "../deliveryTypes";

const ADD_INGREDIENT = "/api/ingredients/insert";
const ADD_CATEGORY = "/api/categories/addCategory";
const ADD_PRODUCT = "/api/products/addProduct"
const ADD_TABLE = "/api/tables/add"
const UPDATE_INGREDIENT = "/api/ingredients/update"
const UPDATE_CATEGORY = "/api/categories/updateCategory";
const CHANGE_ORDER_CATEGORY = "/api/categories/changeOrder";
const CHANGE_ORDER_PRODUCT = "/api/products/changeOrder";
const UPDATE_TABLES = "/api/tables/updateTablesPosition"
const UPDATE_SINGLE_TABLE = "/api/tables/updateTable"
const UPDATE_PRODUCT = "/api/products/updateProduct"
const GET_URL_INVITE_WAITERS = "/api/users/getInviteUrlWaiter"
const CONFIRM_WAITER = (id: number) => "/api/users/confirmWaiterAdmin/" + id.toString()
const DELETE_WAITER = (id: number) => "/api/users/deleteWaiter/" + id.toString()
const CONFIRM_EMAIL = (code: string) => "/api/users/confirmEmail/" + code
const RESEND_CONFIRM_EMAIL = (id: number, code: string) => "/api/users/resendEmailVerification/" + id + "/" + code
const GET_WAITERS = "/api/users/getWaiters"
const DELETE_INGREDIENT = (id: number) => "/api/ingredients/delete/" + id
const DELETE_CATEGORY = (idCategory: number) => "/api/categories/deleteCategory/" + idCategory;
const DELETE_PRODUCT = (idProduct: number) => "/api/products/deleteProduct/" + idProduct
const SET_AVAILABLE_INGREDIENT = "/api/ingredients/setAvailable"
const SET_AVAILABLE_CATEGORY = "/api/categories/setAvailable"
const SET_AVAILABLE_PRODUCT = "/api/products/setAvailable"
const UPDATE_STYLE = "/api/style/update"
const SET_ADDABLE_INGREDIENT = "/api/ingredients/setAddable"
const UPDATE_PROFILE = "/api/users/updateData"
const LOGIN = "/api/login"
const SSO_CONFIG = "/api/auth/public/sso/config"
const SSO_EXCHANGE = "/api/auth/public/sso/exchange"
const LOGOUT = "/api/auth/logout"
const REGISTER_AGENCY = "/api/signupAgency"
const REGISTER_WAITER = "/api/signupWaiter"
const CHANGE_PASSWORD = "/api/users/changePassword"
const GET_AGENCY_NAME= (id: number) => "/api/getAgencyName/" + id
const GET_ORDERS_BY_TABLE = (tableId: number) => "/api/comands/table/" + tableId
const GET_COMPLETED_ORDERS = (date: string) => "/api/comands/getCompleted/" + date
const GET_DELETED_ORDERS = (date: string) => "/api/comands/getDeleted/" + date
const SEND_WAITER_COMAND = "/api/orders/insertWaiter"
const SEND_CLIENT_COMAND = "/api/public/orders/insert"
const GET_CLIENT_ORDER = (comandId: string) => "/api/public/orders/" + comandId
const GET_CLIENT_ORDER_HISTORY = (tableId: number, localname: string) => "/api/public/orders/table/" + tableId + "?localname=" + localname
const CHANGE_COMAND_STATUS = "/api/orders/changeStatus"
const APPROVE_COMAND = (id: string) => `/api/orders/${encodeURIComponent(id)}/approve`
const REJECT_COMAND = (id: string) => `/api/orders/${encodeURIComponent(id)}/reject`
const EDIT_COMAND_ITEMS = (id: string) => `/api/orders/${encodeURIComponent(id)}/items`
const GET_ALL = (idOrLocalname: string | number) =>  "/api/public/client/getAll/" + idOrLocalname
const GET_ALL_DASHBOARD = "/api/dashboard/getAll"
const CHECK = "/api/user/check"
const FREE_TABLE = (idTable: number) => "/api/tables/free/" + idTable
const FORCE_FREE_TABLE = (idTable: number) => "/api/tables/freeAndClose/" + idTable
const DELETE_TABLE = (idTable: number) => "/api/tables/delete/" + idTable
const FORCE_DELETE_TABLE = (idTable: number) => "/api/tables/deleteAndClose/" + idTable
const SET_BUSY_TABLE = (idTable: number, seats: number) => "/api/tables/takes/" + idTable + "/" + seats
const INFO_CARD = (code: string) => "/api/cards/info/" + code
const RESET_CARD = (id: number) => "/api/cards/reset/" + id
const CLAIM_CARD = (id: number, quantity: number) => "/api/cards/claim/" + id + "/" + quantity
const GET_ALL_CARDS = "/api/cards/getall"
const ADD_CARD = "/api/cards/add"
const ADD_POINT_TO_CARD = (id: number, quantity: number) =>  "/api/cards/addPoints/" + id + "/" + quantity
const SEND_CARD_BY_EMAIL = (id: number, email: string) => "/api/cards/send/" + id + "/" + email
const DELETE_CARD = (id: number) => "/api/cards/delete/" + id
const LOYALTY_SETTINGS = "/api/cards/settings"
const CARD_MOVEMENTS = (id: number) => `/api/cards/${id}/movements`
const CARD_DETAILS = (id: number) => `/api/cards/${id}/details`
const RESET_ALL_CARDS = "/api/cards/reset-all"
const CHECKOUT_COMAND = (id: string) => `/api/orders/${encodeURIComponent(id)}/checkout`
const CHECKOUT_HISTORY = (from: string, to: string) => `/api/orders/checkout-history?from=${from}&to=${to}`
const CHECKOUT_SUMMARY = (from: string, to: string) => `/api/orders/checkout-summary?from=${from}&to=${to}`
const TOP_PRODUCTS = (from: string, to: string, limit: number) => `/api/orders/top-products?from=${from}&to=${to}&limit=${limit}`
const GET_FILES = (folderId: number) => "/api/filemanager/files/" + folderId
const DOWNLOAD_FILE = (id: number) => "/api/filemanager/files/download/" + id
const ADD_FILE = "/api/filemanager/files/add"
const DELETE_FILE = (id: number) => "/api/filemanager/files/delete/" + id
const RENAME_FILE = (id: number, name: string) => "/api/filemanager/files/rename/" + id + "/" + encodeURIComponent(name)
const FORCE_DELETE_FOLDER = (id: number) => "/api/filemanager/folders/forcedelete/" + id
const DELETE_FOLDER = (id: number) => "/api/filemanager/folders/delete/" + id
const ADD_FOLDER = (name: string) => "/api/filemanager/folders/add/" + encodeURIComponent(name)
const RENAME_FOLDER = (id: number, name: string) => "/api/filemanager/folders/rename/" + id + "/" + encodeURIComponent(name)
const GET_ALL_FOLDERS = "/api/filemanager/folders/getall"
const GET_RESERVATIONS = "/api/reservations"
const GET_RESERVATIONS_RANGE = (from: string, to: string) => `/api/reservations/range?from=${from}&to=${to}`
const UPDATE_RESERVATION_STATUS = (id: number) => `/api/reservations/${id}/status`
const DELETE_RESERVATION = (id: number) => `/api/reservations/${id}`
const CREATE_RESERVATION_STAFF = "/api/reservations"
const UPDATE_RESERVATION_STAFF = (id: number) => `/api/reservations/${id}`
const CREATE_RESERVATION_PUBLIC = (localname: string) => `/api/public/reservations/${localname}`
const CREATE_PAYMENT_INTENT_PUBLIC = (localname: string) => `/api/public/payments/intent/${localname}`
const SEND_TAKEAWAY_ORDER = (localname: string) => `/api/public/orders/takeaway/${localname}`
const TAKEAWAY_SLOTS_CONFIG = "/api/takeaway/slots/config"
const TAKEAWAY_SLOTS_DAY = (date: string) => `/api/takeaway/slots/day/${date}`
const TAKEAWAY_SLOTS_CLOSE = (date: string, time: string) => `/api/takeaway/slots/day/${date}/time/${time}/close`
const TAKEAWAY_SLOTS_OPEN = (date: string, time: string) => `/api/takeaway/slots/day/${date}/time/${time}/open`
const TAKEAWAY_SLOTS_MANUAL = (date: string, time: string, products: number) => `/api/takeaway/slots/day/${date}/time/${time}/manual?products=${products}`
const TAKEAWAY_SLOTS_RESET_MANUAL = (date: string, time: string) => `/api/takeaway/slots/day/${date}/time/${time}/reset-manual`
const TAKEAWAY_SLOTS_PUBLIC = (localname: string, date: string) => `/api/public/takeaway/slots/${localname}/day/${date}`
const TAKEAWAY_STATUS_PUBLIC = (localname: string) => `/api/public/takeaway/status/${encodeURIComponent(localname)}`
const TAKEAWAY_DAY_CLOSE = (date: string) => `/api/takeaway/slots/day/${date}/close`
const TAKEAWAY_DAY_OPEN = (date: string) => `/api/takeaway/slots/day/${date}/open`
const TAKEAWAY_CLOSURES = "/api/takeaway/closures"
const TAKEAWAY_CLOSURE = (id: number) => `/api/takeaway/closures/${id}`
const TAKEAWAY_PAUSE = "/api/takeaway/pause"
const TAKEAWAY_RESUME = "/api/takeaway/resume"
const PAYMENT_SETTINGS = "/api/payments/settings"
const GET_PAYMENTS = "/api/payments"
const GET_PAYMENTS_TODAY_TOTAL = "/api/payments/today-total"
const REFUND_PAYMENT = (id: number) => `/api/payments/${id}/refund`
const CANCEL_PAYMENT = (id: number) => `/api/payments/${id}/cancel`
const COMAND_PAYMENTS = (comandId: string) => `/api/payments/by-comand/${encodeURIComponent(comandId)}`
const PAYMENT_PROVIDER = "/api/payments/provider"
const PAYMENT_PROVIDER_STRIPE = "/api/payments/provider/stripe"
const PAYMENT_PROVIDER_SUMUP = "/api/payments/provider/sumup"
const PAYMENT_PROVIDER_ACTIVE = "/api/payments/provider/active"
const SUMUP_SYNC_PUBLIC = (localname: string, checkoutId: string) =>
    `/api/public/payments/sumup/${encodeURIComponent(localname)}/sync/${encodeURIComponent(checkoutId)}`
const PUBLIC_PAYMENTS_CONFIG = (localname: string) => `/api/public/payments/config/${encodeURIComponent(localname)}`
const GET_ESL_CONFIGS = "/api/esl/configs"
const SAVE_ESL_CONFIG = "/api/esl/configs"
const DELETE_ESL_CONFIG = (tableId: number) => `/api/esl/configs/${tableId}`
const PUSH_ESL_TAG = (tableId: number) => `/api/esl/push/${tableId}`

export const UPDATE_ENDPOINT = (idOrLocalname: string | number, name: boolean) => name ? "/api/public/updates?localname=" + idOrLocalname : "/api/public/updates?idAgency=" + idOrLocalname
export const UPDATE_ENDPOINT_DASHBOARD = "/api/auth/admin"

const GET = 'GET'
const POST = 'POST'
const PUT = 'PUT'
const DELETE = 'DELETE'

/** recaptchaToken: token reCAPTCHA v3 (azione "login"), assente se reCAPTCHA è disattivato. */
export const login = async (emailUsername: string, password: string, recaptchaToken?: string): Promise<ApiCallResult<LoginResponse>> => {
    return clientApiCall<LoginResponse>({
        method: POST,
        data: { type: "LoginUser", emailUsername, password, ...(recaptchaToken ? { recaptchaToken } : {}) },
        url: LOGIN,
        fixed: true,
    });
};

//export const login = async (emailUsername: string, password: string): Promise<Response<LoginResponse> | null> => {
//    return clientApiCall<Response<LoginResponse>>({method: POST, data: {type: "LoginUser", emailUsername: emailUsername, password: password}, url: LOGIN, fixed: true})
//}

// ── Accesso con Account Axiom (SSO) ──────────────────────────────────────────────────────────────
/** true se il backend ha l'accesso con Account Axiom attivo; errore di rete o risposta strana = disattivato. */
export const ssoConfig = async (): Promise<boolean> => {
    const res = await clientApiCall<any>({ method: GET, url: SSO_CONFIG, fixed: true });
    const body = res.data;
    return res.success && (body?.enabled === true || body?.data?.enabled === true);
};

/** Scambia il codice monouso di /sso/callback: la risposta è identica a quella di POST /api/login. */
export const ssoExchange = async (code: string): Promise<ApiCallResult<LoginResponse>> => {
    return clientApiCall<LoginResponse>({ method: POST, url: SSO_EXCHANGE, data: { code }, fixed: true });
};

/**
 * Chiude la sessione sul backend (Bearer). Il token si passa esplicitamente perché il cookie viene cancellato
 * prima della chiamata. Restituisce l'URL di logout di Account Axiom (solo per gli accessi SSO), altrimenti
 * null; timeout breve, errori ignorati. Axios "nudo": gli interceptor di `instance` metterebbero il token
 * del cookie (ormai vuoto) o quello di una sessione di supporto.
 */
export const logout = async (token: string): Promise<string | null> => {
    if (!token) return null;
    try {
        const response = await axios.post(
            (process.env.REACT_APP_BACKEND_URL_BASE || '') + LOGOUT,
            null,
            { headers: { Authorization: 'Bearer ' + token }, timeout: 3000 },
        );
        const body: any = response.data;
        const url = body?.ssoLogoutUrl ?? body?.data?.ssoLogoutUrl;
        return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : null;
    } catch {
        return null;
    }
};

export const check = async (): Promise<ApiCallResult<LoginResponse>> => {
    return apiCall<LoginResponse>({
        method: GET,
        url: CHECK,
        fixed: true,
    });
};

export const getAll = async (
    dashboard: boolean,
    idOrLocalname?: number | string
): Promise<ApiCallResult<ListToExport>> => {
    if (dashboard) {
        return apiCall<ListToExport>({
            method: GET,
            url: GET_ALL_DASHBOARD,
            fixed: true,
            webflux: true,
        });
    } else {
        return clientApiCall<ListToExport>({
            method: GET,
            url: GET_ALL(idOrLocalname || ""),
            fixed: true,
            webflux: true,
        });
    }
};

export const getComandsByTableApi = async (
    tableId: number
): Promise<ApiCallResult<Comand[]>> => {
    return apiCall<Comand[]>({
        method: GET,
        url: GET_ORDERS_BY_TABLE(tableId),
        fixed: true,
        webflux: true,
    });
};

export const getCompletedApi = async (
    date: string
): Promise<ApiCallResult<Comand[]>> => {
        return apiCall<Comand[]>({
            method: GET,
            url: GET_COMPLETED_ORDERS(date),
            fixed: true,
            webflux: true,
        });
};

export const getDeletedApi = async (
    date: string
): Promise<ApiCallResult<Comand[]>> => {
    return apiCall<Comand[]>({
        method: GET,
        url: GET_DELETED_ORDERS(date),
        fixed: true,
        webflux: true,
    });
};

export const changePassword = async (oldPassword: string, newPassword: string) => {
    return apiCall<boolean>({method: POST, isFormData: false, url: CHANGE_PASSWORD, fixed: true, data: {type: "ChangePassword",oldPassword: oldPassword, newPassword: newPassword}})
}

export const updateProfileApi = async (updateProfile: UserProfile) => {
    const data = {
        name: updateProfile.name,
        email: updateProfile.email,
        phone: updateProfile.phone,
        address: updateProfile.address
    }
    return apiCall<boolean>({method: POST, isFormData: false, url: UPDATE_PROFILE, fixed: true, data: data})
}

/** Registrazione riuscita; emailSent = false se l'account c'è ma l'email di conferma non è partita. */
interface SignupResult { emailSent?: boolean }

export const registerAgency = async (data: FormData) => {
    return apiCall<SignupResult>({method: POST, isFormData: true, url: REGISTER_AGENCY, fixed: true, data: data})
}

export const registerWaiterApi = async (data: SignupWaiter, recaptchaToken?: string) => {
    return apiCall<SignupResult>({method: POST, isFormData: false, url: REGISTER_WAITER, fixed: true, data: recaptchaToken ? {...data, recaptchaToken} : data})
}


export const addIngredientApi = async (addIngredient: AddIngredient) => {
    addIngredient.type = "AddIngredient"
    return apiCall<Response<IngredientDto>>({method: POST, url: ADD_INGREDIENT, fixed: true, data: addIngredient})
}

export const getAgencyByIdApi = async(id: number) => {
    return apiCall<Response<string>>({method: GET, url: GET_AGENCY_NAME(id), fixed: true})
}

/** Accetta un ordine "su richiesta" (AWAIT_APPROVAL → PENDING). */
export const approveComandApi = async (comandId: string) =>
    apiCall<{ message: string }>({ method: POST, url: APPROVE_COMAND(comandId), fixed: true })

/** Rifiuta un ordine "su richiesta"; il motivo è mostrato al cliente. */
export const rejectComandApi = async (comandId: string, reason?: string) =>
    apiCall<{ message: string }>({ method: POST, url: REJECT_COMAND(comandId), fixed: true, data: reason ? { reason } : {} })

/** Risposta della modifica righe: changed=false se la lista era identica (nulla salvato). */
export interface EditComandItemsResponse {
    comand: Comand
    totalCents: number
    changes: ComandItemChange[]
    changed: boolean
}

/**
 * Modifica le righe di una comanda aperta: `orders` è la lista COMPLETA (stesso formato di /insertWaiter).
 * expectedVersion = `version` letta: se nel frattempo è cambiata il server risponde 409 VERSION_CONFLICT.
 * Errori: `message` già leggibile, `code` (EMPTY, INVALID, NOT_FOUND, NOT_EDITABLE, VERSION_CONFLICT, ...).
 */
export const editComandItemsApi = async (comandId: string, orders: AddComandOrder[], expectedVersion?: number) =>
    apiCall<EditComandItemsResponse>({
        method: PUT, url: EDIT_COMAND_ITEMS(comandId), fixed: true,
        data: {orders, ...(expectedVersion != null ? {expectedVersion} : {})},
    })

export const changeComandStatusApi = async (comandId: string, status: string) => {
    const data = {
        comandId: comandId,
        status: status
    }
    return apiCall<Response<IngredientDto>>({method: POST, url: CHANGE_COMAND_STATUS, fixed: true, data: data})
}

export const addCategoryApi = async (formdata: FormData) => {
    formdata.append("type", "AddCategory")
    return apiCall<Response<CategoryDto>>({method: POST, isFormData: true, url: ADD_CATEGORY, fixed: true, data: formdata})
}

export const addProductApi = async (formdata: FormData) => {
    formdata.append("type", "AddProduct")
    return apiCall<Response<ProductDto>>({method: POST, isFormData: true, url: ADD_PRODUCT, fixed: true, data: formdata})
}

export const addTableApi = async (addTable: AddTable) => {
    addTable.type = "AddTable"
    return apiCall<Response<TableDto>>({method: POST, url: ADD_TABLE, fixed: true, data: addTable})
}

export const freeTableApi = async (idTable: number) => {
    return apiCall<Response<string>>({method: GET, url: FREE_TABLE(idTable), fixed: true})
}

export const forceFreeTableApi = async (idTable: number) => {
    return apiCall<Response<string>>({method: GET, url: FORCE_FREE_TABLE(idTable), fixed: true})
}

export const deleteTableApi = async (idTable: number) => {
    return apiCall<Response<string>>({method: GET, url: DELETE_TABLE(idTable), fixed: true})
}

export const forceDeleteTableApi = async (idTable: number) => {
    return apiCall<Response<string>>({method: GET, url: FORCE_DELETE_TABLE(idTable), fixed: true})
}

export const getWaitersApi = async () => {
    return apiCall<Response<WaiterDto[]>>({method: GET, url: GET_WAITERS, fixed: true})
}

export const getWaitersInviteUrlApi = async () => {
    return apiCall<Response<string>>({method: GET, url: GET_URL_INVITE_WAITERS, fixed: true})
}

export const confirmWaiterApi = async (id: number) => {
    return apiCall<Response<string>>({method: GET, url: CONFIRM_WAITER(id), fixed: true})
}

export const confirmEmailApi = async (code: string) => {
    return apiCall<boolean>({method: GET, url: CONFIRM_EMAIL(code), fixed: true})
}

export const resendConfirmationLinkApi = async (id: number, code: string) => {
    return apiCall<Response<string>>({method: GET, url: RESEND_CONFIRM_EMAIL(id, code), fixed: true})
}

export const deleteWaiterApi = async (id: number) => {
    return apiCall<Response<string>>({method: GET, url: DELETE_WAITER(id), fixed: true})
}

export const setBusyTableApi = async (idTable: number, seats: number) => {
    return apiCall<Response<string>>({method: GET, url: SET_BUSY_TABLE(idTable, seats), fixed: true})
}

export const updateIngredientApi = async (updateIngredient: UpdateIngredient) => {
    updateIngredient.type = "UpdateIngredient"
    return apiCall<Response<IngredientDto>>({method: POST, fixed: true, data: updateIngredient, url: UPDATE_INGREDIENT})
}

export const updateSingleTableApi = async (table: TableDto) => {
    return apiCall<Response<TableDto>>({method: POST, fixed: true, data: table, url: UPDATE_SINGLE_TABLE})
}

export const updateTablesApi = async (updateTables: UpdateTables) => {
    return apiCall<Response<TableDto[]>>({method: POST, fixed: true, data: updateTables, url: UPDATE_TABLES})
}

export const sendWaiterComandApi = async (addComandWaiter: AddComandWaiter) => {
    addComandWaiter.type="AddComandWaiter"
    return apiCall<Response<string>>({method: POST, fixed: true, data: addComandWaiter, url: SEND_WAITER_COMAND})
}

export const sendClientOrderApi = async (tableId: number, localname: string, clientSessionId: string, orders: { products: { idProduct: number; productOption: string; note: string; quantity: number; ingredientsMinus: number[]; ingredientsPlus: number[]; variants?: { groupId: string; choiceId: string }[] }[] }[]) => {
    return clientApiCall<CreatedOrderResponse>({ method: POST, fixed: true, webflux: false, url: SEND_CLIENT_COMAND, data: { tableId, localname, clientSessionId, orders } })
}

export const getClientOrderApi = async (comandId: string) => {
    return clientApiCall<import('../ComandType').Comand>({ method: GET, fixed: true, webflux: true, url: GET_CLIENT_ORDER(comandId) })
}

export const getClientOrderHistoryApi = async (tableId: number, localname: string) => {
    return clientApiCall<import('../ComandType').Comand[]>({ method: GET, fixed: true, webflux: true, url: GET_CLIENT_ORDER_HISTORY(tableId, localname) })
}

export const updateStyleApi = async (formData: FormData)=> {
    return apiCall<Response<StyleDto>>({method: POST, fixed: true, isFormData: true, data: formData, url: UPDATE_STYLE})
}

export const updateProductApi = async (formData: FormData) => {
    formData.append("type", "UpdateProduct")
    return apiCall<Response<ProductDto>>({method: POST, fixed: true, isFormData: true, data: formData, url: UPDATE_PRODUCT})
}

export const updateCategoryApi = async (formData: FormData) => {
    formData.append("type", "UpdateCategory")
    return apiCall<Response<CategoryDto>>({method: POST, fixed: true, isFormData: true, data: formData, url: UPDATE_CATEGORY})
}

export const deleteIngredientApi = async (idIngredient: number) => {
    return apiCall<Response<number[]>>({method: GET, fixed: true, url: DELETE_INGREDIENT(idIngredient)})
}

export const deleteCategoryApi = async (idCategory: number) => {
    return apiCall<Response<boolean>>({method: GET, fixed: true, url: DELETE_CATEGORY(idCategory)})
}

export const deleteProductApi = async (idProduct: number) => {
    return apiCall<Response<boolean>>({method: GET, fixed: true, url: DELETE_PRODUCT(idProduct)})
}

export const changeOrderCategoriesApi = async(ordered: IdWithOrder[]) => {
    const data = {
        type: "ChangeOrder",
        list: ordered
    }
    return apiCall<Response<boolean>>({method: POST, fixed: true, url: CHANGE_ORDER_CATEGORY, data: data})
}

export const changeOrderProductsApi = async(ordered: IdWithOrder[]) => {
    const data = {
        type: "ChangeOrder",
        list: ordered
    }
    return apiCall<Response<boolean>>({method: POST, fixed: true, url: CHANGE_ORDER_PRODUCT, data: data})
}

// cards
export const getInfoCardApi = async(code: string) => {
    return apiCall<Response<CardDto>>({method: GET, fixed: true, url: INFO_CARD(code)})
}

export const getAllCardsApi = async() => {
    return apiCall<Response<CardDto[]>>({method: GET, fixed: true, url: GET_ALL_CARDS})
}

export const resetCardApi = (id: number) => {
    return apiCall<Response<CardDto>>({method: GET, fixed: true, url: RESET_CARD(id)})
}

export const claimCardApi = async(id: number, quantity: number) => {
    return apiCall<Response<CardDto>>({method: GET, fixed: true, url: CLAIM_CARD(id, quantity)})
}

export const addCardApi = async(add: AddCard) => {
    return apiCall<Response<CardDto>>({method: POST, fixed: true, url: ADD_CARD, data: add})
}

export const addPointToCardApi = async(id: number, quantity: number) => {
    return apiCall<Response<CardDto>>({method: GET, fixed: true, url: ADD_POINT_TO_CARD(id, quantity)})
}

export const sendCardByEmailApi = async(id: number, email: string) => {
    return apiCall<Response<CardDto>>({method: GET, fixed: true, url: SEND_CARD_BY_EMAIL(id, email)})
}

export const getLoyaltySettingsApi = async () =>
    apiCall<Response<LoyaltySettings>>({method: GET, fixed: true, url: LOYALTY_SETTINGS})

export const updateLoyaltySettingsApi = async (settings: LoyaltySettings) =>
    apiCall<Response<LoyaltySettings>>({method: PUT, fixed: true, url: LOYALTY_SETTINGS, data: settings})

/** Pubblico: saldo della tessera per il cliente, senza login */
export const getPublicCardStatusApi = async (code: string) =>
    clientApiCall<Response<PublicCardStatus>>({method: GET, fixed: true, url: `/api/public/cards/${encodeURIComponent(code)}`})

export const getCardMovementsApi = async (id: number) =>
    apiCall<Response<CardMovement[]>>({method: GET, fixed: true, url: CARD_MOVEMENTS(id)})

export const updateCardDetailsApi = async (id: number, details: {holderName: string, holderContact: string, note: string}) =>
    apiCall<Response<CardDto>>({method: PUT, fixed: true, url: CARD_DETAILS(id), data: details})

/** Azzera il saldo di tutte le tessere; restituisce quante avevano un saldo */
export const resetAllCardsApi = async () =>
    apiCall<Response<number>>({method: POST, fixed: true, url: RESET_ALL_CARDS})

/** Chiusura conto in cassa: salva incasso/sconto sulla comanda e muove la tessera. */
export const checkoutComandApi = async (comandId: string, req: CheckoutRequest) =>
    apiCall<CheckoutResult>({method: POST, fixed: true, url: CHECKOUT_COMAND(comandId), data: req})

/** Conti chiusi in cassa nel periodo (yyyy-MM-dd, estremi inclusi), dal più recente. */
export const getCheckoutHistoryApi = async (from: string, to: string) =>
    apiCall<CheckoutEntry[]>({method: GET, fixed: true, url: CHECKOUT_HISTORY(from, to)})

/** Incassi di cassa per giorno (yyyy-MM-dd, estremi inclusi). */
export const getCheckoutSummaryApi = async (from: string, to: string) =>
    apiCall<CheckoutDaySummary[]>({method: GET, fixed: true, url: CHECKOUT_SUMMARY(from, to)})

/** Più venduti tra le comande servite create nel periodo (yyyy-MM-dd, estremi inclusi, massimo un anno). */
export const getTopProductsApi = async (from: string, to: string, limit = 10) =>
    apiCall<TopProductDto[]>({method: GET, fixed: true, url: TOP_PRODUCTS(from, to, limit)})

// AxiomAI (solo titolare)
const AI_STATUS = "/api/ai/status"
const AI_INSIGHTS = "/api/ai/insights"
const AI_INSIGHT_REFRESH = (kind: AiInsightRefreshKind) => `/api/ai/insights/${kind}/refresh`
const AI_PRODUCT_DESCRIPTION = "/api/ai/product-description"
const AI_LANDING_TEXT = "/api/ai/landing-text"
const UPLOAD_STYLE_IMAGE = "/api/style/upload-image"

/** Se l'assistente AI (Ollama) è attivo sul backend. */
export const getAiStatusApi = async () =>
    apiCall<{ aiEnabled: boolean }>({method: GET, fixed: true, url: AI_STATUS})

/** Riepiloghi ieri / settimana / consigli sul menu. Una voce null = non ancora generata. */
export const getAiInsightsApi = async () =>
    apiCall<AiInsightsResponse>({method: GET, fixed: true, url: AI_INSIGHTS})

/** Rigenera in background il periodo corrente (202 con status PENDING, 429 se richiesto da poco). */
export const refreshAiInsightApi = async (kind: AiInsightRefreshKind) =>
    apiCall<AiInsight>({method: POST, fixed: true, url: AI_INSIGHT_REFRESH(kind)})

/** Descrizione del piatto scritta dall'AI: sincrona, può impiegare fino a un minuto su CPU. */
export const generateProductDescriptionApi = async (body: AiProductDescriptionRequest) => {
    const r = await apiCall<{ description: string }>({method: POST, fixed: true, url: AI_PRODUCT_DESCRIPTION, data: body, timeout: 150000})
    if (!r.success && r.status === -1 && /timeout/i.test(r.message ?? ""))
        return {...r, message: tr("L'assistente AI ci sta mettendo troppo, riprova tra poco", "The AI assistant is taking too long, please try again shortly")}
    return r
}

/** Testi del sito vetrina scritti dall'AI (hero, chi siamo, avviso): sincrono come la descrizione dei piatti. */
export const generateLandingTextApi = async (body: AiLandingTextRequest) => {
    const r = await apiCall<AiLandingTextResponse>({method: POST, fixed: true, url: AI_LANDING_TEXT, data: body, timeout: 150000})
    if (!r.success && r.status === -1 && /timeout/i.test(r.message ?? ""))
        return {...r, message: tr("L'assistente AI ci sta mettendo troppo, riprova tra poco", "The AI assistant is taking too long, please try again shortly")}
    return r
}

/** Foto del sito vetrina: la carica nel bucket del locale e restituisce il percorso da salvare. */
export const uploadLandingImageApi = async (file: File, onProgress?: (percent: number) => void) => {
    const formData = new FormData()
    formData.append("file", file)
    return apiCall<Response<{ path: string }>>({method: POST, fixed: true, isFormData: true, data: formData, url: UPLOAD_STYLE_IMAGE, timeout: 120000, onUploadProgress: onProgress})
}

/** Comande servite (COMPLETED) ma non ancora incassate in cassa. */
export const getToCheckoutApi = async () =>
    apiCall<Comand[]>({method: GET, fixed: true, url: "/api/orders/to-checkout"})

export const deleteCardApi = async(id: number) => {
    return apiCall<Response<CardDto>>({method: GET, fixed: true, url: DELETE_CARD(id)})
}

// files
export const getFilesApi = async(folderId: number) => {
    return apiCall<Response<FileDto[]>>({method: GET, fixed: true, url: GET_FILES(folderId)})
}

export const downloadFileApi = async(id: number) => {
    return apiCall<Response<string>>({method: GET, fixed: true, url: DOWNLOAD_FILE(id)})
}

export const deleteFileApi =async (id: number) => {
    return apiCall<Response<boolean>>({method: GET, fixed: true, url: DELETE_FILE(id)})
}

export const renameFileApi = async(id: number, name: string) => {
    return apiCall<Response<FileDto>>({method: GET, fixed: true, url: RENAME_FILE(id, name)})
}

export const addFileApi = async(formData: FormData) => {
    return apiCall<Response<FileDto>>({method: POST, fixed: true, url: ADD_FILE, data: formData, isFormData: true})
}

export const forceDeleteFolderApi = (id: number) => {
    return apiCall<Response<boolean>>({method: DELETE, fixed: true, url: FORCE_DELETE_FOLDER(id)})
}

export const deleteFolderApi = async(id: number) => {
    return apiCall<Response<boolean>>({method: GET, fixed: true, url: DELETE_FOLDER(id)})
}

export const addFolderApi = async(name: string) => {
    return apiCall<Response<FolderDto>>({method: GET, fixed: true, url: ADD_FOLDER(name)})
}

export const renameFolderApi = async(id: number, name: string) => {
    return apiCall<Response<FolderDto>>({method: GET, fixed: true, url: RENAME_FOLDER(id, name)})
}

export const getFoldersApi = async() => {
    return apiCall<Response<FolderDto[]>>({method: GET, fixed: true, url: GET_ALL_FOLDERS})
}

// reservations
export const getReservationsApi = async () => {
    return apiCall<ReservationDto[]>({ method: GET, fixed: true, url: GET_RESERVATIONS })
}

export const getReservationsRangeApi = async (from: string, to: string) => {
    return apiCall<ReservationDto[]>({ method: GET, fixed: true, url: GET_RESERVATIONS_RANGE(from, to) })
}

export const updateReservationStatusApi = async (id: number, status: string) => {
    return apiCall<ReservationDto>({ method: 'PUT', fixed: true, url: UPDATE_RESERVATION_STATUS(id), data: { status } })
}

export const deleteReservationApi = async (id: number) => {
    return apiCall<boolean>({ method: 'DELETE', fixed: true, url: DELETE_RESERVATION(id) })
}

/** Staff: prenotazione da telefonata/walk-in (default CONFIRMED, nessun SMS salvo notifyCustomer) */
export const createReservationStaffApi = async (data: StaffReservationRequest) => {
    return apiCall<Response<ReservationDto>>({ method: POST, fixed: true, url: CREATE_RESERVATION_STAFF, data })
}

/** Staff: modifica prenotazione (i campi assenti restano invariati) */
export const updateReservationStaffApi = async (id: number, data: Partial<StaffReservationRequest>) => {
    return apiCall<Response<ReservationDto>>({ method: 'PUT', fixed: true, url: UPDATE_RESERVATION_STAFF(id), data })
}

// takeaway
export const sendTakeawayOrderApi = async (
    localname: string,
    data: { customerName: string; customerPhone: string; pickupTime?: string; phoneToken?: string; orders: { products: { idProduct: number; productOption: string; note: string; quantity: number; ingredientsMinus: number[]; ingredientsPlus: number[]; variants?: { groupId: string; choiceId: string }[] }[] }[] }
) => {
    return clientApiCall<CreatedOrderResponse>({ method: POST, fixed: true, url: SEND_TAKEAWAY_ORDER(localname), data })
}

// takeaway slots — dashboard (admin)
export type TimeRange = { start: string; end: string };
export type SlotConfig = {
    slotDurationMinutes: number;
    maxOrdersPerSlot: number;
    /** 0 = nessun limite di prodotti */
    maxProductsPerSlot: number;
    /** Ordini "su richiesta" oltre la capacità (serve l'approvazione del locale) */
    reserveOrdersPerSlot: number;
    weeklyHours: Record<string, TimeRange[]>;
    closedDates: string[];
};
export type SlotStatus = 'AVAILABLE' | 'ON_REQUEST' | 'FULL' | 'CLOSED' | 'PAST';
export type Slot = {
    time: string;
    status: SlotStatus;
    orderCount: number;
    productCount: number;
    maxOrders: number;
    maxProducts: number;
    manualOrders: number;
    manualProducts: number;
    reserveOrders?: number;
    /** Solo CLOSED: SLOT | DAY | RANGE */
    closedReason?: 'SLOT' | 'DAY' | 'RANGE' | 'PAUSED';
};
export type TakeawayClosure = { id: number; from: string; to: string; note?: string | null };
export type TakeawayPauseStatus = { paused: boolean; pausedUntil?: string | null };

export const getTakeawaySlotConfigApi = async () =>
    apiCall<SlotConfig>({ method: GET, fixed: true, url: TAKEAWAY_SLOTS_CONFIG });

export const saveTakeawaySlotConfigApi = async (cfg: SlotConfig) =>
    apiCall<SlotConfig>({ method: PUT, fixed: true, url: TAKEAWAY_SLOTS_CONFIG, data: cfg });

export const getTakeawaySlotsDayApi = async (date: string) =>
    apiCall<Slot[]>({ method: GET, fixed: true, url: TAKEAWAY_SLOTS_DAY(date) });

export const closeTakeawaySlotApi = async (date: string, time: string) =>
    apiCall<void>({ method: POST, fixed: true, url: TAKEAWAY_SLOTS_CLOSE(date, time) });

export const openTakeawaySlotApi = async (date: string, time: string) =>
    apiCall<void>({ method: POST, fixed: true, url: TAKEAWAY_SLOTS_OPEN(date, time) });

export const addManualTakeawaySlotApi = async (date: string, time: string, products = 1) =>
    apiCall<void>({ method: POST, fixed: true, url: TAKEAWAY_SLOTS_MANUAL(date, time, products) });

export const resetManualTakeawaySlotApi = async (date: string, time: string) =>
    apiCall<void>({ method: POST, fixed: true, url: TAKEAWAY_SLOTS_RESET_MANUAL(date, time) });

export const closeTakeawayDayApi = async (date: string) =>
    apiCall<void>({ method: POST, fixed: true, url: TAKEAWAY_DAY_CLOSE(date) });

export const openTakeawayDayApi = async (date: string) =>
    apiCall<void>({ method: POST, fixed: true, url: TAKEAWAY_DAY_OPEN(date) });

export const getTakeawayClosuresApi = async () =>
    apiCall<TakeawayClosure[]>({ method: GET, fixed: true, url: TAKEAWAY_CLOSURES });

export const addTakeawayClosureApi = async (from: string, to: string, note?: string) =>
    apiCall<TakeawayClosure>({ method: POST, fixed: true, url: TAKEAWAY_CLOSURES, data: { from, to, note } });

export const deleteTakeawayClosureApi = async (id: number) =>
    apiCall<void>({ method: DELETE, fixed: true, url: TAKEAWAY_CLOSURE(id) });

export const getTakeawayPauseApi = async () =>
    apiCall<TakeawayPauseStatus>({ method: GET, fixed: true, url: TAKEAWAY_PAUSE });

/** minutes assente = sospeso finché non viene ripreso a mano */
export const pauseTakeawayApi = async (minutes?: number) =>
    apiCall<TakeawayPauseStatus>({ method: POST, fixed: true, url: TAKEAWAY_PAUSE, data: minutes ? { minutes } : {} });

export const resumeTakeawayApi = async () =>
    apiCall<TakeawayPauseStatus>({ method: POST, fixed: true, url: TAKEAWAY_RESUME });

// takeaway slots — pubblico (cart cliente)
export const getPublicTakeawayStatusApi = async (localname: string) =>
    clientApiCall<TakeawayPauseStatus>({ method: GET, fixed: true, url: TAKEAWAY_STATUS_PUBLIC(localname) });

export const getPublicTakeawaySlotsApi = async (localname: string, date: string) =>
    clientApiCall<Slot[]>({ method: GET, fixed: true, url: TAKEAWAY_SLOTS_PUBLIC(localname, date) });

// payments
export const createPaymentIntentPublicApi = async (
    localname: string,
    data: { comandId?: string; idTable?: number; amountCents: number; currency?: string }
) => {
    return clientApiCall<PaymentIntentResponse>({ method: POST, fixed: true, url: CREATE_PAYMENT_INTENT_PUBLIC(localname), data })
}

/** Pagamenti del locale dal più recente, creati tra from e to (yyyy-MM-dd, estremi inclusi, massimo un anno). */
export const getPaymentsApi = async (from: string, to: string, limit = 2000) => {
    return apiCall<PaymentDto[]>({ method: GET, fixed: true, url: `${GET_PAYMENTS}?from=${from}&to=${to}&limit=${limit}` })
}

export const getPaymentsTodayTotalApi = async () => {
    return apiCall<{ amountCents: number }>({ method: GET, fixed: true, url: GET_PAYMENTS_TODAY_TOTAL })
}

/** Rimborso (amountCents omesso = totale del residuo). Lo stato REFUNDED può arrivare in differita (webhook). */
export const refundPaymentApi = async (paymentId: number, amountCents?: number) => {
    return apiCall<{ data: { refundId: string; status: string; amountCents: number } }>({
        method: POST, fixed: true, url: REFUND_PAYMENT(paymentId), data: amountCents != null ? { amountCents } : {},
    })
}

/**
 * "Annulla pagamento": rilascia un'autorizzazione carta non ancora incassata (nessun addebito, nessuna commissione).
 * 409 se il pagamento è già incassato (serve il rimborso) o l'ordine è ancora da approvare.
 */
export const cancelPaymentApi = async (paymentId: number) =>
    apiCall<{ data: { status: string; amountCents: number } }>({ method: POST, fixed: true, url: CANCEL_PAYMENT(paymentId), data: {} })

/** Pagamenti online di una comanda del locale (dal più recente). */
export const getComandPaymentsApi = async (comandId: string) =>
    apiCall<{ data: PaymentDto[] }>({ method: GET, fixed: true, url: COMAND_PAYMENTS(comandId) })

// provider di pagamento del locale (account Stripe/SumUp propri, chiavi cifrate lato server)
export const getPaymentProviderApi = async () =>
    apiCall<{ data: ProviderSettings }>({ method: GET, fixed: true, url: PAYMENT_PROVIDER })

/** secretKey omessa = mantiene quella già salvata. */
export const saveStripeProviderApi = async (data: { publishableKey: string; secretKey?: string; webhookSecret?: string }) =>
    apiCall<{ data: ProviderSettings }>({ method: PUT, fixed: true, url: PAYMENT_PROVIDER_STRIPE, data })

/** apiKey omessa = mantiene quella già salvata. */
export const saveSumUpProviderApi = async (data: { apiKey?: string; merchantCode?: string }) =>
    apiCall<{ data: ProviderSettings }>({ method: PUT, fixed: true, url: PAYMENT_PROVIDER_SUMUP, data })

/** 400 se il provider scelto non è configurato. */
export const setActivePaymentProviderApi = async (provider: PaymentProvider) =>
    apiCall<{ data: ProviderSettings }>({ method: PUT, fixed: true, url: PAYMENT_PROVIDER_ACTIVE, data: { provider } })

export const deleteStripeProviderApi = async () =>
    apiCall<{ data: ProviderSettings }>({ method: DELETE, fixed: true, url: PAYMENT_PROVIDER_STRIPE })

export const deleteSumUpProviderApi = async () =>
    apiCall<{ data: ProviderSettings }>({ method: DELETE, fixed: true, url: PAYMENT_PROVIDER_SUMUP })

/** Impostazioni prepagamento del locale (attivabile solo con pagamenti online attivi). */
export const getPrepaymentSettingsApi = async () =>
    apiCall<{ data: PrepaymentSettings }>({ method: GET, fixed: true, url: PAYMENT_SETTINGS })

export const updatePrepaymentSettingsApi = async (prepaymentTakeaway: boolean, prepaymentTable: boolean) =>
    apiCall<{ data: PrepaymentSettings }>({ method: PUT, fixed: true, url: PAYMENT_SETTINGS, data: { prepaymentTakeaway, prepaymentTable } })

/** Pubblico: stato del checkout SumUp (sincronizzato dal server con le API SumUp). */
export const syncSumUpCheckoutPublicApi = async (localname: string, checkoutId: string) =>
    clientApiCall<SumUpSyncResponse>({ method: POST, fixed: true, url: SUMUP_SYNC_PUBLIC(localname, checkoutId) })

/** Pubblico: il locale accetta pagamenti online? */
export const getPublicPaymentsConfigApi = async (localname: string) => {
    return clientApiCall<PublicPaymentsConfig>({ method: GET, fixed: true, url: PUBLIC_PAYMENTS_CONFIG(localname) })
}

// esl
export const getEslConfigsApi = async () => {
    return apiCall<import('../types').EslConfigDto[]>({ method: GET, fixed: true, url: GET_ESL_CONFIGS })
}

export const saveEslConfigApi = async (tableId: number, eslTagMac: string, eslApUrl: string) => {
    return apiCall<import('../types').EslConfigDto>({ method: POST, fixed: true, url: SAVE_ESL_CONFIG, data: { tableId, eslTagMac, eslApUrl } })
}

export const deleteEslConfigApi = async (tableId: number) => {
    return apiCall<void>({ method: 'DELETE', fixed: true, url: DELETE_ESL_CONFIG(tableId) })
}

export const pushEslTagApi = async (tableId: number) => {
    return apiCall<{ success: boolean }>({ method: POST, fixed: true, url: PUSH_ESL_TAG(tableId) })
}

export const createReservationPublicApi = async (
    localname: string,
    data: { customerName: string; customerPhone: string; customerEmail?: string; partySize: number; reservationDate: string; reservationTime: string; specialRequests?: string }
) => {
    return clientApiCall<number>({ method: POST, fixed: true, url: CREATE_RESERVATION_PUBLIC(localname), data })
}

// ── Group Order / Table Session — Public (no auth) ──────────────────────────
const PUBLIC_SESSION_LOOKUP = (tableId: number, localname: string) =>
    `/api/public/sessions/table/${tableId}?localname=${encodeURIComponent(localname)}`
const PUBLIC_SESSION_JOIN = "/api/public/sessions/join"
const PUBLIC_SESSION_STATE = (sessionId: string, clientSessionId: string) =>
    `/api/public/sessions/${sessionId}/state?clientSessionId=${encodeURIComponent(clientSessionId)}`
const PUBLIC_SESSION_READY = (sessionId: string) => `/api/public/sessions/${sessionId}/ready`
const PUBLIC_SESSION_NOT_READY = (sessionId: string) => `/api/public/sessions/${sessionId}/not-ready`
const PUBLIC_SESSION_SUBMIT = (sessionId: string) => `/api/public/sessions/${sessionId}/submit`

export const lookupTableSessionApi = async (tableId: number, localname: string) => {
    return clientApiCall<TableLookup>({ method: GET, fixed: true, url: PUBLIC_SESSION_LOOKUP(tableId, localname) })
}

export const joinTableSessionApi = async (body: { tableId: number; code: string; localname: string; clientSessionId: string }) => {
    return clientApiCall<JoinResponse | { error: string }>({ method: POST, fixed: true, url: PUBLIC_SESSION_JOIN, data: body })
}

export const getTableSessionStateApi = async (sessionId: string, clientSessionId: string) => {
    return clientApiCall<TableSessionState>({ method: GET, fixed: true, url: PUBLIC_SESSION_STATE(sessionId, clientSessionId) })
}

export const setReadyApi = async (sessionId: string, clientSessionId: string, draftOrder: AddComandOrder[]) => {
    return clientApiCall<TableSessionState>({ method: POST, fixed: true, url: PUBLIC_SESSION_READY(sessionId), data: { clientSessionId, draftOrder } })
}

export const setNotReadyApi = async (sessionId: string, clientSessionId: string) => {
    return clientApiCall<TableSessionState>({ method: POST, fixed: true, url: PUBLIC_SESSION_NOT_READY(sessionId), data: { clientSessionId } })
}

export const submitTableSessionApi = async (sessionId: string, clientSessionId: string) => {
    return clientApiCall<TableSessionState | { error: string }>({ method: POST, fixed: true, url: PUBLIC_SESSION_SUBMIT(sessionId), data: { clientSessionId } })
}

// ── Group Order / Table Session — Waiter (JWT) ──────────────────────────────
const WAITER_OPEN_SESSION = (tableId: number) => `/api/tables/${tableId}/session/open`
const WAITER_CLOSE_SESSION = (tableId: number) => `/api/tables/${tableId}/session/close`
const WAITER_UPDATE_SEATS = (tableId: number) => `/api/tables/${tableId}/session/seats`
const WAITER_FORCE_SUBMIT = (tableId: number) => `/api/tables/${tableId}/session/force-submit`
const WAITER_GET_SESSION = (tableId: number) => `/api/tables/${tableId}/session`

export const openTableSessionApi = async (tableId: number, seats: number) => {
    return apiCall<OpenTableSessionResponse>({ method: POST, fixed: true, url: WAITER_OPEN_SESSION(tableId), data: { seats } })
}

export const closeTableSessionApi = async (tableId: number) => {
    return apiCall<void>({ method: POST, fixed: true, url: WAITER_CLOSE_SESSION(tableId) })
}

export const updateTableSeatsApi = async (tableId: number, seats: number) => {
    return apiCall<WaiterSessionState>({ method: 'PATCH', fixed: true, url: WAITER_UPDATE_SEATS(tableId), data: { seats } })
}

export const forceSubmitTableSessionApi = async (tableId: number) => {
    return apiCall<WaiterSessionState>({ method: POST, fixed: true, url: WAITER_FORCE_SUBMIT(tableId) })
}

export const getWaiterTableSessionApi = async (tableId: number) => {
    return apiCall<WaiterSessionState>({ method: GET, fixed: true, url: WAITER_GET_SESSION(tableId) })
}

export const setAvailableCategoryApi = async (idCategory: number, value: boolean) => {
    return apiCall<Response<string>>({method: GET, fixed: true, url: SET_AVAILABLE_CATEGORY + "/" + idCategory + "/" + value})
}

export const setAvailableProductApi = async (idProduct: number, value: boolean) => {
    return apiCall<Response<string>>({method: GET, fixed: true, url: SET_AVAILABLE_PRODUCT + "/" + idProduct + "/" + value})
}

/** Esaurisce/ripristina una singola scelta di un gruppo di varianti (titolare e cameriere). */
export const setVariantAvailableApi = async (idProduct: number, groupId: string, choiceId: string, value: boolean) => {
    return apiCall<Response<ProductDto | string>>({
        method: GET, fixed: true,
        url: "/api/products/setVariantAvailable/" + idProduct + "/" + encodeURIComponent(groupId) + "/" + encodeURIComponent(choiceId) + "/" + value,
    })
}

export const setAvailableIngredientApi = async (idIngredient: number, value: boolean) => {
    return apiCall<Response<string>>({method: GET, fixed: true, url: SET_AVAILABLE_INGREDIENT + "/" + idIngredient + "/" + value})
}

export const setAddableIngredientApi = async (idIngredient: number, value: boolean) => {
    return apiCall<Response<string>>({method: GET, fixed: true, url: SET_ADDABLE_INGREDIENT + "/" + idIngredient + "/" + value})
}


export const getToken = (): string => {
    // Sessione di supporto ("Accedi come") attiva in questa scheda: usa il suo token
    return getImpersonationToken() || getCookie('rf_token') || ""
}

const _getKey = (): string => {
    return getCookie('rf_key') || ""
}

export const instance = axios.create({
    baseURL: process.env.REACT_APP_API_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    //withCredentials: true
});

instance.interceptors.request.use(config => {
    const token = getToken();
    if (token) {
        config.headers['Authorization'] = 'Bearer ' + token;
    }

    return config;
}, error => {
    return Promise.reject(error);
});

instance.interceptors.response.use(response => {
    // Tipizza la risposta come ApiResponse
    const apiResponse: ApiResponse = response.data;

    // Puoi aggiungere logica di validazione qui se necessario
    if (apiResponse.status >= 400) {
        throw new Error(apiResponse.message);
    }

    return {
        ...response,         // Conserva tutte le proprietà di AxiosResponse
        data: apiResponse    // Tipizza 'data' come ApiResponse<any>
    };
}, error => {
    if (isImpersonating()) {
        const status = error?.response?.status;
        if (status === 401) {
            // Token di supporto scaduto o revocato: torna alla console superadmin
            endImpersonation();
        } else if (status === 403) {
            const message = error?.response?.data?.message;
            // un modulo non incluso nel pacchetto non è un blocco della sessione di supporto
            if (message && error?.response?.data?.error !== 'MODULE_NOT_ACTIVE') {
                window.dispatchEvent(new CustomEvent(IMPERSONATION_FORBIDDEN_EVENT, { detail: message }));
            }
        }
    }
    return Promise.reject(error);
});


export const clientInstance = axios.create({
    baseURL: process.env.REACT_APP_API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

clientInstance.interceptors.request.use(config => {
    const key = _getKey()
    if(key && key.trim() !== "")
        config.headers['authorization'] = _getKey();
    return config;
}, error => {
    return Promise.reject(error);
});

clientInstance.interceptors.response.use(response => {
    //return response.data;
    const apiResponse: ApiResponse = response.data;
    if (apiResponse.status >= 400 && apiResponse.status !== 408 && apiResponse.status !== 406) {
        throw new Error(apiResponse.message);
    }

    return {
        ...response,         // Conserva tutte le proprietà di AxiosResponse
        data: apiResponse    // Tipizza 'data' come ApiResponse<any>
    };
}, error => {
    // Posso aggiungere un trattamento degli errori qui
    return Promise.reject(error);
});

// Sito protetto da password: header X-Site-Access sulle chiamate pubbliche e avviso sulle risposte SITE_LOCKED
installSiteAccess(instance);
installSiteAccess(clientInstance);

/** Sblocco del sito protetto: {token, expiresAt}. 401 = password sbagliata, 429 = troppi tentativi. */
export const unlockSiteApi = async (localname: string, password: string) =>
    clientApiCall<{ token: string; expiresAt: string }>({ method: POST, fixed: true, url: `/api/public/site-access/${encodeURIComponent(localname)}`, data: { password } })

/** Staff del locale o superadmin: token per vedere il proprio sito protetto senza digitare la password. */
export const previewSiteAccessApi = async (localname: string) =>
    apiCall<{ token: string; expiresAt: string }>({ method: POST, fixed: true, url: `/api/site-access/preview/${encodeURIComponent(localname)}` })

/** Titolare: password del proprio sito (mai restituita, solo se è impostata). */
export const getSitePasswordApi = async () =>
    apiCall<{ protected: boolean }>({ method: GET, fixed: true, url: "/api/site-access/password" })

export const setSitePasswordApi = async (password: string) =>
    apiCall<{ protected: boolean }>({ method: PUT, fixed: true, url: "/api/site-access/password", data: { password } })

export const clearSitePasswordApi = async () =>
    apiCall<{ protected: boolean }>({ method: DELETE, fixed: true, url: "/api/site-access/password" })
// ── Consegna a domicilio (dashboard + rider) — contratto: docs/DOMICILIO.md nel backend ──────────
const DELIVERY_SETTINGS = "/api/delivery/settings"
const DELIVERY_ORDERS = "/api/delivery/orders"
const DELIVERY_ROUTE_INFO = "/api/delivery/route-info"
const DELIVERY_ORDER_STAGE = (id: string) => `/api/delivery/orders/${encodeURIComponent(id)}/stage`
const GEO_SEARCH_PUBLIC = (localname: string, q: string) =>
    `/api/public/geo/search?localname=${encodeURIComponent(localname)}&q=${encodeURIComponent(q)}`
const GEO_REVERSE_PUBLIC = (localname: string, lat: number, lng: number) =>
    `/api/public/geo/reverse?localname=${encodeURIComponent(localname)}&lat=${lat}&lng=${lng}`

/** Alcuni endpoint rispondono col DTO "nudo", altri dentro { data }: si accettano entrambi. */
const unwrapDelivery = <T,>(res: ApiCallResult<any>, isPayload: (x: any) => boolean): ApiCallResult<T> => {
    const body = res.data
    if (body && !isPayload(body) && body.data !== undefined && isPayload(body.data)) return { ...res, data: body.data as T }
    return res as ApiCallResult<T>
}

export const getDeliverySettingsApi = async () =>
    unwrapDelivery<DeliverySettings>(
        await apiCall<any>({ method: GET, fixed: true, url: DELIVERY_SETTINGS }),
        x => typeof x?.enabled === 'boolean')

export const saveDeliverySettingsApi = async (settings: DeliverySettings) =>
    unwrapDelivery<DeliverySettings>(
        await apiCall<any>({ method: PUT, fixed: true, url: DELIVERY_SETTINGS, data: settings }),
        x => typeof x?.enabled === 'boolean')

/** Ricerca indirizzi (proxy Nominatim lato server): solo su pulsante/invio, mai a ogni tasto. */
export const geoSearchApi = async (localname: string, q: string) =>
    unwrapDelivery<GeoResult[]>(
        await apiCall<any>({ method: GET, fixed: true, url: GEO_SEARCH_PUBLIC(localname, q) }),
        x => Array.isArray(x))

export const geoReverseApi = async (localname: string, lat: number, lng: number) =>
    unwrapDelivery<GeoResult>(
        await apiCall<any>({ method: GET, fixed: true, url: GEO_REVERSE_PUBLIC(localname, lat, lng) }),
        x => typeof x?.label === 'string')

/** Consegne del giorno (rider, camerieri, titolare). Il server usa deliveryTime/customerName: si riportano ai campi della comanda. */
export const getDeliveryOrdersApi = async () => {
    const res = unwrapDelivery<any[]>(
        await apiCall<any>({ method: GET, fixed: true, url: DELIVERY_ORDERS }),
        x => Array.isArray(x))
    if (!Array.isArray(res.data)) return res as ApiCallResult<Comand[]>
    const data: Comand[] = res.data.map((c: any) => ({
        ...c,
        time: c.time ?? c.deliveryTime,
        name: c.name ?? c.customerName,
        updatedAt: c.updatedAt ?? c.delivery?.deliveredAt ?? c.delivery?.outForDeliveryAt ?? c.createdAt,
        orders: c.orders ?? [],
    }))
    return { ...res, data }
}

/** Risposta di GET /api/delivery/route-info (rider, camerieri, titolare). */
export interface DeliveryRouteInfo {
    enabled: boolean
    /** Impostazione "Calcolo del percorso per i rider" (predefinita spenta). */
    routePlanning: boolean
    originLat?: number | null
    originLng?: number | null
    originAddress?: string | null
}

/** Consegna attiva, calcolo del percorso e punto di partenza (niente zone né pagamenti). */
export const getDeliveryRouteInfoApi = async () =>
    unwrapDelivery<DeliveryRouteInfo>(
        await apiCall<any>({ method: GET, fixed: true, url: DELIVERY_ROUTE_INFO }),
        x => typeof x?.routePlanning === 'boolean')

export const setDeliveryStageApi = async (id: string, stage: Exclude<DeliveryStage, 'PREPARING'>, cashCollected?: boolean) =>
    apiCall<any>({
        method: POST, fixed: true, url: DELIVERY_ORDER_STAGE(id),
        data: cashCollected === undefined ? { stage } : { stage, cashCollected },
    })

// ── Consegna a domicilio (menu cliente, pubblico) — contratto: docs/DOMICILIO.md nel backend ─────
const DELIVERY_SETTINGS_PUBLIC = (localname: string) => `/api/public/delivery/${encodeURIComponent(localname)}`
const DELIVERY_SLOTS_PUBLIC = (localname: string, date: string) => `/api/public/delivery/${encodeURIComponent(localname)}/slots/${date}`
const SEND_DELIVERY_ORDER = (localname: string) => `/api/public/orders/delivery/${encodeURIComponent(localname)}`
const OTP_SEND_PUBLIC = "/api/public/otp/send"
const OTP_VERIFY_PUBLIC = "/api/public/otp/verify"

/** Impostazioni pubbliche della consegna del locale (zone, minimi, pagamento, OTP asporto). */
export const getPublicDeliverySettingsApi = async (localname: string) =>
    unwrapDelivery<import('../Client/delivery/deliveryUtils').PublicDeliveryInfo>(
        await clientApiCall<any>({ method: GET, fixed: true, url: DELIVERY_SETTINGS_PUBLIC(localname) }),
        x => typeof x?.enabled === 'boolean')

/** Fasce di consegna del giorno (capienza propria, stessa forma degli slot asporto). */
export const getPublicDeliverySlotsApi = async (localname: string, date: string) =>
    unwrapDelivery<Slot[]>(
        await clientApiCall<any>({ method: GET, fixed: true, url: DELIVERY_SLOTS_PUBLIC(localname, date) }),
        x => Array.isArray(x))

/** Ricerca indirizzi per il cliente (proxy Nominatim): solo su pulsante/invio. */
export const publicGeoSearchApi = async (localname: string, q: string) =>
    unwrapDelivery<GeoResult[]>(
        await clientApiCall<any>({ method: GET, fixed: true, url: GEO_SEARCH_PUBLIC(localname, q) }),
        x => Array.isArray(x))

export const publicGeoReverseApi = async (localname: string, lat: number, lng: number) =>
    unwrapDelivery<GeoResult>(
        await clientApiCall<any>({ method: GET, fixed: true, url: GEO_REVERSE_PUBLIC(localname, lat, lng) }),
        x => typeof x?.label === 'string')

/** 200 {sent:true}; 429 limite SMS. */
export const sendOtpApi = async (localname: string, phone: string) =>
    clientApiCall<{ sent: boolean }>({ method: POST, fixed: true, url: OTP_SEND_PUBLIC, data: { localname, phone } })

/** 200 {phoneToken, expiresAt}; 401 codice non valido. */
export const verifyOtpApi = async (localname: string, phone: string, code: string) =>
    unwrapDelivery<{ phoneToken: string; expiresAt: string }>(
        await clientApiCall<any>({ method: POST, fixed: true, url: OTP_VERIFY_PUBLIC, data: { localname, phone, code } }),
        x => typeof x?.phoneToken === 'string')

export const sendDeliveryOrderApi = async (localname: string, data: DeliveryOrderRequest) =>
    unwrapDelivery<DeliveryOrderResponse>(
        await clientApiCall<any>({ method: POST, fixed: true, url: SEND_DELIVERY_ORDER(localname), data }),
        x => typeof x?.id === 'string')

export interface DeliveryOrderRequest {
    customerName: string
    customerPhone: string
    /** solo con la verifica SMS attiva sul server (PublicDeliveryInfo.phoneVerification) */
    phoneToken?: string
    address: DeliveryAddress
    deliveryTime: string
    paymentChoice: DeliveryPaymentChoice
    orders: ReturnType<typeof import('./Utilities').cartToAddComandOrders>
}
