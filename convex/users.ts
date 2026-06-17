import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getCallerProfile, requireAuth, requireAdmin } from "./_helpers";

// ─── GET ALL USERS (Admin) ────────────────────────────────
export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("users").collect();
  },
});

// ─── GET USER BY ID ───────────────────────────────────────
export const getUserById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

// ─── GET MY PROFILE ───────────────────────────────────────
export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    return await getCallerProfile(ctx);
  },
});

// ─── GET ALL TECHNICIANS ──────────────────────────────────
export const getAllTechnicians = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "technician"))
      .collect();
  },
});

// ─── GET AVAILABLE TECHNICIANS ────────────────────────────
export const getAvailableTechnicians = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "technician"))
      .collect();
    return all.filter(
      (t) => t.isAvailable === true && t.isVerified === true && !t.isBanned
    );
  },
});

// ─── UPDATE PROFILE ───────────────────────────────────────
export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
    address: v.optional(v.string()),
    image: v.optional(v.string()),
    bio: v.optional(v.string()),
    skills: v.optional(v.array(v.string())),
    isAvailable: v.optional(v.boolean()),
    experience: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const caller = await requireAuth(ctx);
    await ctx.db.patch(caller._id, { ...args, updatedAt: Date.now() });
    return await ctx.db.get(caller._id);
  },
});

// ─── UPDATE USER ROLE (Admin) ─────────────────────────────
export const updateUserRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("customer"),
      v.literal("technician"),
      v.literal("manager"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.userId, { role: args.role, updatedAt: Date.now() });
    return await ctx.db.get(args.userId);
  },
});

// ─── BAN / UNBAN USER (Admin) ─────────────────────────────
export const toggleBanUser = mutation({
  args: { userId: v.id("users"), isBanned: v.boolean() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.userId, {
      isBanned: args.isBanned,
      updatedAt: Date.now(),
    });
  },
});

// ─── VERIFY TECHNICIAN (Admin) ────────────────────────────
export const verifyTechnician = mutation({
  args: { technicianId: v.id("users"), isVerified: v.boolean() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.patch(args.technicianId, {
      isVerified: args.isVerified,
      updatedAt: Date.now(),
    });
  },
});

// ─── DELETE USER (Admin) ──────────────────────────────────
export const deleteUser = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.userId);
  },
});

// ─── USER STATS (Admin) ───────────────────────────────────
export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("users").collect();
    return {
      total: all.length,
      customers: all.filter((u) => u.role === "customer").length,
      technicians: all.filter((u) => u.role === "technician").length,
      managers: all.filter((u) => u.role === "manager").length,
      admins: all.filter((u) => u.role === "admin").length,
      banned: all.filter((u) => u.isBanned).length,
    };
  },
});