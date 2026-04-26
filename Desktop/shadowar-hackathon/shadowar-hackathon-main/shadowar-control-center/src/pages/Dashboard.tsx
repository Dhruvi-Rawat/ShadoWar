import { useState } from "react";
import { motion } from "framer-motion";
import { useProtection } from "@/store/protection";
import { Shield, ShieldOff, Activity, Radar, AlertTriangle, ScanLine, TrendingUp, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const Dashboard = () => {
  const { protectionOn, toggleProtection, blockedToday, totalScans, riskLevel, threats } = useProtection();

  const riskColor =
    riskLevel === "HIGH" ? "destructive" : riskLevel === "MEDIUM" ? "warning" : "primary";

  return (
    <>

      <div className="space-y-6">
        <Header />

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Protection toggle */}
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="glass-panel-strong p-6 lg:col-span-1 relative overflow-hidden"
          >
            <div className="font-mono text-xs text-muted-foreground tracking-widest mb-1">// SHIELD STATUS</div>
            <div className={`font-display font-black text-2xl mb-6 ${protectionOn ? "neon-text" : "text-muted-foreground"}`}>
              {protectionOn ? "ACTIVE" : "STANDBY"}
            </div>

            <button
              onClick={toggleProtection}
              className={`relative mx-auto block w-40 h-40 rounded-full border-2 transition-all duration-500 ${
                protectionOn
                  ? "border-primary bg-primary/10 animate-pulse-glow"
                  : "border-muted bg-muted/30"
              }`}
            >
              {protectionOn ? (
                <Shield className="h-20 w-20 text-primary mx-auto text-glow" />
              ) : (
                <ShieldOff className="h-20 w-20 text-muted-foreground mx-auto" />
              )}
              {protectionOn && (
                <>
                  <span className="absolute inset-0 rounded-full border-2 border-primary/40 animate-ping" />
                  <span className="absolute inset-2 rounded-full border border-primary/20" />
                </>
              )}
            </button>

            <div className="text-center mt-5 font-mono text-xs tracking-widest text-muted-foreground">
              TAP TO {protectionOn ? "DISENGAGE" : "ENGAGE"}
            </div>
          </motion.div>

          {/* Risk indicator */}
          <motion.div
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className={`glass-panel-strong p-6 lg:col-span-2 relative overflow-hidden border-${riskColor}/40`}
          >
            <div className="font-mono text-xs text-muted-foreground tracking-widest mb-1">// THREAT LEVEL</div>
            <div className={`font-display font-black text-5xl md:text-6xl text-${riskColor} text-glow mb-4`}>
              {riskLevel}
            </div>

            {/* Bar */}
            <div className="h-3 rounded-full bg-muted/40 overflow-hidden mb-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: riskLevel === "HIGH" ? "90%" : riskLevel === "MEDIUM" ? "55%" : "20%" }}
                transition={{ duration: 0.8 }}
                className={`h-full bg-${riskColor} shadow-[0_0_12px_currentColor]`}
              />
            </div>
            <div className="flex justify-between font-mono text-[10px] text-muted-foreground tracking-widest">
              <span>LOW</span><span>MEDIUM</span><span>HIGH</span>
            </div>

            {/* Live radar */}
            <div className="mt-6 flex items-center justify-between">
              <div>
                <div className="font-mono text-xs text-muted-foreground tracking-widest mb-1">LIVE SCAN</div>
                <div className="text-sm">Sweeping {threats.length} signals · 142 feeds online</div>
              </div>
              <div className="relative w-20 h-20">
                <Radar className="h-20 w-20 text-primary/40" />
                <div
                  className="absolute inset-0 animate-radar-spin rounded-full"
                  style={{
                    background: `conic-gradient(from 0deg, transparent 0deg, hsl(var(--primary) / 0.6) 60deg, transparent 90deg)`,
                    maskImage: "radial-gradient(circle, transparent 30%, black 100%)",
                    WebkitMaskImage: "radial-gradient(circle, transparent 30%, black 100%)",
                  }}
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stat cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard icon={ShieldCheck()} label="THREATS BLOCKED" value={blockedToday} sub="today" color="primary" />
          <StatCard icon={<ScanLine className="h-6 w-6" />} label="TOTAL SCANS" value={totalScans} sub="all-time" color="secondary" />
          <StatCard icon={<Activity className="h-6 w-6" />} label="ACTIVE PROTECTION" value={protectionOn ? "ON" : "OFF"} sub="real-time" color={protectionOn ? "primary" : "destructive"} isText />
          <StatCard icon={<TrendingUp className="h-6 w-6" />} label="DETECTION ACC" value={"99.4%"} sub="last 24h" color="secondary" isText />
        </div>

        {/* Manual URL Scanner */}
        <ManualScanner />

        {/* Recent activity */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="font-display font-bold tracking-wider">RECENT ACTIVITY</div>
            <div className="font-mono text-xs text-primary tracking-widest flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              LIVE
            </div>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {threats.slice(0, 8).map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-3 rounded bg-background/40 border border-primary/10 hover:border-primary/40 transition-all"
              >
                <AlertTriangle className={`h-4 w-4 shrink-0 ${t.riskScore >= 80 ? "text-destructive" : t.riskScore >= 50 ? "text-warning" : "text-primary"}`} />
                <span className="font-mono text-xs truncate flex-1">{t.url}</span>
                <span className="font-mono text-xs text-muted-foreground shrink-0">{t.type}</span>
                <span className={`font-display font-bold text-sm shrink-0 ${t.riskScore >= 80 ? "text-destructive" : t.riskScore >= 50 ? "text-warning" : "text-primary"}`}>
                  {t.riskScore}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </>
  );
};

const Header = () => (
  <div>
    <div className="font-mono text-xs text-primary tracking-widest mb-1">// CONTROL CENTER</div>
    <h1 className="font-display font-black text-3xl md:text-4xl tracking-tight">DASHBOARD</h1>
  </div>
);

const ShieldCheck = () => <Shield className="h-6 w-6" />;

const StatCard = ({ icon, label, value, sub, color, isText }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -4 }}
    className={`glass-panel p-5 group hover:border-${color}/50 transition-all`}
  >
    <div className="flex items-start justify-between mb-3">
      <div className={`p-2 rounded-md bg-${color}/10 border border-${color}/30 text-${color}`}>{icon}</div>
      <span className={`font-mono text-[10px] text-${color} tracking-widest`}>{sub}</span>
    </div>
    <div className={`font-display font-black ${isText ? "text-2xl" : "text-3xl md:text-4xl"} text-${color} text-glow mb-1`}>
      {typeof value === "number" ? value.toLocaleString() : value}
    </div>
    <div className="font-mono text-[10px] tracking-widest text-muted-foreground">{label}</div>
  </motion.div>
);

const ManualScanner = () => {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleScan = async () => {
    if (!url) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5001/api/predict", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": "Bearer shadowar_super_secret_token_2026"
        },
        body: JSON.stringify({ url })
      });
      if (res.ok) {
        setResult(await res.json());
      } else {
        setResult({ error: "Scan failed" });
      }
    } catch {
      setResult({ error: "System offline" });
    }
    setLoading(false);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-panel p-6 border-primary/20">
      <div className="flex justify-between items-center mb-4">
         <h2 className="font-display font-bold tracking-wider">// MANUAL URL SCANNER</h2>
      </div>
      <div className="flex gap-3 mb-4">
        <Input 
          placeholder="Enter suspicious URL (e.g., login.paypal-update.com)" 
          value={url} onChange={e => setUrl(e.target.value)}
          className="font-mono bg-background/50 border-primary/30 text-primary-foreground focus-visible:ring-primary h-12"
          onKeyDown={(e) => e.key === "Enter" && handleScan()}
        />
        <Button onClick={handleScan} disabled={loading} className="h-12 px-6 bg-primary text-primary-foreground hover:bg-primary/80 font-display tracking-widest font-bold">
          {loading ? "SCANNING..." : <><Search className="w-5 h-5 mr-2" /> ENGAGE</>}
        </Button>
      </div>
      
      {result && !result.error && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className={`mt-4 p-4 rounded border ${result.prediction === "malicious" ? "bg-destructive/10 border-destructive/40" : "bg-safe/10 border-safe/40"}`}>
           <div className="flex items-center gap-3 mb-2">
              <span className={`font-mono text-xs uppercase tracking-widest px-2 py-1 rounded ${result.prediction === "malicious" ? "bg-destructive text-white" : "bg-primary text-primary-foreground"}`}>
                {result.prediction}
              </span>
              <span className="font-mono text-sm tracking-widest text-muted-foreground">RISK SCORE: <strong className={result.prediction === "malicious" ? "text-destructive" : "text-primary"}>{result.risk_score}/100</strong></span>
           </div>
           
           {result.reasons && result.reasons.length > 0 && (
             <div className="font-mono text-xs text-muted-foreground mt-3">
               <div className="mb-1 text-white/70">DETECTED SIGNATURES:</div>
               <ul className="list-disc pl-5 space-y-1">
                 {result.reasons.map((r: string, i: number) => <li key={i}>{r}</li>)}
               </ul>
             </div>
           )}
           
           <div className="mt-4 font-mono text-[10px] tracking-widest text-white/50 uppercase border-t border-white/10 pt-3">
             RECOMMENDATION: {result.prediction === "malicious" ? "DANGER. DO NOT PROCEED OR SHARE THIS LINK." : "URL Appears safe under current operational parameters."}
           </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Dashboard;
