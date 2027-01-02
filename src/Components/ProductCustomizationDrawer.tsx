// src/Components/ProductCustomizationDrawer.tsx

import { useCanOrder } from '../Utilities/entitlements';
import React, { useState, useEffect, useMemo } from 'react';
import { ProductDto, IngredientDto } from "../types";
import { useData } from "../Context/DataContext";
import { addProductToCart } from "../Utilities/Utilities";
import { useNotification } from "../Context/NotificationContext";
import { motion } from 'framer-motion';
import { X, Plus, Minus, ChevronDown, Search } from 'lucide-react';
import { MenuAllergenDetails } from './Client/MenuAllergens';
import { NomePiatto } from './Client/MenuPrimitives';
import VariantPicker from './Client/VariantPicker';
import { sizeName, useMenuT } from '../Client/menuI18n';
import {
    CartLine,
    completeSelection,
    defaultVariantSelection,
    findCompatibleSelection,
    formatPrice,
    formatSupplement,
    getVariantGroups,
    selectionHasUnavailable,
    selectionToPayload,
    variantsSupplement,
    VariantSelectionMap,
} from '../Utilities/variants';

// ... Componente IngredientRow (invariato)
const IngredientRow: React.FC<{ name: string; price?: number; isSelected: boolean; onToggle: () => void; }> = ({ name, price, isSelected, onToggle }) => (
    <label
        className="menu-ingredient-row flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors"
    >
        <span className="font-medium" style={{ color: 'var(--menu-text)' }}>{name}</span>
        <div className="flex items-center">
            {price !== undefined && price > 0 && <span className="text-sm mr-3" style={{ color: 'var(--menu-muted)' }}>+ €{price.toFixed(2).replace(".", ",")}</span>}
            <input type="checkbox" checked={isSelected} onChange={onToggle} className="sr-only" />
            <div
                className="w-5 h-5 flex-shrink-0 rounded-md border-2 flex items-center justify-center"
                style={
                    isSelected
                        ? { background: 'var(--menu-accent)', borderColor: 'var(--menu-accent)' }
                        : { borderColor: 'var(--menu-border)', background: 'var(--menu-card)' }
                }
            >
                {isSelected && <svg className="w-3 h-3" style={{ color: 'var(--menu-accent-text)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
            </div>
        </div>
    </label>
);


interface ProductCustomizationDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    dish: ProductDto | null;
    waiter: boolean;
    /** Riga di partenza (modifica ordine): formato, varianti, ingredienti, nota e quantità già scelti */
    initial?: Pick<CartLine, 'optionName' | 'variants' | 'ingredientsPlus' | 'ingredientsMinus' | 'note' | 'quantity'>;
    /** Se presente la riga va qui invece che nel carrello (modifica ordine dalla dashboard) */
    onConfirm?: (line: CartLine) => void;
    /** Testo del pulsante di conferma (default "Aggiungi") */
    confirmLabel?: string;
}

const ProductCustomizationDrawer: React.FC<ProductCustomizationDrawerProps> = ({ isOpen, onClose, dish, waiter, initial, onConfirm, confirmLabel }) => {
    // STATI E LOGICA
    const [selectedIngredients, setSelectedIngredients] = useState<number[]>([]);
    const [note, setNote] = useState('');
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [totalPrice, setTotalPrice] = useState(0);
    const [isExtrasOpen, setIsExtrasOpen] = useState(true);
    const [extraSearchTerm, setExtraSearchTerm] = useState('');
    const [selection, setSelection] = useState<VariantSelectionMap>({});
    const { ingredientsMap, selectedAllergens, menuLang } = useData();
    const { addNotification } = useNotification();
    // Menu pubblico di sola consultazione: il piatto si legge ma non si aggiunge all'ordine
    const { canOrder } = useCanOrder();
    const readOnly = !canOrder && !onConfirm && !waiter;
    const t = useMenuT();
    const variantGroups = useMemo(() => getVariantGroups(dish), [dish]);

    // Reset all'apertura o al cambio di piatto (non a ogni aggiornamento del catalogo via SSE,
    // che altrimenti cancellerebbe le scelte del cliente mentre sta scegliendo)
    useEffect(() => {
        if (dish && isOpen) {
            const defaultOpt = dish.options.find(o => o.isDefault) || dish.options[0];
            if (initial) {
                // Modifica di una riga esistente: si riparte dalle scelte salvate (formato sparito → predefinito)
                const base = dish.ingredients || [];
                const minus = initial.ingredientsMinus || [];
                setSelectedIngredients([...base.filter(id => !minus.includes(id)), ...(initial.ingredientsPlus || []).filter(id => !base.includes(id))]);
                setNote(initial.note || '');
                setQuantity(Math.max(1, initial.quantity || 1));
                setSelectedOption(dish.options.some(o => o.name === initial.optionName) ? initial.optionName : defaultOpt?.name || null);
                setIsExtrasOpen((initial.ingredientsPlus || []).length > 0);
                setSelection(completeSelection(dish, initial.variants));
                return;
            }
            setSelectedIngredients(dish.ingredients || []);
            setNote('');
            setQuantity(1);
            setSelectedOption(defaultOpt?.name || null);
            setIsExtrasOpen(true);
            // Dal menu filtrato per allergeni: preseleziona la combinazione che li evita
            setSelection(
                (selectedAllergens.length > 0 ? findCompatibleSelection(dish, ingredientsMap, selectedAllergens) : null)
                ?? defaultVariantSelection(dish)
            );
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dish?.id, isOpen]);

    // Selezione sempre completa e coerente col catalogo attuale (gruppi nuovi -> predefinita)
    const currentSelection = useMemo(() => completeSelection(dish, selection), [dish, selection]);
    const blockedBySoldOut = selectionHasUnavailable(dish, currentSelection);
    const extraIds = useMemo(
        () => selectedIngredients.filter(id => !(dish?.ingredients || []).includes(id)),
        [selectedIngredients, dish]
    );

    useEffect(() => {
        if (!dish || !selectedOption) { setTotalPrice(0); return; }
        // Prezzo unitario = formato + supplementi delle varianti + extra (il server lo ricalcola dal DB)
        let singleUnitPrice = dish.options.find(o => o.name === selectedOption)?.price || 0;
        singleUnitPrice += variantsSupplement(dish, currentSelection);
        const baseIngredients = dish.ingredients || [];
        selectedIngredients.forEach(ingId => {
            if (!baseIngredients.includes(ingId)) singleUnitPrice += ingredientsMap.get(ingId)?.price || 0;
        });
        setTotalPrice(singleUnitPrice * quantity);
    }, [dish, selectedOption, selectedIngredients, quantity, ingredientsMap, currentSelection]);
    const handleToggleIngredient = (id: number) => setSelectedIngredients(p => p.includes(id) ? p.filter(i => i !== id) : [...p, id]);
    const changeOption = (name: string) => setSelectedOption(name);
    const handleAddToCart = () => {
        if (!dish || !selectedOption) return;
        if (blockedBySoldOut) {
            addNotification({ message: t('choiceSoldOut'), type: "error" });
            return;
        }
        const base = dish.ingredients || [];
        const productCart: CartLine = {
            id: dish.id, quantity, optionName: selectedOption, price: totalPrice / quantity, note: note.trim(),
            ingredientsPlus: selectedIngredients.filter(id => !base.includes(id)),
            ingredientsMinus: base.filter(id => !selectedIngredients.includes(id)),
            ...(variantGroups.length > 0 ? { variants: selectionToPayload(currentSelection) } : {}),
        };
        if (onConfirm) {
            onConfirm(productCart);
            onClose();
            return;
        }
        if (addProductToCart(productCart, waiter ? "waiter" : undefined)) {
            addNotification({ message: "Prodotto aggiunto!", type: "success" });
            onClose();
        } else {
            addNotification({ message: "Errore.", type: "error" });
        }
    };

    // Un ingrediente finito non si può scegliere (ma conta per gli allergeni, vedi MenuAllergenDetails);
    // nella modifica di un ordine dal gestionale (onConfirm) si vedono tutti
    const showSoldOut = !!onConfirm;
    const includedIngredients = useMemo(() => (dish?.ingredients.map(id => ingredientsMap.get(id)).filter(Boolean) as IngredientDto[] || [])
        .filter(i => showSoldOut || i.available !== false), [dish, ingredientsMap, showSoldOut]);
    const allExtraIngredients = useMemo(() => Array.from(ingredientsMap.values()).filter(i => i.addable && i.available && !dish?.ingredients.includes(i.id)), [dish, ingredientsMap]);
    const filteredExtraIngredients = useMemo(() => allExtraIngredients.filter(ing => ing.name.toLowerCase().includes(extraSearchTerm.toLowerCase())), [allExtraIngredients, extraSearchTerm]);
    const selectedExtrasCount = selectedIngredients.filter(id => !dish?.ingredients.includes(id)).length;

    return (
        <>
            {isOpen && dish && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center p-0 md:p-6">
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: "0%" }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", stiffness: 400, damping: 40 }}
                        onClick={e => e.stopPropagation()}
                        className="w-full max-h-[90vh] flex flex-col rounded-t-2xl md:rounded-2xl md:max-w-3xl md:h-auto md:max-h-[85vh]"
                        style={{ background: 'var(--menu-card)' }}
                    >

                        <div className="p-4 shrink-0 relative text-center" style={{ borderBottom: '1px solid var(--menu-border)' }}>
                            <div className="w-10 h-1.5 rounded-full mx-auto mb-3" style={{ background: 'var(--menu-border)' }}></div>
                            <h2 className="text-xl font-bold px-10" style={{ color: 'var(--menu-text)' }}><NomePiatto nome={dish.name} /></h2>
                            <button
                                onClick={onClose}
                                aria-label={t('close')}
                                className="absolute top-4 right-4 p-2 rounded-full hover:opacity-80"
                                style={{ background: 'var(--menu-surface)', color: 'var(--menu-muted)' }}
                            ><X className="w-5 h-5"/></button>
                        </div>

                        <div className="p-6 space-y-6 overflow-y-auto">
                            {/* --- Formato (opzioni esistenti: fissano il prezzo base; nascosto se ce n'è una sola) --- */}
                            {dish.options && dish.options.length > 1 && dish.options[0].name !== 'default' && (
                                <VariantPicker
                                    name={`format-${dish.id}`}
                                    legend={t('format')}
                                    value={selectedOption}
                                    onChange={changeOption}
                                    choices={dish.options.map(opt => ({ id: opt.name, name: sizeName(opt.name, menuLang), priceLabel: formatPrice(opt.price, menuLang) }))}
                                />
                            )}

                            {/* --- Gruppi di varianti: una scelta per gruppo, predefinita già selezionata --- */}
                            {variantGroups.map(group => (
                                <VariantPicker
                                    key={group.id}
                                    name={`variant-${dish.id}-${group.id}`}
                                    legend={group.name}
                                    value={currentSelection[group.id] ?? null}
                                    onChange={choiceId => setSelection(prev => ({ ...prev, [group.id]: choiceId }))}
                                    choices={group.choices.map(c => ({
                                        id: c.id,
                                        name: c.name,
                                        priceLabel: Number(c.priceDelta) ? formatSupplement(Number(c.priceDelta), menuLang) : undefined,
                                        disabled: c.available === false,
                                        dietaryTags: c.dietaryTags,
                                    }))}
                                />
                            ))}

                            {/* Allergeni della combinazione scelta (prodotto + ingredienti + extra, corretti dalle varianti) e tracce, Reg. UE 1169/2011 */}
                            <MenuAllergenDetails product={dish} selection={currentSelection} extraIngredientIds={extraIds} />

                            {/* Ingredienti inclusi: niente riquadro vuoto se il locale non li ha inseriti */}
                            {includedIngredients.length > 0 && <div>
                                <h3 className="font-semibold text-lg mb-2" style={{ color: 'var(--menu-text)' }}>{t('includedIngredients')}</h3>
                                <div className="rounded-lg" style={{ border: '1px solid var(--menu-border)' }}>
                                    {includedIngredients.map((ing, idx) => (
                                        <div key={`incl-${ing.id}`} style={idx > 0 ? { borderTop: '1px solid var(--menu-border)' } : undefined}>
                                            <IngredientRow name={ing.name + (ing.frozen ? "*" : "")} isSelected={selectedIngredients.includes(ing.id)} onToggle={() => handleToggleIngredient(ing.id)} />
                                        </div>
                                    ))}
                                </div>
                            </div>}

                            {/* --- 4. GIÀ PRESENTE: Sezione per gli ingredienti extra --- */}
                            {allExtraIngredients.length > 0 && (
                                <div>
                                    <button onClick={() => setIsExtrasOpen(!isExtrasOpen)} className="w-full flex justify-between items-center text-left">
                                        <h3 className="font-semibold text-lg" style={{ color: 'var(--menu-text)' }}>{t('extras')}</h3>
                                        <div className="flex items-center gap-2">
                                            {selectedExtrasCount > 0 && <span className="text-sm font-bold" style={{ color: 'var(--menu-accent)' }}>{selectedExtrasCount} selezionat{selectedExtrasCount > 1 ? 'e' : 'a'}</span>}
                                            <ChevronDown className={`w-5 h-5 transition-transform ${isExtrasOpen ? 'rotate-180' : ''}`} style={{ color: 'var(--menu-muted)' }} />
                                        </div>
                                    </button>
                                    {isExtrasOpen && (
                                        <div className="mt-2">
                                            <div className="relative mb-2">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--menu-muted)' }} />
                                                <input type="text" value={extraSearchTerm} onChange={e => setExtraSearchTerm(e.target.value)} className="dark-input w-full pl-10" placeholder={t('searchExtra')}/>
                                            </div>
                                            <div className="max-h-48 overflow-y-auto rounded-lg" style={{ border: '1px solid var(--menu-border)' }}>
                                                {filteredExtraIngredients.length > 0 ? filteredExtraIngredients.map((ing, idx) => (
                                                    <div key={`extra-${ing.id}`} style={idx > 0 ? { borderTop: '1px solid var(--menu-border)' } : undefined}>
                                                        <IngredientRow name={ing.name} price={ing.price} isSelected={selectedIngredients.includes(ing.id)} onToggle={() => handleToggleIngredient(ing.id)} />
                                                    </div>
                                                )) : <p className="text-center text-sm p-4" style={{ color: 'var(--menu-muted)' }}>{t('noExtras')}</p>}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Note speciali: solo se si può ordinare, altrimenti non le leggerebbe nessuno */}
                            {!readOnly && <div>
                                <label htmlFor="notes" className="font-semibold text-lg" style={{ color: 'var(--menu-text)' }}>{t('specialNotes')}</label>
                                <textarea id="notes" value={note} onChange={e => setNote(e.target.value)} className="dark-input mt-2 w-full" rows={2} placeholder={t('specialNotesHint')}/>
                            </div>}
                        </div>

                        {/* Footer con azioni */}
                        {!readOnly && (
                        <div
                            className="p-4 mt-auto backdrop-blur-sm flex justify-between items-center shrink-0"
                            style={{ borderTop: '1px solid var(--menu-border)', background: 'var(--menu-card)' }}
                        >
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                    className="w-11 h-11 rounded-full font-bold text-xl hover:opacity-80 transition-colors active:scale-95 flex items-center justify-center"
                                    style={{ background: 'var(--menu-surface)', color: 'var(--menu-text)' }}
                                ><Minus size={20}/></button>
                                <span className="text-xl font-bold w-8 text-center" style={{ color: 'var(--menu-text)' }}>{quantity}</span>
                                <button
                                    onClick={() => setQuantity(q => q + 1)}
                                    className="w-11 h-11 rounded-full font-bold text-xl hover:opacity-80 transition-colors active:scale-95 flex items-center justify-center"
                                    style={{ background: 'var(--menu-surface)', color: 'var(--menu-text)' }}
                                ><Plus size={20}/></button>
                            </div>
                            <button
                                onClick={handleAddToCart}
                                disabled={blockedBySoldOut}
                                aria-live="polite"
                                className="flex-grow ml-4 text-base px-5 py-2.5 rounded-lg shadow-md font-semibold transition-colors hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                                style={{ background: 'var(--menu-accent)', color: 'var(--menu-accent-text)' }}
                            >
                                {blockedBySoldOut
                                    ? t('choiceSoldOut')
                                    : <>{confirmLabel ?? t('add')} {quantity > 1 ? `${quantity} pz.` : ''} - €{totalPrice.toFixed(2).replace(".", ",")}</>}
                            </button>
                        </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </>
    );
};

export default ProductCustomizationDrawer;