"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, User, Calendar, MapPin, Star,
  Loader2, XCircle, CreditCard, CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { ImagePreview } from "@/components/shared/ImagePreview";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";
import type { Id } from "@/convex/_generated/dataModel";

export default function CustomerRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [cancelLoading, setCancelLoading] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const request = useQuery(api.serviceRequests.getServiceRequestById, {
    requestId: id as Id<"serviceRequests">,
  });
  const existingReview = useQuery(api.reviews.getReviewByRequest, {
    serviceRequestId: id as Id<"serviceRequests">,
  });
  const existingPayment = useQuery(api.payments.getPaymentByRequestId, {
    serviceRequestId: id as Id<"serviceRequests">,
  });

  const cancelRequest = useMutation(api.serviceRequests.cancelRequest);
  const createReview = useMutation(api.reviews.createReview);

  if (request === undefined) return <LoadingSpinner fullPage />;
  if (!request) return <div className="text-center py-20 text-muted-foreground">Request not found.</div>;

  const handleCancel = async () => {
    setCancelLoading(true);
    try {
      await cancelRequest({ requestId: id as Id<"serviceRequests"> });
      toast.success("Request cancelled");
      router.push("/customer/requests");
    } catch (err: any) { toast.error(err.message); }
    finally { setCancelLoading(false); }
  };

  const handleReview = async () => {
    if (!request?.technician) return;
    setReviewLoading(true);
    try {
      await createReview({
        serviceRequestId: id as Id<"serviceRequests">,
        technicianId: request.technician._id as Id<"users">,
        rating,
        comment,
      });
      toast.success("Review submitted!");
    } catch (err: any) { toast.error(err.message); }
    finally { setReviewLoading(false); }
  };

  const canCancel = request.status === "pending";
  const canReview = request.status === "completed" && request.technician && !existingReview;
  const canPay = request.status === "completed" && request.estimatedCost && (!existingPayment || existingPayment.status === "failed");
  const isPaid = existingPayment?.status === "completed";

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/customer/requests">
          <Button variant="ghost" size="icon" className="w-8 h-8"><ArrowLeft className="w-4 h-4" /></Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold">{request.title}</h1>
            <Badge variant="outline" className="text-xs text-muted-foreground">{request.requestId}</Badge>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
          </div>
        </div>
        {canCancel && (
          <Button variant="destructive" size="sm" onClick={handleCancel} disabled={cancelLoading} className="gap-1.5">
            {cancelLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
            Cancel
          </Button>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-2 space-y-5">
          {/* Details */}
          <Card className="border-border/60">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Request Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-foreground leading-relaxed">{request.description}</p>
              <Separator />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Category</p>
                  <p className="font-medium">{CATEGORY_ICONS[request.category]} {CATEGORY_LABELS[request.category]}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                  <p className="font-medium">{formatDateTime(request.createdAt)}</p>
                </div>
                {request.preferredDate && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Preferred Date</p>
                    <p className="font-medium flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-muted-foreground" />{request.preferredDate}</p>
                  </div>
                )}
                {request.address && (
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground mb-1">Address</p>
                    <p className="font-medium flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-muted-foreground" />{request.address}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          {request.images && request.images.length > 0 && (
            <Card className="border-border/60">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Uploaded Photos</CardTitle></CardHeader>
              <CardContent>
                <ImagePreview images={request.images} />
              </CardContent>
            </Card>
          )}

          {/* Technician notes */}
          {request.technicianNotes && (
            <Card className="border-border/60">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Technician Notes</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-foreground leading-relaxed">{request.technicianNotes}</p>
              </CardContent>
            </Card>
          )}

          {/* Review */}
          {canReview && (
            <Card className="border-border/60">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Leave a Review</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((s) => (
                    <button key={s} onClick={() => setRating(s)}>
                      <Star className={`w-6 h-6 transition-colors ${s <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
                    </button>
                  ))}
                </div>
                <Textarea placeholder="Share your experience..." rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
                <Button size="sm" className="w-full" onClick={handleReview} disabled={reviewLoading || !comment}>
                  {reviewLoading && <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />}
                  Submit Review
                </Button>
              </CardContent>
            </Card>
          )}

          {existingReview && (
            <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
              <CardContent className="py-4">
                <p className="text-xs text-green-700 dark:text-green-400 font-medium mb-1">✓ Review submitted</p>
                <div className="flex">
                  {Array.from({ length: existingReview.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{existingReview.comment}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Technician */}
          <Card className="border-border/60">
            <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Assigned Technician</CardTitle></CardHeader>
            <CardContent>
              {request.technician ? (
                <div className="flex items-center gap-3">
                  <UserAvatar name={request.technician.name} image={request.technician.image} size="md" />
                  <div>
                    <p className="text-sm font-medium">{request.technician.name}</p>
                    <p className="text-xs text-muted-foreground">{request.technician.phone ?? request.technician.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Not yet assigned</p>
              )}
            </CardContent>
          </Card>

          {/* Cost + Payment */}
          {(request.estimatedCost || request.finalCost) && (
            <Card className="border-border/60">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Payment</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {request.estimatedCost && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Cost</span>
                    <span className="font-bold">{formatCurrency(request.estimatedCost)}</span>
                  </div>
                )}
                {request.finalCost && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Final Cost</span>
                    <span className="font-bold text-green-600">{formatCurrency(request.finalCost)}</span>
                  </div>
                )}

                <Separator />

                {/* Payment status */}
                {isPaid ? (
                  <div className="flex items-center gap-2 p-2.5 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-green-700 dark:text-green-400">Payment Successful</p>
                      <p className="text-[10px] text-green-600/80">TXN: {existingPayment?.transactionId}</p>
                    </div>
                  </div>
                ) : canPay ? (
                  <Button
                    className="w-full gap-2"
                    onClick={() => router.push(
                      `/customer/payments/checkout?requestId=${id}&amount=${request.estimatedCost}`
                    )}
                  >
                    <CreditCard className="w-4 h-4" />
                    Pay Now {formatCurrency(request.estimatedCost!)}
                  </Button>
                ) : existingPayment?.status === "processing" ? (
                  <div className="flex items-center gap-2 p-2.5 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
                    <Loader2 className="w-4 h-4 text-amber-600 animate-spin shrink-0" />
                    <p className="text-xs font-medium text-amber-700">Payment Processing...</p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}