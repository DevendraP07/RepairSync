export type UserRole = "customer" | "technician" | "manager" | "admin";

export type RequestStatus =
  | "pending"
  | "assigned"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "rejected";

export type RequestCategory =
  | "electrical"
  | "plumbing"
  | "mechanical"
  | "appliance"
  | "carpentry"
  | "other";

export type RequestPriority = "low" | "medium" | "high" | "urgent";

export type NotificationType =
  | "service"
  | "assignment"
  | "update"
  | "alert"
  | "payment";

export type PaymentStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "refunded";

export type PaymentMethod = "card" | "upi" | "netbanking";

export interface User {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  role: UserRole;
  phone?: string;
  address?: string;
  isActive: boolean;
  isBanned: boolean;
  skills?: string[];
  isAvailable?: boolean;
  isVerified?: boolean;
  experience?: string;
  bio?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ServiceRequest {
  _id: string;
  requestId: string;
  customerId: string;
  title: string;
  description: string;
  category: RequestCategory;
  priority: RequestPriority;
  status: RequestStatus;
  images?: string[];
  preferredDate?: string;
  preferredTime?: string;
  address?: string;
  assignedTechnicianId?: string;
  assignedManagerId?: string;
  technicianNotes?: string;
  completionDate?: number;
  estimatedCost?: number;
  finalCost?: number;
  createdAt: number;
  updatedAt: number;
  customer?: User;
  technician?: User;
}

export interface Notification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  relatedId?: string;
  createdAt: number;
}

export interface Payment {
  _id: string;
  paymentId: string;
  serviceRequestId: string;
  customerId: string;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  last4?: string;
  cardBrand?: string;
  transactionId?: string;
  paidAt?: number;
  createdAt: number;
  updatedAt: number;
  request?: ServiceRequest;
  customer?: User;
}

export interface Review {
  _id: string;
  serviceRequestId: string;
  customerId: string;
  technicianId: string;
  rating: number;
  comment: string;
  isEdited: boolean;
  createdAt: number;
  updatedAt: number;
  customer?: User;
  request?: ServiceRequest;
}