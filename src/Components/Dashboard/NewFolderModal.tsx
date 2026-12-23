import React, { useState } from 'react';
import { useT } from '../../uiLang';

interface NewFolderModalProps {
    onClose: () => void;
    onCreate: (folderName: string) => void;
}

export const NewFolderModal: React.FC<NewFolderModalProps> = ({ onClose, onCreate }) => {
    const t = useT();
    const [name, setName] = useState('');

    const handleCreate = () => {
        if (name.trim()) {
            onCreate(name.trim());
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">{t('Nuova Cartella', 'New folder')}</h3>
                <div>
                    <label className="label-style">{t('Nome Cartella', 'Folder name')}</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-style mt-1" placeholder={t('Es. Fatture, Contratti...', 'E.g. Invoices, Contracts...')}/>
                </div>
                <div className="flex justify-end gap-4 mt-8">
                    <button onClick={onClose} className="btn-secondary">{t('Annulla', 'Cancel')}</button>
                    <button onClick={handleCreate} className="btn-primary">{t('Crea Cartella', 'Create folder')}</button>
                </div>
            </div>
        </div>
    );
};