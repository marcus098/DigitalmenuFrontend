import { useMemo } from 'react';
import { useData } from '../Context/DataContext';
import { localizeConfig, parseLandingConfig } from './landing/landingConfig';
import { usePreviewStyles } from './usePreviewStyles';

/** Scelte del locale che valgono anche nelle pagine del menu, nella lingua che il cliente sta leggendo. */
export function useVenueOptions() {
    const { menuLang } = useData();
    const styles = usePreviewStyles();
    return useMemo(() => {
        const base = parseLandingConfig((styles as any)?.landingConfig);
        const config = base && localizeConfig(base, menuLang);
        const avviso = config?.global.noticeInMenu ? config.sections.find(s => s.type === 'announcement' && s.enabled) : undefined;
        return {
            /** Il locale non ha ancora dichiarato gli allergeni: niente filtro e mai "nessun allergene". */
            allergensPending: !!config?.global.allergensPending,
            notice: avviso?.type === 'announcement' ? avviso.text.trim() : '',
            description: base?.translations?.[menuLang]?.style?.description as string | undefined ?? ((styles as any)?.description as string | undefined),
            address: base?.translations?.[menuLang]?.style?.address as string | undefined ?? styles?.address,
            light: !!config?.global.light,
            drawing: config?.global.drawing || '',
        };
    }, [styles, menuLang]);
}
