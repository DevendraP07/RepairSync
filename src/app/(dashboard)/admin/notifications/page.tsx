"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Bell, Check, Trash2, CheckCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatRelativeTime } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";

const TYPE_DOT: Record<string, string> = {
  service: "bg-blue-500",
  assignment: "bg-purple-500",
  update: "bg-amber-500",
  alert: "bg-red-500",
  payment: "bg-green-500",
};

export default function AdminNotificationsPage() {
  const notifications = (useQuery(api.notifications.getMyNotifications) ?? []) as any[];
  const unreadCount = useQuery(api.notifications.getUnreadCount) ?? 0;
  const markAsRead = useMutation(api.notifications.markAsRead);
  const markAllAsRead = useMutation(api.notifications.markAllAsRead);
  const deleteNotification = useMutation(api.notifications.deleteNotification);

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" className="gap-2" onClick={() => markAllAsRead()}>
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </Button>
        )}
      </div>

      <Card className="border-border/60">
        <CardContent className="p-0">
          {notifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="w-7 h-7" />}
              title="No notifications"
              description="You're all caught up!"
              className="py-12"
            />
          ) : (
            <div className="divide-y divide-border/50">
              {notifications.map((n: any) => (
                <div
                  key={n._id}
                  className={`flex gap-4 p-4 hover:bg-muted/30 transition-colors ${!n.isRead ? "bg-primary/5" : ""}`}
                >
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${TYPE_DOT[n.type] ?? "bg-gray-400"}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{n.title}</p>
                      {!n.isRead && (
                        <Badge className="bg-primary text-primary-foreground text-[10px] h-4 px-1.5 shrink-0">New</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground/60 mt-1.5">{formatRelativeTime(n.createdAt)}</p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {!n.isRead && (
                      <Button variant="ghost" size="icon" className="w-7 h-7"
                        onClick={() => markAsRead({ notificationId: n._id as Id<"notifications"> })}>
                        <Check className="w-3.5 h-3.5 text-primary" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="w-7 h-7"
                      onClick={() => deleteNotification({ notificationId: n._id as Id<"notifications"> })}>
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}