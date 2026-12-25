// types/ComandDashboard.ts

/** AWAIT_PAYMENT: in attesa del prepagamento (mai mostrata in dashboard). AWAIT_APPROVAL: asporto su richiesta da approvare. */
export type ComandStatus = 'PROGRESS' | 'COMPLETED' | 'DELETED' | 'AWAIT' | 'PENDING' | 'AWAIT_PAYMENT' | 'AWAIT_APPROVAL';

export interface Ingredient {
    id: number;
    name: string;
    price?: number;
}

export interface ProductOption {
    name: string;
    price: number;
    isDefault: boolean;
}

export interface SelectedVariant {
    groupId: string;
    groupName: string;
    choiceId: string;
    choiceName: string;
    priceDelta: number;
    highlight: boolean;
}

export interface Product {
    idProduct: number;
    productName: string;
    idCategory: number;
    categoryName: string;
    productOption: ProductOption;
    quantity: number;
    ingredientsMinus: Ingredient[];
    ingredientsPlus: Ingredient[];
    note: string;
    /** Varianti scelte (impasto, mozzarella, ...), salvate dal server con nome e supplemento */
    selectedVariants?: SelectedVariant[];
    /** Prezzo unitario (opzione + varianti + extra) in centesimi, calcolato dal server all'ordine */
    unitPriceCents?: number | null;
}

export interface Order {
    id: string;
    userId: string;
    products: Product[];
    status: ComandStatus;
}

export interface Comand {
    id: string | null;
    createdAt: string;
    updatedAt: string;
    orders: Order[];
    status: ComandStatus;
    idTable?: number
    name?: string
    idWaiter?: number
    time?: string
    phone?: string
    address?: string
    comandWaiterType?: string
    type?: string
    /** Pagata online (Stripe o SumUp) */
    paid?: boolean
    paidAt?: string
    paymentIntentId?: string
    /** Ordine su richiesta (riserva slot): serve l'approvazione del locale */
    approvalRequired?: boolean
    /** Scadenza approvazione (AWAIT_APPROVAL), ISO */
    approvalDeadline?: string
    /** Motivo rifiuto/annullamento */
    rejectReason?: string
    /** Importo autorizzato (capture manuale) non ancora addebitato */
    paymentAuthorized?: boolean
    /** Autorizzazione annullata dopo il rifiuto: nessun addebito */
    authorizationCanceled?: boolean
    /** Rimborsato integralmente */
    refunded?: boolean
    /** Ordine incassato e annullato: il server sta rimborsando il cliente (true finché il rimborso non è riuscito) */
    refundRequested?: boolean
    /** Tentativi di rimborso finiti: va rimborsato a mano */
    refundFailed?: boolean
    /** Chiusura del conto in cassa (importo incassato e sconto) */
    checkout?: ComandCheckout
    /** Solo vista pubblica: totale calcolato dal server (centesimi) */
    totalCents?: number
    /** Operatore dello staff che ha inserito la comanda (impostato dal server); assente per gli ordini dei clienti */
    takenBy?: { id: number, name: string } | null
    /** Versione della comanda: cresce a ogni modifica delle righe (0 per le comande vecchie) */
    version?: number
    /** Storico (dal più vecchio, max 100): creazione, modifiche, cambi di stato, chiusura del conto */
    history?: ComandHistoryEntry[]
}

export type ComandHistoryAction = 'CREATED' | 'EDITED' | 'STATUS' | 'CHECKOUT'
export type ComandItemChangeType = 'ADDED' | 'REMOVED' | 'QTY_CHANGED' | 'VARIANT_CHANGED' | 'NOTE_CHANGED'

/** Differenza di una riga tra prima e dopo una modifica. */
export interface ComandItemChange {
    type: ComandItemChangeType
    idProduct?: number
    productName?: string
    idCategory?: number
    categoryName?: string
    oldQty?: number | null
    newQty?: number | null
    /** Formato + varianti in forma leggibile (es. "Normale, Integrale") */
    oldDescription?: string | null
    newDescription?: string | null
    oldNote?: string | null
    newNote?: string | null
}

/** Voce dello storico. by: staff {id,name}; cliente {id:null,name:"Cliente"}; sistema {id:null,name:"Sistema"}. */
export interface ComandHistoryEntry {
    at: string
    by?: { id: number | null, name: string } | null
    action: ComandHistoryAction
    /** Solo STATUS: stato precedente e nuovo */
    from?: ComandStatus | string | null
    to?: ComandStatus | string | null
    changes?: ComandItemChange[] | null
}


/** Chiusura del conto in cassa: quanto è stato incassato davvero. */
export interface ComandCheckout {
    subtotalCents: number
    discountCents: number
    totalCents: number
    discountMode: 'PCT' | 'FINAL'
    discountPct?: number
    cardDiscountCents: number
    cardId?: number
    pointsUsed: number
    pointsEarned: number
    stampRedeemed: boolean
    loyaltyError: boolean
    /** Perché non è stato accreditato nulla (es. visita già conteggiata oggi) */
    loyaltyNote?: string | null
    paidOnline: boolean
    paymentMethod?: PaymentMethod
    closedAt: string
    closedBy?: number
}

export interface CheckoutRequest {
    subtotalCents: number
    totalCents: number
    discountMode: 'PCT' | 'FINAL'
    discountPct?: number
    cardDiscountCents: number
    cardId?: number
    pointsToUse: number
    redeemStamps: boolean
    earn: boolean
    /** Opzionale, solo per lo storico: assente = non specificato */
    paymentMethod?: PaymentMethod
}

export type PaymentMethod = 'CASH' | 'CARD' | 'OTHER' | 'UNSPECIFIED'
