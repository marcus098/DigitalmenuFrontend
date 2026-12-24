import { LoginResponse } from "../types";

import type { AppModule, PlanCode } from '../Utilities/entitlements';

export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'CANCELLED';
export type AgencyPaymentProvider = 'NONE' | 'STRIPE' | 'SUMUP';
export type AuditAction =
    | 'IMPERSONATE_START'
    | 'IMPERSONATE_REQUEST'
    | 'SUBSCRIPTION_UPDATE'
    | 'NOTE_ADD'
    | 'NOTE_DELETE';

export interface SuperadminStats {
    agencies: number;
    active: number;
    trial: number;
    suspended: number;
    cancelled: number;
    blocked: number;
    /** Locali con il Base da incassare; assente = server che non lo manda ancora. */
    baseDue?: number;
    ordersToday: number;
    ordersLast30Days: number;
}

export interface AgencySummary {
    id: number;
    name: string;
    localname: string;
    adminEmail: string | null;
    adminName: string | null;
    phone: string | null;
    createdAt: string | null;
    activeFrom: string | null; // YYYY-MM-DD
    subscriptionNumber: string | null;
    plan: string | null;
    /** Pacchetto assegnato; null = locale nato prima dei pacchetti (tutto attivo). */
    planCode: PlanCode | null;
    /** Moduli scelti per il pacchetto su misura. */
    planModules: AppModule[];
    /** Pacchetto e moduli in vigore adesso, dopo prova e scadenze. */
    effectivePlan: PlanCode;
    effectiveModules: AppModule[];
    subscriptionStatus: SubscriptionStatus;
    trial: boolean;
    trialEndAt: string | null;
    billingEndAt: string | null;
    /** Fino a quando il Base è gratis (data assegnata, anche passata); undefined = server che non la manda ancora. */
    baseFreeUntil?: string | null;
    /** Base da pagare (mesi gratuiti finiti, o Base scaduto): locale da contattare. */
    baseDue?: boolean;
    blocked: boolean;
    paymentProvider: AgencyPaymentProvider;
    tablesCount: number;
    waitersCount: number;
    lastOrderAt: string | null;
    ordersLast30Days: number;
    notesCount: number;
    deleted: boolean;
}

export interface AgencyNote {
    id: number;
    text: string;
    authorName: string | null;
    authorEmail: string | null;
    createdAt: string;
    pinned: boolean;
}

export interface AuditEntry {
    id: number;
    superadminEmail: string;
    idAgency: number | null;
    agencyName: string | null;
    action: AuditAction;
    detail: string | null;
    ip: string | null;
    createdAt: string;
}

export interface AgencyUser {
    id: number;
    username: string;
    email: string;
    role: string;
    name: string | null;
    surname: string | null;
    confirmed: boolean;
    deleted: boolean;
}

export interface AgencyDetail {
    summary: AgencySummary;
    notes: AgencyNote[];
    audit: AuditEntry[];
    users: AgencyUser[];
}

export interface SubscriptionUpdate {
    activeFrom: string | null;
    subscriptionNumber: string | null;
    plan: string | null;
    planCode: PlanCode | null;
    planModules: AppModule[];
    subscriptionStatus: SubscriptionStatus;
    trial: boolean;
    trialEndAt: string | null;
    billingEndAt: string | null;
    baseFreeUntil?: string | null;
}

export interface ImpersonateResponse {
    token: string;
    expiresAt: string;
    agency: { id: number; name: string; localname: string };
    auth: LoginResponse;
}
