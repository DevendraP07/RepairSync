import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireAuth, requireManager } from "./_helpers";
import type { Id } from "./_generated/dataModel";

async function generateRequestId(ctx: any): Promise<string> {
  const all = await ctx.db.query("serviceRequests").collect();
  return `REQ-${String(all.length + 1).padStart(4, "0")}`;
}

// ─── CREATE SERVICE REQUEST ───────────────────────────────
export const createServiceRequest = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    category: v.union(
      v.literal("electrical"),
      v.literal("plumbing"),
      v.literal("mechanical"),
      v.literal("appliance"),
      v.literal("carpentry"),
      v.literal("other")
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent")
    ),
    images: v.optional(v.array(v.string())),
    preferredDate: v.optional(v.string()),
    preferredTime: v.optional(v.string()),
    address: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const caller = await requireAuth(ctx);
    const requestId = await generateRequestId(ctx);

    const id = await ctx.db.insert("serviceRequests", {
      ...args,
      requestId,
      customerId: caller._id,
      status: "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: caller._id,
      title: "Service Request Created",
      message: `Your request "${args.title}" was submitted. ID: ${requestId}`,
      type: "service",
      isRead: false,
      relatedId: id,
      createdAt: Date.now(),
    });

    return await ctx.db.get(id);
  },
});

// ─── GET ALL REQUESTS (Admin / Manager) ───────────────────
export const getAllServiceRequests = query({
  args: { status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    let requests = await ctx.db.query("serviceRequests").collect();

    if (args.status && args.status !== "all") {
      requests = requests.filter((r) => r.status === args.status);
    }

    const enriched = await Promise.all(
      requests.map(async (req) => {
        const customer = await ctx.db.get(req.customerId);
        const technician = req.assignedTechnicianId
          ? await ctx.db.get(req.assignedTechnicianId)
          : null;
        return { ...req, customer, technician };
      })
    );

    return enriched.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// ─── GET MY REQUESTS (Customer) ───────────────────────────
export const getMyServiceRequests = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const caller = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();

    if (!caller) return [];

    const requests = await ctx.db
      .query("serviceRequests")
      .withIndex("by_customerId", (q) => q.eq("customerId", caller._id))
      .collect();

    return requests.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// ─── GET ASSIGNED REQUESTS (Technician) ───────────────────
export const getAssignedRequests = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const caller = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();

    if (!caller) return [];

    const requests = await ctx.db
      .query("serviceRequests")
      .withIndex("by_technicianId", (q) =>
        q.eq("assignedTechnicianId", caller._id)
      )
      .collect();

    const enriched = await Promise.all(
      requests.map(async (req) => {
        const customer = await ctx.db.get(req.customerId);
        return { ...req, customer };
      })
    );

    return enriched.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// ─── GET REQUEST BY ID ────────────────────────────────────
export const getServiceRequestById = query({
  args: { requestId: v.id("serviceRequests") },
  handler: async (ctx, args) => {
    const request = await ctx.db.get(args.requestId);
    if (!request) return null;
    const customer = await ctx.db.get(request.customerId);
    const technician = request.assignedTechnicianId
      ? await ctx.db.get(request.assignedTechnicianId)
      : null;
    return { ...request, customer, technician };
  },
});

// ─── UPDATE REQUEST STATUS ────────────────────────────────
export const updateRequestStatus = mutation({
  args: {
    requestId: v.id("serviceRequests"),
    status: v.union(
      v.literal("pending"),
      v.literal("assigned"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("rejected")
    ),
    technicianNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Request not found");

    await ctx.db.patch(args.requestId, {
      status: args.status,
      technicianNotes: args.technicianNotes ?? request.technicianNotes,
      completionDate:
        args.status === "completed" ? Date.now() : request.completionDate,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: request.customerId,
      title: "Request Status Updated",
      message: `Your request "${request.title}" is now ${args.status.replace("_", " ").toUpperCase()}.`,
      type: "update",
      isRead: false,
      relatedId: args.requestId,
      createdAt: Date.now(),
    });

    return await ctx.db.get(args.requestId);
  },
});

// ─── ASSIGN TECHNICIAN (Manager / Admin) ─────────────────
export const assignTechnician = mutation({
  args: {
    requestId: v.id("serviceRequests"),
    technicianId: v.id("users"),
    estimatedCost: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const caller = await requireManager(ctx);
    const request = await ctx.db.get(args.requestId);
    if (!request) throw new Error("Request not found");

    await ctx.db.patch(args.requestId, {
      assignedTechnicianId: args.technicianId,
      assignedManagerId: caller._id,
      status: "assigned",
      estimatedCost: args.estimatedCost,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("assignments", {
      serviceRequestId: args.requestId,
      technicianId: args.technicianId,
      managerId: caller._id,
      status: "pending",
      assignedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: args.technicianId,
      title: "New Task Assigned",
      message: `You have been assigned: "${request.title}".`,
      type: "assignment",
      isRead: false,
      relatedId: args.requestId,
      createdAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: request.customerId,
      title: "Technician Assigned",
      message: `A technician has been assigned to your request "${request.title}".`,
      type: "assignment",
      isRead: false,
      relatedId: args.requestId,
      createdAt: Date.now(),
    });
  },
});

// ─── CANCEL REQUEST (Customer) ────────────────────────────
export const cancelRequest = mutation({
  args: { requestId: v.id("serviceRequests") },
  handler: async (ctx, args) => {
    await requireAuth(ctx);
    await ctx.db.patch(args.requestId, {
      status: "cancelled",
      updatedAt: Date.now(),
    });
  },
});

// ─── EDIT REQUEST ─────────────────────────────────────────
export const updateServiceRequest = mutation({
  args: {
    requestId: v.id("serviceRequests"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(
      v.union(
        v.literal("electrical"),
        v.literal("plumbing"),
        v.literal("mechanical"),
        v.literal("appliance"),
        v.literal("carpentry"),
        v.literal("other")
      )
    ),
    priority: v.optional(
      v.union(
        v.literal("low"),
        v.literal("medium"),
        v.literal("high"),
        v.literal("urgent")
      )
    ),
    images: v.optional(v.array(v.string())),
    preferredDate: v.optional(v.string()),
    preferredTime: v.optional(v.string()),
    address: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { requestId, ...updates } = args;
    await ctx.db.patch(requestId, { ...updates, updatedAt: Date.now() });
    return await ctx.db.get(requestId);
  },
});

// ─── REQUEST STATS ────────────────────────────────────────
export const getRequestStats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("serviceRequests").collect();
    return {
      total: all.length,
      pending: all.filter((r) => r.status === "pending").length,
      assigned: all.filter((r) => r.status === "assigned").length,
      in_progress: all.filter((r) => r.status === "in_progress").length,
      completed: all.filter((r) => r.status === "completed").length,
      cancelled: all.filter((r) => r.status === "cancelled").length,
    };
  },
});