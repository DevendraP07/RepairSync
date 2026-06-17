"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Search, ShieldCheck, ShieldX, Ban } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatDate } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";

export default function AdminTechniciansPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const technicians = useQuery(api.users.getAllTechnicians) ?? [];
  const verifyTechnician = useMutation(api.users.verifyTechnician);
  const toggleBan = useMutation(api.users.toggleBanUser);

  if (technicians === undefined) return <LoadingSpinner fullPage />;

  const filtered = (technicians as any[]).filter((t) => {
    const matchSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "verified" && t.isVerified) ||
      (filter === "pending" && !t.isVerified) ||
      (filter === "banned" && t.isBanned);
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Technician Verification</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {technicians.length} total · {(technicians as any[]).filter((t) => !(t as any).isVerified).length} pending
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search technicians..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-full sm:w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Technicians</SelectItem>
            <SelectItem value="pending">Pending Verification</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="banned">Banned</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<ShieldCheck className="w-7 h-7" />} title="No technicians found" description="No technicians match your filters." />
      ) : (
        <div className="space-y-3">
          {filtered.map((tech: any) => (
            <Card key={tech._id} className="border-border/60">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <UserAvatar name={tech.name} image={tech.image} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{tech.name}</p>
                      {tech.isVerified ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">✓ Verified</Badge>
                      ) : (
                        <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">Pending</Badge>
                      )}
                      {tech.isBanned && <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Banned</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{tech.email}</p>
                    {tech.skills && tech.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {tech.skills.map((s: string) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground/60 mt-1">Joined {formatDate(tech.createdAt)}{tech.experience ? ` · ${tech.experience}` : ""}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant={tech.isVerified ? "outline" : "default"}
                      className={`gap-1.5 text-xs h-8 ${tech.isVerified ? "text-amber-600 border-amber-300" : "bg-green-600 hover:bg-green-700"}`}
                      onClick={async () => {
                        try {
                          await verifyTechnician({ technicianId: tech._id as Id<"users">, isVerified: !tech.isVerified });
                          toast.success(tech.isVerified ? "Verification revoked" : "Technician verified!");
                        } catch { toast.error("Failed"); }
                      }}
                    >
                      {tech.isVerified ? <><ShieldX className="w-3 h-3" />Revoke</> : <><ShieldCheck className="w-3 h-3" />Verify</>}
                    </Button>
                    <Button
                      size="sm" variant="outline"
                      className={`gap-1.5 text-xs h-8 ${tech.isBanned ? "text-green-600 border-green-300" : "text-red-600 border-red-300"}`}
                      onClick={async () => {
                        try {
                          await toggleBan({ userId: tech._id as Id<"users">, isBanned: !tech.isBanned });
                          toast.success(tech.isBanned ? "User unbanned" : "User banned");
                        } catch { toast.error("Failed"); }
                      }}
                    >
                      <Ban className="w-3 h-3" />{tech.isBanned ? "Unban" : "Ban"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}