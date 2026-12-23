 import React, { createContext, useState, ReactNode, useContext, useEffect } from 'react';
import {deleteCookie, setCookie} from "../Utilities/Utilities";
import {tr} from "../uiLang";
import {changePassword, check, getToken, login, logout as logoutApi, updateProfileApi} from "../Utilities/api";
import {useNavigate, useParams} from "react-router";
import {User, LoginResponse, LoginContextType, IS_SUPERADMIN} from "../types";
import {
    clearImpersonationStorage, endImpersonation, getImpersonation, ImpersonationInfo, isImpersonationExpired,
} from "../Utilities/impersonation";
import {UserProfile} from "../Dashboard/Pages/ProfilePage";

export const LoginContext = createContext<LoginContextType | undefined>(undefined);

export const useLoginContext = () => {
    const context = useContext(LoginContext);
    if (!context) {
        throw new Error('useLoginContext must be used within a LoginProvider');
    }
    return context;
};

const isSuperadminValue = (controlsVariable: number | undefined | null) =>
    !!controlsVariable && controlsVariable > 0 && controlsVariable % IS_SUPERADMIN === 0

const onSuperadminPath = () => window.location.pathname.toLowerCase().startsWith("/superadmin")

/** Pagine di accesso: se la sessione non c'è, da qui non si rimanda a /login. */
const onAuthEntryPage = () => {
    const href = window.location.href
    return href.includes("/register") || href.includes("/login") || window.location.pathname.startsWith("/sso/")
}

/**
 * Pagina da aprire dopo l'accesso: `from` (già filtrato come percorso interno) solo se appartiene all'area
 * dell'utente, altrimenti la home del ruolo (console per il superadmin, dashboard del locale per gli altri).
 */
const landingPathFor = (data: LoginResponse, from?: string | null): string => {
    const superadmin = isSuperadminValue(data.controlsVariable)
    const area = superadmin ? "/superadmin" : "/" + data.localname + "/Dashboard"
    const home = superadmin ? "/superadmin" : area + "/Home"
    if (!from) return home
    const path = from.split(/[?#]/)[0].toLowerCase()
    const prefix = area.toLowerCase()
    return path === prefix || path.startsWith(prefix + "/") ? from : home
}

type LoginProviderProps = {
    children: ReactNode
    /** Salta la verifica della sessione all'avvio (ritorno da Account Axiom: la sessione sta per essere creata). */
    skipInitialCheck?: boolean
}

export const LoginProvider: React.FC<LoginProviderProps> = ({ children, skipInitialCheck = false }) => {
    const [loading, setLoading] = useState<boolean>(!skipInitialCheck)
    const [transparentLoading, setTransparentLoading] = useState<boolean>(false)
    const [authorized, setAuthorized] = useState<boolean>(false)
    const [user, setUser] = useState<User | null>(null);
    const [errorType, setErrorType] = useState<'credenziali' | 'connection' | 'billing' | null>(null)
    const { localname } = useParams()
    const navigate = useNavigate()
    // Sessione di supporto attiva in questa scheda (letta da sessionStorage: sopravvive al reload)
    const [impersonation] = useState<ImpersonationInfo | null>(() => getImpersonation())

    useEffect(() => {
        if (impersonation && isImpersonationExpired(impersonation)) {
            endImpersonation()
            return
        }
        if (skipInitialCheck) return
        _check()
    }, [])

    const _check = async() => {
        try{
            if(!loading)
                setLoading(true)
            const response = await check();

            if(response){
                if(response.status === 200 && response.data && response.data.status === 200) {
                    const userTmp: User = {
                        name: response.data.name,
                        idAgency: response.data.idAgency,
                        email: response.data.email || "",
                        localname: response.data.localname,
                        controlsVariable: response.data.controlsVariable
                    }
                    setUser(userTmp)
                    setAuthorized(true)
                    // Mai rinnovare/sovrascrivere il cookie durante una sessione di supporto:
                    // il cookie rf_token contiene ancora la sessione del superadmin.
                    if (response.data.isNew && !getImpersonation()) {
                        setCookie('rf_token', response.data.accessToken, response.data.time || 1)
                    }
                    if (isSuperadminValue(response.data.controlsVariable)) {
                        // Il superadmin non ha un locale: la sua home è la console
                        if (!onSuperadminPath()) navigate("/superadmin")
                    } else {
                        if(onSuperadminPath() || response.data.localname !== localname){
                            navigate("/" + response.data.localname + "/Dashboard/Home")
                        }
                        if(window.location.href.includes("/login")){
                            navigate("/" + response.data.localname + "/Dashboard/Home")
                        }
                    }
                }
                if(response.status === 402 && getImpersonation()){
                    // Locale bloccato per fatturazione: non toccare il cookie del superadmin
                    endImpersonation()
                } else if(response.status === 402){
                    setAuthorized(false)
                    setUser(null)
                    deleteCookie("rf_token")
                    setTransparentLoading(false)
                    navigate("/login?reason=billing")
                }
                if(response.status === 401){
                    _deleteAuthorized("Accesso negato")
                }
                if(response.status === 403){
                    _deleteAuthorized("Accesso negato")
                }
                if(response.status === -1){
                    _deleteAuthorized("Accesso negato")
                }
                setLoading(false)
            }else{
                setAuthorized(false)
                setUser(null)
                if(!onAuthEntryPage()) {
                    navigate("/login")
                }
                setLoading(false)
            }
        }catch (error){
            if(!onAuthEntryPage()) {
                navigate("/login")
            }
            setLoading(false)
        }
    }

    const _deleteAuthorized = (message: string) => {
        if (getImpersonation()) {
            // Token di supporto non più valido: torna alla sessione superadmin
            endImpersonation()
            return message
        }
        if(authorized) {
            setAuthorized(false);
            setUser(null);
        }
        deleteCookie("rf_token")
        setTransparentLoading(false)
        navigate("/login")
        return message;
    }

    /**
     * Applica una risposta di login (POST /api/login o scambio del codice di Account Axiom): con status 200
     * salva il cookie, imposta l'utente e apre la pagina del ruolo; 406/408 aprono le pagine dedicate.
     * true = risposta gestita (sessione aperta o pagina dedicata aperta), false = accesso non riuscito.
     */
    const loginWithAuthResponse = (
        data: LoginResponse | null | undefined,
        options: { from?: string | null, replace?: boolean } = {},
    ): boolean => {
        if (!data) return false
        const navOptions = { replace: !!options.replace }
        if (data.status === 200) {
            // Un nuovo accesso esplicito chiude qualsiasi sessione di supporto residua in questa scheda
            clearImpersonationStorage()
            setErrorType(null)
            setAuthorized(true)
            setCookie("rf_token", data.accessToken, data.time || 1)
            setUser({
                name: data.name,
                email: data.email || "",
                localname: data.localname, idAgency: data.idAgency,
                controlsVariable: data.controlsVariable
            })
            setLoading(false)
            navigate(landingPathFor(data, options.from), navOptions)
            return true
        }
        if (data.status === 406) {
            navigate("/confirmByAdmin", navOptions)
            deleteCookie("rf_token")
            return true
        }
        if (data.status === 408) {
            const code = data.localname
            const id = data.name
            navigate("/emailNotConfirmed/" + id + "/" + code, navOptions)
            deleteCookie("rf_token")
            return true
        }
        deleteCookie("rf_token")
        return false
    }

    const _login = async (email: string, password: string, recaptchaToken?: string): Promise<string | null> => {
        setTransparentLoading(true)
        // Un nuovo login esplicito chiude qualsiasi sessione di supporto residua in questa scheda
        clearImpersonationStorage()
        try {
            const response = await login(email, password, recaptchaToken);
            // 403 = verifica reCAPTCHA non superata, 429 = troppi tentativi: il backend manda già il messaggio in italiano
            if (response && !response.data && (response.status === 403 || response.status === 429)) {
                deleteCookie("rf_token")
                setTransparentLoading(false)
                return response.message || tr("Accesso temporaneamente bloccato. Riprova tra qualche minuto.", "Sign-in temporarily blocked. Please try again in a few minutes.")
            }
            if(response && response.data){
                if (loginWithAuthResponse(response.data)) {
                    // la pagina di destinazione (dashboard, console o pagine 406/408) prende il posto del login
                    if (response.data.status === 200) return null
                } else if(response.data.status === 401){
                    setErrorType("credenziali")
                }
            }else{
                setErrorType('connection')
            }
        } catch (error) {
            setErrorType('connection')
        }
        setTransparentLoading(false)
        return null
    }

    const changePasswordFunc = async (oldPassword: string, newPassword: string ): Promise<boolean> => {
        let status = false
        try{
            const tmp: any = await changePassword(oldPassword, newPassword);
            if(tmp.status === 200){
                status = true
            }
        }catch (error){
        }
        return status;
    }

    const updateProfileFunc = async (updateProfile: UserProfile): Promise<boolean> => {
        let status: boolean = false
        try{
            const tmp: any = await updateProfileApi(updateProfile);
            if(tmp.status === 200 && user){
                status = true
                setUser({
                    name: updateProfile.name,
                    email: updateProfile.email,
                    address: updateProfile.address,
                    phone: updateProfile.phone,
                    localname: user.localname || "",
                    idAgency: user.idAgency || -1,
                    controlsVariable: user.controlsVariable
                })
            }
        }catch (error){
        }
        return status;
    }

    const checkVariable = (value: number) => {
        if(!user)
            return false
        return user.controlsVariable % value === 0
    }

    const logout = async () => {
        if (getImpersonation()) {
            // Durante il supporto "Logout" = "Esci dal supporto": si torna al superadmin
            endImpersonation()
            return
        }
        // Il token serve al backend per chiudere la sessione: si legge prima di cancellare il cookie
        const token = getToken()
        clearImpersonationStorage()
        deleteCookie("rf_token")
        setAuthorized(false)
        setUser(null)
        // Accesso con Account Axiom: si chiude anche la sessione di Account Axiom, che poi riporta al login
        const ssoLogoutUrl = await logoutApi(token)
        if (ssoLogoutUrl) {
            window.location.assign(ssoLogoutUrl)
            return
        }
        window.location.href = "/login"
    };

    return (
        <LoginContext.Provider value={{
            _login, loginWithAuthResponse, logout, changePasswordFunc, updateProfileFunc, checkVariable, transparentLoading, loading, user, errorType,
            isSuperadmin: !impersonation && isSuperadminValue(user?.controlsVariable),
            impersonation,
            exitImpersonation: endImpersonation,
        }}>
            {children}
        </LoginContext.Provider>
    );
};