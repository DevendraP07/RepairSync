"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, PlayCircle, Loader2, MapPin, Calendar, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";
import type { Id } from "@/convex/_generated/dataModel";

export default function TechnicianTaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const task = useQuery(api.serviceRequests.getServiceRequestById, {
    requestId: id as Id<"serviceRequests">,
  });
  const respondToTask = useMutation(api.technicians.respondToTask);
  const markComplete = useMutation(api.technicians.markTaskComplete);
  const updateStatus = useMutation(api.serviceRequests.updateRequestStatus);

  if (task === undefined) return <LoadingSpinner fullPage />;
  if (!task) return <div className="text-center py-20 text-muted-foreground">Task not found.</div>;

  const handleAccept = async () => {
    setLoading("accept");
    try {
      await respondToTask({ requestId: id as Id<"serviceRequests">, response: "accepted" });
      toast.success("Task accepted! Status updated to In Progress.");
    } catch (err: any) { toast.error(err.message); }
    finally { setLoading(null); }
  };

  const handleReject = async () => {
    setLoading("reject");
    try {
      await respondToTask({ requestId: id as Id<"serviceRequests">, response: "rejected" });
      toast.success("Task rejected.");
      router.push("/technician/tasks");
    } catch (err: any) { toast.error(err.message); }
    finally { setLoading(null); }
  };

  const handleComplete = async () => {
    setLoading("complete");
    try {
      await markComplete({ requestId: id as Id<"serviceRequests">, notes });
      toast.success("Task marked as completed!");
    } catch (err: any) { toast.error(err.message); }
    finally { setLoading(null); }
  };

  const isAssigned = task.status === "assigned";
  const isInProgress = task.status === "in_progress";
  const isCompleted = task.status === "completed";

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/technician/tasks">
          <Button variant="ghost" size="icon" className="w-8 h-8"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold">{task.title}</h1>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <span className="text-xs text-muted-foreground">{task.requestId}</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {isAssigned && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <p className="text-sm font-semibold text-amber-800 mb-3">New Task — Accept or Decline</p>
            <div className="flex gap-3">
              <Button className="flex-1 gap-2 bg-green-600 hover:bg-green-700" onClick={handleAccept} disabled={!!loading}>
                {loading === "accept" ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Accept Task
              </Button>
              <Button variant="destructive" className="flex-1 gap-2" onClick={handleReject} disabled={!!loading}>
                {loading === "reject" ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                Decline
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-2 space-y-5">
          <Card className="border-border/60">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Task Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed">{task.description}</p>
              <Separator />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Category</p>
                  <p className="font-medium">{CATEGORY_ICONS[task.category]} {CATEGORY_LABELS[task.category]}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                  <p className="font-medium">{formatDateTime(task.createdAt)}</p>
                </div>
                {task.preferredDate && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Preferred Date</p>
                    <p className="font-medium flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-muted-foreground" />{task.preferredDate}</p>
                  </div>
                )}
                {task.address && (
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground mb-1">Address</p>
                    <p className="font-medium flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-muted-foreground" />{task.address}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Photos */}
          {task.images && task.images.length > 0 && (
            <Card className="border-border/60">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Customer Photos</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2">
                  {task.images.map((img: string, i: number) => (
                    <button key={i} onClick={() => setImagePreview(img)} className="aspect-square rounded-lg overflow-hidden bg-muted hover:opacity-90 transition-opacity">
                      <img src={img} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Complete form */}
          {isInProgress && (
            <Card className="border-green-200 bg-green-50/50">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-green-800">Complete This Task</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Service Notes (Optional)</Label>
                  <Textarea placeholder="Describe what was repaired, parts used, recommendations…" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
                <Button className="w-full gap-2 bg-green-600 hover:bg-green-700" onClick={handleComplete} disabled={!!loading}>
                  {loading === "complete" ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Mark as Completed
                </Button>
              </CardContent>
            </Card>
          )}

          {isCompleted && task.technicianNotes && (
            <Card className="border-border/60">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Completion Notes</CardTitle></CardHeader>
              <CardContent><p className="text-sm text-foreground leading-relaxed">{task.technicianNotes}</p></CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card className="border-border/60">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Customer</CardTitle></CardHeader>
            <CardContent>
              {task.customer ? (
                <div className="flex items-center gap-3">
                  <UserAvatar name={task.customer.name} image={task.customer.image} size="md" />
                  <div>
                    <p className="text-sm font-medium">{task.customer.name}</p>
                    <p className="text-xs text-muted-foreground">{task.customer.phone ?? task.customer.email}</p>
                  </div>
                </div>
              ) : <p className="text-sm text-muted-foreground">—</p>}
            </CardContent>
          </Card>

          {task.estimatedCost && (
            <Card className="border-border/60">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Estimated Cost</CardTitle></CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-primary">{formatCurrency(task.estimatedCost)}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {imagePreview && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setImagePreview(null)}>
          <img src={imagePreview} alt="Preview" className="max-w-full max-h-full rounded-xl object-contain" />
        </div>
      )}
    </div>
  );
}