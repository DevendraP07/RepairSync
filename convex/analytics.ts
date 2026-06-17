import { query } from "./_generated/server";

export const getPlatformAnalytics = query({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    const requests = await ctx.db.query("serviceRequests").collect();
    const payments = await ctx.db.query("payments").collect();
    const reviews = await ctx.db.query("reviews").collect();

    const completedPayments = payments.filter((p) => p.status === "completed");
    const totalRevenue = completedPayments.reduce((sum, p) => sum + p.amount, 0);
    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    const categoryCounts: Record<string, number> = {};
    for (const r of requests) {
      categoryCounts[r.category] = (categoryCounts[r.category] ?? 0) + 1;
    }

    const now = Date.now();
    const sixMonthsAgo = now - 6 * 30 * 24 * 60 * 60 * 1000;
    const monthlyData: Record<string, number> = {};
    for (const r of requests.filter((r) => r.createdAt >= sixMonthsAgo)) {
      const date = new Date(r.createdAt);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      monthlyData[key] = (monthlyData[key] ?? 0) + 1;
    }

    return {
      users: {
        total: users.length,
        customers: users.filter((u) => u.role === "customer").length,
        technicians: users.filter((u) => u.role === "technician").length,
        managers: users.filter((u) => u.role === "manager").length,
        admins: users.filter((u) => u.role === "admin").length,
        banned: users.filter((u) => u.isBanned).length,
      },
      requests: {
        total: requests.length,
        pending: requests.filter((r) => r.status === "pending").length,
        assigned: requests.filter((r) => r.status === "assigned").length,
        in_progress: requests.filter((r) => r.status === "in_progress").length,
        completed: requests.filter((r) => r.status === "completed").length,
        cancelled: requests.filter((r) => r.status === "cancelled").length,
        byCategory: categoryCounts,
        monthly: monthlyData,
      },
      payments: {
        total: payments.length,
        completed: completedPayments.length,
        totalRevenue,
        failed: payments.filter((p) => p.status === "failed").length,
      },
      reviews: {
        total: reviews.length,
        avgRating: Math.round(avgRating * 10) / 10,
      },
    };
  },
});

export const getManagerStats = query({
  args: {},
  handler: async (ctx) => {
    const requests = await ctx.db.query("serviceRequests").collect();
    const technicians = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "technician"))
      .collect();

    const availableTechs = technicians.filter(
      (t) => t.isAvailable === true && t.isVerified === true && !t.isBanned
    );

    return {
      totalRequests: requests.length,
      pendingRequests: requests.filter((r) => r.status === "pending").length,
      assignedRequests: requests.filter((r) => r.status === "assigned").length,
      inProgressRequests: requests.filter((r) => r.status === "in_progress").length,
      completedRequests: requests.filter((r) => r.status === "completed").length,
      totalTechnicians: technicians.length,
      availableTechnicians: availableTechs.length,
    };
  },
});

export const getReportData = query({
  args: {},
  handler: async (ctx) => {
    const requests = await ctx.db.query("serviceRequests").collect();
    const payments = await ctx.db.query("payments").collect();
    const technicians = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "technician"))
      .collect();

    const techPerformance = await Promise.all(
      technicians.map(async (tech) => {
        const assigned = requests.filter(
          (r) => r.assignedTechnicianId === tech._id
        );
        const reviews = await ctx.db
          .query("reviews")
          .withIndex("by_technicianId", (q) => q.eq("technicianId", tech._id))
          .collect();

        const avgRating =
          reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;

        return {
          id: tech._id,
          name: tech.name,
          email: tech.email,
          totalJobs: assigned.length,
          completedJobs: assigned.filter((r) => r.status === "completed").length,
          avgRating: Math.round(avgRating * 10) / 10,
          isVerified: tech.isVerified,
          isAvailable: tech.isAvailable,
        };
      })
    );

    return {
      requests: requests.map((r) => ({
        requestId: r.requestId,
        title: r.title,
        category: r.category,
        priority: r.priority,
        status: r.status,
        createdAt: new Date(r.createdAt).toISOString(),
        completedAt: r.completionDate
          ? new Date(r.completionDate).toISOString()
          : null,
        estimatedCost: r.estimatedCost ?? null,
        finalCost: r.finalCost ?? null,
      })),
      payments: payments.map((p) => ({
        paymentId: p.paymentId,
        amount: p.amount,
        status: p.status,
        method: p.method,
        transactionId: p.transactionId ?? null,
        paidAt: p.paidAt ? new Date(p.paidAt).toISOString() : null,
      })),
      technicianPerformance: techPerformance,
    };
  },
});