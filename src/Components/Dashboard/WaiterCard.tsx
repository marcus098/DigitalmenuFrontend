// src/Components/WaiterCard.tsx
import React from 'react';
import { FaCheck, FaEdit, FaTrashAlt } from 'react-icons/fa';
import { UserIcon } from '@heroicons/react/24/solid';
import { useT } from '../../uiLang';

export interface Waiter{
    id: number
    name: string
    email: string
    /** ROLE_WAITER | ROLE_DELIVERY (rider), se il server lo restituisce */
    role?: string
    /** false = registrato ma in attesa di approvazione: non può ancora accedere */
    confirmed?: boolean
}

interface WaiterCardProps {
    waiter: Waiter;
    onEdit: (waiter: Waiter) => void;
    onDelete: (waiter: Waiter) => void;
    onApprove: (waiter: Waiter) => void;
}

const WaiterCard: React.FC<WaiterCardProps> = ({ waiter, onEdit, onDelete, onApprove }) => {
    const t = useT();
    const pending = waiter.confirmed === false;
    return (
        <div className="bg-white p-5 rounded-xl shadow-lg flex items-center justify-between transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-primary/20 rounded-full">
                    <UserIcon className="w-7 h-7 text-primary" />
                </div>
                <div className="min-w-0">
                    <span className="text-lg font-bold text-gray-800">{waiter.name}</span>
                    <span className={`ml-2 align-middle inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                        waiter.role === 'ROLE_DELIVERY' ? 'bg-violet-100 text-violet-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                        {waiter.role === 'ROLE_DELIVERY' ? 'Rider' : t('Cameriere', 'Waiter')}
                    </span>
                    {pending && (
                        <p className="text-sm font-semibold text-amber-700">{t('In attesa di approvazione', 'Waiting for approval')}</p>
                    )}
                </div>
            </div>
            <div className="flex items-center gap-2">
                {pending && (
                    <button
                        onClick={() => onApprove(waiter)}
                        className="bg-primary text-white px-4 py-2 rounded-lg shadow-sm hover:bg-primary-dark font-semibold flex items-center gap-2"
                    >
                        <FaCheck size={14} />
                        <span>{t('Approva', 'Approve')}</span>
                    </button>
                )}
                <button
                    onClick={() => onEdit(waiter)}
                    className="p-3 rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary transition"
                    title={t('Modifica', 'Edit')}
                >
                    <FaEdit size={18} />
                </button>
                <button
                    onClick={() => onDelete(waiter)}
                    className="p-3 rounded-full text-gray-500 hover:bg-red-50 hover:text-red-500 transition"
                    title={t('Elimina', 'Delete')}
                >
                    <FaTrashAlt size={18} />
                </button>
            </div>
        </div>
    );
};

export default WaiterCard;