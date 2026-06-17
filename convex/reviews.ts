import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireAuth } from "./_helpers";

export const createReview = mutation({
  args: {
    serviceRequestId: v.id("serviceRequests"),
    technicianId: v.id("users"),
    rating: v.number(),
    comment: v.string(),
  },
  handler: async (ctx, args) => {
    const caller = await requireAuth(ctx);

    const existing = await ctx.db
      .query("reviews")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.serviceRequestId)
      )
      .first();

    if (existing) throw new Error("Review already submitted for this request");

    const id = await ctx.db.insert("reviews", {
      serviceRequestId: args.serviceRequestId,
      customerId: caller._id,
      technicianId: args.technicianId,
      rating: args.rating,
      comment: args.comment,
      isEdited: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: args.technicianId,
      title: "New Review Received",
      message: `You received a ${args.rating}-star review.`,
      type: "alert",
      isRead: false,
      relatedId: id,
      createdAt: Date.now(),
    });

    return await ctx.db.get(id);
  },
});

export const updateReview = mutation({
  args: {
    reviewId: v.id("reviews"),
    rating: v.optional(v.number()),
    comment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { reviewId, ...updates } = args;
    await ctx.db.patch(reviewId, {
      ...updates,
      isEdited: true,
      updatedAt: Date.now(),
    });
    return await ctx.db.get(reviewId);
  },
});

export const deleteReview = mutation({
  args: { reviewId: v.id("reviews") },
  handler: async (ctx, args) => {
    const caller = await requireAuth(ctx);
    const review = await ctx.db.get(args.reviewId);
    if (!review) throw new Error("Review not found");

    if (review.customerId !== caller._id && caller.role !== "admin") {
      throw new Error("Forbidden");
    }

    await ctx.db.delete(args.reviewId);
  },
});

export const getTechnicianReviews = query({
  args: { technicianId: v.id("users") },
  handler: async (ctx, args) => {
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_technicianId", (q) =>
        q.eq("technicianId", args.technicianId)
      )
      .collect();

    const enriched = await Promise.all(
      reviews.map(async (r) => {
        const customer = await ctx.db.get(r.customerId);
        const request = await ctx.db.get(r.serviceRequestId);
        return { ...r, customer, request };
      })
    );

    return enriched.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const getReviewByRequest = query({
  args: { serviceRequestId: v.id("serviceRequests") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.serviceRequestId)
      )
      .first();
  },
});

export const getMyReviews = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const caller = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();

    if (!caller) return [];

    return await ctx.db
      .query("reviews")
      .withIndex("by_customerId", (q) => q.eq("customerId", caller._id))
      .collect();
  },
});