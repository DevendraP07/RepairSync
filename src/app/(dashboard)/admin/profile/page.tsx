"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import { Loader2, Camera, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { fileToBase64 } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2, "Min 2 characters"),
  phone: z.string().optional(),
  address: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export default function AdminProfilePage() {
  const user = useQuery(api.users.getMyProfile);
  const updateProfile = useMutation(api.users.updateProfile);
  const [loading, setLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: {
      name: user?.name ?? "",
      phone: user?.phone ?? "",
      address: user?.address ?? "",
    },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await updateProfile(data);
      toast.success("Profile updated!");
    } catch { toast.error("Failed to update profile"); }
    finally { setLoading(false); }
  };

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Max 2MB"); return; }
    setImgLoading(true);
    try {
      await updateProfile({ image: await fileToBase64(file) });
      toast.success("Photo updated!");
    } catch { toast.error("Failed"); }
    finally { setImgLoading(false); }
  };

  if (!user) return <LoadingSpinner fullPage />;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Admin Profile</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your administrator account</p>
      </div>

      {/* Avatar card */}
      <Card className="border-border/60">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <UserAvatar name={user.name} image={user.image} size="lg" />
              <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center cursor-pointer shadow-md hover:bg-primary/90">
                {imgLoading
                  ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                  : <Camera className="w-3.5 h-3.5 text-white" />}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
              </label>
            </div>
            <div className="flex-1">
              <p className="font-bold text-lg">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge className="bg-red-100 text-red-700 border-red-200 text-xs gap-1">
                  <ShieldCheck className="w-3 h-3" /> Administrator
                </Badge>
                <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Active</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit form */}
      <Card className="border-border/60">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full Name</Label>
              <Input {...register("name")} className={errors.name ? "border-destructive" : ""} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Email Address</Label>
              <Input value={user.email} disabled className="bg-muted/50" />
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
            </div>
            <div className="space-y-1.5">
              <Label>Phone Number</Label>
              <Input placeholder="+91 98765 43210" {...register("phone")} />
            </div>
            <div className="space-y-1.5">
              <Label>Address</Label>
              <Input placeholder="Your address" {...register("address")} />
            </div>
            <Separator />
            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}