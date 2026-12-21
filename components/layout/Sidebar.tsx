"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ChevronsLeft,
  X,
  ArrowRightLeft,
  Package,
  Star,
  Truck,
  ChartColumn,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/general", label: "General", icon: LayoutDashboard },
  { href: "/transacciones", label: "Transacciones", icon: ArrowRightLeft },
  { href: "/usuarios", label: "Usuarios", icon: Users },
  { href: "/productos", label: "Productos", icon: Package },
  { href: "/calificaciones", label: "Calificaciones", icon: Star },
  { href: "/envios", label: "Envíos", icon: Truck },
];

function buildHrefWithRange(path: string, rango: string | null) {
  if (!rango) return path;
  const params = new URLSearchParams({ rango });
  return `${path}?${params.toString()}`;
}

type SidebarProps = {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

function SidebarInner({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { theme, setTheme } = useTheme();
  const currentRange = searchParams.get("rango");

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        onClick={onToggleCollapse}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-sidebar border-r border-border/60 overflow-hidden transition-all duration-200 cursor-pointer lg:static lg:translate-x-0",
          collapsed ? "lg:w-16" : "lg:w-60",
          mobileOpen ? "translate-x-0 w-64" : "-translate-x-full w-64",
        )}
      >
        <div className="h-14 shrink-0 flex items-center justify-between px-3.5 border-b border-border/60">
          <Link
            href={buildHrefWithRange("/general", currentRange)}
            onClick={(e) => {
              e.stopPropagation();
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="size-8 rounded-sm flex items-center justify-center shrink-0">
              <ChartColumn className="size-5 text-accent" />
            </div>
            {!collapsed && (
              <span className="text-base font-semibold tracking-tight text-foreground truncate">
                Analytics
              </span>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCollapse();
              }}
              className="hidden lg:inline-flex size-6 items-center justify-center rounded-sm bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground transition-colors"
              aria-label="Contraer sidebar"
            >
              <ChevronsLeft className="size-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCloseMobile();
            }}
            className="lg:hidden inline-flex size-7 items-center justify-center rounded-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Cerrar menú"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-4 space-y-1">
          {!collapsed && (
            <div className="px-2 pb-1.5 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Operación
            </div>
          )}
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={buildHrefWithRange(item.href, currentRange)}
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseMobile();
                }}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-sm px-2.5 py-2 text-sm transition-colors",
                  collapsed && "lg:justify-center lg:px-0",
                  isActive
                    ? "bg-secondary text-foreground font-medium border-l-2 border-accent"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isActive ? "text-foreground" : "text-muted-foreground",
                  )}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border/60 p-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setTheme(theme === "dark" ? "light" : "dark");
            }}
            title={collapsed ? "Cambiar tema" : undefined}
            aria-label="Cambiar tema"
            className={cn(
              "flex w-full items-center gap-3 rounded-sm px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <Sun className="size-4 shrink-0 dark:hidden" />
            <Moon className="size-4 shrink-0 hidden dark:block" />
            {!collapsed && <span className="truncate">Cambiar tema</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export function Sidebar(props: SidebarProps) {
  return (
    <Suspense
      fallback={
        <aside
          className={cn(
            "hidden lg:flex flex-col bg-sidebar border-r border-border/60 shrink-0",
            props.collapsed ? "lg:w-16" : "lg:w-60",
          )}
        />
      }
    >
      <SidebarInner {...props} />
    </Suspense>
  );
}
