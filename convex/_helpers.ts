import type { QueryCtx, MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

// ─────────────────────────────────────────────────────────
// Get caller's profile from users table using JWT identity
// This avoids needing session validation on every call
// ─────────────────────────────────────────────────────────
export async function getCallerProfile(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity || !identity.email) return null;

  return await ctx.db
    .query("users")
    .withIndex("by_email", (q) => q.eq("email", identity.email!))
    .first();
}

// ─────────────────────────────────────────────────────────
// Require authenticated user — throws if not logged in
// ─────────────────────────────────────────────────────────
export async function requireAuth(ctx: QueryCtx | MutationCtx) {
  const user = await getCallerProfile(ctx);
  if (!user) throw new Error("Unauthorized");
  return user;
}

// ─────────────────────────────────────────────────────────
// Require admin role
// ─────────────────────────────────────────────────────────
export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const user = await requireAuth(ctx);
  if (user.role !== "admin") throw new Error("Forbidden: Admins only");
  return user;
}

// ─────────────────────────────────────────────────────────
// Require manager or admin role
// ─────────────────────────────────────────────────────────
export async function requireManager(ctx: QueryCtx | MutationCtx) {
  const user = await requireAuth(ctx);
  if (!["manager", "admin"].includes(user.role)) {
    throw new Error("Forbidden: Managers only");
  }
  return user;
}