import React, {useEffect, useState} from "react";
import { useT } from "../uiLang";

interface DeletePopupProps {
    itemName: string;
    onConfirm: () => Promise<void>;
    onCancel: () => void;
    /** Testo diverso da "Sei sicuro di voler eliminare…" */
    text?: React.ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    /** Conferma non ancora possibile (dati in arrivo o operazione in corso) */
    busy?: boolean;
}

const DeletePopup: React.FC<DeletePopupProps> = ({ itemName, onConfirm, onCancel, text, confirmLabel, cancelLabel, busy }) => {
    const [message, setMessage] = useState<any>(<></>)
    const t = useT();

    useEffect(() => {
        checkMessage()
    }, []);

    useEffect(() => {
        checkMessage()
    }, [itemName, t]);

    const checkMessage = () => {
        let tmp = <></>
        switch(itemName){
            case "free_table":
                tmp = <>{t("Sono presenti delle comande non ancora completate", "There are tickets not yet completed")}<br/> {t("Modificare lo stato in Completate?", "Change their status to Completed?")}</>
                break
            case "free_categories":
                tmp = <>{t("Sono presenti dei prodotti nella categoria", "There are products in this category")}<br/> {t("Procedendo verrano eliminati", "Continuing will delete them")}</>
                break
            case "free_ingredients":
                tmp = <>{t("L'ingrediente viene usato in alcuni prodotti", "This ingredient is used in some products")}<br/> {t("Procedendo verrano rimossi anche dai prodotti", "Continuing will also remove it from those products")}</>
                break
            default:
                tmp = <>{t(`Sei sicuro di voler eliminare ${itemName}?`, `Are you sure you want to delete ${itemName}?`)}</>
                break
        }
        setMessage(tmp)
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50" style={{zIndex: 1000}}>
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
                <div className="flex flex-col items-center">
                    <div className="bg-yellow-100 p-4 rounded-full">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-yellow-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 9v2m0 4h.01M21 16.5L12 3 3 16.5h18z"
                            />
                        </svg>
                    </div>

                    <h2 className="text-lg font-semibold text-gray-800 mt-4 text-center">
                        {text ?? message}
                    </h2>
                    <div className="flex mt-6 space-x-4">
                        <button
                            onClick={onConfirm}
                            disabled={busy}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition disabled:opacity-50"
                        >
                            {confirmLabel ?? t("Conferma", "Confirm")}
                        </button>
                        <button
                            onClick={onCancel}
                            className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                        >
                            {cancelLabel ?? t("Annulla", "Cancel")}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeletePopup