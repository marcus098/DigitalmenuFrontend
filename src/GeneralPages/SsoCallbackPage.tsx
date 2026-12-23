import React, {useEffect, useRef} from 'react';
import {useNavigate} from "react-router";
import {useLoginContext} from "../Context/LoginContext";
import CustomLoading from "../Components/CustomLoading";
import {ssoExchange} from "../Utilities/api";
import {safeReturnPath} from "../Utilities/sso";
import {useT} from "../uiLang";

/**
 * Ritorno da Account Axiom (/sso/callback?code=…&from=…): scambia il codice monouso con la sessione e
 * prosegue come un login con password (cookie, utente, pagina del ruolo). In caso di errore torna al login.
 */
const SsoCallbackPage: React.FC = () => {
    const navigate = useNavigate();
    const {loginWithAuthResponse} = useLoginContext();
    const t = useT();
    // Il codice vale una volta sola: in StrictMode l'effetto parte due volte, lo scambio no
    const started = useRef(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;

        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        const from = safeReturnPath(params.get('from'));
        // Il codice sparisce subito dall'indirizzo e dalla cronologia
        window.history.replaceState(window.history.state, '', window.location.pathname);

        const fail = () => navigate('/login?sso_error=failed', {replace: true});
        if (!code) {
            fail();
            return;
        }
        ssoExchange(code)
            .then(res => {
                if (!loginWithAuthResponse(res.data, {from, replace: true})) fail();
            })
            .catch(fail);
    }, []);

    return <CustomLoading isTransparent={false} message={t('Accesso con SSO in corso...', 'Signing in with SSO...')} isFullPage={true} />;
};

export default SsoCallbackPage;
