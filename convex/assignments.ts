import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireAuth } from "./_helpers";

export const getAssignmentsByRequest = query({
  args: { serviceRequestId: v.id("serviceRequests") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("assignments")
      .withIndex("by_serviceRequestId", (q) =>
        q.eq("serviceRequestId", args.serviceRequestId)
      )
      .collect();
  },
});

export const getMyAssignments = query({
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
      .query("assignments")
      .withIndex("by_technicianId", (q) => q.eq("technicianId", caller._id))
      .collect();
  },
});

export const respondToAssignment = mutation({
  args: {
    assignmentId: v.id("assignments"),
    response: v.union(v.literal("accepted"), v.literal("rejected")),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const assignment = await ctx.db.get(args.assignmentId);
    if (!assignment) throw new Error("Assignment not found");

    await ctx.db.patch(args.assignmentId, {
      status: args.response,
      acceptedAt: args.response === "accepted" ? Date.now() : undefined,
      notes: args.notes,
    });

    if (args.response === "rejected") {
      await ctx.db.patch(assignment.serviceRequestId, {
        status: "pending",
        assignedTechnicianId: undefined,
        updatedAt: Date.now(),
      });
    }
  },
});

export const completeAssignment = mutation({
  args: {
    assignmentId: v.id("assignments"),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    const assignment = await ctx.db.get(args.assignmentId);
    if (!assignment) throw new Error("Assignment not found");

    await ctx.db.patch(args.assignmentId, {
      status: "completed",
      completedAt: Date.now(),
      notes: args.notes,
    });

    await ctx.db.patch(assignment.serviceRequestId, {
      status: "completed",
      completionDate: Date.now(),
      updatedAt: Date.now(),
    });

    const request = await ctx.db.get(assignment.serviceRequestId);
    if (request) {
      await ctx.db.insert("notifications", {
        userId: request.customerId,
        title: "Repair Completed",
        message: `Your request "${request.title}" has been completed.`,
        type: "service",
        isRead: false,
        relatedId: assignment.serviceRequestId,
        createdAt: Date.now(),
      });
    }
  },
});