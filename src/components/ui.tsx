import React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, Package, ShoppingCart, Wrench,
  ArrowLeftRight, BarChart3, Settings, Menu, X, ChevronRight,
  Zap, TrendingUp
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/clientes/consumo", label: "Consumo Semanal", icon: TrendingUp },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/pedidos", label: "Pedidos", icon: ShoppingCart },
  { to: "/comodatos", label: "Comodatos", icon: Settings },
  { to: "/manutencao", label: "Manutenção", icon: Wrench },
  { to: "/trocas", label: "Trocas & Dev.", icon: ArrowLeftRight },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const state = useRouterState();
  const path = state.location.pathname;

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full z-50 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:relative lg:z-auto ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          width: 240,
          background: "#111111",
          borderRight: "1px solid #2a2a2a",
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 p-5 border-b border-[#2a2a2a]">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #d4a017, #f0c040)" }}>
            <Zap size={18} color="#0a0a0a" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-bold text-[13px] leading-tight" style={{ color: "#f8f6f0" }}>VENEZA</div>
            <div className="text-[10px]" style={{ color: "#d4a017" }}>SMART ORDER AI</div>
          </div>
          <button
            className="ml-auto lg:hidden"
            onClick={onClose}
            style={{ background: "transparent", color: "#6b7280", padding: 4 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? path === "/" : path.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
                style={{
                  color: active ? "#f8f6f0" : "#6b7280",
                  background: active ? "rgba(212,160,23,0.12)" : "transparent",
                  borderLeft: active ? "2px solid #d4a017" : "2px solid transparent",
                  textDecoration: "none",
                }}
              >
                <Icon size={16} />
                {label}
                {active && <ChevronRight size={14} className="ml-auto" style={{ color: "#d4a017" }} />}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#2a2a2a]">
          <div className="text-xs" style={{ color: "#4b5563" }}>
            Veneza Foods © 2026
          </div>
        </div>
      </aside>
    </>
  );
}

export function Header({ onMenuClick, title }: { onMenuClick: () => void; title: string }) {
  return (
    <header
      className="flex items-center gap-4 px-5 py-4 border-b border-[#2a2a2a] sticky top-0 z-30"
      style={{ background: "rgba(10,10,10,0.95)", backdropFilter: "blur(8px)" }}
    >
      <button
        className="lg:hidden"
        onClick={onMenuClick}
        style={{ background: "transparent", color: "#6b7280", padding: 4 }}
      >
        <Menu size={20} />
      </button>
      <h1 className="text-base font-semibold" style={{ color: "#f8f6f0" }}>{title}</h1>
    </header>
  );
}

export function Layout({ title, children }: { title: string; children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#0a0a0a" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 overflow-y-auto p-5">
          {children}
        </main>
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={className}
      style={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 12, padding: 20 }}
    >
      {children}
    </div>
  );
}

export function StatCard({ title, value, icon: Icon, trend, color = "#d4a017" }: {
  title: string; value: string | number; icon: React.ElementType; trend?: string; color?: string;
}) {
  return (
    <div style={{ background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 12, padding: 20 }}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider mb-2" style={{ color: "#6b7280" }}>{title}</div>
          <div className="text-2xl font-bold" style={{ color: "#f8f6f0" }}>{value}</div>
          {trend && <div className="text-xs mt-1" style={{ color: "#6b7280" }}>{trend}</div>}
        </div>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon size={20} style={{ color }} />
        </div>
      </div>
    </div>
  );
}

export function Badge({ children, variant = "gray" }: {
  children: React.ReactNode;
  variant?: "success" | "danger" | "warning" | "info" | "gray" | "gold";
}) {
  const styles = {
    success: { bg: "rgba(16,185,129,0.15)", color: "#10b981" },
    danger: { bg: "rgba(239,68,68,0.15)", color: "#ef4444" },
    warning: { bg: "rgba(245,158,11,0.15)", color: "#f59e0b" },
    info: { bg: "rgba(59,130,246,0.15)", color: "#3b82f6" },
    gray: { bg: "rgba(107,114,128,0.15)", color: "#9ca3af" },
    gold: { bg: "rgba(212,160,23,0.15)", color: "#f0c040" },
  };
  const s = styles[variant];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "3px 10px", borderRadius: 20,
      fontSize: 12, fontWeight: 600,
      background: s.bg, color: s.color
    }}>
      {children}
    </span>
  );
}

export function Btn({
  children, onClick, variant = "primary", size = "md", disabled = false, type = "button"
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost" | "gold";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const vars = {
    primary: { bg: "#1e293b", color: "#f8f6f0", border: "1px solid #334155" },
    secondary: { bg: "#1a1a1a", color: "#9ca3af", border: "1px solid #2a2a2a" },
    danger: { bg: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)" },
    ghost: { bg: "transparent", color: "#9ca3af", border: "1px solid transparent" },
    gold: { bg: "linear-gradient(135deg, #d4a017, #f0c040)", color: "#0a0a0a", border: "none" },
  };
  const sizes = { sm: { padding: "5px 12px", fontSize: 12 }, md: { padding: "8px 16px", fontSize: 14 }, lg: { padding: "10px 20px", fontSize: 15 } };
  const v = vars[variant];
  const s = sizes[size];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        background: v.bg, color: v.color, border: v.border,
        padding: s.padding, fontSize: s.fontSize,
        borderRadius: 8, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1, transition: "all 0.15s",
        display: "inline-flex", alignItems: "center", gap: 6,
      }}
    >
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(6px)", zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
        animation: "fadeIn 0.2s ease",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 16,
        width: "100%", maxWidth: 560, maxHeight: "90vh",
        overflow: "auto", padding: 28,
        animation: "slideUp 0.2s ease",
      }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-bold" style={{ color: "#f8f6f0" }}>{title}</h2>
          <button
            onClick={onClose}
            style={{ background: "transparent", color: "#6b7280", padding: 4, borderRadius: 6 }}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium mb-1.5" style={{ color: "#9ca3af" }}>{label}</label>
      {children}
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{
      width: 20, height: 20,
      border: "2px solid #2a2a2a",
      borderTopColor: "#d4a017",
      borderRadius: "50%",
      animation: "spin 0.6s linear infinite",
    }} />
  );
}

export function EmptyState({ icon: Icon, message }: { icon: React.ElementType; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div style={{ color: "#2a2a2a" }}>
        <Icon size={48} />
      </div>
      <p style={{ color: "#6b7280" }}>{message}</p>
    </div>
  );
}

export function SectionHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h2 className="text-base font-bold" style={{ color: "#f8f6f0", borderLeft: "3px solid #d4a017", paddingLeft: 12 }}>{title}</h2>
      <div className="flex gap-2">{children}</div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "success" | "danger" | "warning" | "info" | "gray" }> = {
    pending: { label: "Pendente", variant: "warning" },
    confirmed: { label: "Confirmado", variant: "info" },
    delivered: { label: "Entregue", variant: "success" },
    cancelled: { label: "Cancelado", variant: "danger" },
    open: { label: "Aberto", variant: "warning" },
    "in-progress": { label: "Em andamento", variant: "info" },
    resolved: { label: "Resolvido", variant: "success" },
    active: { label: "Ativo", variant: "success" },
    inactive: { label: "Inativo", variant: "gray" },
    new: { label: "Novo", variant: "info" },
  };
  const m = map[status] ?? { label: status, variant: "gray" as const };
  return <Badge variant={m.variant}>{m.label}</Badge>;
}
