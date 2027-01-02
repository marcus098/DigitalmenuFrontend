import {useData} from '../Context/DataContext';

/** Nome della lingua scritto nella lingua stessa: lo straniero la riconosce subito. */
export const LANGUAGE_NATIVE: Record<string, string> = {
    it: 'Italiano', en: 'English', de: 'Deutsch', fr: 'Français', es: 'Español', nl: 'Nederlands', pl: 'Polski', pt: 'Português', zh: '中文',
};

/**
 * Testi fissi del menu cliente (pulsanti, etichette) nelle lingue offerte dai locali.
 * Nomi e descrizioni dei piatti arrivano invece dalle traduzioni del locale (DataContext).
 */
const STRINGS = {
    allergens: {it: 'Allergeni', en: 'Allergens', de: 'Allergene', fr: 'Allergènes', es: 'Alérgenos', nl: 'Allergenen', pl: 'Alergeny', pt: 'Alergénios', zh: '过敏原'},
    allergensFilter: {it: 'Filtra per allergeni', en: 'Filter by allergens', de: 'Nach Allergenen filtern', fr: 'Filtrer par allergènes', es: 'Filtrar por alérgenos', nl: 'Filteren op allergenen', pl: 'Filtruj alergeny', pt: 'Filtrar por alergénios', zh: '按过敏原筛选'},
    myOrders: {it: 'I miei ordini', en: 'My orders', de: 'Meine Bestellungen', fr: 'Mes commandes', es: 'Mis pedidos', nl: 'Mijn bestellingen', pl: 'Moje zamówienia', pt: 'Os meus pedidos', zh: '我的订单'},
    order: {it: 'Ordine', en: 'Order', de: 'Bestellung', fr: 'Commande', es: 'Pedido', nl: 'Bestelling', pl: 'Zamówienie', pt: 'Pedido', zh: '订单'},
    language: {it: 'Lingua del menu', en: 'Menu language', de: 'Sprache der Speisekarte', fr: 'Langue du menu', es: 'Idioma del menú', nl: 'Taal van het menu', pl: 'Język menu', pt: 'Idioma do menu', zh: '菜单语言'},
    mayContainTraces: {it: 'Può contenere tracce di', en: 'May contain traces of', de: 'Kann Spuren enthalten von', fr: 'Peut contenir des traces de', es: 'Puede contener trazas de', nl: 'Kan sporen bevatten van', pl: 'Może zawierać śladowe ilości', pt: 'Pode conter vestígios de', zh: '可能含有微量'},
    noAllergens: {it: 'Nessun allergene dichiarato', en: 'No allergens declared', de: 'Keine Allergene angegeben', fr: 'Aucun allergène déclaré', es: 'Ningún alérgeno declarado', nl: 'Geen allergenen opgegeven', pl: 'Brak zadeklarowanych alergenów', pt: 'Nenhum alergénio declarado', zh: '未声明过敏原'},
    /** Al posto di noAllergens finché nel menu c'è anche un solo piatto senza allergeni compilati */
    allergensToConfirm: {it: 'Allergeni da confermare: chiedi al personale', en: 'Allergens to be confirmed: please ask our staff', de: 'Allergene noch zu bestätigen: bitte fragen Sie unser Personal', fr: 'Allergènes à confirmer : demandez au personnel', es: 'Alérgenos por confirmar: pregunte al personal', nl: 'Allergenen nog te bevestigen: vraag ons personeel', pl: 'Alergeny do potwierdzenia: zapytaj personel', pt: 'Alergénios por confirmar: pergunte ao pessoal', zh: '过敏原信息待确认：请咨询工作人员'},
    frozen: {it: "Prodotto surgelato o congelato all'origine", en: 'Frozen product or frozen at source', de: 'Tiefgekühltes oder an der Quelle gefrorenes Produkt', fr: "Produit surgelé ou congelé à l'origine", es: 'Producto ultracongelado o congelado en origen', nl: 'Diepgevroren of bij de bron ingevroren product', pl: 'Produkt głęboko mrożony lub mrożony u źródła', pt: 'Produto ultracongelado ou congelado na origem', zh: '速冻或原产地冷冻产品'},
    allergenFilterTitle: {it: 'Filtra allergeni', en: 'Allergen filter', de: 'Allergenfilter', fr: 'Filtre allergènes', es: 'Filtro de alérgenos', nl: 'Allergenenfilter', pl: 'Filtr alergenów', pt: 'Filtro de alergénios', zh: '过敏原筛选'},
    allergenFilterHelp: {
        it: 'Seleziona gli allergeni da escludere. I piatti che li contengono verranno nascosti dal menù; quelli che possono contenerne tracce restano visibili con un avviso.',
        en: 'Select the allergens to avoid. Dishes containing them will be hidden; dishes that may contain traces stay visible with a warning.',
        de: 'Wählen Sie die Allergene aus, die Sie meiden möchten. Gerichte, die sie enthalten, werden ausgeblendet; Gerichte, die Spuren enthalten können, bleiben mit einem Hinweis sichtbar.',
        fr: 'Sélectionnez les allergènes à éviter. Les plats qui en contiennent seront masqués ; ceux qui peuvent en contenir des traces restent visibles avec un avertissement.',
        es: 'Selecciona los alérgenos que quieres evitar. Los platos que los contienen se ocultarán; los que pueden contener trazas seguirán visibles con un aviso.',
        nl: 'Kies de allergenen die je wilt vermijden. Gerechten die ze bevatten worden verborgen; gerechten die sporen kunnen bevatten blijven zichtbaar met een waarschuwing.',
        pl: 'Wybierz alergeny, których chcesz unikać. Dania, które je zawierają, zostaną ukryte; dania, które mogą zawierać ich śladowe ilości, pozostaną widoczne z ostrzeżeniem.',
        pt: 'Selecione os alergénios a evitar. Os pratos que os contêm serão ocultados; os que podem conter vestígios continuam visíveis com um aviso.',
        zh: '请选择需要避免的过敏原。含有这些过敏原的菜品将被隐藏；可能含有微量的菜品仍会显示并附带提示。',
    },
    reset: {it: 'Resetta', en: 'Reset', de: 'Zurücksetzen', fr: 'Réinitialiser', es: 'Restablecer', nl: 'Wissen', pl: 'Wyczyść', pt: 'Repor', zh: '重置'},
    applyFilters: {it: 'Applica filtri', en: 'Apply', de: 'Anwenden', fr: 'Appliquer', es: 'Aplicar', nl: 'Toepassen', pl: 'Zastosuj', pt: 'Aplicar', zh: '应用'},
    close: {it: 'Chiudi', en: 'Close', de: 'Schließen', fr: 'Fermer', es: 'Cerrar', nl: 'Sluiten', pl: 'Zamknij', pt: 'Fechar', zh: '关闭'},
    allergenFooter: {
        it: 'Allergeni indicati secondo il Reg. UE 1169/2011. Per informazioni su allergeni e ingredienti chiedi al personale.',
        en: 'Allergens listed according to EU Regulation 1169/2011. Please ask our staff for information on allergens and ingredients.',
        de: 'Allergene gemäß EU-Verordnung 1169/2011. Für Informationen zu Allergenen und Zutaten wenden Sie sich bitte an unser Personal.',
        fr: 'Allergènes indiqués selon le Règlement UE 1169/2011. Pour toute information sur les allergènes et les ingrédients, demandez au personnel.',
        es: 'Alérgenos indicados según el Reglamento UE 1169/2011. Para información sobre alérgenos e ingredientes, pregunte al personal.',
        nl: 'Allergenen vermeld volgens EU-verordening 1169/2011. Vraag ons personeel om informatie over allergenen en ingrediënten.',
        pl: 'Alergeny podane zgodnie z rozporządzeniem UE 1169/2011. Informacji o alergenach i składnikach udziela personel.',
        pt: 'Alergénios indicados segundo o Regulamento UE 1169/2011. Para informações sobre alergénios e ingredientes, pergunte ao pessoal.',
        zh: '过敏原依据欧盟第1169/2011号法规标注。如需了解过敏原和配料信息，请咨询工作人员。',
    },
    /** Piè di pagina senza il riferimento al regolamento: non si può dire finché mancano degli allergeni */
    allergenFooterIncomplete: {
        it: 'Per informazioni su allergeni e ingredienti chiedi al personale.',
        en: 'Please ask our staff for information on allergens and ingredients.',
        de: 'Für Informationen zu Allergenen und Zutaten wenden Sie sich bitte an unser Personal.',
        fr: 'Pour toute information sur les allergènes et les ingrédients, demandez au personnel.',
        es: 'Para información sobre alérgenos e ingredientes, pregunte al personal.',
        nl: 'Vraag ons personeel om informatie over allergenen en ingrediënten.',
        pl: 'Informacji o alergenach i składnikach udziela personel.',
        pt: 'Para informações sobre alergénios e ingredientes, pergunte ao pessoal.',
        zh: '如需了解过敏原和配料信息，请咨询工作人员。',
    },
    from: {it: 'da', en: 'from', de: 'ab', fr: 'dès', es: 'desde', nl: 'vanaf', pl: 'od', pt: 'desde', zh: '最低'},
    includedIngredients: {it: 'Ingredienti inclusi', en: 'Ingredients included', de: 'Enthaltene Zutaten', fr: 'Ingrédients inclus', es: 'Ingredientes incluidos', nl: 'Inbegrepen ingrediënten', pl: 'Składniki w zestawie', pt: 'Ingredientes incluídos', zh: '包含配料'},
    specialNotes: {it: 'Note speciali', en: 'Special requests', de: 'Besondere Wünsche', fr: 'Demandes particulières', es: 'Notas especiales', nl: 'Speciale wensen', pl: 'Uwagi specjalne', pt: 'Notas especiais', zh: '特殊要求'},
    specialNotesHint: {it: 'Es. ben cotto, senza sale...', en: 'E.g. well done, no salt...', de: 'Z. B. durchgebraten, ohne Salz...', fr: 'Ex. bien cuit, sans sel...', es: 'Ej. muy hecho, sin sal...', nl: 'Bijv. goed doorbakken, zonder zout...', pl: 'Np. dobrze wysmażone, bez soli...', pt: 'Ex. bem passado, sem sal...', zh: '例如：全熟、不加盐…'},
    // ── Varianti del prodotto (nomi di gruppi e scelte arrivano già tradotti dal catalogo) ──
    format: {it: 'Formato', en: 'Size', de: 'Größe', fr: 'Format', es: 'Tamaño', nl: 'Formaat', pl: 'Rozmiar', pt: 'Tamanho', zh: '规格'},
    soldOut: {it: 'Esaurito', en: 'Sold out', de: 'Ausverkauft', fr: 'Épuisé', es: 'Agotado', nl: 'Uitverkocht', pl: 'Wyprzedane', pt: 'Esgotado', zh: '已售罄'},
    choiceSoldOut: {it: "Scelta esaurita: selezionane un'altra", en: 'Sold out: choose another option', de: 'Ausverkauft: bitte andere Option wählen', fr: 'Épuisé : choisissez une autre option', es: 'Agotado: elige otra opción', nl: 'Uitverkocht: kies een andere optie', pl: 'Wyprzedane: wybierz inną opcję', pt: 'Esgotado: escolha outra opção', zh: '已售罄：请选择其他选项'},
    allergensForChoice: {it: 'Allergeni della versione scelta', en: 'Allergens for the selected version', de: 'Allergene der gewählten Variante', fr: 'Allergènes de la version choisie', es: 'Alérgenos de la versión elegida', nl: 'Allergenen van de gekozen versie', pl: 'Alergeny wybranej wersji', pt: 'Alergénios da versão escolhida', zh: '所选版本的过敏原'},
    availableAs: {it: 'Disponibile in versione', en: 'Available as', de: 'Erhältlich als', fr: 'Disponible en version', es: 'Disponible en versión', nl: 'Verkrijgbaar als', pl: 'Dostępne w wersji', pt: 'Disponível na versão', zh: '可选版本'},
    dietary: {it: 'Caratteristiche', en: 'Dietary', de: 'Ernährung', fr: 'Régime', es: 'Dieta', nl: 'Dieet', pl: 'Dieta', pt: 'Dieta', zh: '饮食'},
    dietGlutenFree: {it: 'Senza glutine', en: 'Gluten-free', de: 'Glutenfrei', fr: 'Sans gluten', es: 'Sin gluten', nl: 'Glutenvrij', pl: 'Bezglutenowe', pt: 'Sem glúten', zh: '无麸质'},
    dietLactoseFree: {it: 'Senza lattosio', en: 'Lactose-free', de: 'Laktosefrei', fr: 'Sans lactose', es: 'Sin lactosa', nl: 'Lactosevrij', pl: 'Bez laktozy', pt: 'Sem lactose', zh: '无乳糖'},
    dietVegan: {it: 'Vegano', en: 'Vegan', de: 'Vegan', fr: 'Végan', es: 'Vegano', nl: 'Veganistisch', pl: 'Wegańskie', pt: 'Vegano', zh: '纯素'},
    dietVegetarian: {it: 'Vegetariano', en: 'Vegetarian', de: 'Vegetarisch', fr: 'Végétarien', es: 'Vegetariano', nl: 'Vegetarisch', pl: 'Wegetariańskie', pt: 'Vegetariano', zh: '素食'},
    // ── Ricerca piatti ──
    searchPlaceholder: {it: 'Cerca un piatto o un ingrediente', en: 'Search a dish or ingredient', de: 'Gericht oder Zutat suchen', fr: 'Chercher un plat ou un ingrédient', es: 'Buscar un plato o ingrediente', nl: 'Zoek een gerecht of ingrediënt', pl: 'Szukaj dania lub składnika', pt: 'Procurar um prato ou ingrediente', zh: '搜索菜品或配料'},
    searchLabel: {it: 'Cerca nel menù', en: 'Search the menu', de: 'Speisekarte durchsuchen', fr: 'Rechercher dans le menu', es: 'Buscar en el menú', nl: 'Zoeken in het menu', pl: 'Szukaj w menu', pt: 'Pesquisar no menu', zh: '搜索菜单'},
    searchClear: {it: 'Cancella ricerca', en: 'Clear search', de: 'Suche löschen', fr: 'Effacer la recherche', es: 'Borrar búsqueda', nl: 'Zoekopdracht wissen', pl: 'Wyczyść wyszukiwanie', pt: 'Limpar pesquisa', zh: '清除搜索'},
    searchNoResults: {it: 'Nessun piatto trovato', en: 'No dishes found', de: 'Keine Gerichte gefunden', fr: 'Aucun plat trouvé', es: 'Ningún plato encontrado', nl: 'Geen gerechten gevonden', pl: 'Nie znaleziono dań', pt: 'Nenhum prato encontrado', zh: '未找到菜品'},
    searchNoResultsHint: {it: 'Prova con un altro nome o ingrediente.', en: 'Try another name or ingredient.', de: 'Versuchen Sie einen anderen Namen oder eine andere Zutat.', fr: 'Essayez un autre nom ou ingrédient.', es: 'Prueba con otro nombre o ingrediente.', nl: 'Probeer een andere naam of ingrediënt.', pl: 'Spróbuj innej nazwy lub składnika.', pt: 'Experimente outro nome ou ingrediente.', zh: '请尝试其他名称或配料。'},
    // ── Locale che in questo momento non riceve ordini: mai dire perché ──
    ordersClosed: {it: 'In questo momento il locale non accetta ordini online', en: 'This venue is not accepting online orders right now', de: 'Das Lokal nimmt derzeit keine Online-Bestellungen an', fr: "Le restaurant n'accepte pas de commandes en ligne pour le moment", es: 'En este momento el local no acepta pedidos en línea', nl: 'Het restaurant neemt op dit moment geen online bestellingen aan', pl: 'Lokal obecnie nie przyjmuje zamówień online', pt: 'De momento o local não aceita pedidos online', zh: '餐厅目前不接受在线点餐'},
    ordersClosedHint: {it: 'Puoi comunque guardare il menù. Per ordinare rivolgiti direttamente al locale.', en: 'You can still browse the menu. To order, please contact the venue directly.', de: 'Sie können die Speisekarte weiterhin ansehen. Zum Bestellen wenden Sie sich bitte direkt an das Lokal.', fr: 'Vous pouvez toujours consulter le menu. Pour commander, adressez-vous directement au restaurant.', es: 'Puedes seguir viendo el menú. Para pedir, dirígete directamente al local.', nl: 'Je kunt het menu gewoon bekijken. Neem voor een bestelling rechtstreeks contact op met het restaurant.', pl: 'Nadal możesz przeglądać menu. Aby zamówić, zwróć się bezpośrednio do lokalu.', pt: 'Pode continuar a ver o menu. Para pedir, fale diretamente com o local.', zh: '您仍可浏览菜单。如需点餐，请直接联系餐厅。'},
    bookingsClosed: {it: 'In questo momento il locale non accetta prenotazioni online', en: 'This venue is not accepting online bookings right now', de: 'Das Lokal nimmt derzeit keine Online-Reservierungen an', fr: "Le restaurant n'accepte pas de réservations en ligne pour le moment", es: 'En este momento el local no acepta reservas en línea', nl: 'Het restaurant neemt op dit moment geen online reserveringen aan', pl: 'Lokal obecnie nie przyjmuje rezerwacji online', pt: 'De momento o local não aceita reservas online', zh: '餐厅目前不接受在线预订'},
    paymentsClosed: {it: 'In questo momento il locale non accetta pagamenti online', en: 'This venue is not accepting online payments right now', de: 'Das Lokal nimmt derzeit keine Online-Zahlungen an', fr: "Le restaurant n'accepte pas de paiements en ligne pour le moment", es: 'En este momento el local no acepta pagos en línea', nl: 'Het restaurant neemt op dit moment geen online betalingen aan', pl: 'Lokal obecnie nie przyjmuje płatności online', pt: 'De momento o local não aceita pagamentos online', zh: '餐厅目前不接受在线付款'},
    orderNotSent: {it: "Il tuo ordine non è stato inviato: verrà annullato da solo e non devi pagare nulla.", en: 'Your order was not sent: it will be cancelled automatically and you have nothing to pay.', de: 'Ihre Bestellung wurde nicht gesendet: Sie wird automatisch storniert und Sie müssen nichts bezahlen.', fr: "Votre commande n'a pas été envoyée : elle sera annulée automatiquement et vous n'avez rien à payer.", es: 'Tu pedido no se ha enviado: se cancelará solo y no tienes que pagar nada.', nl: 'Je bestelling is niet verzonden: ze wordt automatisch geannuleerd en je hoeft niets te betalen.', pl: 'Zamówienie nie zostało wysłane: zostanie automatycznie anulowane i nie musisz nic płacić.', pt: 'O seu pedido não foi enviado: será cancelado automaticamente e não tem de pagar nada.', zh: '您的订单未发送：将自动取消，无需付款。'},
    payAtVenue: {it: 'Puoi pagare direttamente al locale.', en: 'You can pay directly at the venue.', de: 'Sie können direkt im Lokal bezahlen.', fr: 'Vous pouvez payer directement au restaurant.', es: 'Puedes pagar directamente en el local.', nl: 'Je kunt rechtstreeks in het restaurant betalen.', pl: 'Możesz zapłacić bezpośrednio w lokalu.', pt: 'Pode pagar diretamente no local.', zh: '您可以直接在餐厅付款。'},
    notSent: {it: 'Non inviato', en: 'Not sent', de: 'Nicht gesendet', fr: 'Non envoyée', es: 'No enviado', nl: 'Niet verzonden', pl: 'Niewysłane', pt: 'Não enviado', zh: '未发送'},
    backToMenu: {it: 'Torna al menù', en: 'Back to the menu', de: 'Zurück zur Speisekarte', fr: 'Retour au menu', es: 'Volver al menú', nl: 'Terug naar het menu', pl: 'Wróć do menu', pt: 'Voltar ao menu', zh: '返回菜单'},
    searchResults: {it: 'Risultati', en: 'Results', de: 'Ergebnisse', fr: 'Résultats', es: 'Resultados', nl: 'Resultaten', pl: 'Wyniki', pt: 'Resultados', zh: '结果'},
    // ── Pagine del menu e scheda del piatto ──
    menuTitle: {it: 'Menù', en: 'Menu', de: 'Speisekarte', fr: 'Menu', es: 'Carta', nl: 'Menu', pl: 'Menu', pt: 'Menu', zh: '菜单'},
    menuSections: {it: 'Sezioni del menù', en: 'Menu sections', de: 'Bereiche der Speisekarte', fr: 'Sections du menu', es: 'Secciones de la carta', nl: 'Onderdelen van het menu', pl: 'Sekcje menu', pt: 'Secções do menu', zh: '菜单分类'},
    backToVenue: {it: 'Torna al sito del locale', en: 'Back to the venue page', de: 'Zurück zur Seite des Lokals', fr: 'Retour à la page du restaurant', es: 'Volver a la página del local', nl: 'Terug naar de pagina van het restaurant', pl: 'Wróć na stronę lokalu', pt: 'Voltar à página do local', zh: '返回餐厅主页'},
    noDishes: {it: 'Nessun piatto disponibile', en: 'No dishes available', de: 'Keine Gerichte verfügbar', fr: 'Aucun plat disponible', es: 'No hay platos disponibles', nl: 'Geen gerechten beschikbaar', pl: 'Brak dostępnych dań', pt: 'Nenhum prato disponível', zh: '暂无可选菜品'},
    noDishesHint: {it: 'Prova a rimuovere i filtri allergeni.', en: 'Try removing the allergen filters.', de: 'Entfernen Sie die Allergenfilter.', fr: 'Essayez de retirer les filtres allergènes.', es: 'Prueba a quitar los filtros de alérgenos.', nl: 'Probeer de allergenenfilters te verwijderen.', pl: 'Spróbuj usunąć filtry alergenów.', pt: 'Experimente remover os filtros de alergénios.', zh: '请尝试取消过敏原筛选。'},
    extras: {it: 'Aggiunte extra', en: 'Extras', de: 'Extras', fr: 'Suppléments', es: 'Extras', nl: "Extra's", pl: 'Dodatki', pt: 'Extras', zh: '加料'},
    searchExtra: {it: 'Cerca aggiunta...', en: 'Search extras...', de: 'Extras suchen...', fr: 'Chercher un supplément...', es: 'Buscar extra...', nl: "Extra's zoeken...", pl: 'Szukaj dodatku...', pt: 'Procurar extra...', zh: '搜索加料…'},
    noExtras: {it: 'Nessuna aggiunta trovata.', en: 'No extras found.', de: 'Keine Extras gefunden.', fr: 'Aucun supplément trouvé.', es: 'No se han encontrado extras.', nl: "Geen extra's gevonden.", pl: 'Nie znaleziono dodatków.', pt: 'Nenhum extra encontrado.', zh: '未找到加料。'},
    add: {it: 'Aggiungi', en: 'Add', de: 'Hinzufügen', fr: 'Ajouter', es: 'Añadir', nl: 'Toevoegen', pl: 'Dodaj', pt: 'Adicionar', zh: '加入'},
} as const;

/**
 * Nomi dei 14 allergeni (Reg. UE 1169/2011, Allegato II) nelle versioni linguistiche del regolamento,
 * scritti a mano: è un'informazione di sicurezza, non va tradotta in automatico. [nome completo, etichetta breve]
 */
const ALLERGEN_NAMES: Record<string, Record<number, [string, string]>> = {
    en: {1: ['Cereals containing gluten', 'Gluten'], 2: ['Crustaceans', 'Crustaceans'], 3: ['Eggs', 'Eggs'], 4: ['Fish', 'Fish'], 5: ['Peanuts', 'Peanuts'], 6: ['Soybeans', 'Soy'], 7: ['Milk', 'Milk'], 8: ['Nuts', 'Nuts'], 9: ['Celery', 'Celery'], 10: ['Mustard', 'Mustard'], 11: ['Sesame seeds', 'Sesame'], 12: ['Sulphur dioxide and sulphites', 'Sulphites'], 13: ['Lupin', 'Lupin'], 14: ['Molluscs', 'Molluscs']},
    de: {1: ['Glutenhaltiges Getreide', 'Gluten'], 2: ['Krebstiere', 'Krebstiere'], 3: ['Eier', 'Eier'], 4: ['Fisch', 'Fisch'], 5: ['Erdnüsse', 'Erdnüsse'], 6: ['Sojabohnen', 'Soja'], 7: ['Milch', 'Milch'], 8: ['Schalenfrüchte', 'Nüsse'], 9: ['Sellerie', 'Sellerie'], 10: ['Senf', 'Senf'], 11: ['Sesamsamen', 'Sesam'], 12: ['Schwefeldioxid und Sulphite', 'Sulfite'], 13: ['Lupinen', 'Lupinen'], 14: ['Weichtiere', 'Weichtiere']},
    fr: {1: ['Céréales contenant du gluten', 'Gluten'], 2: ['Crustacés', 'Crustacés'], 3: ['Œufs', 'Œufs'], 4: ['Poissons', 'Poisson'], 5: ['Arachides', 'Arachides'], 6: ['Soja', 'Soja'], 7: ['Lait', 'Lait'], 8: ['Fruits à coque', 'Fruits à coque'], 9: ['Céleri', 'Céleri'], 10: ['Moutarde', 'Moutarde'], 11: ['Graines de sésame', 'Sésame'], 12: ['Anhydride sulfureux et sulfites', 'Sulfites'], 13: ['Lupin', 'Lupin'], 14: ['Mollusques', 'Mollusques']},
    es: {1: ['Cereales que contienen gluten', 'Gluten'], 2: ['Crustáceos', 'Crustáceos'], 3: ['Huevos', 'Huevos'], 4: ['Pescado', 'Pescado'], 5: ['Cacahuetes', 'Cacahuetes'], 6: ['Soja', 'Soja'], 7: ['Leche', 'Leche'], 8: ['Frutos de cáscara', 'Frutos secos'], 9: ['Apio', 'Apio'], 10: ['Mostaza', 'Mostaza'], 11: ['Granos de sésamo', 'Sésamo'], 12: ['Dióxido de azufre y sulfitos', 'Sulfitos'], 13: ['Altramuces', 'Altramuces'], 14: ['Moluscos', 'Moluscos']},
    nl: {1: ['Glutenbevattende granen', 'Gluten'], 2: ['Schaaldieren', 'Schaaldieren'], 3: ['Eieren', 'Ei'], 4: ['Vis', 'Vis'], 5: ["Aardnoten (pinda's)", 'Pinda'], 6: ['Soja', 'Soja'], 7: ['Melk', 'Melk'], 8: ['Noten', 'Noten'], 9: ['Selderij', 'Selderij'], 10: ['Mosterd', 'Mosterd'], 11: ['Sesamzaad', 'Sesam'], 12: ['Zwaveldioxide en sulfieten', 'Sulfiet'], 13: ['Lupine', 'Lupine'], 14: ['Weekdieren', 'Weekdieren']},
    pl: {1: ['Zboża zawierające gluten', 'Gluten'], 2: ['Skorupiaki', 'Skorupiaki'], 3: ['Jaja', 'Jaja'], 4: ['Ryby', 'Ryby'], 5: ['Orzeszki ziemne (arachidowe)', 'Orzeszki ziemne'], 6: ['Soja', 'Soja'], 7: ['Mleko', 'Mleko'], 8: ['Orzechy', 'Orzechy'], 9: ['Seler', 'Seler'], 10: ['Gorczyca', 'Gorczyca'], 11: ['Nasiona sezamu', 'Sezam'], 12: ['Dwutlenek siarki i siarczyny', 'Siarczyny'], 13: ['Łubin', 'Łubin'], 14: ['Mięczaki', 'Mięczaki']},
    pt: {1: ['Cereais que contêm glúten', 'Glúten'], 2: ['Crustáceos', 'Crustáceos'], 3: ['Ovos', 'Ovos'], 4: ['Peixes', 'Peixe'], 5: ['Amendoins', 'Amendoins'], 6: ['Soja', 'Soja'], 7: ['Leite', 'Leite'], 8: ['Frutos de casca rija', 'Frutos de casca rija'], 9: ['Aipo', 'Aipo'], 10: ['Mostarda', 'Mostarda'], 11: ['Sementes de sésamo', 'Sésamo'], 12: ['Dióxido de enxofre e sulfitos', 'Sulfitos'], 13: ['Tremoço', 'Tremoço'], 14: ['Moluscos', 'Moluscos']},
    zh: {1: ['含麸质的谷物', '麸质'], 2: ['甲壳类动物', '甲壳类'], 3: ['蛋类', '蛋'], 4: ['鱼类', '鱼'], 5: ['花生', '花生'], 6: ['大豆', '大豆'], 7: ['奶及奶制品', '奶'], 8: ['坚果', '坚果'], 9: ['芹菜', '芹菜'], 10: ['芥末', '芥末'], 11: ['芝麻', '芝麻'], 12: ['二氧化硫和亚硫酸盐', '亚硫酸盐'], 13: ['羽扇豆', '羽扇豆'], 14: ['软体动物', '软体动物']},
};

/** Nome dell'allergene nella lingua del menu; null = usa il nome italiano canonico. */
export const allergenName = (id: number, lang: string, short = false): string | null => {
    const entry = ALLERGEN_NAMES[lang]?.[id];
    return entry ? entry[short ? 1 : 0] : null;
};

export type MenuStringKey = keyof typeof STRINGS;

export const menuText = (key: MenuStringKey, lang: string): string => {
    const entry = STRINGS[key] as Record<string, string>;
    return entry[lang] ?? entry.it;
};

/** t('order') nella lingua scelta dal cliente; italiano se manca la traduzione. */
export const useMenuT = () => {
    const {menuLang} = useData();
    return (key: MenuStringKey) => menuText(key, menuLang);
};

/**
 * Formati più comuni (birre, pizze) in inglese. Il nome del formato non ha una traduzione nel catalogo e
 * identifica la scelta nell'ordine: qui cambia solo ciò che si legge, un nome non in elenco resta com'è.
 */
const SIZE_NAMES_EN: Record<string, string> = {
    piccola: 'Small', piccolo: 'Small', media: 'Medium', medio: 'Medium', grande: 'Large',
    pinta: 'Pint', 'mezza pinta': 'Half pint', litro: 'Litre', 'mezzo litro': 'Half litre',
};
export const sizeName = (name: string, lang: string): string =>
    (lang === 'en' && SIZE_NAMES_EN[name.trim().toLowerCase()]) || name;

const DIETARY_KEYS: Record<string, MenuStringKey> = {
    'senza-glutine': 'dietGlutenFree', 'gluten-free': 'dietGlutenFree',
    'senza-lattosio': 'dietLactoseFree', 'lactose-free': 'dietLactoseFree',
    'vegano': 'dietVegan', 'vegan': 'dietVegan',
    'vegetariano': 'dietVegetarian', 'vegetarian': 'dietVegetarian',
};

/** Etichetta di un tag dietetico ("senza-lattosio" → "Senza lattosio"); tag sconosciuti: slug leggibile. */
export const dietaryTagLabel = (tag: string, lang: string): string => {
    const key = DIETARY_KEYS[tag.trim().toLowerCase()];
    if (key) return menuText(key, lang);
    const text = tag.replace(/[-_]+/g, ' ').trim();
    return text.charAt(0).toUpperCase() + text.slice(1);
};
