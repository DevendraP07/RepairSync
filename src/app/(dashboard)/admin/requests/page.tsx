"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Search, ClipboardList, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatRelativeTime } from "@/lib/utils";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";
import type { Id } from "@/convex/_generated/dataModel";

export default function AdminRequestsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const requests = useQuery(api.serviceRequests.getAllServiceRequests, {
    status: statusFilter === "all" ? undefined : statusFilter,
  }) ?? [];
  const updateStatus = useMutation(api.serviceRequests.updateRequestStatus);

  if (requests === undefined) return <LoadingSpinner fullPage />;

  const filtered = (requests as any[]).filter((r) => {
    return (
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.requestId.toLowerCase().includes(search.toLowerCase()) ||
      (r.customer?.name ?? "").toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">All Service Requests</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{requests.length} total requests</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search requests..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="assigned">Assigned</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<ClipboardList className="w-7 h-7" />} title="No requests found" />
      ) : (
        <Card className="border-border/60">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Request</th>
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Customer</th>
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Technician</th>
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Priority</th>
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Status</th>
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filtered.map((req: any) => (
                    <tr key={req._id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{CATEGORY_ICONS[req.category]}</span>
                          <div>
                            <p className="font-medium line-clamp-1">{req.title}</p>
                            <p className="text-xs text-muted-foreground">{req.requestId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {req.customer ? (
                          <div className="flex items-center gap-1.5">
                            <UserAvatar name={req.customer.name} image={req.customer.image} size="sm" />
                            <span className="text-xs">{req.customer.name}</span>
                          </div>
                        ) : <span className="text-muted-foreground text-xs">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        {req.technician ? (
                          <div className="flex items-center gap-1.5">
                            <UserAvatar name={req.technician.name} image={req.technician.image} size="sm" />
                            <span className="text-xs">{req.technician.name}</span>
                          </div>
                        ) : <span className="text-muted-foreground text-xs">Unassigned</span>}
                      </td>
                      <td className="px-4 py-3"><PriorityBadge priority={req.priority} /></td>
                      <td className="px-4 py-3"><StatusBadge status={req.status} /></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{formatRelativeTime(req.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}