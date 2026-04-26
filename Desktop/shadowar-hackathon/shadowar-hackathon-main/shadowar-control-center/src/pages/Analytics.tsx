import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchAnalytics } from "@/services/api";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from "recharts";

const Analytics = () => {
  const [data, setData] = useState({
     timeSeries: [],
     categories: [],
     domains: []
  });

  useEffect(() => {
     const pull = async () => {
         const resp = await fetchAnalytics();
         if (resp) {
            const now = Date.now();
            const buckets = Array.from({ length: 12 }, (_, i) => ({
              time: `${23 - i * 2}h`,
              bucketStart: now - (i + 1) * 2 * 3600 * 1000,
              bucketEnd: now - i * 2 * 3600 * 1000,
              threats: 0, blocked: 0,
            }));
            
            (resp.scans || []).forEach((t: any) => {
              const b = buckets.find((x) => t.timestamp >= x.bucketStart && t.timestamp < x.bucketEnd);
              if (b) {
                b.threats += 1;
                if (t.risk_score >= 50) b.blocked += 1;
              }
            });
            
            let finalDomains = (resp.domains || []).map((d: any) => ({
               name: d.name.length > 18 ? d.name.slice(0, 18) + "…" : d.name,
               value: d.value
            }));

            setData({
               timeSeries: buckets.reverse().map(b => ({ time: b.time, threats: b.threats || 0, blocked: b.blocked || 0 })),
               categories: resp.categories || [],
               domains: finalDomains
            });
         }
     };
     pull();
     const id = setInterval(pull, 6000);
     return () => clearInterval(id);
  }, []);

  const { timeSeries, categories: categoryData, domains: domainData } = data;

  const COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "hsl(var(--accent))", "hsl(var(--warning))", "hsl(var(--destructive))", "hsl(280 100% 70%)"];

  return (
    <>

      <div className="space-y-6">
        <div>
          <div className="font-mono text-xs text-primary tracking-widest mb-1">// INTEL</div>
          <h1 className="font-display font-black text-3xl md:text-4xl tracking-tight">ANALYTICS</h1>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold tracking-wider">THREATS OVER TIME · 24H</h2>
            <span className="font-mono text-xs text-primary tracking-widest">LIVE</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={timeSeries}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="hsl(var(--primary) / 0.1)" />
              <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card) / 0.95)", border: "1px solid hsl(var(--primary) / 0.4)",
                  borderRadius: 8, fontFamily: "JetBrains Mono", fontSize: 12,
                }}
              />
              <Area type="monotone" dataKey="threats" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#g1)" style={{ filter: "drop-shadow(0 0 6px hsl(var(--primary)))" }} />
              <Area type="monotone" dataKey="blocked" stroke="hsl(var(--secondary))" strokeWidth={2} fill="url(#g2)" style={{ filter: "drop-shadow(0 0 6px hsl(var(--secondary)))" }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-panel p-5">
            <h2 className="font-display font-bold tracking-wider mb-4">CATEGORY BREAKDOWN</h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} stroke="hsl(var(--background))" strokeWidth={2}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} style={{ filter: `drop-shadow(0 0 6px ${COLORS[i % COLORS.length]})` }} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--card) / 0.95)", border: "1px solid hsl(var(--primary) / 0.4)", borderRadius: 8, fontFamily: "JetBrains Mono", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontFamily: "JetBrains Mono", fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-panel p-5">
            <h2 className="font-display font-bold tracking-wider mb-4">TOP TARGETED DOMAINS</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={domainData} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid stroke="hsl(var(--primary) / 0.1)" horizontal={false} />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={10} width={130} />
                <Tooltip contentStyle={{ background: "hsl(var(--card) / 0.95)", border: "1px solid hsl(var(--primary) / 0.4)", borderRadius: 8, fontFamily: "JetBrains Mono", fontSize: 12 }} cursor={{ fill: "hsl(var(--primary) / 0.05)" }}/>
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {domainData.map((_, i) => (
                    <Cell key={i} fill="hsl(var(--primary))" style={{ filter: "drop-shadow(0 0 4px hsl(var(--primary)))" }} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Analytics;
