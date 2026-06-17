"use client";

import { useQuery } from "convex/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CustomerSidebar } from "@/components/layout/CustomerSidebar";
import { TechnicianSidebar } from "@/components/layout/TechnicianSidebar";
import { ManagerSidebar } from "@/components/layout/ManagerSidebar";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

const SIDEBAR_MAP = {
  customer: CustomerSidebar,
  technician: TechnicianSidebar,
  manager: ManagerSidebar,
  admin: AdminSidebar,
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const user = useQuery(api.users.getMyProfile);

  useEffect(() => {
    if (sessionLoading || user === undefined) return;

    // No session → login
    if (!session) {
      router.replace("/login");
      return;
    }

    // Profile not synced yet — wait
    if (user === null) return;

    // Banned
    if (user.isBanned) {
      router.replace("/login");
      return;
    }

    // Role mismatch → redirect to correct dashboard
    const currentSegment = pathname.split("/")[1];
    if (currentSegment !== user.role) {
      router.replace(`/${user.role}`);
    }
  }, [session, sessionLoading, user, pathname, router]);

  if (sessionLoading || user === undefined) return <LoadingSpinner fullPage />;
  if (!session || user === null) return <LoadingSpinner fullPage />;

  const SidebarComponent =
    SIDEBAR_MAP[user.role as keyof typeof SIDEBAR_MAP] ?? CustomerSidebar;

  return (
    <TooltipProvider>
      <SidebarProvider>
        <SidebarComponent />
        <SidebarInset>
          <DashboardHeader user={user as any} />
          <main className="flex-1 overflow-auto p-4 md:p-6 bg-muted/20">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}