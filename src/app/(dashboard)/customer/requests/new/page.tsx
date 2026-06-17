"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { CATEGORY_LABELS } from "@/lib/constants";

const schema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Please provide more detail (min 20 chars)"),
  category: z.enum(["electrical", "plumbing", "mechanical", "appliance", "carpentry", "other"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
  address: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function NewRequestPage() {
  const router = useRouter();
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const createRequest = useMutation(api.serviceRequests.createServiceRequest);

  const {
    register, handleSubmit, setValue, watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { priority: "medium", category: "other" },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const result = await createRequest({ ...data, images });
      toast.success(`Request ${result?.requestId} submitted successfully!`);
      router.push("/customer/requests");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to submit request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/customer/requests">
          <Button variant="ghost" size="icon" className="w-8 h-8">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">New Service Request</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Describe your issue and we&apos;ll assign the best technician.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Card className="border-border/60">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Issue Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Issue Title <span className="text-destructive">*</span></Label>
              <Input placeholder="e.g. Kitchen sink is leaking" {...register("title")}
                className={errors.title ? "border-destructive" : ""} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Description <span className="text-destructive">*</span></Label>
              <Textarea
                placeholder="Describe the problem in detail — when it started, what you've noticed, etc."
                rows={4}
                {...register("description")}
                className={errors.description ? "border-destructive" : ""}
              />
              {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category <span className="text-destructive">*</span></Label>
                <Select
                  defaultValue="other"
                  onValueChange={(v) => setValue("category", v as any)}
                >
                  <SelectTrigger className={errors.category ? "border-destructive" : ""}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Priority <span className="text-destructive">*</span></Label>
                <Select
                  defaultValue="medium"
                  onValueChange={(v) => setValue("priority", v as any)}
                >
                  <SelectTrigger className={errors.priority ? "border-destructive" : ""}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Service Address</Label>
              <Input placeholder="Full address for the service visit" {...register("address")} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Preferred Schedule</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Preferred Date</Label>
              <Input type="date" {...register("preferredDate")} />
            </div>
            <div className="space-y-1.5">
              <Label>Preferred Time</Label>
              <Input type="time" {...register("preferredTime")} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Photos (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <ImageUpload value={images} onChange={setImages} maxImages={4} />
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Link href="/customer/requests" className="flex-1">
            <Button variant="outline" className="w-full" type="button">Cancel</Button>
          </Link>
          <Button type="submit" className="flex-1" disabled={loading}>
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Submit Request
          </Button>
        </div>
      </form>
    </div>
  );
}