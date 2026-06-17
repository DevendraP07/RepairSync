"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { ClipboardList, Users, Clock, CheckCircle2, Wrench, ArrowRight, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatRelativeTime } from "@/lib/utils";
import { CATEGORY_ICONS } from "@/lib/constants";

export default function ManagerDashboard() {
  const user = useQuery(api.users.getMyProfile);
  const stats = useQuery(api.analytics.getManagerStats);
  const requests = useQuery(api.serviceRequests.getAllServiceRequests, {}) ?? [];

  if (!user) return <LoadingSpinner fullPage />;

  const pending = (requests as any[]).filter((r) => r.status === "pending").slice(0, 5);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Operations Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Monitor and manage all repair requests</p>
        </div>
        <Link href="/manager/requests">
          <Button className="gap-2"><ClipboardList className="w-4 h-4" /> View All Requests</Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Requests", value: stats?.totalRequests ?? 0, icon: ClipboardList, color: "text-blue-600 bg-blue-50" },
          { label: "Pending", value: stats?.pendingRequests ?? 0, icon: Clock, color: "text-amber-600 bg-amber-50" },
          { label: "In Progress", value: stats?.inProgressRequests ?? 0, icon: Wrench, color: "text-purple-600 bg-purple-50" },
          { label: "Available Techs", value: stats?.availableTechnicians ?? 0, icon: Users, color: "text-green-600 bg-green-50" },
        ].map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
                  <p className="text-3xl font-bold mt-1">{s.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                  <s.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending requests needing assignment */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-semibold">Pending Assignment</CardTitle>
              {stats?.pendingRequests ? (
                <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center font-bold">
                  {stats.pendingRequests}
                </span>
              ) : null}
            </div>
            <Link href="/manager/requests?status=pending">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-primary">View all <ArrowRight className="w-3 h-3" /></Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <EmptyState icon={<CheckCircle2 className="w-7 h-7" />} title="All requests assigned" description="No pending requests at the moment." className="py-8" />
          ) : (
            <div className="divide-y divide-border/50">
              {pending.map((req: any) => (
                <Link key={req._id} href={`/manager/requests/${req._id}`} className="flex items-center gap-4 py-3.5 hover:bg-muted/30 -mx-2 px-2 rounded-lg transition-colors group">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center text-lg shrink-0">{CATEGORY_ICONS[req.category]}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{req.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{req.customer?.name ?? "Customer"} · {formatRelativeTime(req.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={req.priority} />
                    <StatusBadge status={req.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}