import { AnimatePresence, motion } from "framer-motion";
import { useProtection } from "@/store/protection";
import { AlertOctagon, ArrowLeft, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export const AlertOverlay = () => {
  const { alert, dismissAlert } = useProtection();
  return (
    <AnimatePresence>
      {alert && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
        >
          <div className="absolute inset-0 bg-destructive/30 animate-red-pulse backdrop-blur-md" />
          <div className="absolute inset-0 pointer-events-none scanline opacity-60" />

          <motion.div
            initial={{ scale: 0.85, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 18 }}
            className="relative w-full max-w-lg glass-panel-strong border-destructive/60 p-6 sm:p-8"
            style={{ boxShadow: "0 0 60px hsl(var(--destructive) / 0.6), inset 0 0 30px hsl(var(--destructive) / 0.15)" }}
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="relative">
                <AlertOctagon className="h-10 w-10 text-destructive animate-pulse" />
                <div className="absolute inset-0 animate-ping opacity-50">
                  <AlertOctagon className="h-10 w-10 text-destructive" />
                </div>
              </div>
              <div>
                <div
                  className="glitch font-display font-black text-2xl sm:text-3xl tracking-widest neon-text-red"
                  data-text="THREAT DETECTED"
                >
                  THREAT DETECTED
                </div>
                <div className="font-mono text-xs text-destructive/80 tracking-widest">SHADOWAR // ALERT_PROTOCOL</div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="font-mono text-xs text-muted-foreground">TARGET URL</div>
              <div className="font-mono text-sm text-destructive break-all bg-destructive/10 p-3 rounded border border-destructive/30">
                {alert.url}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded bg-background/60 border border-destructive/30">
                  <div className="text-[10px] font-mono text-muted-foreground tracking-widest">RISK SCORE</div>
                  <div className="text-3xl font-display font-black neon-text-red">{alert.riskScore}</div>
                </div>
                <div className="p-3 rounded bg-background/60 border border-destructive/30">
                  <div className="text-[10px] font-mono text-muted-foreground tracking-widest">CLASS</div>
                  <div className="text-xl font-display font-bold text-destructive uppercase">{alert.type}</div>
                </div>
              </div>

              <div className="p-3 rounded bg-background/60 border border-destructive/30">
                <div className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1">REASON</div>
                <div className="text-sm">{alert.reason}</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="default"
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-display font-bold tracking-wider shadow-glow-primary"
                onClick={dismissAlert}
              >
                <ArrowLeft className="mr-2 h-4 w-4" /> GO BACK · SAFE
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-destructive/60 text-destructive hover:bg-destructive/15 font-display tracking-wider"
                onClick={dismissAlert}
              >
                <ShieldAlert className="mr-2 h-4 w-4" /> PROCEED ANYWAY
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
