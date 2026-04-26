import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Threats from "./pages/Threats.tsx";
import Analytics from "./pages/Analytics.tsx";
import SettingsPage from "./pages/SettingsPage.tsx";
import Reports from "./pages/Reports.tsx";
import NotFound from "./pages/NotFound.tsx";
import { ProtectionProvider } from "./store/protection";
import { AppLayout } from "./components/AppLayout";
import { CursorGlow } from "./components/CursorGlow";

const queryClient = new QueryClient();

const withLayout = (el: React.ReactNode) => <AppLayout>{el}</AppLayout>;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ProtectionProvider>
        <BrowserRouter>
          <CursorGlow />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={withLayout(<Dashboard />)} />
            <Route path="/threats" element={withLayout(<Threats />)} />
            <Route path="/analytics" element={withLayout(<Analytics />)} />
            <Route path="/settings" element={withLayout(<SettingsPage />)} />
            <Route path="/reports" element={withLayout(<Reports />)} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ProtectionProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
