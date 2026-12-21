"use client";

import { ClerkLoaded, ClerkLoading, UserButton, useUser } from "@clerk/nextjs";
import { Menu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DateRangeFilter } from "./DateRangeFilter";
import { ExportButton } from "./ExportButton";

export function PanelHeader({
  onToggleMobileMenu,
}: {
  onToggleMobileMenu?: () => void;
}) {
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border/60 bg-card px-4 lg:px-6">
      <div className="flex items-center gap-3 min-w-0">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border/60 bg-card text-foreground hover:bg-secondary md:hidden"
            aria-label="Abrir menú de navegación"
          >
            <Menu className="h-4 w-4" />
          </button>
        )}

        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2 w-2 rounded-full bg-accent shrink-0" />
          <span className="text-sm font-semibold tracking-tight text-foreground truncate">
            Perfume Libre{" "}
            <span className="text-muted-foreground font-normal">·</span>{" "}
            Analytics
          </span>
        </div>

        <Badge
          variant="outline"
          className="hidden sm:inline-flex border-border bg-secondary text-muted-foreground font-medium"
        >
          Solo lectura
        </Badge>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-2">
          <DateRangeFilter />
          <ExportButton />
        </div>

        <div className="flex items-center gap-2 border-l border-border/60 pl-2.5">
          <ClerkLoading>
            <div className="h-7 w-7 rounded-sm bg-muted animate-pulse" />
          </ClerkLoading>
          <ClerkLoaded>
            <div className="hidden xl:flex flex-col items-end leading-tight">
              <span className="text-xs font-medium text-foreground">
                {user?.fullName || "Admin"}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                ADMIN
              </span>
            </div>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-7 h-7 rounded-sm",
                },
              }}
            />
          </ClerkLoaded>
        </div>
      </div>
    </header>
  );
}
