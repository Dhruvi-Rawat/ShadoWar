import { createContext, useContext, useEffect, useMemo, useState, ReactNode, useCallback } from "react";
import { initialThreats, randomThreat, Threat } from "@/lib/threats";

interface Settings {
  realtime: boolean;
  heuristic: boolean;
  apiScan: boolean;
}

interface ProtectionCtx {
  protectionOn: boolean;
  toggleProtection: () => void;
  threats: Threat[];
  blockedToday: number;
  totalScans: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  settings: Settings;
  updateSetting: (k: keyof Settings, v: boolean) => void;
  whitelist: string[];
  blacklist: string[];
  addWhitelist: (d: string) => void;
  addBlacklist: (d: string) => void;
  removeWhitelist: (d: string) => void;
  removeBlacklist: (d: string) => void;
  alert: Threat | null;
  dismissAlert: () => void;
}

const Ctx = createContext<ProtectionCtx | null>(null);

export const ProtectionProvider = ({ children }: { children: ReactNode }) => {
  const [protectionOn, setProtectionOn] = useState(true);
  const [threats, setThreats] = useState<Threat[]>(() => initialThreats());
  const [totalScans, setTotalScans] = useState(8421);
  const [settings, setSettings] = useState<Settings>({ realtime: true, heuristic: true, apiScan: false });
  const [whitelist, setWhitelist] = useState<string[]>(["github.com", "lovable.dev"]);
  const [blacklist, setBlacklist] = useState<string[]>(["malicious-site.io"]);
  const [alert, setAlert] = useState<Threat | null>(null);

  // Real-time simulation
  useEffect(() => {
    if (!protectionOn || !settings.realtime) return;
    const id = setInterval(() => {
      setTotalScans((s) => s + Math.floor(Math.random() * 5) + 1);
      // 35% chance to spawn a threat
      if (Math.random() < 0.35) {
        const t = randomThreat();
        setThreats((prev) => [t, ...prev].slice(0, 80));
        if (t.riskScore > 80) setAlert(t);
      }
    }, 4000);
    return () => clearInterval(id);
  }, [protectionOn, settings.realtime]);

  const blockedToday = useMemo(
    () => threats.filter((t) => Date.now() - t.timestamp < 1000 * 60 * 60 * 24 && t.riskScore >= 50).length,
    [threats]
  );

  const avgRecentRisk = useMemo(() => {
    const recent = threats.slice(0, 10);
    if (!recent.length) return 0;
    return recent.reduce((s, t) => s + t.riskScore, 0) / recent.length;
  }, [threats]);

  const riskLevel: "LOW" | "MEDIUM" | "HIGH" = avgRecentRisk >= 65 ? "HIGH" : avgRecentRisk >= 35 ? "MEDIUM" : "LOW";

  const value: ProtectionCtx = {
    protectionOn,
    toggleProtection: useCallback(() => setProtectionOn((p) => !p), []),
    threats,
    blockedToday,
    totalScans,
    riskLevel,
    settings,
    updateSetting: (k, v) => setSettings((s) => ({ ...s, [k]: v })),
    whitelist,
    blacklist,
    addWhitelist: (d) => d && setWhitelist((w) => Array.from(new Set([...w, d.trim()]))),
    addBlacklist: (d) => d && setBlacklist((b) => Array.from(new Set([...b, d.trim()]))),
    removeWhitelist: (d) => setWhitelist((w) => w.filter((x) => x !== d)),
    removeBlacklist: (b) => setBlacklist((x) => x.filter((y) => y !== b)),
    alert,
    dismissAlert: () => setAlert(null),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useProtection = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProtection must be inside ProtectionProvider");
  return v;
};
