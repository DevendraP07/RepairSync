"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { CreditCard, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { formatDateTime, formatCurrency } from "@/lib/utils";

const STATUS_CONFIG: Record<string, { label: string; icon: any; color: string }> = {
  completed: { label: "Paid", icon: CheckCircle2, color: "text-green-600 bg-green-50" },
  processing: { label: "Processing", icon: Clock, color: "text-amber-600 bg-amber-50" },
  failed: { label: "Failed", icon: XCircle, color: "text-red-600 bg-red-50" },
  pending: { label: "Pending", icon: Clock, color: "text-slate-600 bg-slate-50" },
  refunded: { label: "Refunded", icon: CheckCircle2, color: "text-blue-600 bg-blue-50" },
};

export default function CustomerPaymentsPage() {
  const payments = (useQuery(api.payments.getMyPayments) ?? []) as any[];

  if (payments === undefined) return <LoadingSpinner fullPage />;

  const total = payments
    .filter((p) => p.status === "completed")
    .reduce((s: number, p: any) => s + p.amount, 0);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Payments</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Your payment history</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="border-border/60">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Total Paid</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(total)}</p>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Transactions</p>
            <p className="text-2xl font-bold mt-1">{payments.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Transaction History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {payments.length === 0 ? (
            <EmptyState
              icon={<CreditCard className="w-7 h-7" />}
              title="No payments yet"
              description="Completed service requests will show payment records here."
              className="py-12"
            />
          ) : (
            <div className="divide-y divide-border/50">
              {payments.map((p: any) => {
                const config = STATUS_CONFIG[p.status] ?? STATUS_CONFIG.pending;
                const Icon = config.icon;
                return (
                  <div key={p._id} className="flex items-center gap-4 p-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${config.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{p.request?.title ?? "Service Payment"}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {p.paymentId} · {p.method?.toUpperCase()}
                        {p.last4 ? ` ···· ${p.last4}` : ""} · {formatDateTime(p.createdAt)}
                      </p>
                      {p.transactionId && (
                        <p className="text-[10px] text-muted-foreground/60 mt-0.5">TXN: {p.transactionId}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-sm">{formatCurrency(p.amount)}</p>
                      <Badge variant="outline" className={`text-[10px] mt-1 ${config.color}`}>
                        {config.label}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}