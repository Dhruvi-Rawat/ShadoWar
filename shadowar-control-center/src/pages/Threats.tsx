import { useEffect, useState } from "react";
import { fetchThreats } from "@/services/api";
// import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProtection } from "@/store/protection";
import { ChevronDown, AlertTriangle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { RiskRing } from "@/components/RiskRing";

const Threats = () => {
  const [threats, setThreats] = useState([]);
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
  fetchThreats().then((data) => {
    setThreats(data);
  });
}, []);

  const filtered = threats.filter((t) =>
    [t.url, t.type].some((s) => s.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <>

      <div className="space-y-6">
        <div>
          <div className="font-mono text-xs text-primary tracking-widest mb-1">// LIVE FEED</div>
          <h1 className="font-display font-black text-3xl md:text-4xl tracking-tight">THREATS</h1>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Filter URL, type, category..."
            className="pl-9 bg-background/40 border-primary/20 focus-visible:border-primary/60 focus-visible:ring-primary/30 font-mono"
          />
        </div>

        <div className="glass-panel overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-primary/15 font-mono text-[10px] tracking-widest text-muted-foreground">
            <div className="col-span-5">URL</div>
            <div className="col-span-2">TYPE</div>
            <div className="col-span-2">CATEGORY</div>
            <div className="col-span-2">DETECTED</div>
            <div className="col-span-1 text-right">RISK</div>
          </div>

          <div className="divide-y divide-primary/10">
            <AnimatePresence initial={false}>
              {filtered.map((t) => {
                const isOpen = open === t.id;
                const color = t.riskScore >= 80 ? "destructive" : t.riskScore >= 50 ? "warning" : "primary";
                return (
                  <motion.div
                    key={t.id}
                    layout
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="hover:bg-primary/5 transition-colors"
                  >
                    <button
                      onClick={() => setOpen(isOpen ? null : t.id)}
                      className="w-full text-left px-5 py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center"
                    >
                      <div className="md:col-span-5 flex items-center gap-3 min-w-0">
                        <AlertTriangle className={`h-4 w-4 shrink-0 text-${color}`} />
                        <span className="font-mono text-sm truncate">{t.url}</span>
                      </div>
                      <div className="md:col-span-2">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono tracking-widest border bg-${color}/10 border-${color}/30 text-${color}`}>
                          {t.type.toUpperCase()}
                        </span>
                      </div>
                      <div className="md:col-span-2 font-mono text-xs text-muted-foreground">{t.category}</div>
                      <div className="md:col-span-2 font-mono text-xs text-muted-foreground">
                        {new Date(t.timestamp).toLocaleTimeString()}
                      </div>
                      <div className="md:col-span-1 flex items-center justify-end gap-2">
                        <span className={`font-display font-black text-${color} text-glow`}>{t.riskScore}</span>
                        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </div>
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 grid md:grid-cols-3 gap-5 items-center bg-background/30">
                            <div className="flex justify-center">
                              <RiskRing score={t.riskScore} size={120} label="RISK" />
                            </div>
                            <div className="md:col-span-2 space-y-2 font-mono text-xs">
                              <Row k="DOMAIN" v={t.domain} />
                              <Row k="REASON" v={t.reason} />
                              <Row k="DETECTED_AT" v={new Date(t.timestamp).toLocaleString()} />
                              <Row k="ID" v={t.id} />
                              <Row k="STATUS" v={<span className={`text-${color}`}>BLOCKED</span>} />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
};

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="grid grid-cols-3 gap-3 py-1.5 border-b border-primary/5 last:border-none">
    <span className="text-muted-foreground tracking-widest">{k}</span>
    <span className="col-span-2 break-all">{v}</span>
  </div>
);

export default Threats;
