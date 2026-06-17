import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireAuth } from "./_helpers";

async function generatePaymentId(ctx: any): Promise<string> {
  const all = await ctx.db.query("payments").collect();
  return `PAY-${String(all.length + 1).padStart(4, "0")}`;
}

function generateTransactionId(): string {
  return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
}

export const createPayment = mutation({
  args: {
    serviceRequestId: v.id("serviceRequests"),
    amount: v.number(),
    method: v.union(
      v.literal("card"),
      v.literal("upi"),
      v.literal("netbanking")
    ),
    last4: v.optional(v.string()),
    cardBrand: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const caller = await requireAuth(ctx);
    const paymentId = await generatePaymentId(ctx);

    const id = await ctx.db.insert("payments", {
      paymentId,
      serviceRequestId: args.serviceRequestId,
      customerId: caller._id,
      amount: args.amount,
      status: "processing",
      method: args.method,
      last4: args.last4,
      cardBrand: args.cardBrand,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return { id, paymentId };
  },
});

export const completePayment = mutation({
  args: { paymentId: v.id("payments") },
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) throw new Error("Payment not found");

    const transactionId = generateTransactionId();

    await ctx.db.patch(args.paymentId, {
      status: "completed",
      transactionId,
      paidAt: Date.now(),
      updatedAt: Date.now(),
    });

    await ctx.db.patch(payment.serviceRequestId, {
      finalCost: payment.amount,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: payment.customerId,
      title: "Payment Successful ✓",
      message: `Payment of ₹${payment.amount} was successful. TXN: ${transactionId}`,
      type: "payment",
      isRead: false,
      relatedId: args.paymentId,
      createdAt: Date.now(),
    });

    return await ctx.db.get(args.paymentId);
  },
});

export const failPayment = mutation({
  args: { paymentId: v.id("payments") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.paymentId, {
      status: "failed",
      updatedAt: Date.now(),
    });
  },
});

export const getMyPayments = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const caller = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();

    if (!caller) return [];

    const payments = await ctx.db
      .query("payments")
      .withIndex("by_customerId", (q) => q.eq("customerId", caller._id))
      .collect();

    const enriched = await Promise.all(
      payments.map(async (p) => {
        const request = await ctx.db.get(p.serviceRequestId);
        return { ...p, request };
      })
    );

    return enriched.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const getPaymentById = query({
  args: { paymentId: v.id("payments") },
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) return null;
    const request = await ctx.db.get(payment.serviceRequestId);
    const customer = await ctx.db.get(payment.customerId);
    return { ...payment, request, customer };
  },
});

export const getAllPayments = query({
  args: {},
  handler: async (ctx) => {
    const payments = await ctx.db.query("payments").collect();
    const enriched = await Promise.all(
      payments.map(async (p) => {
        const request = await ctx.db.get(p.serviceRequestId);
        const customer = await ctx.db.get(p.customerId);
        return { ...p, request, customer };
      })
    );
    return enriched.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const getPaymentStats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("payments").collect();
    const completed = all.filter((p) => p.status === "completed");
    return {
      total: all.length,
      completed: completed.length,
      pending: all.filter((p) => p.status === "pending").length,
      processing: all.filter((p) => p.status === "processing").length,
      failed: all.filter((p) => p.status === "failed").length,
      totalRevenue: completed.reduce((sum, p) => sum + p.amount, 0),
    };
  },
});

// ─── GET PAYMENT BY REQUEST ID (Customer) ─────────────────
export const getPaymentByRequestId = query({
  args: { serviceRequestId: v.id("serviceRequests") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.serviceRequestId)
      )
      .first();
  },
});