import { motion } from "framer-motion";
import { useProtection } from "@/store/protection";
import { FileText, Download, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { riskLabel } from "@/lib/threats";

const Reports = () => {
  const { threats, blockedToday, totalScans } = useProtection();

  const reports = [
    { id: "RPT-2026-04-25", title: "Daily Threat Brief", date: "Today", count: blockedToday, type: "DAILY" },
    { id: "RPT-2026-04-24", title: "Weekly Intelligence Summary", date: "Yesterday", count: 47, type: "WEEKLY" },
    { id: "RPT-2026-04-18", title: "Phishing Campaign Analysis", date: "1 week ago", count: 132, type: "INVESTIGATION" },
    { id: "RPT-2026-04-01", title: "Monthly Security Audit", date: "3 weeks ago", count: 891, type: "MONTHLY" },
    { id: "RPT-2026-03-15", title: "Q1 Threat Landscape", date: "5 weeks ago", count: 2341, type: "QUARTERLY" },
  ];

  return (
    <>

      <div className="space-y-6">
        <div>
          <div className="font-mono text-xs text-primary tracking-widest mb-1">// ARCHIVE</div>
          <h1 className="font-display font-black text-3xl md:text-4xl tracking-tight">REPORTS</h1>
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          <SummaryCard label="REPORTS GENERATED" value="142" />
          <SummaryCard label="THREATS DOCUMENTED" value={totalScans.toLocaleString()} />
          <SummaryCard label="LATEST RISK" value={riskLabel(threats[0]?.riskScore ?? 0)} />
        </div>

        <div className="space-y-3">
          {reports.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              whileHover={{ x: 4 }}
              className="glass-panel p-5 flex items-center gap-5 group hover:border-primary/50 transition-all"
            >
              <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-primary group-hover:shadow-glow-primary transition-all">
                <FileText className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-mono text-[10px] text-primary tracking-widest">{r.id} · {r.type}</div>
                <div className="font-display font-bold text-lg tracking-wide truncate">{r.title}</div>
                <div className="text-xs text-muted-foreground">{r.date} · {r.count} events</div>
              </div>
              <Button variant="outline" className="border-primary/30 text-primary hover:bg-primary/10 font-mono text-xs tracking-widest">
                <Download className="mr-2 h-4 w-4"/> EXPORT
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </>
  );
};

const SummaryCard = ({ label, value }: { label: string; value: string }) => (
  <div className="glass-panel p-5 flex items-center gap-4">
    <Shield className="h-8 w-8 text-primary text-glow"/>
    <div>
      <div className="font-display font-black text-2xl neon-text">{value}</div>
      <div className="font-mono text-[10px] tracking-widest text-muted-foreground">{label}</div>
    </div>
  </div>
);

export default Reports;
