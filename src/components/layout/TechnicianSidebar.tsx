"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ClipboardCheck, Calendar, Bell, User, Wrench } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";

const nav = [
  { label: "Overview", items: [
    { title: "Dashboard", href: "/technician", icon: LayoutDashboard },
  ]},
  { label: "Tasks", items: [
    { title: "My Tasks", href: "/technician/tasks", icon: ClipboardCheck },
    { title: "Schedule", href: "/technician/schedule", icon: Calendar },
  ]},
  { label: "Account", items: [
    { title: "Notifications", href: "/technician/notifications", icon: Bell },
    { title: "Profile", href: "/technician/profile", icon: User },
  ]},
];

export function TechnicianSidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/technician" ? pathname === "/technician" : pathname.startsWith(href);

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
            <p className="text-[10px]" style={{ color: "var(--sidebar-label)" }}>Technician Portal</p>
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