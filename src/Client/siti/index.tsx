import React, { lazy, Suspense } from 'react';
import CustomLoading from '../../Components/CustomLoading';
import { SitoKey } from './elenco';
import type { SitoProps } from './dati';

/** Ogni sito è un pezzo a parte del pacchetto: chi apre una pizzeria non scarica il codice degli altri. */
const VISTE: Record<SitoKey, React.LazyExoticComponent<React.FC<SitoProps>>> = {
    tribunali: lazy(() => import('./Tribunali')),
    marea: lazy(() => import('./Marea')),
    brace: lazy(() => import('./Brace')),
    bancone: lazy(() => import('./Bancone')),
    cambio: lazy(() => import('./Cambio')),
    maiolica: lazy(() => import('./Maiolica')),
    ortica: lazy(() => import('./Ortica')),
};

const SitoAutore: React.FC<SitoProps & { sito: SitoKey }> = ({ sito, ...p }) => {
    const Vista = VISTE[sito];
    return <Suspense fallback={<CustomLoading />}><Vista {...p} /></Suspense>;
};
export default SitoAutore;
