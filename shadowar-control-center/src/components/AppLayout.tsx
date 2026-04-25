import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { CyberBackground } from "./CyberBackground";
import { useProtection } from "@/store/protection";
import { AlertOverlay } from "./AlertOverlay";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "react-router-dom";
import { Activity, Wifi, ShieldCheck, ShieldOff } from "lucide-react";

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const { protectionOn, riskLevel, alert } = useProtection();
  const location = useLocation();

  const variant = alert ? "critical" : riskLevel === "HIGH" ? "threat" : "normal";

  return (
    <SidebarProvider>
      <CyberBackground variant={variant} />
      <div className={`min-h-screen flex w-full ${alert ? "animate-screen-shake" : ""}`}>
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <header className="sticky top-0 z-30 h-14 flex items-center justify-between px-4 border-b border-primary/15 bg-background/60 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-primary hover:bg-primary/10" />
              <div className="hidden md:flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <span className="text-primary">~/</span>
                <span>{location.pathname.slice(1) || "home"}</span>
                <span className="animate-pulse text-primary">_</span>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-5">
              <StatusPill icon={Wifi} label="LINK" ok />
              <StatusPill icon={Activity} label={riskLevel} ok={riskLevel === "LOW"} warn={riskLevel === "MEDIUM"} danger={riskLevel === "HIGH"} />
              <StatusPill
                icon={protectionOn ? ShieldCheck : ShieldOff}
                label={protectionOn ? "GUARD ON" : "GUARD OFF"}
                ok={protectionOn}
                danger={!protectionOn}
              />
            </div>
          </header>

          <main className="flex-1 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                className="p-4 sm:p-6 lg:p-8"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <AlertOverlay />
    </SidebarProvider>
  );
};

const StatusPill = ({
  icon: Icon, label, ok, warn, danger,
}: { icon: any; label: string; ok?: boolean; warn?: boolean; danger?: boolean }) => {
  const color = danger ? "destructive" : warn ? "warning" : "primary";
  return (
    <div className={`flex items-center gap-1.5 px-2 sm:px-3 py-1 rounded-md border bg-background/40 text-${color} border-${color}/30`}>
      <Icon className="h-3.5 w-3.5" />
      <span className="font-mono text-[10px] sm:text-xs tracking-wider">{label}</span>
      <span className={`h-1.5 w-1.5 rounded-full bg-${color} ${ok || warn || danger ? "animate-pulse" : ""}`} />
    </div>
  );
};
