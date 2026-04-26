import { NavLink, useLocation } from "react-router-dom";
import { Shield, LayoutDashboard, AlertTriangle, BarChart3, Settings, FileText, Home } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

const items = [
  { title: "Home", url: "/", icon: Home },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Threats", url: "/threats", icon: AlertTriangle },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Reports", url: "/reports", icon: FileText },
  { title: "Settings", url: "/settings", icon: Settings },
];

export const AppSidebar = () => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  return (
    <Sidebar collapsible="icon" className="border-r border-primary/20">
      <SidebarContent className="bg-sidebar/80 backdrop-blur-xl">
        {/* brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-primary/15">
          <div className="relative">
            <Shield className="h-7 w-7 text-primary text-glow" />
            <div className="absolute inset-0 animate-ping opacity-30">
              <Shield className="h-7 w-7 text-primary" />
            </div>
          </div>
          {!collapsed && (
            <div className="font-display font-black text-lg tracking-widest neon-text">SHADOWAR</div>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-primary/70 font-mono text-[10px] tracking-widest">
            {!collapsed && "// CONTROL CENTER"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = location.pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild className="group">
                      <NavLink
                        to={item.url}
                        className={`relative flex items-center gap-3 rounded-md px-3 py-2 transition-all ${
                          active
                            ? "bg-primary/10 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.4)] text-glow"
                            : "text-sidebar-foreground/80 hover:text-primary hover:bg-primary/5"
                        }`}
                      >
                        {active && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] bg-primary rounded-r shadow-[0_0_10px_hsl(var(--primary))]" />
                        )}
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="font-medium tracking-wide">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {!collapsed && (
          <div className="mt-auto p-4 m-3 glass-panel">
            <div className="flex items-center gap-2 mb-2">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]" />
              <span className="text-xs font-mono text-primary tracking-wider">ENCRYPTED</span>
            </div>
            <p className="text-[10px] font-mono text-muted-foreground leading-tight">
              Quantum-grade tunnel<br/>established · v4.2.1
            </p>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
};
