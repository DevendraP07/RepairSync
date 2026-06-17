"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import {
  ClipboardList, Clock, CheckCircle2, Plus,
  ArrowRight, Wrench, AlertCircle, TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import { CATEGORY_ICONS } from "@/lib/constants";
import type { ServiceRequest } from "@/types";

export default function CustomerDashboard() {
  const user = useQuery(api.users.getMyProfile);
  const requests = useQuery(api.serviceRequests.getMyServiceRequests) ?? [];

  if (!user) return <LoadingSpinner fullPage />;

  const pending = requests.filter((r) => r.status === "pending").length;
  const inProgress = requests.filter((r) =>
    ["assigned", "in_progress"].includes(r.status)
  ).length;
  const completed = requests.filter((r) => r.status === "completed").length;
  const recent = [...requests].slice(0, 5);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {user.name.split(" ")[0]} 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Here&apos;s an overview of your service requests.
          </p>
        </div>
        <Link href="/customer/requests/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New Request
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Requests",
            value: requests.length,
            icon: ClipboardList,
            color: "text-blue-600 bg-blue-50",
          },
          {
            label: "Pending",
            value: pending,
            icon: Clock,
            color: "text-amber-600 bg-amber-50",
          },
          {
            label: "In Progress",
            value: inProgress,
            icon: Wrench,
            color: "text-purple-600 bg-purple-50",
          },
          {
            label: "Completed",
            value: completed,
            icon: CheckCircle2,
            color: "text-green-600 bg-green-50",
          },
        ].map((stat) => (
          <Card key={stat.label} className="border-border/60">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {stat.value}
                  </p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Requests */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Recent Requests</CardTitle>
            <Link href="/customer/requests">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-primary">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <div className="text-center py-10">
              <AlertCircle className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No requests yet</p>
              <p className="text-xs text-muted-foreground/70 mt-1 mb-4">
                Submit your first repair request to get started.
              </p>
              <Link href="/customer/requests/new">
                <Button size="sm" className="gap-2">
                  <Plus className="w-3.5 h-3.5" /> New Request
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {recent.map((req: ServiceRequest) => (
                <Link
                  key={req._id}
                  href={`/customer/requests/${req._id}`}
                  className="flex items-center gap-4 py-3.5 hover:bg-muted/30 -mx-2 px-2 rounded-lg transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-lg shrink-0">
                    {CATEGORY_ICONS[req.category]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                      {req.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {req.requestId} · {formatRelativeTime(req.createdAt)}
                    </p>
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