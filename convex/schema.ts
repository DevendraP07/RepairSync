import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// NOTE: Do NOT add user/session/account/verification tables here.
// The @convex-dev/better-auth component manages those internally.
// Only define our application tables below.

export default defineSchema({
  // ─────────────────────────────────────────
  // APP USERS TABLE (our role-based profiles)
  // ─────────────────────────────────────────
  users: defineTable({
    name: v.string(),
    email: v.string(),
    emailVerified: v.boolean(),
    image: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    role: v.union(
      v.literal("customer"),
      v.literal("technician"),
      v.literal("manager"),
      v.literal("admin")
    ),
    phone: v.optional(v.string()),
    address: v.optional(v.string()),
    isActive: v.boolean(),
    isBanned: v.boolean(),
    skills: v.optional(v.array(v.string())),
    isAvailable: v.optional(v.boolean()),
    isVerified: v.optional(v.boolean()),
    experience: v.optional(v.string()),
    bio: v.optional(v.string()),
  })
    .index("by_email", ["email"])
    .index("by_role", ["role"]),

  serviceRequests: defineTable({
    requestId: v.string(),
    customerId: v.id("users"),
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
    status: v.union(
      v.literal("pending"),
      v.literal("assigned"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("rejected")
    ),
    images: v.optional(v.array(v.string())),
    preferredDate: v.optional(v.string()),
    preferredTime: v.optional(v.string()),
    address: v.optional(v.string()),
    assignedTechnicianId: v.optional(v.id("users")),
    assignedManagerId: v.optional(v.id("users")),
    technicianNotes: v.optional(v.string()),
    completionDate: v.optional(v.number()),
    estimatedCost: v.optional(v.number()),
    finalCost: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_customerId", ["customerId"])
    .index("by_status", ["status"])
    .index("by_technicianId", ["assignedTechnicianId"])
    .index("by_requestId", ["requestId"]),

  assignments: defineTable({
    serviceRequestId: v.id("serviceRequests"),
    technicianId: v.id("users"),
    managerId: v.id("users"),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("rejected"),
      v.literal("completed")
    ),
    assignedAt: v.number(),
    acceptedAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    notes: v.optional(v.string()),
  })
    .index("by_serviceRequestId", ["serviceRequestId"])
    .index("by_technicianId", ["technicianId"]),

  notifications: defineTable({
    userId: v.id("users"),
    title: v.string(),
    message: v.string(),
    type: v.union(
      v.literal("service"),
      v.literal("assignment"),
      v.literal("update"),
      v.literal("alert"),
      v.literal("payment")
    ),
    isRead: v.boolean(),
    relatedId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_isRead", ["userId", "isRead"]),

  payments: defineTable({
    paymentId: v.string(),
    serviceRequestId: v.id("serviceRequests"),
    customerId: v.id("users"),
    amount: v.number(),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("refunded")
    ),
    method: v.union(
      v.literal("card"),
      v.literal("upi"),
      v.literal("netbanking")
    ),
    last4: v.optional(v.string()),
    cardBrand: v.optional(v.string()),
    transactionId: v.optional(v.string()),
    paidAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_customerId", ["customerId"])
    .index("by_serviceRequestId", ["serviceRequestId"])
    .index("by_paymentId", ["paymentId"]),

  reviews: defineTable({
    serviceRequestId: v.id("serviceRequests"),
    customerId: v.id("users"),
    technicianId: v.id("users"),
    rating: v.number(),
    comment: v.string(),
    isEdited: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_serviceRequestId", ["serviceRequestId"])
    .index("by_technicianId", ["technicianId"])
    .index("by_customerId", ["customerId"]),

  auditLogs: defineTable({
    adminId: v.id("users"),
    action: v.string(),
    targetType: v.string(),
    targetId: v.string(),
    details: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_adminId", ["adminId"]),
});