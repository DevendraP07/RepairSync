"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import {
  Lock, CreditCard, Loader2, CheckCircle2,
  ArrowLeft, Smartphone, Building2, ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn, formatCurrency } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";

type Step = "form" | "processing" | "success";
type PaymentMethod = "card" | "upi" | "netbanking";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId") ?? "";
  const amount = Number(searchParams.get("amount") ?? "0");

  const [step, setStep] = useState<Step>("form");
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);

  // Card fields
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardName, setCardName] = useState("");

  // UPI
  const [upiId, setUpiId] = useState("");

  // Netbanking
  const [bank, setBank] = useState("");

  const createPayment = useMutation(api.payments.createPayment);
  const completePayment = useMutation(api.payments.completePayment);

  const formatCard = (v: string) =>
    v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  const formatExpiry = (v: string) => {
    const clean = v.replace(/\D/g, "").slice(0, 4);
    return clean.length >= 3 ? `${clean.slice(0, 2)}/${clean.slice(2)}` : clean;
  };

  const getCardBrand = (num: string) => {
    const n = num.replace(/\s/g, "");
    if (n.startsWith("4")) return "Visa";
    if (/^5[1-5]/.test(n)) return "Mastercard";
    if (/^3[47]/.test(n)) return "Amex";
    return null;
  };

  const brand = getCardBrand(cardNumber);

  const validateForm = () => {
    if (method === "card") {
      if (!cardName) { toast.error("Enter cardholder name"); return false; }
      if (cardNumber.replace(/\s/g, "").length < 16) { toast.error("Enter valid card number"); return false; }
      if (expiry.length < 5) { toast.error("Enter valid expiry"); return false; }
      if (cvv.length < 3) { toast.error("Enter valid CVV"); return false; }
    }
    if (method === "upi") {
      if (!upiId.includes("@")) { toast.error("Enter valid UPI ID (e.g. name@upi)"); return false; }
    }
    if (method === "netbanking") {
      if (!bank) { toast.error("Select a bank"); return false; }
    }
    return true;
  };

  const handlePay = async () => {
    if (!validateForm()) return;
    if (!requestId) { toast.error("Invalid request"); return; }

    setStep("processing");
    try {
      const last4 = method === "card" ? cardNumber.replace(/\s/g, "").slice(-4) : undefined;
      const result = await createPayment({
        serviceRequestId: requestId as Id<"serviceRequests">,
        amount,
        method,
        last4,
        cardBrand: brand ?? undefined,
      });

      // Simulate payment processing
      await new Promise((r) => setTimeout(r, 2500));

      const completed = await completePayment({ paymentId: result.id as Id<"payments"> });
      setPaymentId(result.paymentId);
      setTransactionId((completed as any)?.transactionId ?? null);
      setStep("success");
    } catch (err: any) {
      toast.error(err.message ?? "Payment failed");
      setStep("form");
    }
  };

  // ── Processing ──
  if (step === "processing") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Processing your payment</p>
            <p className="text-sm text-muted-foreground mt-1">Please wait, do not close this page…</p>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="w-3 h-3" /> 256-bit SSL secured
          </div>
        </div>
      </div>
    );
  }

  // ── Success ──
  if (step === "success") {
    return (
      <div className="max-w-md mx-auto">
        <Card className="border-border/60 shadow-xl">
          <CardContent className="pt-8 pb-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-950/40 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-1">Payment Successful!</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Your payment of <span className="font-bold text-foreground">{formatCurrency(amount)}</span> has been processed.
            </p>
            <div className="bg-muted/40 rounded-xl p-4 mb-6 text-left space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount Paid</span>
                <span className="font-bold">{formatCurrency(amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Payment ID</span>
                <span className="font-mono text-xs">{paymentId}</span>
              </div>
              {transactionId && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-mono text-xs">{transactionId}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium capitalize">{method}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Paid</Badge>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => window.print()}>
                Download Receipt
              </Button>
              <Button className="flex-1" onClick={() => router.push("/customer/payments")}>
                View Payments
              </Button>
            </div>
            <Link href="/customer/requests" className="block mt-3">
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground">
                Back to Requests
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Form ──
  return (
    <div className="max-w-lg mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Secure Checkout</h1>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
            <Lock className="w-3 h-3" /> 256-bit SSL encrypted
          </p>
        </div>
      </div>

      {/* Order summary */}
      <Card className="border-border/60">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Repair Service Payment</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Request #{requestId.slice(-8).toUpperCase()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black">{formatCurrency(amount)}</p>
              <p className="text-xs text-muted-foreground">Total Amount</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Method selector */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Payment Method</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: "card" as const, label: "Card", icon: <CreditCard className="w-4 h-4" /> },
              { id: "upi" as const, label: "UPI", icon: <Smartphone className="w-4 h-4" /> },
              { id: "netbanking" as const, label: "Net Banking", icon: <Building2 className="w-4 h-4" /> },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={cn(
                  "flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-xs font-medium transition-all",
                  method === m.id
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border hover:border-muted-foreground/40 text-muted-foreground"
                )}
              >
                {m.icon}
                {m.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment details */}
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            {method === "card" ? "Card Details" : method === "upi" ? "UPI Details" : "Net Banking"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {method === "card" && (
            <>
              <div className="space-y-1.5">
                <Label>Cardholder Name</Label>
                <Input placeholder="John Smith" value={cardName} onChange={(e) => setCardName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Card Number</Label>
                <div className="relative">
                  <Input
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCard(e.target.value))}
                    maxLength={19}
                    className="pr-16 font-mono"
                  />
                  {brand && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {brand === "Visa" && (
                        <span className="text-xs font-black text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">VISA</span>
                      )}
                      {brand === "Mastercard" && (
                        <div className="flex -space-x-1.5">
                          <div className="w-5 h-5 rounded-full bg-red-500 opacity-90" />
                          <div className="w-5 h-5 rounded-full bg-yellow-400 opacity-90" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Expiry Date</Label>
                  <Input placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(formatExpiry(e.target.value))} maxLength={5} />
                </div>
                <div className="space-y-1.5">
                  <Label>CVV</Label>
                  <Input placeholder="•••" type="password" value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))} maxLength={4} />
                </div>
              </div>
            </>
          )}

          {method === "upi" && (
            <div className="space-y-1.5">
              <Label>UPI ID</Label>
              <Input
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">e.g. name@okaxis, name@ybl, name@paytm</p>
            </div>
          )}

          {method === "netbanking" && (
            <div className="space-y-1.5">
              <Label>Select Bank</Label>
              <div className="grid grid-cols-2 gap-2">
                {["SBI", "HDFC", "ICICI", "Axis", "Kotak", "PNB"].map((b) => (
                  <button
                    key={b}
                    onClick={() => setBank(b)}
                    className={cn(
                      "px-3 py-2.5 rounded-lg border text-sm font-medium transition-all",
                      bank === b
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border hover:border-muted-foreground/40 text-muted-foreground"
                    )}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Separator />

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total Payable</span>
            <span className="text-xl font-black">{formatCurrency(amount)}</span>
          </div>

          <Button className="w-full h-11 gap-2 text-base font-semibold shadow-lg shadow-primary/20" onClick={handlePay}>
            <Lock className="w-4 h-4" />
            Pay {formatCurrency(amount)}
          </Button>

          <div className="flex items-center justify-center gap-4 pt-1">
            {[
              { icon: <Lock className="w-3 h-3" />, label: "SSL Secured" },
              { icon: <ShieldCheck className="w-3 h-3" />, label: "Safe & Encrypted" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1 text-[10px] text-muted-foreground">
                {item.icon} {item.label}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Test mode hint */}
      <Card className="border-dashed border-amber-300 bg-amber-50 dark:bg-amber-950/20">
        <CardContent className="p-3">
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">🧪 Demo Mode</p>
          <p className="text-xs text-amber-600 dark:text-amber-500">
            Card: <span className="font-mono">4242 4242 4242 4242</span> · Any future expiry · Any CVV
            <br />UPI: <span className="font-mono">test@upi</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}>
      <CheckoutContent />
    </Suspense>
  );
}