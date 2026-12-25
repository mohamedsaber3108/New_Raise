import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from "react-router-dom";
import { LanguageProvider } from "@/i18n";
import { AuthProvider } from "@/context/AuthContext";

// Every page is its own chunk. The admin panel, Stripe and the 3D scene are loaded separately and only when needed.
const Index = lazy(() => import("./pages/Index"));
const InfoPage = lazy(() => import("./pages/InfoPage").then((m) => ({ default: m.InfoPage })));
const Privacy = lazy(() => import("./pages/InfoPage").then((m) => ({ default: m.Privacy })));
const Apply = lazy(() => import("./pages/Apply"));
const ApplyTrack = lazy(() => import("./pages/ApplyTrack"));
const ApplyTicket = lazy(() => import("./pages/ApplyTicket"));
const ApplyStatus = lazy(() => import("./pages/ApplyStatus"));
const Tickets = lazy(() => import("./pages/Tickets"));
const Speakers = lazy(() => import("./pages/Speakers"));
const NewsList = lazy(() => import("./pages/News").then((m) => ({ default: m.NewsList })));
const NewsPost = lazy(() => import("./pages/News").then((m) => ({ default: m.NewsPost })));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Auth = lazy(() => import("./pages/Auth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Profile = lazy(() => import("./pages/Profile"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const ApplicationsAdmin = lazy(() => import("./pages/admin/ApplicationsAdmin"));
const SpeakersAdmin = lazy(() => import("./pages/admin/SpeakersAdmin"));
const SessionsAdmin = lazy(() => import("./pages/admin/SessionsAdmin"));
const TracksAdmin = lazy(() => import("./pages/admin/TracksAdmin"));
const CompaniesAdmin = lazy(() => import("./pages/admin/CompaniesAdmin"));
const TicketsAdmin = lazy(() => import("./pages/admin/TicketsAdmin"));
const DiscountsAdmin = lazy(() => import("./pages/admin/DiscountsAdmin"));
const ContentPagesAdmin = lazy(() => import("./pages/admin/ContentPagesAdmin"));
const UserRolesAdmin = lazy(() => import("./pages/admin/UserRolesAdmin"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

const preferredLang = (): "en" | "ar" => {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "ar" || saved === "en") return saved;
  } catch { /* storage blocked */ }
  return navigator.language?.toLowerCase().startsWith("ar") ? "ar" : "en";
};

const Wait = () => <div role="status" aria-live="polite" style={{ minHeight: "100svh", background: "#0b0a09" }}><span className="sr-only">…</span></div>;

const INFO = ["about", "experience", "program", "startups", "investors", "partners", "venue", "countries", "press", "access", "egypt", "why", "visit"];

/** Anything that does not start with /en or /ar is sent to the visitor's language. */
const LangGate = () => {
  const { lang } = useParams();
  const { pathname, search } = useLocation();
  if (lang !== "en" && lang !== "ar") return <Navigate to={`/${preferredLang()}${pathname}${search}`} replace />;
  return (
    <LanguageProvider>
      <Routes>
        <Route index element={<Index />} />
        {INFO.map((slug) => <Route key={slug} path={slug} element={<InfoPage slug={slug} />} />)}
        <Route path="apply" element={<Apply />} />
        <Route path="apply/ticket" element={<ApplyTicket />} />
        <Route path="apply/status" element={<ApplyStatus />} />
        <Route path="apply/:track" element={<ApplyTrack />} />
        <Route path="tickets" element={<Tickets />} />
        <Route path="speakers" element={<Speakers />} />
        <Route path="news" element={<NewsList />} />
        <Route path="news/:slug" element={<NewsPost />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </LanguageProvider>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<Wait />}>
            <Routes>
              <Route path="/" element={<Navigate to={`/${preferredLang()}`} replace />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Admin panel: its own sign-in, separate from visitor accounts */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="applications" element={<ApplicationsAdmin />} />
                <Route path="speakers" element={<SpeakersAdmin />} />
                <Route path="sessions" element={<SessionsAdmin />} />
                <Route path="tracks" element={<TracksAdmin />} />
                <Route path="companies" element={<CompaniesAdmin />} />
                <Route path="tickets" element={<TicketsAdmin />} />
                <Route path="discounts" element={<DiscountsAdmin />} />
                <Route path="pages" element={<ContentPagesAdmin />} />
                <Route path="roles" element={<UserRolesAdmin />} />
              </Route>

              <Route path="/:lang/*" element={<LangGate />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
