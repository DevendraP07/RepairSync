"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Search, Users, Shield, Ban, Trash2, Edit } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { formatDate } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [editUser, setEditUser] = useState<any | null>(null);
  const [newRole, setNewRole] = useState("");

  const users = useQuery(api.users.getAllUsers) ?? [];
  const toggleBan = useMutation(api.users.toggleBanUser);
  const updateRole = useMutation(api.users.updateUserRole);
  const deleteUser = useMutation(api.users.deleteUser);

  if (users === undefined) return <LoadingSpinner fullPage />;

  const filtered = (users as any[]).filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const ROLE_COLORS: Record<string, string> = {
    admin: "bg-red-100 text-red-700 border-red-200",
    manager: "bg-purple-100 text-purple-700 border-purple-200",
    technician: "bg-blue-100 text-blue-700 border-blue-200",
    customer: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{users.length} total users</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="customer">Customer</SelectItem>
            <SelectItem value="technician">Technician</SelectItem>
            <SelectItem value="manager">Manager</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Users className="w-7 h-7" />} title="No users found" />
      ) : (
        <Card className="border-border/60">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">User</th>
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Role</th>
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Joined</th>
                    <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">Status</th>
                    <th className="text-right px-4 py-3 text-xs text-muted-foreground font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filtered.map((user: any) => (
                    <tr key={user._id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={user.name} image={user.image} size="sm" />
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`text-xs capitalize ${ROLE_COLORS[user.role]}`}>
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        {user.isBanned ? (
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">Banned</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">Active</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          {/* Edit role */}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => { setEditUser(user); setNewRole(user.role); }}>
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-xs">
                              <DialogHeader><DialogTitle>Change Role</DialogTitle></DialogHeader>
                              <div className="space-y-3 pt-2">
                                <p className="text-sm text-muted-foreground">{editUser?.name}</p>
                                <Select value={newRole} onValueChange={setNewRole}>
                                  <SelectTrigger><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="customer">Customer</SelectItem>
                                    <SelectItem value="technician">Technician</SelectItem>
                                    <SelectItem value="manager">Manager</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button className="w-full" onClick={async () => {
                                  try {
                                    await updateRole({ userId: editUser._id as Id<"users">, role: newRole as any });
                                    toast.success("Role updated!");
                                  } catch { toast.error("Failed"); }
                                }}>
                                  Save
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>

                          {/* Ban/Unban */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7"
                            onClick={async () => {
                              try {
                                await toggleBan({ userId: user._id as Id<"users">, isBanned: !user.isBanned });
                                toast.success(user.isBanned ? "User unbanned" : "User banned");
                              } catch { toast.error("Failed"); }
                            }}
                          >
                            <Ban className={`w-3.5 h-3.5 ${user.isBanned ? "text-green-600" : "text-amber-600"}`} />
                          </Button>

                          {/* Delete */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7"
                            onClick={async () => {
                              if (!confirm("Delete this user permanently?")) return;
                              try {
                                await deleteUser({ userId: user._id as Id<"users"> });
                                toast.success("User deleted");
                              } catch { toast.error("Failed"); }
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-destructive" />
                          </Button>
                        </div>
                      </td>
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