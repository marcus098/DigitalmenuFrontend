import * as React from 'react';
import {useLoginContext} from "../Context/LoginContext";
import CustomLoading from "../Components/CustomLoading";
import Navbar from "./Navbar";
import FooterNavbar from "./FooterNavbar";
import {MOBILE_WIDTH} from "../Utilities/Utilities";
import Sidebar from "./Sidebar";
import NotificationDisplay from "../Components/NotificationDisplay";
import {Navigate, Outlet, useLocation, useParams} from "react-router";
import {IS_ADMIN, IS_DELIVERY, IS_WAITER} from "../types";
import ImpersonationBanner from "../Components/ImpersonationBanner";
import {useUtilitiesContext} from "../Context/UtilitiesContext";
import {useEntitlements} from "../Context/EntitlementsContext";
import {modulesForPage} from "./pageModules";
import UpgradeNotice from "../Components/UpgradeNotice";
import {useEffect} from "react";
import Header from "../Components/Header";
import Footer from "../Components/Footer";
import {useT, useUiLocale} from "../uiLang";

// Pagine della dashboard aperte al cameriere: tutto il resto (menu in modifica, cassa, analytics,
// camerieri, impostazioni...) è solo del titolare e il backend risponderebbe comunque con un errore.
const WAITER_PAGES = ["home", "menu", "tables", "orders", "reservations", "consegne", "profile"];
// Rider (ROLE_DELIVERY): solo la vista Consegne e il profilo.
const RIDER_PAGES = ["consegne", "profile"];

const Layout: React.FC = () => {
    const { loading, isSuperadmin, checkVariable } = useLoginContext()
    const { screen } = useUtilitiesContext()
    const { hasAny, trial, endsAt } = useEntitlements()
    const t = useT()
    const locale = useUiLocale()
    const trialEnd = trial && endsAt ? new Date(endsAt).toLocaleDateString(locale, { day: 'numeric', month: 'long' }) : null
    const { localname } = useParams()
    const location = useLocation()

    useEffect(() => {

    }, [screen]);

    // Il superadmin (fuori da una sessione di supporto) non ha un locale: torna alla console
    if (!loading && isSuperadmin) return <Navigate to="/superadmin" replace />

    const page = (location.pathname.split("/Dashboard/")[1] || "").split("/")[0].toLowerCase()
    const pageModules = modulesForPage(page)
    const isRider = !loading && checkVariable(IS_DELIVERY) && !checkVariable(IS_ADMIN) && !checkVariable(IS_WAITER)

    // Rider: vede solo le consegne (anche la Home dopo il login porta lì)
    if (isRider && !RIDER_PAGES.includes(page)) return <Navigate to={`/${localname}/Dashboard/Consegne`} replace />

    // Cameriere su una pagina riservata al titolare → torna alla Home
    if (!loading && checkVariable(IS_WAITER) && !checkVariable(IS_ADMIN)) {
        if (page && !WAITER_PAGES.includes(page)) return <Navigate to={`/${localname}/Dashboard/Home`} replace />
    }

    return (
        <>
            {loading ? <CustomLoading isFullPage={true} message={""} /> :
                <div className="flex flex-col min-h-screen">
                    {/* Banner sessione di supporto + Navbar (Header) */}
                    <div className="sticky top-0 z-40">
                        <ImpersonationBanner />
                        <Header />
                        {trialEnd && checkVariable(IS_ADMIN) && (
                            <div className="bg-primary-50 border-b border-primary-100 px-4 py-1.5 text-center text-xs text-primary-800">
                                {t(`Prova gratuita: tutte le funzioni sono attive fino al ${trialEnd}. Dopo, il locale passa al pacchetto gratuito (menu e sito).`, `Free trial: all features are active until ${trialEnd}. After that, the venue moves to the free plan (menu and website).`)}
                            </div>
                        )}
                    </div>

                    {/* Sidebar per Desktop */}
                    {/*screen.screen === "DESKTOP" && <Sidebar />*/}

                    {/* Contenuto principale */}
                    <div className={`flex-1 bg-slate-100 ${page === "consegne" ? "px-3 py-4 sm:p-6" : "p-6"}`}>
                        {/* Pagina di un modulo fuori dal pacchetto: avviso al posto del contenuto (il server la bloccherebbe comunque) */}
                        {pageModules && !hasAny(pageModules)
                            ? <UpgradeNotice modules={pageModules} isAdmin={checkVariable(IS_ADMIN)} />
                            : <Outlet />}
                    </div>

                    {/* Footer per dispositivi mobili
                    {screen.screen !== "DESKTOP" && <Footer />}*/}

                    {/* Notifiche */}
                    <NotificationDisplay />
                </div>
            }
        </>
    );
}

    //return(
    //    <>
    //        {loading ? <CustomLoading isFullPage={true} message={""}/> :
    //        <div>
    //            <Navbar/>
    //            {screen.screen === "DESKTOP" && <Sidebar/>}
    //            <div className={"relative bg-slate-100 min-w-[100%] min-h-[100%]"} style={{minHeight: "calc(100vh - max(10vh, 25px) - 100px)", marginTop: "max(10vh, 25px)", marginBottom: "100px"}}>
    //                <Outlet />
    //            </div>
    //            {screen.screen !== "DESKTOP" && <FooterNavbar/>}
    //            <NotificationDisplay/>
    //        </div>
    //        }
    //    </>
    //)
//}

export default Layout;