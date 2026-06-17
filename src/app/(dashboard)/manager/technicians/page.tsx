"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Search, Users, Star, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { UserAvatar } from "@/components/shared/UserAvatar";

export default function ManagerTechniciansPage() {
  const [search, setSearch] = useState("");
  const technicians = useQuery(api.users.getAllTechnicians) ?? [];

  if (technicians === undefined) return <LoadingSpinner fullPage />;

  const filtered = (technicians as any[]).filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.email.toLowerCase().includes(search.toLowerCase())
  );

  const available = filtered.filter((t) => t.isAvailable && t.isVerified && !t.isBanned);
  const unavailable = filtered.filter((t) => !t.isAvailable || !t.isVerified || t.isBanned);

  const TechCard = ({ tech }: { tech: any }) => (
    <Card className="border-border/60">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="relative">
            <UserAvatar name={tech.name} image={tech.image} size="md" />
            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background ${tech.isAvailable ? "bg-green-500" : "bg-gray-300"}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold">{tech.name}</p>
              {tech.isVerified ? (
                <Badge className="bg-green-100 text-green-700 border-green-200 text-[10px] h-4 px-1.5">✓ Verified</Badge>
              ) : (
                <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-[10px] h-4 px-1.5">Pending</Badge>
              )}
              {tech.isBanned && (
                <Badge className="bg-red-100 text-red-700 border-red-200 text-[10px] h-4 px-1.5">Banned</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{tech.email}</p>
            {tech.skills && tech.skills.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tech.skills.slice(0, 3).map((s: string) => (
                  <Badge key={s} variant="secondary" className="text-[10px] h-4 px-1.5">{s}</Badge>
                ))}
                {tech.skills.length > 3 && (
                  <Badge variant="secondary" className="text-[10px] h-4 px-1.5">+{tech.skills.length - 3}</Badge>
                )}
              </div>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className={`text-xs font-medium ${tech.isAvailable ? "text-green-600" : "text-gray-400"}`}>
              {tech.isAvailable ? "Available" : "Busy"}
            </p>
            {tech.experience && (
              <p className="text-xs text-muted-foreground mt-0.5">{tech.experience}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Technicians</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {technicians.length} technicians · {available.length} available
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search technicians..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Users className="w-7 h-7" />} title="No technicians found" description="No technicians match your search." />
      ) : (
        <div className="space-y-5">
          {available.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" /> Available ({available.length})
              </h2>
              <div className="space-y-3">
                {available.map((t: any) => <TechCard key={t._id} tech={t} />)}
              </div>
            </div>
          )}
          {unavailable.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-gray-300" /> Unavailable ({unavailable.length})
              </h2>
              <div className="space-y-3">
                {unavailable.map((t: any) => <TechCard key={t._id} tech={t} />)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}