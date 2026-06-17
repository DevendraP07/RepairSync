export const APP_NAME = "RepairSync";
export const APP_DESCRIPTION = "Professional Repair Service Management Platform";

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  assigned: "Assigned",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Rejected",
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  assigned: "bg-blue-100 text-blue-800 border-blue-200",
  in_progress: "bg-purple-100 text-purple-800 border-purple-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-gray-100 text-gray-800 border-gray-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

export const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-slate-100 text-slate-700 border-slate-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  high: "bg-orange-100 text-orange-700 border-orange-200",
  urgent: "bg-red-100 text-red-700 border-red-200",
};

export const CATEGORY_LABELS: Record<string, string> = {
  electrical: "Electrical",
  plumbing: "Plumbing",
  mechanical: "Mechanical",
  appliance: "Appliance",
  carpentry: "Carpentry",
  other: "Other",
};

export const CATEGORY_ICONS: Record<string, string> = {
  electrical: "⚡",
  plumbing: "🔧",
  mechanical: "⚙️",
  appliance: "🏠",
  carpentry: "🪚",
  other: "🔩",
};

export const ROLE_DASHBOARDS: Record<string, string> = {
  customer: "/customer",
  technician: "/technician",
  manager: "/manager",
  admin: "/admin",
};