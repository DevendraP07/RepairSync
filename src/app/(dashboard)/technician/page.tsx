"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import {
  ClipboardCheck, Clock, CheckCircle2, Wrench,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatRelativeTime } from "@/lib/utils";
import { CATEGORY_ICONS } from "@/lib/constants";
import { toast } from "sonner";

export default function TechnicianDashboard() {
  const user = useQuery(api.users.getMyProfile);
  const stats = useQuery(api.technicians.getTechnicianStats);
  const tasks = (useQuery(api.serviceRequests.getAssignedRequests) ?? []) as any[];
  const updateAvailability = useMutation(api.technicians.updateAvailability);

  if (!user) return <LoadingSpinner fullPage />;

  const activeTasks = tasks
    .filter((t: any) => ["assigned", "in_progress"].includes(t.status))
    .slice(0, 5);

  const handleToggle = async (val: boolean) => {
    try {
      await updateAvailability({ isAvailable: val });
      toast.success(val ? "You are now available" : "You are now unavailable");
    } catch {
      toast.error("Failed to update availability");
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Welcome + availability */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user.name.split(" ")[0]} 👷</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Manage your assigned repair tasks</p>
        </div>
        <Card className="border-border/60">
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${user.isAvailable ? "bg-green-500" : "bg-gray-300"}`} />
            <Label htmlFor="avail" className="text-sm font-medium cursor-pointer">
              {user.isAvailable ? "Available for tasks" : "Not available"}
            </Label>
            <Switch
              id="avail"
              checked={user.isAvailable ?? false}
              onCheckedChange={handleToggle}
            />
          </CardContent>
        </Card>
      </div>

      {/* Verification warning */}
      {!user.isVerified && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-800">Verification Pending</p>
              <p className="text-xs text-amber-600">
                Your account is pending admin verification. You won&apos;t receive tasks until verified.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Tasks", value: stats?.total ?? 0, icon: ClipboardCheck, color: "text-blue-600 bg-blue-50" },
          { label: "Pending Accept", value: stats?.pending ?? 0, icon: Clock, color: "text-amber-600 bg-amber-50" },
          { label: "In Progress", value: stats?.inProgress ?? 0, icon: Wrench, color: "text-purple-600 bg-purple-50" },
          { label: "Completed", value: stats?.completed ?? 0, icon: CheckCircle2, color: "text-green-600 bg-green-50" },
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

      {/* Active tasks */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Active Tasks</CardTitle>
            <Link href="/technician/tasks">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-primary">
                View all <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {activeTasks.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck className="w-7 h-7" />}
              title="No active tasks"
              description="New tasks will appear here when assigned."
              className="py-8"
            />
          ) : (
            <div className="divide-y divide-border/50">
              {activeTasks.map((task: any) => (
                <Link
                  key={task._id}
                  href={`/technician/tasks/${task._id}`}
                  className="flex items-center gap-4 py-3.5 hover:bg-muted/30 -mx-2 px-2 rounded-lg transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-lg shrink-0">
                    {CATEGORY_ICONS[task.category as string] ?? "🔧"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                      {task.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {task.customer?.name ?? "Customer"} · {formatRelativeTime(task.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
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