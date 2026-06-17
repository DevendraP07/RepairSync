"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import { Calendar, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { CATEGORY_ICONS } from "@/lib/constants";

export default function TechnicianSchedulePage() {
  const tasks = useQuery(api.serviceRequests.getAssignedRequests) ?? [];
  if (tasks === undefined) return <LoadingSpinner fullPage />;

  const active = (tasks as any[]).filter((t) => ["assigned", "in_progress"].includes(t.status));
  const withDate = active.filter((t) => t.preferredDate);
  const withoutDate = active.filter((t) => !t.preferredDate);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Schedule</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Your upcoming service appointments</p>
      </div>

      <Card className="border-border/60">
        <CardHeader className="pb-3"><CardTitle className="text-base">Scheduled Appointments ({withDate.length})</CardTitle></CardHeader>
        <CardContent>
          {withDate.length === 0 ? (
            <EmptyState icon={<Calendar className="w-7 h-7" />} title="No scheduled appointments" description="Tasks with preferred dates will appear here." className="py-8" />
          ) : (
            <div className="space-y-3">
              {withDate.sort((a: any, b: any) => (a.preferredDate > b.preferredDate ? 1 : -1)).map((t: any) => (
                <Link key={t._id} href={`/technician/tasks/${t._id}`}>
                  <div className="flex items-center gap-4 p-3 border border-border/60 rounded-xl hover:border-primary/40 transition-colors cursor-pointer">
                    <div className="text-center min-w-[52px]">
                      <p className="text-xs text-muted-foreground">{new Date(t.preferredDate).toLocaleDateString("en", { month: "short" })}</p>
                      <p className="text-2xl font-bold leading-tight">{new Date(t.preferredDate).getDate()}</p>
                    </div>
                    <div className="w-px h-10 bg-border" />
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-xl shrink-0">{CATEGORY_ICONS[t.category]}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{t.customer?.name ?? "Customer"}{t.preferredTime ? ` · ${t.preferredTime}` : ""}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <PriorityBadge priority={t.priority} />
                      <StatusBadge status={t.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {withoutDate.length > 0 && (
        <Card className="border-border/60">
          <CardHeader className="pb-3"><CardTitle className="text-base">Unscheduled Tasks ({withoutDate.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {withoutDate.map((t: any) => (
                <Link key={t._id} href={`/technician/tasks/${t._id}`}>
                  <div className="flex items-center gap-4 p-3 border border-dashed border-border/60 rounded-xl hover:border-primary/40 transition-colors cursor-pointer">
                    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-xl shrink-0">{CATEGORY_ICONS[t.category]}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.title}</p>
                      <p className="text-xs text-muted-foreground">{t.customer?.name ?? "Customer"} · No date set</p>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}