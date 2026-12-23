import {
    ChefHat, UtensilsCrossed, Pizza, Sandwich, Beef, Fish, Wheat, Leaf,
    Carrot, Wine, Beer, Coffee, IceCream, Cake, Flame, Heart, Star, Award,
    Truck, ShoppingBag, Clock, MapPin, Users, Sparkles, Zap, Smartphone,
    Apple, Cookie, Soup, Croissant,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { tr } from '../uiLang';

/**
 * Catalogo icone disponibili per le "feature card" della landing.
 * Le chiavi sono stabili e vengono salvate nel campo `icon` della feature.
 * Aggiungerne è sicuro: le vecchie chiavi continuano a risolversi e le emoji
 * legacy (es. "🥩") sono mostrate come testo via fallback in FeatureIcon.
 */
export const FEATURE_ICONS: { key: string; label: string; Cmp: LucideIcon }[] = [
    { key: 'chef-hat',         get label() { return tr('Chef', 'Chef'); },         Cmp: ChefHat },
    { key: 'utensils-crossed', get label() { return tr('Cucina', 'Kitchen'); },       Cmp: UtensilsCrossed },
    { key: 'pizza',            get label() { return tr('Pizza', 'Pizza'); },        Cmp: Pizza },
    { key: 'sandwich',         get label() { return tr('Panino', 'Sandwich'); },       Cmp: Sandwich },
    { key: 'croissant',        get label() { return tr('Pasticceria', 'Pastry'); },  Cmp: Croissant },
    { key: 'soup',             get label() { return tr('Zuppa', 'Soup'); },        Cmp: Soup },
    { key: 'beef',             get label() { return tr('Carne', 'Meat'); },        Cmp: Beef },
    { key: 'fish',             get label() { return tr('Pesce', 'Fish'); },        Cmp: Fish },
    { key: 'wheat',            get label() { return tr('Pane / Grano', 'Bread / Grain'); }, Cmp: Wheat },
    { key: 'leaf',             get label() { return tr('Fresco / Bio', 'Fresh / Organic'); }, Cmp: Leaf },
    { key: 'carrot',           get label() { return tr('Vegetali', 'Vegetables'); },     Cmp: Carrot },
    { key: 'apple',            get label() { return tr('Frutta', 'Fruit'); },       Cmp: Apple },
    { key: 'wine',             get label() { return tr('Vino', 'Wine'); },         Cmp: Wine },
    { key: 'beer',             get label() { return tr('Birra', 'Beer'); },        Cmp: Beer },
    { key: 'coffee',           get label() { return tr('Caffè', 'Coffee'); },        Cmp: Coffee },
    { key: 'ice-cream',        get label() { return tr('Gelato', 'Ice cream'); },       Cmp: IceCream },
    { key: 'cake',             get label() { return tr('Dolci', 'Desserts'); },        Cmp: Cake },
    { key: 'cookie',           get label() { return tr('Biscotti', 'Biscuits'); },     Cmp: Cookie },
    { key: 'flame',            get label() { return tr('Grill', 'Grill'); },        Cmp: Flame },
    { key: 'heart',            get label() { return tr('Passione', 'Passion'); },     Cmp: Heart },
    { key: 'star',             get label() { return tr('Qualità', 'Quality'); },      Cmp: Star },
    { key: 'award',            get label() { return tr('Premiato', 'Award-winning'); },     Cmp: Award },
    { key: 'sparkles',         get label() { return tr('Speciale', 'Special'); },     Cmp: Sparkles },
    { key: 'truck',            get label() { return tr('Delivery', 'Delivery'); },     Cmp: Truck },
    { key: 'shopping-bag',     get label() { return tr('Asporto', 'Takeaway'); },      Cmp: ShoppingBag },
    { key: 'clock',            get label() { return tr('Veloce', 'Fast'); },       Cmp: Clock },
    { key: 'zap',              get label() { return tr('Rapidità', 'Speed'); },     Cmp: Zap },
    { key: 'map-pin',          get label() { return tr('Km Zero', 'Locally sourced'); },      Cmp: MapPin },
    { key: 'users',            get label() { return tr('Famiglia', 'Family'); },     Cmp: Users },
    { key: 'smartphone',       get label() { return tr('QR Code', 'QR Code'); },      Cmp: Smartphone },
];

export const FEATURE_ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
    FEATURE_ICONS.map(i => [i.key, i.Cmp])
);
