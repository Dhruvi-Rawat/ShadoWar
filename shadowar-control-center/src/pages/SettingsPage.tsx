import { useState } from "react";
import { motion } from "framer-motion";
import { useProtection } from "@/store/protection";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X, ShieldCheck, Cpu, Globe } from "lucide-react";

const SettingsPage = () => {
  const { settings, updateSetting, whitelist, blacklist, addWhitelist, addBlacklist, removeWhitelist, removeBlacklist } = useProtection();
  const [w, setW] = useState(""); const [b, setB] = useState("");

  return (
    <>

      <div className="space-y-6 max-w-4xl">
        <div>
          <div className="font-mono text-xs text-primary tracking-widest mb-1">// CONFIG</div>
          <h1 className="font-display font-black text-3xl md:text-4xl tracking-tight">SETTINGS</h1>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6 space-y-1">
          <h2 className="font-display font-bold tracking-wider mb-4">PROTECTION ENGINES</h2>
          <Toggle icon={<ShieldCheck className="h-5 w-5"/>} title="Real-Time Protection" desc="Scan URLs the moment they load." on={settings.realtime} onChange={(v) => updateSetting("realtime", v)} />
          <Toggle icon={<Cpu className="h-5 w-5"/>} title="Heuristic Scanning" desc="On-device AI signature analysis." on={settings.heuristic} onChange={(v) => updateSetting("heuristic", v)} />
          <Toggle icon={<Globe className="h-5 w-5"/>} title="Cloud API Scanning" desc="Cross-reference with global intel feeds." on={settings.apiScan} onChange={(v) => updateSetting("apiScan", v)} />
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-panel p-6">
            <h2 className="font-display font-bold tracking-wider mb-4 text-primary">// WHITELIST</h2>
            <div className="flex gap-2 mb-4">
              <Input placeholder="trusted-domain.com" value={w} onChange={(e)=>setW(e.target.value)} className="bg-background/40 border-primary/20 font-mono"/>
              <Button onClick={()=>{addWhitelist(w); setW("");}} className="bg-primary hover:bg-primary/90 text-primary-foreground"><Plus className="h-4 w-4"/></Button>
            </div>
            <div className="space-y-2">
              {whitelist.map((d)=>(
                <div key={d} className="flex items-center justify-between p-2.5 rounded bg-background/40 border border-primary/15 font-mono text-sm">
                  <span>{d}</span>
                  <button onClick={()=>removeWhitelist(d)} className="text-muted-foreground hover:text-destructive"><X className="h-4 w-4"/></button>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-6 border-destructive/30">
            <h2 className="font-display font-bold tracking-wider mb-4 text-destructive">// BLACKLIST</h2>
            <div className="flex gap-2 mb-4">
              <Input placeholder="malicious-domain.io" value={b} onChange={(e)=>setB(e.target.value)} className="bg-background/40 border-destructive/20 font-mono"/>
              <Button onClick={()=>{addBlacklist(b); setB("");}} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"><Plus className="h-4 w-4"/></Button>
            </div>
            <div className="space-y-2">
              {blacklist.map((d)=>(
                <div key={d} className="flex items-center justify-between p-2.5 rounded bg-background/40 border border-destructive/20 font-mono text-sm">
                  <span>{d}</span>
                  <button onClick={()=>removeBlacklist(d)} className="text-muted-foreground hover:text-destructive"><X className="h-4 w-4"/></button>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

const Toggle = ({ icon, title, desc, on, onChange }: any) => (
  <div className="flex items-center gap-4 p-4 rounded-lg bg-background/30 border border-primary/10 hover:border-primary/30 transition-all">
    <div className={`p-2.5 rounded-md border ${on ? "bg-primary/10 border-primary/40 text-primary shadow-glow-primary" : "bg-muted/30 border-muted text-muted-foreground"}`}>{icon}</div>
    <div className="flex-1 min-w-0">
      <div className="font-display font-bold tracking-wide">{title}</div>
      <div className="text-xs text-muted-foreground">{desc}</div>
    </div>
    <Switch checked={on} onCheckedChange={onChange} className="data-[state=checked]:bg-primary"/>
  </div>
);

export default SettingsPage;
