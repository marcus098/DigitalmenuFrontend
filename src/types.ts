import type { AllergenStatus } from './Utilities/Utilities';
import React from "react";
import {Comand, ComandCheckout, CheckoutRequest} from "./ComandType";
import {UserProfile} from "./Dashboard/Pages/ProfilePage";
import {Orders} from "./Dashboard/Pages/OrderPage";
import {Table} from "./Dashboard/Pages/TablesPage";

export interface ApiResponse<T = any>{
    status: number
    message: string
    reloadToken: boolean
    newToken?: string
    data: T
}

export interface NameType{
    id: number
    name: string
}

/** Esito dell'apertura di un tavolo: code = codice d'accesso cliente (4 caratteri) */
export interface BusyTableResult {
    result: 'SUCCESS' | 'ALREADY_OPEN' | 'ERROR'
    code?: string
}

export interface DataContextType{
    /** Lingua del menu cliente ('it' = originale) e lingue offerte dal locale */
    menuLang: string
    menuLanguages: { code: string, label: string }[]
    setMenuLang: (lang: string) => void
    data?: ListToExport
    /** Contatore degli eventi ordine ricevuti via SSE (dashboard): cambia a ogni aggiornamento realtime. */
    orderEventTick: number
    waiters?: boolean
    /** Vuoto finché il menu ha piatti senza allergeni: un filtro farebbe passare per sicuro un piatto senza dati */
    selectedAllergens: number[]
    allergenStatus: AllergenStatus
    setSelectedAllergens: React.Dispatch<React.SetStateAction<number[]>>
    categoriesMap: Map<number, CategoryDto>
    imagesList: ImageDto[]
    productsMap: Map<number, ProductDto>
    ingredientsMap: Map<number, IngredientDto>
    comands: Comand[]
    changeComandStatus: (idComand: string, status: 'PROGRESS' | 'COMPLETED' | 'DELETED' | 'PENDING') => Promise<boolean>
    /** Sostituisce una comanda in lista con quella restituita dal server (modifica righe) */
    replaceComand: (comand: Comand) => void
    /** Chiusura conto in cassa (sconto salvato + tessera). null = errore (già notificato). */
    checkoutComand: (idComand: string, req: CheckoutRequest) => Promise<CheckoutResult | string>
    /** Accetta un ordine "su richiesta" (AWAIT_APPROVAL → PENDING) */
    approveComand: (idComand: string) => Promise<boolean>
    /** Rifiuta un ordine "su richiesta" con motivo opzionale */
    rejectComand: (idComand: string, reason?: string) => Promise<boolean>
    tablesMap: Map<number, TableDto>
    styles?: StyleDto
    loading: boolean
    tagsMap: Map<number, NameType>
    allergensMap: Map<number, NameType>
    changeAvailableAddable: (entity: Entity, id: number, value: boolean, isAvailable: boolean) => Promise<boolean>
    addProduct: (addProduct: AddProduct, file?: File | null) => Promise<boolean>
    addIngredient: (addIngredient: AddIngredient) => Promise<boolean>
    addCategory: (addCategory: AddCategory, file?: File) => Promise<boolean>
    updateProduct: (updateProduct: UpdateProduct, file?: File) => Promise<boolean>
    updateCategory: (updateCategory: UpdateCategory, file?: File) => Promise<boolean>
    updateIngredient: (updateIngredient: UpdateIngredient) => Promise<boolean>
    deleteEntity: (id: number, entity: Entity) => Promise<boolean>
    changeOrderCategories: (ordered: IdWithOrder[]) => Promise<boolean>
    changeOrderProducts: (ordered: IdWithOrder[], categoryId: number) => Promise<boolean>
    mapRawOrderToOrder: (hasComands?: Comand[]) => Orders[]
    forceDeleteTable: (id: number) => Promise<boolean>
    deleteTable: (id: number) => Promise<string>
    freeTableContext: (id: number) => Promise<string>
    /** Rilegge i tavoli dal server (stato occupato/libero, coperti, codice) */
    refreshTables: () => Promise<void>
    setBusyTable: (id: number, seats: number) => Promise<BusyTableResult>
    updateStyle: (updateStyle: UpdateStyle, logoFile: File | null, heroFile: File | null, onError?: (message: string) => void) => Promise<boolean>
    getWaiters: () => Promise<WaiterDto[] | null>
    deleteWaiter: (id: number) => Promise<boolean>
    confirmWaiter: (id: number) => Promise<boolean>
    getWaiterInvitationUrl: () => Promise<string | null>
    addTableFunc: (addTable: AddTable) => Promise<boolean>
    updateTablesFunc: (updateTables: UpdateTables) => Promise<boolean>
    updateSingleTableFunc: (table: TableDto) => Promise<boolean>
}

export interface UpdateStyle {
    backgroundGradient: string
    cardBackground: string
    primary: string
    textBody: string
    textOnPrimary: string
    textTitle: string
    address: string
    phone: string
    facebookUrl: string
    instagramUrl: string
    heroImageUrl: string
    logoUrl: string
    restaurantName: string
    cardStyle: string
    showImages: boolean
    font: string
    description: string
    openingHours: string
    whatsapp: string
    tiktokUrl: string
    /** Ragione sociale e partita IVA mostrate nel piede del sito vetrina (vuote = non mostrate) */
    legalName?: string
    vatNumber?: string
    features?: string
    sectionMenuTitle?: string
    sectionBookingTitle?: string
    sectionWhyTitle?: string
    showWhyUs?: boolean
    showBooking?: boolean
    showTicker?: boolean
    landingTemplate?: string
    heroBgColor?: string
    heroOverlayOpacity?: number
    /** JSON del sito vetrina a sezioni. undefined = invariato, "" = torna al sito classico. */
    landingConfig?: string
    secondaryColor?: string
    secondaryTextColor?: string
}

export interface Entity{
    entity: "product" | "ingredient" | "table" | "category" | "style"
}

export interface Response<T>{
    data: T
    config: any
    headers: any
    request: any
    status: number
    statusText: string
}

export interface IdWithOrder{
    id: number
    order: number
}

export interface ListToExport{
    categoriesList?:  Map<number, CategoryDto>
    ingredientsList?: Map<number, IngredientDto>
    productsList?: Map<number, ProductDto>
    tablesList?:  Map<number, TableDto>
    imagesList?: ImageDto[]
    styleDto?: StyleDto
    comands?: Comand[]
}


export interface LoginContextType{
    loading: boolean
    user: User | null
    /** Restituisce il messaggio da mostrare se il server ha bloccato il tentativo (captcha / troppi tentativi). */
    _login: (email: string, password: string, recaptchaToken?: string) => Promise<string | null>
    /**
     * Applica una risposta identica a quella di POST /api/login (es. scambio del codice di Account Axiom):
     * cookie, utente e navigazione per ruolo. `from` = pagina richiesta, usata solo se è nell'area dell'utente.
     * true = sessione aperta o pagina dedicata aperta, false = accesso non riuscito.
     */
    loginWithAuthResponse: (data: LoginResponse | null | undefined, options?: { from?: string | null, replace?: boolean }) => boolean
    /** Chiude la sessione (anche quella di Account Axiom se l'accesso è avvenuto così) e torna al login. */
    logout: () => void
    changePasswordFunc: (oldPassword: string, newPassword: string) => Promise<boolean>
    updateProfileFunc: (userProfile: UserProfile) => Promise<boolean>
    transparentLoading: boolean
    errorType: 'credenziali' | 'connection' | 'billing' | null
    checkVariable: (value: number) => boolean
    /** true se l'utente loggato è un superadmin di piattaforma (controlsVariable % IS_SUPERADMIN). */
    isSuperadmin: boolean
    /** Info sulla sessione di supporto ("Accedi come") attiva in questa scheda, altrimenti null. */
    impersonation: import('./Utilities/impersonation').ImpersonationInfo | null
    /** Termina la sessione di supporto e torna alla console superadmin. */
    exitImpersonation: () => void
}

export interface UtilitiesContextType{
    setSearch: React.Dispatch<React.SetStateAction<string>>;
    goBack: () => void
    localname?: string
    loading: boolean
    transparentLoading: boolean
    setTransparentLoading: React.Dispatch<React.SetStateAction<boolean>>
    setLoading: React.Dispatch<React.SetStateAction<boolean>>
    search: string
    screen: ScreenType
}

export interface CategoryDto{
    id: number
    name: string
    description?: string
    image?: string
    available: boolean
    products: LongInteger[]
    progressiveNumber: number
}

export interface IngredientDto{
    id: number
    name: string
    price: number
    available: boolean
    addable: boolean
    frozen: boolean
    allergens: number[]
}

export interface ProductDto{
    id: number
    name: string
    description?: string
    options: OptionInProduct[]
    image?: string
    idCategory: number
    tags: number[]
    /** Allergeni dichiarati direttamente sul prodotto (id 1..14); gli effettivi includono quelli degli ingredienti */
    allergens: number[]
    /** "Può contenere tracce di" (id 1..14) */
    traces?: number[]
    ingredients: number[]
    available: boolean
    /** Posizione nella categoria: stesso nome del server (ProductDto) e dell'app */
    position_progressive: number
    /** Gruppi di varianti oltre al formato (vedi docs/VARIANTI_PRODOTTO.md nel backend) */
    variantGroups?: VariantGroup[]
}

/** Gruppo di varianti a scelta singola (es. "Impasto": Classico / Senza glutine). */
export interface VariantGroup{
    id: string
    name: string
    choices: VariantChoice[]
}

export interface VariantChoice{
    id: string
    name: string
    /** Supplemento in euro rispetto al prezzo del formato (può essere 0 o negativo) */
    priceDelta: number
    isDefault: boolean
    available: boolean
    /** Allergeni (id 1..14) che la scelta toglie: finiscono nelle tracce salvo certifiedFree */
    removesAllergens: number[]
    addsAllergens: number[]
    /** Il locale garantisce l'assenza (es. senza glutine certificato < 20 ppm): l'allergene tolto non va nelle tracce */
    certifiedFree: boolean
    /** Etichette dietetiche mostrate al cliente, es. "senza-lattosio" */
    dietaryTags: string[]
    /** Stampata in evidenza sulla comanda (es. "⚠ SENZA GLUTINE") */
    highlight: boolean
}

/** Scelta fatta dal cliente/cameriere per un gruppo, come salvata nella comanda. */
export interface SelectedVariant{
    groupId: string
    groupName: string
    choiceId: string
    choiceName: string
    priceDelta: number
    highlight: boolean
}

export interface OptionInProduct{
    name: string
    price: number
    isDefault: boolean
}

export interface ProductToOrder{
    idProduct: number
    productName: string
    idCategory: number
    categoryName: string
    productOption: OptionInProduct
    quantity: number
    ingredientsMinus: IngredientOrder[]
    ingredientsPlus: IngredientOrderPlus[]
    note: string
    selectedVariants?: SelectedVariant[]
}

export interface AddProductToOrder{
    idProduct: number
    productOption: string
    /** Una scelta per gruppo; i gruppi omessi prendono la scelta predefinita */
    variants?: { groupId: string; choiceId: string }[]
    quantity: number
    ingredientsMinus: number[]
    ingredientsPlus: number[]
    note: string
}

export interface IngredientOrder {
    id: number
    name: string
}

export interface AddComandOrder {
    products: AddProductToOrder[]
}

export interface AddComandWaiter {
    orders: AddComandOrder[]
    idTable?: number
    name?: string
    address?: string
    phone?: string
    time?: string
    seats?: number
    comandWaiterType: "HOME" | "TABLE" | "TAKE_AWAY"
    type?: string
}

export interface IngredientOrderPlus {
    id: number
    name: string
    price: number
}

export interface FeatureCard {
    icon: string;
    title: string;
    sub: string;
}

export interface StyleDto{
    backgroundGradient: string[],
    cardBackground: string,
    primary: string,
    textBody: string,
    textOnPrimary: string,
    textTitle: string,
    address: string,
    phone: string,
    facebookUrl: string,
    instagramUrl: string,
    heroImageUrl: string,
    logoUrl: string,
    restaurantName: string,
    cardStyle: "soft" | "rounded" | "sharp",
    showImages: boolean,
    font: string,
    description?: string,
    openingHours?: string,
    whatsapp?: string,
    tiktokUrl?: string,
    legalName?: string,
    vatNumber?: string,
    sessionUpdating?: string,
    changeType?: string,
    features?: FeatureCard[],
    sectionMenuTitle?: string,
    sectionBookingTitle?: string,
    sectionWhyTitle?: string,
    showWhyUs?: boolean,
    showBooking?: boolean,
    showTicker?: boolean,
    /** Chiave del template (vedi Client/menuTemplates.ts). Stringa libera: valori vecchi o sconosciuti ricadono su 'default'. */
    landingTemplate?: string,
    /** Colore di sfondo della hero (#RRGGBB). Assente = default del template. */
    heroBgColor?: string,
    /** Opacità overlay hero 0..1. Assente = default del template. */
    heroOverlayOpacity?: number,
    secondaryColor?: string,
    secondaryTextColor?: string,
    /**
     * Sito vetrina a sezioni (vedi Client/landing/landingConfig.ts). Arriva dal backend già come oggetto;
     * null/assente = sito classico costruito dai campi qui sopra.
     */
    landingConfig?: import('./Client/landing/landingConfig').LandingConfig | null,
}

export interface ImageDto{
    path: string
}

export interface TableDto{
    id: number
    name: string
    seats: number
    busy: boolean
    code?: string
    x: number
    y: number
    w: number
    h: number
    location: string
}

export type NotificationType = 'info' | 'warning' | 'error' | 'success';

export interface Notification {
    type: NotificationType;
    message: string;
}

export interface NotificationContextType {
    notifications: Notification[];
    addNotification: (type: NotificationType, message: string) => void;
    removeNotification: (index: number) => void;
}

export interface CustomTextBoxProps {
    value: string
    onChange: (value: string) => void
    extraCss?: string
}

export interface User {
    name: string
    localname: string
    idAgency: number
    email: string
    phone?: string
    address?: string
    controlsVariable: number
}

export interface LoginResponse {
    status: number
    time?: number
    localname: string
    accessToken?: string
    name: string
    surname: string
    email?: string
    isNew: boolean
    idAgency: number
    controlsVariable: number
    /** Solo per token di impersonazione: email del superadmin che sta operando. */
    impersonatedBy?: string | null
}

export interface ScreenType {
    screen: "MOBILE" | "DESKTOP" | "TABLET"
}

export interface AddCategory {
    name: string
    description: string
    products: LongInteger[]
    available: boolean
    image: string
}


export interface UpdateCategory {
    id: number
    name: string
    description: string
    products: LongInteger[]
    available: boolean
    image: string
}


export interface LongInteger {
    longValue: number
    intValue: number
}

export interface AddIngredient {
    type?: string
    name: string
    available: boolean
    addable: boolean
    frozen: boolean
    price: number
    allergens: number[]
}

export interface AddTable {
    name: string
    type?: string
    location?: string
    x: number
    y: number
    w: number
    h: number
}

export interface UpdateIngredient {
    type?: string
    id: number
    name: string
    available: boolean
    addable: boolean
    frozen: boolean
    price: number
    allergens: number[]
}

export interface AddProduct {
    name: string
    description: string
    options: OptionInProduct[]
    image: string
    idCategory: number
    tags: number[]
    allergens: number[]
    /** "Può contenere tracce di" (id 1..14) */
    traces?: number[]
    ingredients: number[]
    available: boolean
}

export interface UpdateProduct {
    id: number
    name: string
    description: string
    options: OptionInProduct[]
    image: string
    idCategory: number
    tags: number[]
    allergens: number[]
    /** "Può contenere tracce di" (id 1..14) */
    traces?: number[]
    ingredients: number[]
    available: boolean
    positionProgressive: number
}

export interface CommandDto {
    id: string
    createdAt: string
    updatedAt: string
    orders: Order[]
    status: "AWAIT" | "PENDING" | "PROGRESS" | "COMPLETED" | "DELETED" | "AWAIT_PAYMENT" | "AWAIT_APPROVAL"
}

export interface CommandFromHomeDto extends CommandDto {
    userName: string
    userSurname: string
    userAddress: string
    dateDelivery: string
    userPhoneNumber: string
}

export interface CommandFromTableDto extends CommandDto {
    idTable: number
    userKey: string
}

export interface CommandFromTakeAwayDto extends CommandDto {
    userName: string
    userSurname: string
    userAddress: string
    dateDelivery: string
    userPhoneNumber: string
}

export interface CommandFromWaiterDto extends CommandDto {
    idTable: number
    idWaiter: number
}

export interface WaiterDto {
    id: number
    name: string
    surname: string
    email: string
    phone: string
    /** ROLE_WAITER | ROLE_DELIVERY (rider) */
    role?: string
    /** false = in attesa di approvazione del titolare */
    confirmed?: boolean
    sessionUpdating?: string
    changeType?: string
}

export interface Order {
    id: string
    createdAt: string
    updatedAt: string
    comandId: string
    userId: string
    products: ProductToOrder[]
}

export interface ProductCard {
    id: number
    optionName: string
    ingredientsPlus: number[]
    ingredientsMinus: number[]
    quantity: number
    price: number
    note: string
}


export type CardType = 'stamps' | 'points';

export interface LoyaltyCard {
    id: string;
    qrCodeValue: string;
    type: CardType;
    createdAt: string;

    stampsProgress?: number;
    stampsTotal?: number;

    points?: number;
}

/** Regole tessere del locale; null = non impostato (vale il valore storico della tessera). */
export type LoyaltyProgramType = 'POINTS' | 'VISITS'
export type LoyaltyExpiryPolicy = 'NONE' | 'YEARLY' | 'INACTIVITY'

export interface LoyaltySettings {
    eurosPerPoint: number | null
    pointValue: number | null
    /** Visite (timbri) necessarie per il premio */
    stampsForPrize: number | null
    stampsPrize: string | null
    /** Tipo di tessera emessa dal locale; null = si sceglie a ogni emissione */
    programType: LoyaltyProgramType | null
    expiryPolicy: LoyaltyExpiryPolicy | null
    expiryMonth: number | null
    expiryDay: number | null
    inactivityMonths: number | null
    /** Tessere a visite: spesa minima (€) perché il conto valga come visita */
    minSpendForVisit: number | null
    oneVisitPerDay: boolean | null
}

export type CardMovementType = 'EARN' | 'ADD' | 'CLAIM' | 'RESET' | 'EXPIRE'

export interface CardMovement {
    type: CardMovementType
    delta: number
    balanceAfter: number | null
    amountCents: number | null
    comandId: string | null
    note: string | null
    createdAt: string | null
}

export interface CheckoutResult {
    checkout: ComandCheckout
    card: CardDto | null
}

/** GET /api/orders/checkout-history: un conto chiuso in cassa. */
export interface CheckoutEntry {
    comandId: string
    idTable?: number | null
    name?: string | null
    type?: string | null
    subtotalCents: number
    discountCents: number
    totalCents: number
    paymentMethod: 'CASH' | 'CARD' | 'OTHER' | 'UNSPECIFIED'
    /** Già pagato online: compare anche tra i pagamenti, non va sommato due volte */
    paidOnline: boolean
    closedAt: string
}

export interface CheckoutDaySummary {
    date: string
    totalCents: number
    discountCents: number
    count: number
}

/** GET /api/orders/top-products: più venduti tra le comande servite del periodo, per quantità decrescente. */
export interface TopProductDto {
    idProduct: number
    name: string | null
    categoryName: string | null
    quantity: number
    revenueCents: number
}

// ── AxiomAI (riepiloghi e testi generati da Ollama sul backend) ─────────────
export type AiInsightKind = 'DAILY' | 'WEEKLY' | 'MENU_TIPS'
export type AiInsightStatus = 'READY' | 'PENDING' | 'FAILED' | 'NO_DATA'
/** Tipo usato nell'URL di refresh */
export type AiInsightRefreshKind = 'daily' | 'weekly' | 'menu-tips'

/** Numero chiave già formattato in italiano dal backend (mai inventato dall'AI) */
export interface AiHighlight {
    label: string
    value: string
    trend: 'up' | 'down' | 'flat' | null
    detail: string | null
}

export interface AiInsight {
    kind: AiInsightKind
    /** yyyy-MM-dd */
    periodFrom: string
    /** yyyy-MM-dd */
    periodTo: string
    status: AiInsightStatus
    /** false: testo deterministico scritto dal backend (AI spenta o non raggiungibile) */
    aiGenerated: boolean
    /** Paragrafi separati da 
, punti elenco con "- " a inizio riga */
    text: string | null
    highlights: AiHighlight[]
    generatedAt: string | null
}

export interface AiInsightsResponse {
    aiEnabled: boolean
    daily: AiInsight | null
    weekly: AiInsight | null
    menuTips: AiInsight | null
}

export type AiDescriptionTone = 'classico' | 'elegante' | 'semplice'

export type AiLandingTextKind = 'hero' | 'about' | 'announcement'
export type AiLandingTone = 'classico' | 'elegante' | 'semplice' | 'giovane'

export interface AiLandingTextRequest {
    kind: AiLandingTextKind
    venueName: string
    notes?: string
    tone?: AiLandingTone
}

export interface AiLandingTextResponse {
    title: string
    text: string
}

export interface AiProductDescriptionRequest {
    name: string
    categoryName?: string
    ingredients?: string[]
    allergens?: string[]
    notes?: string
    tone?: AiDescriptionTone
}

export interface CardDto{
    id: number
    code: string
    typePoints: boolean
    actualValue: number
    scope: number
    priceForPoint: number
    qrCodeUrl: string
    createdAt: string
    holderName?: string | null
    holderContact?: string | null
    note?: string | null
    /** Conti chiusi con la tessera collegata */
    visitsCount?: number
    totalSpentCents?: number
    lastVisitAt?: string | null
    /** Quando verrà azzerato il saldo attuale (regole del locale); null = non scade */
    expiresAt?: string | null
}

/** Saldo della tessera visibile al cliente (pagina /cardStatus) */
export interface PublicCardStatus {
    code: string
    typePoints: boolean
    actualValue: number
    scope: number
    priceForPoint: number
    createdAt: string
    expiresAt: string | null
    prize: string | null
    localName: string | null
}

export interface AddCard {
    typePoints: boolean
    scope: number
    priceForPoint: number
    holderName?: string
    holderContact?: string
    note?: string
}

export interface FileDto {
    id: number
    parentFolder: number
    fileName: string
    fileType: string
    createdAt: string
    fileSize: string
}

export interface FolderDto {
    id: number
    name: string
    url: string
}

export interface UpdateTables{
    id: number
    name: string
    tables: UpdateTableRow[]
}

export interface UpdateTableRow{
    x: number
    y: number
    w: number
    h: number
    id: number
}

export interface SignupWaiter {
    idAgency: number
    firstName: string
    lastName: string
    email: string
    password: string
    phone?: string
    code: string
    /** Invito rider (?ruolo=rider): il server crea l'utente con ROLE_DELIVERY. Assente = cameriere. */
    role?: 'ROLE_WAITER' | 'ROLE_DELIVERY'
}

export type PaymentStatus = 'PENDING' | 'AUTHORIZED' | 'COMPLETED' | 'FAILED' | 'CANCELED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'

export interface PaymentDto {
    id: number
    idAgency: number
    idTable?: number
    comandId?: string
    amountCents: number
    currency: string
    stripePaymentIntentId?: string
    /** Totale rimborsato (centesimi) */
    refundedCents?: number
    status: PaymentStatus | string
    /** Provider del pagamento (account Stripe o SumUp del locale) */
    provider?: 'STRIPE' | 'SUMUP'
    /** SumUp (nessuna pre-autorizzazione): importo già addebitato anche se AUTHORIZED */
    capturedUpfront?: boolean | null
    /** Ordine "su richiesta": incassato all'approvazione */
    approvalRequired?: boolean | null
    /** Ordine annullato: il server sta rimborsando (true finché il rimborso non è riuscito) */
    refundRequested?: boolean | null
    /** Tentativi di rimborso finiti: va rimborsato a mano */
    refundFailed?: boolean | null
    createdAt: string
    updatedAt: string
}

export type PaymentProvider = 'NONE' | 'STRIPE' | 'SUMUP'

export type StripeWebhookStatus = 'AUTO' | 'MANUAL' | 'MISSING'

/** Stato della configurazione Stripe del locale (chiavi proprie, cifrate lato server) */
export interface StripeProviderStatus {
    configured: boolean
    publishableKey: string | null
    /** Ultime 4 cifre della secret/restricted key salvata (write-only) */
    secretKeyLast4: string | null
    livemode: boolean | null
    accountId: string | null
    accountName: string | null
    webhookStatus: StripeWebhookStatus | null
    /** URL da registrare come endpoint webhook se la creazione automatica non è possibile */
    webhookUrl: string
    lastError: string | null
    verifiedAt: string | null
}

/** Stato della configurazione SumUp del locale */
export interface SumUpProviderStatus {
    configured: boolean
    merchantCode: string | null
    apiKeyLast4: string | null
    lastError: string | null
    verifiedAt: string | null
}

/** GET /api/payments/provider (e risposta di tutte le PUT/DELETE su /api/payments/provider/...) */
export interface ProviderSettings {
    activeProvider: PaymentProvider
    enabled: boolean
    /** false = APP_SECRETS_ENCRYPTION_KEY non configurata sul server: impossibile salvare chiavi */
    encryptionAvailable: boolean
    prepaymentTakeaway: boolean
    prepaymentTable: boolean
    stripe: StripeProviderStatus
    sumup: SumUpProviderStatus
}

/** GET /api/public/payments/config/{localname} */
export interface PublicPaymentsConfig {
    enabled: boolean
    provider?: PaymentProvider
    /** Publishable key Stripe del locale (solo se provider = STRIPE) */
    stripePublishableKey?: string | null
    /** Pagamento anticipato obbligatorio per l'asporto */
    prepaymentTakeaway?: boolean
    /** Pagamento anticipato obbligatorio al tavolo */
    prepaymentTable?: boolean
}

/** GET/PUT /api/payments/settings */
export interface PrepaymentSettings {
    prepaymentTakeaway: boolean
    prepaymentTable: boolean
    /** Pagamenti online attivi (sola lettura) */
    paymentsEnabled?: boolean
}

/** Risposta creazione ordine pubblico (tavolo / asporto) */
export interface CreatedOrderResponse {
    id: string
    status: string
    /** true = prepagamento obbligatorio: andare subito al pagamento */
    paymentRequired: boolean
}

export interface StripePaymentIntentResponse {
    provider: 'STRIPE'
    clientSecret: string
    paymentIntentId: string
    /** Importo calcolato lato server (centesimi) */
    amountCents: number
    /** Solo autorizzazione: l'addebito avviene se il locale accetta l'ordine */
    manualCapture: boolean
    /** Publishable key del locale con cui inizializzare Stripe.js */
    publishableKey: string
}

export interface SumUpCheckoutResponse {
    provider: 'SUMUP'
    checkoutId: string
    /** Se presente: redirect alla pagina di pagamento ospitata da SumUp; altrimenti Card Widget */
    hostedCheckoutUrl: string | null
    amountCents: number
    /** SumUp addebita sempre subito (rimborso automatico se l'ordine viene rifiutato) */
    manualCapture: false
    /** Ordine su richiesta: dopo il pagamento serve la conferma del locale */
    approvalRequired: boolean
}

/** POST /api/public/payments/intent/{localname} */
export type PaymentIntentResponse = StripePaymentIntentResponse | SumUpCheckoutResponse

/** POST /api/public/payments/sumup/{localname}/sync/{checkoutId} */
export interface SumUpSyncResponse {
    status: 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED'
    comandId: string
}

export interface ReservationDto {
    id: number
    idAgency: number
    customerName: string
    customerPhone: string
    customerEmail?: string
    partySize: number
    reservationDate: string
    reservationTime: string
    specialRequests?: string
    /** PENDING | CONFIRMED | ARRIVED | CANCELLED | NO_SHOW */
    status: string
    /** PUBLIC (modulo cliente) | STAFF (telefonata/walk-in); null = PUBLIC */
    source?: string | null
    createdAt: string
    updatedAt: string
}

/** POST /api/reservations e PUT /api/reservations/{id} (staff) */
export interface StaffReservationRequest {
    customerName: string
    customerPhone?: string
    customerEmail?: string
    partySize: number
    reservationDate: string   // yyyy-MM-dd
    reservationTime: string   // HH:mm
    specialRequests?: string
    notifyCustomer?: boolean
    /** solo in creazione: PENDING | CONFIRMED (default) | ARRIVED */
    status?: string
}

export interface EslConfigDto {
    id: number
    tableId: number
    idAgency: number
    eslTagMac: string | null
    eslApUrl: string | null
}

// ── Group Order / Table Session ──────────────────────────────────────────────
export interface SessionClientLite {
    clientSessionId: string
    label: string
    ready: boolean
    isYou: boolean
    draftItemsCount: number
}

export type TableSessionStatus = "OPEN" | "SUBMITTED" | "CLOSED"

export interface TableSessionComandLite {
    clientSessionId: string
    comandId: string
    status: string
}

export interface TableSessionState {
    sessionId: string
    tableId: number
    tableName: string
    seats: number
    status: TableSessionStatus
    submittable: boolean
    clients: SessionClientLite[]
    comands: TableSessionComandLite[]
}

export interface TableLookup {
    tableId: number
    busy: boolean
    tableName: string
    seats?: number
    joinable?: boolean
    connectedCount?: number
    sessionId?: string
}

export interface JoinResponse {
    sessionId: string
    tableId: number
    seats: number
    status: "OPEN"
    you: SessionClientLite
    clients: SessionClientLite[]
}

export interface WaiterSessionClient {
    clientSessionId: string
    label: string
    ready: boolean
    draftOrder: AddComandOrder[]
}

export interface WaiterSessionState {
    sessionId: string
    tableId: number
    seats: number
    accessCode: string
    status: string
    clients: WaiterSessionClient[]
    comands: { clientSessionId: string; comandId: string }[]
}

export interface OpenTableSessionResponse {
    sessionId: string
    accessCode: string
    seats: number
    tableId: number
}

export const IS_ADMIN = 2;
export const IS_WAITER = 3;
export const IS_TRIAL= 5;
export const IS_EMAIL_CONFIRMED = 7;
export const IS_WAITER_CONFIRMED = 11;
export const IS_SUPERADMIN = 13;
/** Rider (ROLE_DELIVERY): vede solo la vista Consegne. */
export const IS_DELIVERY = 17;
