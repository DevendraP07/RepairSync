import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { crossDomain } from "@convex-dev/better-auth/plugins";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { query, mutation } from "./_generated/server";
import { betterAuth } from "better-auth/minimal";
import { v } from "convex/values";
import authConfig from "./auth.config";

// ─────────────────────────────────────────────────────────
// Component client — manages its OWN internal tables
// (user, session, account, verification inside component)
// Do NOT add these to schema.ts manually
// ─────────────────────────────────────────────────────────
export const authComponent = createClient<DataModel>(components.betterAuth);

// ─────────────────────────────────────────────────────────
// BetterAuth factory
// crossDomain plugin allows cross-origin requests from
// SITE_URL (localhost:3000) to Convex site URL
// ─────────────────────────────────────────────────────────
export const createAuth = (ctx: GenericCtx<DataModel>) => {
  return betterAuth({
    baseURL: process.env.SITE_URL!,
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    trustedOrigins: [
      process.env.SITE_URL ?? "http://localhost:3000",
    ],
    plugins: [
      convex({ authConfig }),
      crossDomain({
        siteUrl: process.env.SITE_URL ?? "http://localhost:3000",
      }),
    ],
  });
};

// ─────────────────────────────────────────────────────────
// Get current BetterAuth user
// ─────────────────────────────────────────────────────────
export const getAuthUser = query({
  args: {},
  handler: async (ctx) => {
    return await authComponent.getAuthUser(ctx);
  },
});

// ─────────────────────────────────────────────────────────
// Get current user profile from our app users table
// ─────────────────────────────────────────────────────────
export const getCurrentUserProfile = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity?.email) return null;
    return await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();
  },
});

// ─────────────────────────────────────────────────────────
// Sync user to our app users table — safe upsert
// ─────────────────────────────────────────────────────────
export const syncUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    role: v.optional(
      v.union(
        v.literal("customer"),
        v.literal("technician"),
        v.literal("manager"),
        v.literal("admin")
      )
    ),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existing) {
      if (args.role && existing.role !== args.role) {
        await ctx.db.patch(existing._id, {
          role: args.role,
          updatedAt: Date.now(),
        });
      }
      return await ctx.db.get(existing._id);
    }

    const id = await ctx.db.insert("users", {
      name: args.name,
      email: args.email,
      emailVerified: false,
      role: args.role ?? "customer",
      isActive: true,
      isBanned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return await ctx.db.get(id);
  },
});

// ─────────────────────────────────────────────────────────
// Set user role
// ─────────────────────────────────────────────────────────
export const setUserRole = mutation({
  args: {
    role: v.union(
      v.literal("customer"),
      v.literal("technician"),
      v.literal("manager"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity?.email) throw new Error("Unauthorized");

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .first();

    if (!user) throw new Error("User not found");

    await ctx.db.patch(user._id, {
      role: args.role,
      updatedAt: Date.now(),
    });
  },
});