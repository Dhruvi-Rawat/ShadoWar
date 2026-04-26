import { createContext, useContext, useEffect, useMemo, useState, ReactNode, useCallback } from "react";
import { fetchThreats, updateSettings, fetchSettings, fetchAnalytics } from "@/services/api";

export interface Threat {
  id: string | number;
  url: string;
  type: string;
  category: string;
  timestamp: number;
  riskScore: number;
  domain: string;
  reason?: string;
}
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
  const [threats, setThreats] = useState<Threat[]>([]);
  const [totalScans, setTotalScans] = useState(0);
  const [blockedToday, setBlockedToday] = useState(0);
  const [settings, setSettings] = useState<Settings>({ realtime: true, heuristic: true, apiScan: false });
  const [whitelist, setWhitelist] = useState<string[]>([]);
  const [blacklist, setBlacklist] = useState<string[]>([]);
  const [alert, setAlert] = useState<Threat | null>(null);

  // Load Settings Once
  useEffect(() => {
    fetchSettings().then(data => {
      if (data) {
        if (data.whitelist) setWhitelist(data.whitelist);
        if (data.blacklist) setBlacklist(data.blacklist);
        if (data.protectionOn !== undefined) setProtectionOn(data.protectionOn === "true" || data.protectionOn === true);
        setSettings(s => ({
          realtime: data.realtime !== undefined ? (data.realtime === "true" || data.realtime === true) : s.realtime,
          heuristic: data.heuristic !== undefined ? (data.heuristic === "true" || data.heuristic === true) : s.heuristic,
          apiScan: data.apiScan !== undefined ? (data.apiScan === "true" || data.apiScan === true) : s.apiScan
        }));
      }
    });
  }, []);

  // Poll for Threat Intel
  useEffect(() => {
    if (!protectionOn || !settings.realtime) return;

    const pull = async () => {
      const [tData, aData] = await Promise.all([fetchThreats(), fetchAnalytics()]);
      if (tData && Array.isArray(tData)) {
        setThreats(prev => {
          if (tData.length > 0) {
            const latest = tData[0];
            if ((!prev.length || prev[0].id !== latest.id) && latest.riskScore >= 80) {
              setAlert(latest);
            }
          }
          return tData;
        });
      }
      if (aData) {
        setTotalScans(aData.totalScans || 0);
        setBlockedToday(aData.blockedToday || 0);
      }
    };
    
    pull();
    const id = setInterval(pull, 4000);
    return () => clearInterval(id);
  }, [protectionOn, settings.realtime]);

  const avgRecentRisk = useMemo(() => {
    const recent = threats.slice(0, 10);
    if (!recent.length) return 0;
    return recent.reduce((s, t) => s + t.riskScore, 0) / recent.length;
  }, [threats]);

  const riskLevel: "LOW" | "MEDIUM" | "HIGH" = avgRecentRisk >= 65 ? "HIGH" : avgRecentRisk >= 35 ? "MEDIUM" : "LOW";

  const value: ProtectionCtx = {
    protectionOn,
    toggleProtection: useCallback(() => {
      setProtectionOn(p => {
        updateSettings({ protectionOn: !p });
        return !p;
      });
    }, []),
    threats,
    blockedToday,
    totalScans,
    riskLevel,
    settings,
    updateSetting: (k, v) => {
      setSettings(s => ({ ...s, [k]: v }));
      updateSettings({ [k]: v });
    },
    whitelist,
    blacklist,
    addWhitelist: (d) => {
      if (!d) return;
      setWhitelist(w => {
        const next = Array.from(new Set([...w, d.trim()]));
        updateSettings({ whitelist: next });
        return next;
      });
    },
    addBlacklist: (d) => {
      if (!d) return;
      setBlacklist(b => {
        const next = Array.from(new Set([...b, d.trim()]));
        updateSettings({ blacklist: next });
        return next;
      });
    },
    removeWhitelist: (d) => {
      setWhitelist(w => {
        const next = w.filter(x => x !== d);
        updateSettings({ whitelist: next });
        return next;
      });
    },
    removeBlacklist: (b) => {
      setBlacklist(x => {
        const next = x.filter(y => y !== b);
        updateSettings({ blacklist: next });
        return next;
      });
    },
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
