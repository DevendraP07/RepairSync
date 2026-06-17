import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireAuth } from "./_helpers";

// ─── GET TECHNICIAN STATS ─────────────────────────────────
export const getTechnicianStats = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const caller = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();

    if (!caller) return null;

    const assigned = await ctx.db
      .query("serviceRequests")
      .withIndex("by_technicianId", (q) =>
        q.eq("assignedTechnicianId", caller._id)
      )
      .collect();

    return {
      total: assigned.length,
      pending: assigned.filter((r) => r.status === "assigned").length,
      inProgress: assigned.filter((r) => r.status === "in_progress").length,
      completed: assigned.filter((r) => r.status === "completed").length,
    };
  },
});

// ─── GET TECHNICIAN PERFORMANCE ───────────────────────────
export const getTechnicianPerformance = query({
  args: { technicianId: v.id("users") },
  handler: async (ctx, args) => {
    const requests = await ctx.db
      .query("serviceRequests")
      .withIndex("by_technicianId", (q) =>
        q.eq("assignedTechnicianId", args.technicianId)
      )
      .collect();

    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_technicianId", (q) =>
        q.eq("technicianId", args.technicianId)
      )
      .collect();

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    return {
      totalJobs: requests.length,
      completedJobs: requests.filter((r) => r.status === "completed").length,
      avgRating: Math.round(avgRating * 10) / 10,
      totalReviews: reviews.length,
    };
  },
});

// ─── UPDATE AVAILABILITY ──────────────────────────────────
export const updateAvailability = mutation({
  args: { isAvailable: v.boolean() },
  handler: async (ctx, args) => {
    const caller = await requireAuth(ctx);
    await ctx.db.patch(caller._id, {
      isAvailable: args.isAvailable,
      updatedAt: Date.now(),
    });
  },
});

// ─── RESPOND TO TASK ──────────────────────────────────────
export const respondToTask = mutation({
  args: {
    requestId: v.id("serviceRequests"),
    response: v.union(v.literal("accepted"), v.literal("rejected")),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const caller = await requireAuth(ctx);
    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Request not found");

    if (args.response === "accepted") {
      await ctx.db.patch(args.requestId, {
        status: "in_progress",
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.patch(args.requestId, {
        status: "pending",
        assignedTechnicianId: undefined,
        assignedManagerId: undefined,
        updatedAt: Date.now(),
      });
    }

    const assignments = await ctx.db
      .query("assignments")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.requestId)
      )
      .collect();

    const latest = assignments[assignments.length - 1];
    if (latest) {
      await ctx.db.patch(latest._id, {
        status: args.response,
        acceptedAt: args.response === "accepted" ? Date.now() : undefined,
        notes: args.notes,
      });
    }

    await ctx.db.insert("notifications", {
      userId: request.customerId,
      title:
        args.response === "accepted"
          ? "Technician Accepted Your Request"
          : "Technician Unavailable",
      message:
        args.response === "accepted"
          ? `Your request "${request.title}" is now in progress.`
          : `The technician could not take "${request.title}". We will reassign shortly.`,
      type: "update",
      isRead: false,
      relatedId: args.requestId,
      createdAt: Date.now(),
    });
  },
});

// ─── MARK TASK COMPLETE ───────────────────────────────────
export const markTaskComplete = mutation({
  args: {
    requestId: v.id("serviceRequests"),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Request not found");

    await ctx.db.patch(args.requestId, {
      status: "completed",
      technicianNotes: args.notes,
      completionDate: Date.now(),
      updatedAt: Date.now(),
    });

    const assignments = await ctx.db
      .query("assignments")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.requestId)
      )
      .collect();

    const latest = assignments[assignments.length - 1];
    if (latest) {
      await ctx.db.patch(latest._id, {
        status: "completed",
        completedAt: Date.now(),
      });
    }

    await ctx.db.insert("notifications", {
      userId: request.customerId,
      title: "Repair Completed ✓",
      message: `Your repair request "${request.title}" has been completed successfully.`,
      type: "service",
      isRead: false,
      relatedId: args.requestId,
      createdAt: Date.now(),
    });
  },
});