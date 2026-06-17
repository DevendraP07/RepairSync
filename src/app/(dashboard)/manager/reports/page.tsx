"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { BarChart2, Download, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { CATEGORY_LABELS } from "@/lib/constants";

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#06b6d4"];

export default function ManagerReportsPage() {
  const data = useQuery(api.analytics.getReportData);
  const stats = useQuery(api.analytics.getManagerStats);

  if (!data || !stats) return <LoadingSpinner fullPage />;

  // Category breakdown for pie chart
  const categoryData = Object.entries(
    data.requests.reduce((acc: Record<string, number>, r: any) => {
      acc[r.category] = (acc[r.category] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([k, v]) => ({ name: CATEGORY_LABELS[k] ?? k, value: v }));

  // Monthly data for bar chart
  const monthlyData = Object.entries(
    data.requests.reduce((acc: Record<string, number>, r: any) => {
      const month = r.createdAt?.slice(0, 7) ?? "Unknown";
      acc[month] = (acc[month] ?? 0) + 1;
      return acc;
    }, {})
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([k, v]) => ({ month: k, requests: v }));

  const handleExportCSV = () => {
    const rows = [
      ["Request ID", "Title", "Category", "Priority", "Status", "Created At", "Completed At", "Cost"],
      ...data.requests.map((r: any) => [
        r.requestId, r.title, r.category, r.priority, r.status,
        r.createdAt, r.completedAt ?? "", r.finalCost ?? "",
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "repairsync-requests.csv";
    a.click();
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Service performance overview</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={handleExportCSV}>
          <Download className="w-4 h-4" /> Export CSV
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Requests", value: stats.totalRequests },
          { label: "Completed", value: stats.completedRequests },
          { label: "In Progress", value: stats.inProgressRequests },
          { label: "Available Techs", value: stats.availableTechnicians },
        ].map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold mt-1">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Monthly requests bar chart */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Monthly Requests</CardTitle>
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

        {/* Category breakdown pie chart */}
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">By Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {categoryData.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Technician performance table */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Technician Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 text-xs text-muted-foreground font-medium">Technician</th>
                  <th className="text-right py-2 text-xs text-muted-foreground font-medium">Total Jobs</th>
                  <th className="text-right py-2 text-xs text-muted-foreground font-medium">Completed</th>
                  <th className="text-right py-2 text-xs text-muted-foreground font-medium">Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {data.technicianPerformance.map((t: any) => (
                  <tr key={t.id}>
                    <td className="py-3 font-medium">{t.name}</td>
                    <td className="py-3 text-right">{t.totalJobs}</td>
                    <td className="py-3 text-right">{t.completedJobs}</td>
                    <td className="py-3 text-right">
                      {t.avgRating > 0 ? (
                        <span className="flex items-center justify-end gap-1">
                          ⭐ {t.avgRating}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}