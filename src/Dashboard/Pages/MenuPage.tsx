// src/pages/MenuPage.tsx
import React, { useEffect, useState, useMemo } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useData } from "../../Context/DataContext";
import { IdWithOrder, IS_ADMIN, ProductDto } from "../../types";
import { useLoginContext } from "../../Context/LoginContext";
import ProductCard from "../../Components/ProductCard";
import { useParams } from "react-router";
import DeletePopup from "../../Components/DeletePopup";
import { useHistory } from "../../Context/HistoryContext";
import CustomLoading from "../../Components/CustomLoading";
import { GripVerticalIcon, Search, Plus, QrCode, X } from "lucide-react";
import { parseLandingConfig } from "../../Client/landing/landingConfig";
import SceltaStile from "../../Client/siti/SceltaStile";
import { useT } from "../../uiLang";
// Stesso breakpoint "md" di Tailwind: sopra la lista categorie è verticale, sotto orizzontale.
// La direzione del Droppable deve coincidere col layout reale, altrimenti il D&D calcola
// le posizioni sull'asse sbagliato (elementi che "spariscono" o finiscono in posti casuali).
const MD_QUERY = "(min-width: 768px)";
const useIsDesktop = () => {
    const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(MD_QUERY).matches);
    useEffect(() => {
        const mql = window.matchMedia(MD_QUERY);
        const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
        mql.addEventListener("change", onChange);
        return () => mql.removeEventListener("change", onChange);
    }, []);
    return isDesktop;
};

const MenuPage: React.FC = () => {

    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [openPopup, setOpenPopup] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<{ id: number; name: string } | null>(null);

    const {
        loading,
        categoriesMap,
        productsMap,
        changeAvailableAddable,
        deleteEntity,
        changeOrderCategories,
        changeOrderProducts,
        styles,
    } = useData();

    const { navigateWithHistory } = useHistory();
    const { localname } = useParams();
    const isDesktop = useIsDesktop();
    // Il cameriere può solo segnare i prodotti esauriti: niente aggiunte, modifiche o riordino
    const { checkVariable } = useLoginContext();
    const isAdmin = checkVariable(IS_ADMIN);
    const t = useT();

    // Chi ha ancora l'aspetto di partenza sceglie lo stile mentre mette il menù. Si può chiudere e non torna su questo dispositivo.
    const chiaveStile = `dineup.stile-chiuso.${localname}`;
    const [stileChiuso, setStileChiuso] = useState(() => { try { return localStorage.getItem(chiaveStile) === "1"; } catch { return false; } });
    const senzaStile = isAdmin && !loading && !!styles && !stileChiuso
        && ["", "default"].includes(styles.landingTemplate || "") && !parseLandingConfig((styles as any).landingConfig);
    const chiudiStile = () => { setStileChiuso(true); try { localStorage.setItem(chiaveStile, "1"); } catch { /* memoria del browser non disponibile */ } };

    const sortedCategories = useMemo(
        () => [...Array.from(categoriesMap.values())].sort((a, b) => a.progressiveNumber - b.progressiveNumber),
        [categoriesMap]
    );

    useEffect(() => {
        if (!loading && selectedCategory === null && categoriesMap.size > 0) {
            const firstCategory = sortedCategories[0];
            const hash = window.location.hash.replace('#', '')
            if(hash.trim() !== ""){
                setSelectedCategory(Number(hash))
            }else if (firstCategory) {
                setSelectedCategory(firstCategory.id);
                window.location.hash = firstCategory.id + ""
            }
        }
    }, [loading, categoriesMap, sortedCategories, selectedCategory]);

    const onDragEnd = async (result: DropResult) => {
        if (!isAdmin) return;
        const { source, destination, type } = result;
        if (!destination || (source.droppableId === destination.droppableId && source.index === destination.index)) return;

        if (type === "category") {
            const reorderedCategories = [...sortedCategories];
            const [movedItem] = reorderedCategories.splice(source.index, 1);
            reorderedCategories.splice(destination.index, 0, movedItem);
            const orderedIds: IdWithOrder[] = reorderedCategories.map((cat, index) => ({ id: cat.id, order: index + 1 }));
            await changeOrderCategories(orderedIds);
        }

        if (type === "product" && selectedCategory) {
            if (searchTerm) return;
            const reorderedProducts = [...filteredAndSortedProducts];
            const [movedItem] = reorderedProducts.splice(source.index, 1);
            reorderedProducts.splice(destination.index, 0, movedItem);
            const orderedIds: IdWithOrder[] = reorderedProducts.map((p, index) => ({ id: p.id, order: index + 1 }));
            await changeOrderProducts(orderedIds, selectedCategory);
        }
    };

    const filteredAndSortedProducts = useMemo(() => {
        if (!selectedCategory) return [];
        const category = categoriesMap.get(selectedCategory);
        if (!category || !category.products) return [];
        return category.products
            .map(p => productsMap.get(p.longValue))
            .filter((p): p is ProductDto => p !== undefined && p.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .sort((a, b) => (a.position_progressive ?? 0) - (b.position_progressive ?? 0)) || [];
    }, [selectedCategory, categoriesMap, productsMap, searchTerm]);

    const handleDeleteClick = (name: string, id: number) => {
        setItemToDelete({ id, name });
        setOpenPopup(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;
        await deleteEntity(itemToDelete.id, { entity: "product" });
        setOpenPopup(false);
        setItemToDelete(null);
    };

    if (loading && !selectedCategory) return <CustomLoading isFullPage={true} />;

    return (
        <>
            {openPopup && itemToDelete && (
                <DeletePopup itemName={itemToDelete.name} onConfirm={handleConfirmDelete} onCancel={() => setOpenPopup(false)} />
            )}

            {senzaStile && (
                <section className="bg-white border-b border-gray-200 p-3 md:p-5">
                    <div className="flex items-start justify-between gap-4 mb-3">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">{t("Scegli lo stile del tuo locale", "Choose the style of your venue")}</h2>
                            <p className="text-sm text-gray-600">{t("Il tuo menù diventa un sito, un menù per il telefono e un menù da stampare, tutti nello stesso stile. Tocca quello che ti piace: lo vedi in anteprima con i tuoi piatti.", "Your menu becomes a website, a phone menu and a printed menu, all in the same style. Tap the one you like: you will see a preview with your dishes.")}</p>
                        </div>
                        <button type="button" onClick={chiudiStile} aria-label={t("Chiudi", "Close")} className="p-2 -m-1 rounded-lg text-gray-500 hover:bg-gray-100 shrink-0"><X className="w-5 h-5" /></button>
                    </div>
                    <SceltaStile striscia onScegli={k => navigateWithHistory(`/${localname}/Dashboard/Layout?stile=${k}`)} />
                </section>
            )}

            {/*
              LAYOUT PRINCIPALE:
              - Default (mobile): flex-col (elementi impilati verticalmente)
              - Da 'md' in su (desktop): flex-row (layout a due colonne)
            */}
            <div className="flex flex-col md:flex-row h-screen bg-slate-50">
                <DragDropContext onDragEnd={onDragEnd}>
                    {/* SIDEBAR / HEADER CATEGORIE:
                      - Mobile: Un div orizzontale scrollabile
                      - Desktop: Una sidebar verticale fissa
                    */}
                    <div className="md:w-64 flex-shrink-0 p-3 md:p-4 bg-white md:border-r border-b md:border-b-0 border-gray-200">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 hidden md:block">{t("Categorie", "Categories")}</h2>

                        {/* Contenitore Droppable per le categorie.
                          - direction="horizontal" per permettere lo scroll e D&D su mobile
                          - md:flex-col per tornare a una lista verticale su desktop
                        */}
                        <Droppable droppableId="categories" type="category" direction={isDesktop ? "vertical" : "horizontal"}>
                            {(provided) => (
                                <div ref={provided.innerRef} {...provided.droppableProps}
                                     className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0">

                                    {sortedCategories.map((cat, index) => (
                                        <Draggable key={cat.id} draggableId={String(cat.id)} index={index} isDragDisabled={!isAdmin}>
                                            {(provided, snapshot) => (
                                                // Tutta la card è trascinabile (su touch: tieni premuto e trascina);
                                                // il click semplice seleziona la categoria.
                                                <div
                                                    ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}
                                                    onClick={() => {
                                                            setSelectedCategory(cat.id);
                                                            window.location.hash = cat.id + ""
                                                        }
                                                    }
                                                    title={isAdmin ? t("Trascina per riordinare", "Drag to reorder") : undefined}
                                                    className={`flex items-center justify-between p-3 rounded-lg ${isAdmin ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} select-none transition-colors flex-shrink-0 md:flex-shrink-1 ${selectedCategory === cat.id ? 'bg-primary text-white shadow' : 'bg-gray-100 hover:bg-gray-200'} ${snapshot.isDragging ? 'shadow-lg ring-2 ring-primary/40' : ''}`}
                                                >
                                                    <span className="font-semibold text-sm md:text-base whitespace-nowrap md:whitespace-normal">{cat.name}</span>
                                                    {isAdmin && <GripVerticalIcon className="w-5 h-5 opacity-60 ml-2 flex-shrink-0" />}
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}

                                    {/* Bottone Aggiungi Categoria con stile tratteggiato */}
                                    {isAdmin && <div
                                        onClick={() => navigateWithHistory(((`/${localname}/Dashboard/AddCategory`) + (window.location.hash.replace('#', '').trim() !== "" ? window.location.hash : "")))}
                                        className="flex-shrink-0 md:flex-shrink-1 flex items-center justify-center p-3 rounded-lg border-2 border-dashed border-gray-300 text-gray-500 hover:text-primary hover:border-primary cursor-pointer transition-colors"
                                    >
                                        <Plus className="w-5 h-5 mr-1" />
                                        <span className="font-semibold text-sm md:text-base">{t("Nuova", "New")}</span>
                                    </div>}
                                </div>
                            )}
                        </Droppable>
                    </div>

                    {/* CONTENUTO PRINCIPALE PRODOTTI (la logica interna rimane quasi uguale) */}
                    <main className="flex-1 p-3 md:p-6 overflow-y-auto">
                        {selectedCategory && categoriesMap.get(selectedCategory) ? (
                            <>
                                {/* Header del contenuto */}
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
                                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 truncate">{categoriesMap.get(selectedCategory)?.name}</h1>
                                    <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto">
                                        <div className="relative flex-1">
                                            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"/>
                                            <input type="text" placeholder={t("Cerca...", "Search...")} value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                                                   className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-primary/50"/>
                                        </div>
                                        {isAdmin && <button aria-label={t("QR del menu", "Menu QR code")} title={t("QR del menu da stampare", "Menu QR code to print")} onClick={() => navigateWithHistory(`/${localname}/Dashboard/QRCode`)}
                                                className="flex items-center gap-1.5 border border-gray-300 bg-white text-gray-700 p-2.5 rounded-lg hover:bg-gray-50 font-semibold whitespace-nowrap">
                                            <QrCode className="w-6 h-6 md:w-5 md:h-5"/>
                                            <span className="hidden lg:block">{t("QR del menu", "Menu QR code")}</span>
                                        </button>}
                                        {isAdmin && <button aria-label={t("Aggiungi prodotto", "Add product")} onClick={() => navigateWithHistory((`/${localname}/Dashboard/AddProduct#${selectedCategory}`) + (window.location.hash.replace('#', '').trim() !== "" ? window.location.hash : ""))}
                                                className="bg-primary text-white p-2.5 rounded-lg shadow-md hover:bg-primary-dark font-semibold">
                                            <Plus className="w-6 h-6 md:hidden"/>
                                            <span className="hidden md:block">{t("Aggiungi Prodotto", "Add Product")}</span>
                                        </button>}
                                    </div>
                                </div>

                                {/* Griglia Prodotti */}
                                <Droppable droppableId={String(selectedCategory)} type="product">
                                    {(provided) => (
                                        <div ref={provided.innerRef} {...provided.droppableProps}
                                             className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                                            {filteredAndSortedProducts.map((product, index) => (
                                                <Draggable key={product.id} draggableId={String(product.id)} index={index} isDragDisabled={!isAdmin}>
                                                    {(provided) => (
                                                        <ProductCard
                                                            product={product}
                                                            provided={provided}
                                                            handleToggleAvailability={(id, val) => changeAvailableAddable({entity: "product"}, id, val, true)}
                                                            deleteProduct={handleDeleteClick}
                                                        />
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </>
                        ) : (
                            <div className="flex items-center justify-center h-full">
                                <p className="text-gray-500">{t("Seleziona una categoria per iniziare.", "Select a category to get started.")}</p>
                            </div>
                        )}
                    </main>
                </DragDropContext>
            </div>
        </>
    );
};

export default MenuPage;