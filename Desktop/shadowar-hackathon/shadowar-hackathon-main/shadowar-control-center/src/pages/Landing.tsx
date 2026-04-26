import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Shield, Zap, Eye, Lock, Activity, Radar, ArrowRight, Globe, Cpu, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CyberBackground } from "@/components/CyberBackground";
import { AnimatedCounter } from "@/components/AnimatedCounter";

const features = [
  { icon: Eye, title: "Real-Time Detection", desc: "Heuristic + AI engines analyze every URL the moment it loads, in under 80ms.", color: "primary" },
  { icon: Radar, title: "Threat Radar", desc: "Continuous sweep of 12M+ malicious domain signals from global intel feeds.", color: "secondary" },
  { icon: Lock, title: "Zero-Trust Shield", desc: "Every request is verified. Nothing trusted by default. Full audit trail.", color: "primary" },
  { icon: Cpu, title: "On-Device AI", desc: "Privacy-first model runs locally. Your data never leaves the perimeter.", color: "secondary" },
  { icon: Globe, title: "Global Coverage", desc: "Distributed sentinel nodes across 64 regions. <12ms median latency.", color: "primary" },
  { icon: AlertTriangle, title: "Smart Alerts", desc: "Context-aware warnings only when it matters. No alert fatigue.", color: "secondary" },
];

const steps = [
  { n: "01", title: "Capture", desc: "URL request intercepted by SHADOWAR sentinel agent." },
  { n: "02", title: "Analyze", desc: "Multi-layer engine extracts 200+ features in real-time." },
  { n: "03", title: "Score", desc: "AI model assigns reputation 0–100 with confidence band." },
  { n: "04", title: "Defend", desc: "Block, warn, or allow — surface result before page loads." },
];

const Landing = () => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <CyberBackground variant="normal" />

      {/* Top nav */}
      <nav className="relative z-20 flex items-center justify-between px-6 lg:px-12 py-5">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Shield className="h-7 w-7 text-primary text-glow" />
            <div className="absolute inset-0 animate-ping opacity-30">
              <Shield className="h-7 w-7 text-primary" />
            </div>
          </div>
          <span className="font-display font-black text-xl tracking-widest neon-text">SHADOWAR</span>
        </div>
        <div className="hidden md:flex items-center gap-8 font-mono text-xs tracking-widest text-muted-foreground">
          <a href="#about" className="hover:text-primary transition-colors">ABOUT</a>
          <a href="#features" className="hover:text-primary transition-colors">FEATURES</a>
          <a href="#how" className="hover:text-primary transition-colors">PROTOCOL</a>
          <a href="#stats" className="hover:text-primary transition-colors">METRICS</a>
        </div>
        <Link to="/dashboard">
          <Button variant="outline" className="border-primary/40 text-primary hover:bg-primary/10 font-mono text-xs tracking-widest">
            ACCESS_TERMINAL
          </Button>
        </Link>
      </nav>

      {/* HERO */}
      <section className="relative z-10 min-h-[88vh] flex flex-col items-center justify-center text-center px-6 pt-8 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel mb-8"
        >
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]" />
          <span className="font-mono text-xs tracking-widest text-primary">SYSTEM ONLINE · v4.2.1</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }}
          className="glitch font-display font-black text-6xl sm:text-7xl md:text-8xl lg:text-9xl tracking-[0.08em] mb-6 animate-flicker"
          data-text="SHADOWAR"
        >
          SHADOWAR
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.4 }}
          className="font-display text-base sm:text-lg md:text-xl text-secondary tracking-widest mb-3 text-glow"
        >
          REAL-TIME PHISHING DETECTION SYSTEM
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.55 }}
          className="max-w-2xl text-muted-foreground text-base sm:text-lg mb-10"
        >
          A guardian forged in code. SHADOWAR watches every link, scores every threat,
          and shields you before the trap is sprung.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link to="/dashboard">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-display font-bold tracking-widest shadow-glow-primary group">
              <Activity className="mr-2 h-5 w-5" />
              ENTER DASHBOARD
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button size="lg" variant="outline" className="border-secondary/50 text-secondary hover:bg-secondary/10 font-display font-bold tracking-widest hover:shadow-glow-secondary transition-all">
              <Zap className="mr-2 h-5 w-5" />
              ACTIVATE PROTECTION
            </Button>
          </Link>
        </motion.div>

        {/* Floating cyber elements */}
        <motion.div
          className="absolute top-1/4 left-[10%] hidden lg:block"
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="glass-panel p-4">
            <Lock className="h-8 w-8 text-primary" />
          </div>
        </motion.div>
        <motion.div
          className="absolute top-1/3 right-[12%] hidden lg:block"
          animate={{ y: [0, 18, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        >
          <div className="glass-panel p-4">
            <Shield className="h-8 w-8 text-secondary" />
          </div>
        </motion.div>
        <motion.div
          className="absolute bottom-1/4 left-[15%] hidden lg:block"
          animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        >
          <div className="glass-panel p-4">
            <Radar className="h-8 w-8 text-primary" />
          </div>
        </motion.div>

        {/* scroll cue */}
        <motion.div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-widest text-muted-foreground"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          SCROLL ↓ INITIATE BRIEFING
        </motion.div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative z-10 py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <SectionLabel>01 // ABOUT</SectionLabel>
          <motion.h2
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="font-display font-black text-4xl sm:text-5xl md:text-6xl tracking-tight mb-6"
          >
            A guardian for the <span className="neon-text">unseen war</span>.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground max-w-3xl leading-relaxed"
          >
            Phishing causes <span className="text-primary font-semibold">90% of all data breaches</span>.
            SHADOWAR is a next-gen detection system that fuses heuristic analysis, machine learning,
            and global threat intelligence into a single real-time shield. Built for individuals,
            deployed by enterprises, trusted by anyone who refuses to be prey.
          </motion.p>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionLabel>02 // CAPABILITIES</SectionLabel>
          <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl tracking-tight mb-14">
            Engineered for <span className="neon-text-blue">defense</span>.
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group relative glass-panel p-6 overflow-hidden cursor-pointer"
              >
                <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full bg-${f.color}/20 blur-3xl group-hover:bg-${f.color}/40 transition-all duration-500`} />
                <div className={`relative inline-flex p-3 rounded-lg bg-${f.color}/10 border border-${f.color}/30 mb-5 group-hover:shadow-glow-${f.color === 'primary' ? 'primary' : 'secondary'} transition-all`}>
                  <f.icon className={`h-6 w-6 text-${f.color}`} />
                </div>
                <h3 className="font-display font-bold text-xl mb-2 tracking-wide">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                <div className={`absolute bottom-0 left-0 h-[2px] w-0 bg-${f.color} group-hover:w-full transition-all duration-500 shadow-[0_0_8px_currentColor]`} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="relative z-10 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionLabel>03 // PROTOCOL</SectionLabel>
          <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl tracking-tight mb-14">
            How the <span className="neon-text">shield</span> works.
          </h2>
          <div className="relative grid md:grid-cols-4 gap-6">
            {/* connecting line */}
            <div className="hidden md:block absolute top-7 left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="relative text-center"
              >
                <div className="relative mx-auto w-14 h-14 rounded-full bg-background border-2 border-primary/50 flex items-center justify-center mb-4 shadow-glow-primary">
                  <span className="font-display font-black text-primary">{s.n}</span>
                  <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
                </div>
                <h3 className="font-display font-bold text-lg mb-2 tracking-wider">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section id="stats" className="relative z-10 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <SectionLabel>04 // OPERATIONS</SectionLabel>
          <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl tracking-tight mb-14">
            Live from the <span className="neon-text-blue">front line</span>.
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <Stat n={2840192} label="THREATS NEUTRALIZED" />
            <Stat n={64} label="GLOBAL NODES" suffix="" />
            <Stat n={99} label="DETECTION ACCURACY" suffix="%" />
            <Stat n={12} label="MS MEDIAN LATENCY" suffix="ms" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-4xl mx-auto text-center glass-panel-strong p-10 sm:p-14 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-primary opacity-10" />
          <div className="absolute -top-20 -left-20 w-60 h-60 rounded-full bg-primary/30 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-secondary/30 blur-3xl" />
          <div className="relative">
            <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight mb-4">
              Step into the <span className="neon-text">control center</span>.
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Activate SHADOWAR and watch threats fall in real-time.
            </p>
            <Link to="/dashboard">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-display font-bold tracking-widest shadow-glow-primary">
                <Shield className="mr-2 h-5 w-5" />
                ENGAGE PROTECTION
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="relative z-10 py-8 px-6 border-t border-primary/15 text-center font-mono text-xs text-muted-foreground tracking-widest">
        SHADOWAR © 2026 · UPLINK_SECURE · ALL_SYSTEMS_NOMINAL
      </footer>
    </div>
  );
};

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
    className="font-mono text-xs tracking-[0.3em] text-primary mb-3"
  >
    {children}
  </motion.div>
);

const Stat = ({ n, label, suffix = "" }: { n: number; label: string; suffix?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
    className="glass-panel p-6 text-center group hover:border-primary/50 transition-all"
  >
    <div className="font-display font-black text-3xl sm:text-4xl md:text-5xl neon-text mb-2">
      <AnimatedCounter to={n} suffix={suffix} />
    </div>
    <div className="font-mono text-[10px] sm:text-xs tracking-widest text-muted-foreground">{label}</div>
  </motion.div>
);

export default Landing;
