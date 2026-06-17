"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { CATEGORY_LABELS } from "@/lib/constants";

const schema = z.object({
  title: z.string().min(5, "Min 5 characters"),
  description: z.string().min(20, "Min 20 characters"),
  category: z.enum(["electrical","plumbing","mechanical","appliance","carpentry","other"]),
  priority: z.enum(["low","medium","high","urgent"]),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
  address: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export function ServiceRequestForm() {
  const router = useRouter();
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const createRequest = useMutation(api.serviceRequests.createServiceRequest);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { priority: "medium", category: "other" },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const result = await createRequest({ ...data, images });
      toast.success(`Request ${result?.requestId} submitted!`);
      router.push("/customer/requests");
    } catch (err: any) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Issue Title *</Label>
        <Input placeholder="e.g. Kitchen sink is leaking" {...register("title")} className={errors.title ? "border-destructive" : ""} />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>
      <div className="space-y-1.5">
        <Label>Description *</Label>
        <Textarea placeholder="Describe the problem in detail…" rows={4} {...register("description")} className={errors.description ? "border-destructive" : ""} />
        {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Category *</Label>
          <Select defaultValue="other" onValueChange={(v) => setValue("category", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Priority *</Label>
          <Select defaultValue="medium" onValueChange={(v) => setValue("priority", v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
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
        <Label>Address</Label>
        <Input placeholder="Service address" {...register("address")} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Preferred Date</Label>
          <Input type="date" {...register("preferredDate")} />
        </div>
        <div className="space-y-1.5">
          <Label>Preferred Time</Label>
          <Input type="time" {...register("preferredTime")} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Photos (Optional)</Label>
        <ImageUpload value={images} onChange={setImages} maxImages={4} />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Submit Request
      </Button>
    </form>
  );
}