import React from 'react';
import { useNavigate, useParams } from 'react-router';
import { useMenuT } from '../../Client/menuI18n';

/**
 * Al posto di carrello, checkout, pagamento e pagine del tavolo quando il locale ha il menu di sola consultazione
 * (vedi useVenueModules). Dice solo che cosa può fare il cliente, mai perché il locale non riceve ordini.
 */
const OrdersClosed: React.FC<{ title?: string; hint?: string }> = ({ title, hint }) => {
    const t = useMenuT();
    const navigate = useNavigate();
    const { localname } = useParams();
    return (
        <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--menu-bg)' }}>
            <div role="status" className="max-w-sm w-full text-center p-6" style={{ borderRadius: 'var(--menu-radius)', background: 'var(--menu-surface)', border: '1px solid var(--menu-border)' }}>
                <h1 className="font-semibold mb-2" style={{ color: 'var(--menu-text)', fontFamily: 'var(--menu-font-display)', fontSize: '1.4rem' }}>
                    {title ?? t('ordersClosed')}
                </h1>
                <p className="text-sm mb-5" style={{ color: 'var(--menu-muted)', fontFamily: 'var(--menu-font-body)' }}>
                    {hint ?? t('ordersClosedHint')}
                </p>
                <button
                    type="button"
                    onClick={() => navigate(`/${localname}/Categories`)}
                    className="menu-focus inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold"
                    style={{ borderRadius: 'var(--menu-radius)', background: 'var(--menu-accent)', color: 'var(--menu-accent-text)', fontFamily: 'var(--menu-font-body)' }}
                >
                    {t('backToMenu')}
                </button>
            </div>
        </div>
    );
};

export default OrdersClosed;
