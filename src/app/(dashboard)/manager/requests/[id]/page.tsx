"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import Link from "next/link";
import {
  ArrowLeft, UserCheck, Loader2, MapPin,
  Calendar, Star, Wrench,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatDateTime } from "@/lib/utils";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";
import type { Id } from "@/convex/_generated/dataModel";

export default function ManagerRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [assigning, setAssigning] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState("");
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const request = useQuery(api.serviceRequests.getServiceRequestById, {
    requestId: id as Id<"serviceRequests">,
  });
  const technicians = useQuery(api.users.getAvailableTechnicians) ?? [];
  const assignTechnician = useMutation(api.serviceRequests.assignTechnician);

  const handleAssign = async () => {
    if (!selectedTech) return;
    setAssigning(true);
    try {
      await assignTechnician({
        requestId: id as Id<"serviceRequests">,
        technicianId: selectedTech as Id<"users">,
        estimatedCost: estimatedCost ? Number(estimatedCost) : undefined,
      });
      toast.success("Technician assigned successfully!");
      setDialogOpen(false);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setAssigning(false);
    }
  };

  if (request === undefined) return <LoadingSpinner fullPage />;
  if (!request) return <div className="text-center py-20 text-muted-foreground">Request not found.</div>;

  const canAssign = ["pending"].includes(request.status);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/manager/requests">
          <Button variant="ghost" size="icon" className="w-8 h-8">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold">{request.title}</h1>
            <Badge variant="outline" className="text-xs text-muted-foreground">
              {request.requestId}
            </Badge>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
          </div>
        </div>
        {canAssign && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <UserCheck className="w-4 h-4" /> Assign Technician
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Assign Technician</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label>Estimated Cost (₹)</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 1500"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Select Technician</Label>
                  {technicians.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No available technicians at the moment.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {(technicians as any[]).map((tech) => (
                        <div
                          key={tech._id}
                          onClick={() => setSelectedTech(tech._id)}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                            selectedTech === tech._id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <UserAvatar name={tech.name} image={tech.image} size="sm" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{tech.name}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {tech.skills?.join(", ") ?? "General"}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-green-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            Available
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <Button
                  className="w-full"
                  onClick={handleAssign}
                  disabled={!selectedTech || assigning}
                >
                  {assigning && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Confirm Assignment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-2 space-y-5">
          {/* Details */}
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Request Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed">{request.description}</p>
              <Separator />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Category</p>
                  <p className="font-medium">
                    {CATEGORY_ICONS[request.category]} {CATEGORY_LABELS[request.category]}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                  <p className="font-medium">{formatDateTime(request.createdAt)}</p>
                </div>
                {request.preferredDate && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Preferred Date</p>
                    <p className="font-medium flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                      {request.preferredDate}
                    </p>
                  </div>
                )}
                {request.address && (
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground mb-1">Address</p>
                    <p className="font-medium flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                      {request.address}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          {request.images && request.images.length > 0 && (
            <Card className="border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Customer Photos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2">
                  {request.images.map((img: string, i: number) => (
                    <div key={i} className="aspect-square rounded-lg overflow-hidden bg-muted">
                      <img src={img} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Technician notes */}
          {request.technicianNotes && (
            <Card className="border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Technician Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{request.technicianNotes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          {/* Customer */}
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Customer</CardTitle>
            </CardHeader>
            <CardContent>
              {request.customer ? (
                <div className="flex items-center gap-3">
                  <UserAvatar name={request.customer.name} image={request.customer.image} size="md" />
                  <div>
                    <p className="text-sm font-medium">{request.customer.name}</p>
                    <p className="text-xs text-muted-foreground">{request.customer.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">—</p>
              )}
            </CardContent>
          </Card>

          {/* Technician */}
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Assigned Technician</CardTitle>
            </CardHeader>
            <CardContent>
              {request.technician ? (
                <div className="flex items-center gap-3">
                  <UserAvatar name={request.technician.name} image={request.technician.image} size="md" />
                  <div>
                    <p className="text-sm font-medium">{request.technician.name}</p>
                    <p className="text-xs text-muted-foreground">{request.technician.email}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-3">
                  <Wrench className="w-6 h-6 text-muted-foreground/30 mx-auto mb-1" />
                  <p className="text-xs text-muted-foreground">Not assigned yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cost */}
          {(request.estimatedCost || request.finalCost) && (
            <Card className="border-border/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Cost</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {request.estimatedCost && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Estimated</span>
                    <span className="font-medium">₹{request.estimatedCost.toLocaleString()}</span>
                  </div>
                )}
                {request.finalCost && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Final</span>
                    <span className="font-bold text-green-600">₹{request.finalCost.toLocaleString()}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}