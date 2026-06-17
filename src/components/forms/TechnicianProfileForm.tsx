"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { toast } from "sonner";
import { Loader2, Camera, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { fileToBase64 } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2, "Min 2 characters"),
  phone: z.string().optional(),
  address: z.string().optional(),
  bio: z.string().optional(),
  experience: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export function TechnicianProfileForm() {
  const user = useQuery(api.users.getMyProfile);
  const updateProfile = useMutation(api.users.updateProfile);
  const updateAvailability = useMutation(api.technicians.updateAvailability);
  const [loading, setLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [newSkill, setNewSkill] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    values: {
      name: user?.name ?? "",
      phone: user?.phone ?? "",
      address: user?.address ?? "",
      bio: user?.bio ?? "",
      experience: user?.experience ?? "",
    },
  });

  const skills: string[] = user?.skills ?? [];

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await updateProfile({ ...data, skills });
      toast.success("Profile updated!");
    } catch { toast.error("Failed to update"); }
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

  const addSkill = async () => {
    const s = newSkill.trim();
    if (!s || skills.includes(s)) return;
    await updateProfile({ skills: [...skills, s] });
    setNewSkill("");
  };

  const removeSkill = async (skill: string) => {
    await updateProfile({ skills: skills.filter((s) => s !== skill) });
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <UserAvatar name={user.name} image={user.image} size="lg" />
          <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary flex items-center justify-center cursor-pointer shadow-md hover:bg-primary/90">
            {imgLoading ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" /> : <Camera className="w-3.5 h-3.5 text-white" />}
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
          </label>
        </div>
        <div className="flex-1">
          <p className="font-bold">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <Switch
              checked={user.isAvailable ?? false}
              onCheckedChange={(v) => updateAvailability({ isAvailable: v })}
            />
            <Label className="text-sm cursor-pointer">
              {user.isAvailable ? "Available for tasks" : "Not available"}
            </Label>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input {...register("name")} className={errors.name ? "border-destructive" : ""} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Phone</Label>
            <Input placeholder="+91 98765 43210" {...register("phone")} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Service Area Address</Label>
          <Input placeholder="Your service area" {...register("address")} />
        </div>
        <div className="space-y-1.5">
          <Label>Bio</Label>
          <Textarea placeholder="Tell customers about yourself…" rows={3} {...register("bio")} />
        </div>
        <div className="space-y-1.5">
          <Label>Years of Experience</Label>
          <Input placeholder="e.g. 5 years" {...register("experience")} />
        </div>
        <div className="space-y-2">
          <Label>Skills</Label>
          <div className="flex flex-wrap gap-2 min-h-8">
            {skills.map((s) => (
              <Badge key={s} variant="secondary" className="gap-1 pr-1">
                {s}
                <button type="button" onClick={() => removeSkill(s)}>
                  <X className="w-3 h-3 hover:text-destructive" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add a skill (e.g. AC Repair)"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } }}
            />
            <Button type="button" variant="outline" size="icon" onClick={addSkill}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save Changes
        </Button>
      </form>
    </div>
  );
}