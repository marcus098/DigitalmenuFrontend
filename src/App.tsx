import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import './App.css';
import { BrowserRouter, Navigate, Route, Routes, unstable_HistoryRouter as HistoryRouter } from "react-router";
import { createVenueHistory, resolveVenueHost, venueHostLabel } from "./Utilities/venueHost";
import { UtilitiesProvider } from "./Context/UtilitiesContext";
import { LoginProvider } from "./Context/LoginContext";
import { EntitlementsProvider } from "./Context/EntitlementsContext";
import { DataProvider } from "./Context/DataContext";
import { NotificationProvider } from "./Context/NotificationContext";
import { HistoryProvider } from "./Context/HistoryContext";
import { CookieConsentProvider } from "./Context/CookieConsentContext";
import CookieBanner from "./Components/CookieConsent/CookieBanner";
import NotificationDisplay from "./Components/NotificationDisplay";
import Layout from "./Dashboard/Layout";
import MenuThemeProvider from "./Components/Client/MenuThemeProvider";

// Pagine sempre necessarie (piccole, fuori da route lazy)
import LoginPage from "./GeneralPages/LoginPage";
import SsoCallbackPage from "./GeneralPages/SsoCallbackPage";
import SignupPage from "./GeneralPages/SignupPage";
import CardStatusPage from "./All/CardStatusPage";
import WaiterSignupPage from "./Dashboard/Pages/WaiterSignupPage";
import ConfirmEmailPage from "./Dashboard/Pages/ConfirmEmailPage";
import WaiterAccountPendingAdminApproval from "./Dashboard/Pages/WaiterAccountPendingAdminApproval";
import EmailNotConfirmedPage from "./Dashboard/Pages/EmailNotConfirmedPage";
import SiteAccessGate from "./Client/SiteAccessGate";

// Sito vetrina ("/") e pagina invito riservata — lazy loaded
const LandingPage       = lazy(() => import("./Landing/LandingPage"));
const FounderInvitePage = lazy(() => import("./Landing/FounderInvitePage"));
const SeoPage           = lazy(() => import("./Landing/SeoPage"));
import { PAGE_PAIRS, isGuidePath, isLegalPath } from "./Landing/lang";
const GuidePage         = lazy(() => import("./Landing/GuidePage"));

// Legal — lazy loaded
const PrivacyPolicyPage = lazy(() => import("./GeneralPages/PrivacyPolicyPage"));
const CookiePolicyPage  = lazy(() => import("./GeneralPages/CookiePolicyPage"));
const DeleteAccountPage = lazy(() => import("./GeneralPages/DeleteAccountPage"));

// Dashboard — lazy loaded
const ProfilePage          = lazy(() => import("./Dashboard/Pages/ProfilePage"));
const QRCodePage           = lazy(() => import("./Dashboard/Pages/QRCodePage"));
const HomePage             = lazy(() => import("./Dashboard/Pages/HomePage"));
const MenuPage             = lazy(() => import("./Dashboard/Pages/MenuPage"));
const ProductPage          = lazy(() => import("./Dashboard/Pages/ProductPage"));
const IngredientsPage      = lazy(() => import("./Dashboard/Pages/IngredientsPage"));
const TablesPage           = lazy(() => import("./Dashboard/Pages/TablesPage"));
const OrderPage            = lazy(() => import("./Dashboard/Pages/OrderPage"));
const WaitersPage          = lazy(() => import("./Dashboard/Pages/WaitersPage"));
const CategoryPage         = lazy(() => import("./Dashboard/Pages/CategoryPage"));
const IngredientPage       = lazy(() => import("./Dashboard/Pages/IngredientPage"));
const CategoriesPage       = lazy(() => import("./Dashboard/Pages/CategoriesPage"));
const DocumentsPage        = lazy(() => import("./Dashboard/Pages/DocumentsPage"));
const LoyaltyCardsPage     = lazy(() => import("./Dashboard/Pages/LoyaltyCardsPage"));
const LayoutPage           = lazy(() => import("./Dashboard/Pages/LayoutPage"));
const MenuLanguagesPage    = lazy(() => import("./Dashboard/Pages/MenuLanguagesPage"));
const TakeawaySlotsPage    = lazy(() => import("./Dashboard/Pages/TakeawaySlotsPage"));
const PrintersPage         = lazy(() => import("./Dashboard/Pages/PrintersPage"));
const ReservationsPage     = lazy(() => import("./Dashboard/Pages/ReservationsPage"));
const CassaPage            = lazy(() => import("./Dashboard/Pages/CassaPage"));
const PaymentsSettingsPage = lazy(() => import("./Dashboard/Pages/PaymentsSettingsPage"));
const AnalyticsPage        = lazy(() => import("./Dashboard/Pages/AnalyticsPage"));
const WaiterAnalyticsPage  = lazy(() => import("./Dashboard/Pages/WaiterAnalyticsPage"));
const DeliverySettingsPage = lazy(() => import("./Dashboard/Pages/DeliverySettingsPage"));
const RiderPage            = lazy(() => import("./Dashboard/Pages/RiderPage"));

// Superadmin (console piattaforma) — lazy loaded
const SuperadminLayout     = lazy(() => import("./Superadmin/SuperadminLayout"));
const SuperadminHomePage   = lazy(() => import("./Superadmin/SuperadminHomePage"));
const SuperadminAgencyPage = lazy(() => import("./Superadmin/SuperadminAgencyPage"));
const SuperadminAuditPage  = lazy(() => import("./Superadmin/SuperadminAuditPage"));

// Client — lazy loaded
const VenueLandingPage     = lazy(() => import("./Client/Pages/VenueLandingPage"));
const ClientCategoriesPage = lazy(() => import("./Client/Pages/ClientCategoriesPage"));
const ClientProductsPage   = lazy(() => import("./Client/Pages/ProductsPage"));
const ClientProductPage    = lazy(() => import("./Client/Pages/ClientProductPage"));
const CartPage             = lazy(() => import("./Client/Pages/CartPage"));
const HistoryOrdersPage    = lazy(() => import("./Client/Pages/HistoryOrdersPage"));
const OrderStatusPage      = lazy(() => import("./Client/Pages/OrderStatusPage"));
const PaymentPage          = lazy(() => import("./Client/Pages/PaymentPage"));
const DeliveryCheckoutPage = lazy(() => import("./Client/Pages/DeliveryCheckoutPage"));
const TableAccessCodePage      = lazy(() => import("./Client/Pages/TableAccessCodePage"));
const TableSessionWaitingPage  = lazy(() => import("./Client/Pages/TableSessionWaitingPage"));
const TableLivePage            = lazy(() => import("./Client/Pages/TableLivePage"));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-neutral-50">
    <div className="w-8 h-8 border-4 border-primary-400 border-t-transparent rounded-full animate-spin" />
  </div>
);

// NotificationProvider sta fuori da DataProvider: così anche i messaggi dei dati (nuovo ordine, errori su ordini
// e tavoli) finiscono nel riquadro che la pagina mostra
const WaiterRoutes = () => (
  <LoginProvider>
    <NotificationProvider>
      <DataProvider dashboard={false} waiters={true}>
        <MenuThemeProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path={"/Categories"} element={<ClientCategoriesPage />} />
              <Route path={"/Products/:idCategory"} element={<ClientProductsPage />} />
              <Route path={"/cart"} element={<CartPage waiter={true} />} />
            </Routes>
          </Suspense>
          <NotificationDisplay />
        </MenuThemeProvider>
      </DataProvider>
    </NotificationProvider>
  </LoginProvider>
);

const ClientRoutes = () => (
  // sito protetto da password: schermata "Anteprima riservata" finché non si inserisce la password
  <SiteAccessGate>
    <NotificationProvider>
      <DataProvider dashboard={false}>
        <MenuThemeProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route index element={<VenueLandingPage />} />
              <Route path={"Categories"} element={<ClientCategoriesPage />} />
              <Route path={"Products/:idCategory"} element={<ClientProductsPage />} />
              <Route path={"Product/:idProduct"} element={<ClientProductPage />} />
              <Route path={"Allergens"} element={<ClientCategoriesPage />} />
              <Route path={"/cart"} element={<CartPage waiter={false} />} />
              <Route path="/history" element={<HistoryOrdersPage />} />
              <Route path="/order-status/:comandId" element={<OrderStatusPage />} />
              <Route path="/payment/:comandId" element={<PaymentPage />} />
              <Route path="/delivery" element={<DeliveryCheckoutPage />} />
              <Route path="/table-access" element={<TableAccessCodePage />} />
              <Route path="/table-session" element={<TableSessionWaitingPage />} />
              <Route path="/table-live" element={<TableLivePage />} />
            </Routes>
          </Suspense>
          <NotificationDisplay />
        </MenuThemeProvider>
      </DataProvider>
    </NotificationProvider>
  </SiteAccessGate>
);

const DashboardRoutes = () => (
  <LoginProvider>
    <EntitlementsProvider>
    <HistoryProvider>
      <NotificationProvider>
        <DataProvider dashboard={true}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path={"/"} element={<Layout />}>
                <Route path={"QRCode"} element={<QRCodePage />} />
                <Route path={"Profile"} element={<ProfilePage />} />
                <Route path={"Home"} element={<HomePage />} />
                <Route path={"Menu"} element={<MenuPage />} />
                <Route path={"AddProduct"} element={<ProductPage isNew={true} />} />
                <Route path={"AddCategory"} element={<CategoryPage isNew={true} />} />
                <Route path={"AddIngredient"} element={<IngredientPage isNew={true} />} />
                <Route path={"Product/:idProduct"} element={<ProductPage isNew={false} />} />
                <Route path={"Category/:idCategory"} element={<CategoryPage isNew={false} />} />
                <Route path={"Ingredient/:idIngredient"} element={<IngredientPage isNew={false} />} />
                <Route path={"Ingredients"} element={<IngredientsPage />} />
                <Route path={"Categories"} element={<CategoriesPage />} />
                <Route path={"Waiters"} element={<WaitersPage />} />
                <Route path={"Documents"} element={<DocumentsPage />} />
                <Route path={"Cards"} element={<LoyaltyCardsPage />} />
                <Route path={"Layout"} element={<LayoutPage />} />
                <Route path={"Languages"} element={<MenuLanguagesPage />} />
                <Route path={"Slots"} element={<TakeawaySlotsPage />} />
                <Route path={"Printers"} element={<PrintersPage />} />
                <Route path={"Tables"} element={<TablesPage />} />
                <Route path={"Orders"} element={<OrderPage />} />
                <Route path={"Reservations"} element={<ReservationsPage />} />
                <Route path={"Cassa"} element={<CassaPage />} />
                <Route path={"PaymentsSettings"} element={<PaymentsSettingsPage />} />
                <Route path={"Analytics"} element={<AnalyticsPage />} />
                <Route path={"WaiterAnalytics"} element={<WaiterAnalyticsPage />} />
                <Route path={"Delivery"} element={<DeliverySettingsPage />} />
                <Route path={"Consegne"} element={<RiderPage />} />
              </Route>
            </Routes>
          </Suspense>
        </DataProvider>
      </NotificationProvider>
    </HistoryProvider>
    </EntitlementsProvider>
  </LoginProvider>
);

const SuperadminRoutes = () => (
  <LoginProvider>
    <NotificationProvider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path={"/"} element={<SuperadminLayout />}>
            <Route index element={<SuperadminHomePage />} />
            <Route path={"agencies/:id"} element={<SuperadminAgencyPage />} />
            <Route path={"audit"} element={<SuperadminAuditPage />} />
            <Route path={"*"} element={<Navigate to={"/superadmin"} replace />} />
          </Route>
        </Routes>
      </Suspense>
    </NotificationProvider>
  </LoginProvider>
);

/**
 * Sul sottodominio di un locale (da-mario.example.com) il router lavora con i soliti percorsi "/<locale>/..."
 * ma nella barra degli indirizzi il prefisso non compare. Ovunque altrove: router normale.
 */
const AppRouter: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const label = useMemo(() => venueHostLabel(), []);
  // undefined = in attesa del server, null = nessun locale con questo indirizzo
  const [localname, setLocalname] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    if (!label) return;
    resolveVenueHost(label).then(setLocalname);
  }, [label]);

  const history = useMemo(() => (localname ? createVenueHistory(localname) : null), [localname]);

  if (!label) return <BrowserRouter>{children}</BrowserRouter>;
  if (localname === undefined) return <PageLoader />;
  if (!history) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 px-6 text-center">
        <h1 className="text-xl font-bold text-gray-900">Locale non trovato</h1>
        <p className="text-sm text-gray-600">Controlla l’indirizzo: a questo nome non corrisponde nessun locale.</p>
      </div>
    );
  }
  // HistoryRouter chiede il tipo History del pacchetto "history": la nostra cronologia ne ha la stessa forma
  return <HistoryRouter history={history as any}>{children}</HistoryRouter>;
};

function App() {
  // Il ritorno da Account Axiom arriva solo sul dominio principale, mai sul sottodominio di un locale
  const onVenueHost = useMemo(() => venueHostLabel() !== null, []);
  return (
    <AppRouter>
      <CookieConsentProvider>
        <NotificationProvider>
          <UtilitiesProvider>
            <Routes>
              <Route path={"/"} element={<Suspense fallback={<PageLoader />}><LandingPage /></Suspense>} />
              <Route path={"/login"} element={<LoginProvider><LoginPage /></LoginProvider>} />
              {!onVenueHost && (
                <Route path={"/sso/callback"} element={<LoginProvider skipInitialCheck><SsoCallbackPage /></LoginProvider>} />
              )}
              <Route path={"/cardStatus"} element={<CardStatusPage />} />
              <Route path={"/signup"} element={<SignupPage />} />
              <Route path={"/privacy"} element={<Suspense fallback={<PageLoader />}><PrivacyPolicyPage /></Suspense>} />
              <Route path={"/cookie-policy"} element={<Suspense fallback={<PageLoader />}><CookiePolicyPage /></Suspense>} />
              <Route path={"/elimina-account"} element={<Suspense fallback={<PageLoader />}><DeleteAccountPage /></Suspense>} />
              <Route path={"/invito/:code"} element={<Suspense fallback={<PageLoader />}><FounderInvitePage /></Suspense>} />
              <Route path={"/en"} element={<Suspense fallback={<PageLoader />}><LandingPage /></Suspense>} />
              {/* Pagine dedicate in italiano e in inglese: elenco in Landing/lang.ts (PAGE_PAIRS) */}
              {PAGE_PAIRS.flat().filter(p => p !== "/" && p !== "/en" && !isLegalPath(p)).map(p => (
                <Route key={p} path={p} element={<Suspense fallback={<PageLoader />}>{isGuidePath(p) ? <GuidePage /> : <SeoPage />}</Suspense>} />
              ))}
              <Route path={"/en/privacy"} element={<Suspense fallback={<PageLoader />}><PrivacyPolicyPage /></Suspense>} />
              <Route path={"/en/cookie-policy"} element={<Suspense fallback={<PageLoader />}><CookiePolicyPage /></Suspense>} />
              <Route path={"/superadmin/*"} element={<SuperadminRoutes />} />
              <Route path={"/:localname/Dashboard/*"} element={<DashboardRoutes />} />
              <Route path={"/Waiters/:localname/*"} element={<WaiterRoutes />} />
              <Route path={"/:localname/*"} element={<ClientRoutes />} />
              <Route path={"/urlInvite/:id/:code"} element={<WaiterSignupPage />} />
              <Route path={"/confirmAccount/:id/:code"} element={<ConfirmEmailPage />} />
              <Route path={"/confirmByAdmin"} element={<WaiterAccountPendingAdminApproval />} />
              <Route path={"/emailNotConfirmed/:id/:code"} element={<EmailNotConfirmedPage />} />
            </Routes>
            <CookieBanner />
          </UtilitiesProvider>
        </NotificationProvider>
      </CookieConsentProvider>
    </AppRouter>
  );
}

export default App;
