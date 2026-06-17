"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from "recharts";

const COLORS = ["#6366f1","#f59e0b","#10b981","#ef4444","#8b5cf6","#06b6d4"];

export default function AdminAnalyticsPage() {
  const analytics = useQuery(api.analytics.getPlatformAnalytics);
  if (!analytics) return <LoadingSpinner fullPage />;

  const categoryData = Object.entries(analytics.requests.byCategory ?? {}).map(([k, v]) => ({
    name: CATEGORY_LABELS[k] ?? k, value: v as number,
  }));

  const monthlyData = Object.entries(analytics.requests.monthly ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, count]) => ({ month, requests: count }));

  const statusData = [
    { name: "Pending", value: analytics.requests.pending },
    { name: "Assigned", value: analytics.requests.assigned },
    { name: "In Progress", value: analytics.requests.in_progress },
    { name: "Completed", value: analytics.requests.completed },
    { name: "Cancelled", value: analytics.requests.cancelled },
  ];

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Platform Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Complete platform performance overview</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Users", value: analytics.users.total, sub: `${analytics.users.customers} customers` },
          { label: "Total Requests", value: analytics.requests.total, sub: `${analytics.requests.completed} completed` },
          { label: "Total Revenue", value: formatCurrency(analytics.payments.totalRevenue), sub: `${analytics.payments.completed} payments` },
          { label: "Avg Rating", value: `${analytics.reviews.avgRating}★`, sub: `${analytics.reviews.total} reviews` },
        ].map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold mt-1">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Monthly trend */}
        <Card className="border-border/60">
          <CardHeader className="pb-3"><CardTitle className="text-base">Monthly Requests</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="requests" fill="hsl(var(--primary))" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status breakdown */}
        <Card className="border-border/60">
          <CardHeader className="pb-3"><CardTitle className="text-base">Request Status</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category breakdown */}
        <Card className="border-border/60">
          <CardHeader className="pb-3"><CardTitle className="text-base">Requests by Category</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
                <Tooltip />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* User breakdown */}
        <Card className="border-border/60">
          <CardHeader className="pb-3"><CardTitle className="text-base">User Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Customers", value: analytics.users.customers, color: "bg-blue-500" },
              { label: "Technicians", value: analytics.users.technicians, color: "bg-purple-500" },
              { label: "Managers", value: analytics.users.managers, color: "bg-green-500" },
              { label: "Admins", value: analytics.users.admins, color: "bg-amber-500" },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-medium">{item.value}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full transition-all`}
                    style={{ width: `${analytics.users.total ? (item.value / analytics.users.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}