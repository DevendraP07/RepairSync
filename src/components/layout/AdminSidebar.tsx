"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, ClipboardList, Wrench,
  BarChart3, FileText, Settings, ShieldCheck, Bell, User,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";

const nav = [
  { label: "Overview", items: [
    { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
  ]},
  { label: "Management", items: [
    { title: "All Users", href: "/admin/users", icon: Users },
    { title: "Technicians", href: "/admin/technicians", icon: ShieldCheck },
    { title: "Requests", href: "/admin/requests", icon: ClipboardList },
  ]},
  { label: "Analytics", items: [
    { title: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { title: "Reports", href: "/admin/reports", icon: FileText },
  ]},
  { label: "Account", items: [
    { title: "Notifications", href: "/admin/notifications", icon: Bell },
    { title: "Profile", href: "/admin/profile", icon: User },
    { title: "Settings", href: "/admin/settings", icon: Settings },
  ]},
];

export function AdminSidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 py-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: "var(--sidebar-logo-bg)" }}>
            <Wrench className="w-4 h-4 text-white" />
          </div>
          <div className="group-data-[collapsible=icon]:hidden leading-tight">
            <p className="text-sm font-bold" style={{ color: "var(--sidebar-foreground)" }}>RepairSync</p>
            <p className="text-[10px]" style={{ color: "var(--sidebar-label)" }}>Admin Portal</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3 py-3 gap-0">
        {nav.map((group) => (
          <SidebarGroup key={group.label} className="p-0 mb-3">
            <SidebarGroupLabel
              className="text-[10px] font-semibold uppercase tracking-widest px-2 mb-1 group-data-[collapsible=icon]:hidden"
              style={{ color: "var(--sidebar-label)" }}
            >
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item.href)}
                      tooltip={item.title}
                      className="h-9 rounded-lg gap-3 px-3"
                    >
                      <Link href={item.href}>
                        <item.icon className="w-4 h-4 shrink-0" />
                        <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="px-4 py-3 border-t border-sidebar-border group-data-[collapsible=icon]:hidden">
        <p className="text-[10px] text-center" style={{ color: "var(--sidebar-label)" }}>RepairSync v1.0</p>
      </SidebarFooter>
    </Sidebar>
  );
}