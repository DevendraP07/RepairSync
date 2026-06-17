"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import {
  Users, ClipboardList, CreditCard, Star,
  ArrowRight, TrendingUp, ShieldCheck, AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  const user = useQuery(api.users.getMyProfile);
  const analytics = useQuery(api.analytics.getPlatformAnalytics);

  if (!user || !analytics) return <LoadingSpinner fullPage />;

  const monthlyData = Object.entries(analytics.requests.monthly ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, count]) => ({ month, requests: count }));

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Platform-wide overview and management
        </p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Users", value: analytics.users.total, icon: Users, color: "text-blue-600 bg-blue-50", href: "/admin/users" },
          { label: "Total Requests", value: analytics.requests.total, icon: ClipboardList, color: "text-purple-600 bg-purple-50", href: "/admin/requests" },
          { label: "Total Revenue", value: `₹${analytics.payments.totalRevenue.toLocaleString()}`, icon: CreditCard, color: "text-green-600 bg-green-50", href: "/admin/reports" },
          { label: "Avg Rating", value: `${analytics.reviews.avgRating}★`, icon: Star, color: "text-amber-600 bg-amber-50", href: "/admin/analytics" },
        ].map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="border-border/60 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
                    <p className="text-2xl font-bold mt-1">{s.value}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                    <s.icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Second row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Customers", value: analytics.users.customers, color: "text-blue-600" },
          { label: "Technicians", value: analytics.users.technicians, color: "text-purple-600" },
          { label: "Pending Requests", value: analytics.requests.pending, color: "text-amber-600" },
          { label: "Banned Users", value: analytics.users.banned, color: "text-red-600" },
        ].map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Monthly Request Trend</CardTitle>
            <Link href="/admin/analytics">
              <Button variant="ghost" size="sm" className="gap-1 text-xs text-primary">
                Full analytics <ArrowRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="requests" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Quick links */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { title: "Manage Users", desc: "Add, edit, ban users", href: "/admin/users", icon: Users },
          { title: "Verify Technicians", desc: "Review pending verifications", href: "/admin/technicians", icon: ShieldCheck },
          { title: "Flagged Content", desc: "Review reported issues", href: "/admin/requests", icon: AlertTriangle },
        ].map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="border-border/60 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer h-full">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}