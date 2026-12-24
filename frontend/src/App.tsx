import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LanguageProvider } from "@/i18n";
import { AuthProvider } from "@/context/AuthContext";
import Index from "./pages/Index";
import About from "./pages/About";
import Experience from "./pages/Experience";
import Program from "./pages/Program";
import Speakers from "./pages/Speakers";
import Tickets from "./pages/Tickets";
import Startups from "./pages/Startups";
import Investors from "./pages/Investors";
import Venue from "./pages/Venue";
import News from "./pages/News";
import Contact from "./pages/Contact";
import Partners from "./pages/Partners";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import SpeakersAdmin from "./pages/admin/SpeakersAdmin";
import SessionsAdmin from "./pages/admin/SessionsAdmin";
import TracksAdmin from "./pages/admin/TracksAdmin";
import CompaniesAdmin from "./pages/admin/CompaniesAdmin";
import TicketsAdmin from "./pages/admin/TicketsAdmin";
import DiscountsAdmin from "./pages/admin/DiscountsAdmin";
import ContentPagesAdmin from "./pages/admin/ContentPagesAdmin";
import UserRolesAdmin from "./pages/admin/UserRolesAdmin";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

const LocalizedRoutes = () => (
  <LanguageProvider>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/about" element={<About />} />
      <Route path="/experience" element={<Experience />} />
      <Route path="/program" element={<Program />} />
      <Route path="/speakers" element={<Speakers />} />
      <Route path="/tickets" element={<Tickets />} />
      <Route path="/startups" element={<Startups />} />
      <Route path="/investors" element={<Investors />} />
      <Route path="/venue" element={<Venue />} />
      <Route path="/news" element={<News />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/partners" element={<Partners />} />
      <Route path="/faq" element={<Contact />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </LanguageProvider>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/en" replace />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Admin panel — separate auth from user auth */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="speakers" element={<SpeakersAdmin />} />
              <Route path="sessions" element={<SessionsAdmin />} />
              <Route path="tracks" element={<TracksAdmin />} />
              <Route path="companies" element={<CompaniesAdmin />} />
              <Route path="tickets" element={<TicketsAdmin />} />
              <Route path="discounts" element={<DiscountsAdmin />} />
              <Route path="pages" element={<ContentPagesAdmin />} />
              <Route path="roles" element={<UserRolesAdmin />} />
            </Route>

            <Route path="/:lang/*" element={<LocalizedRoutes />} />
            <Route path="*" element={<Navigate to="/en" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
