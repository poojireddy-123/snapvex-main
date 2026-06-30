export enum Role {
  SUPER_ADMIN = "super_admin",
  STUDIO_ADMIN = "studio_admin",
  MANAGER = "manager",
  PHOTOGRAPHER = "photographer",
  EDITOR = "editor",
  ALBUM_DESIGNER = "album_designer",
  CLIENT = "client",
}

export enum LeadStatus {
  NEW_LEAD = "New Lead",
  FOLLOW_UP = "Follow Up",
  INTERESTED = "Interested",
  QUOTATION_SENT = "Quotation Sent",
  BOOKED = "Booked",
  LOST = "Lost",
}

export interface Lead {
  id: string;
  clientName: string;
  email: string;
  phone: string;
  source: "Website" | "WhatsApp" | "Instagram" | "Facebook" | "Manual Entry";
  status: LeadStatus;
  dateCreated: string;
  budget?: number;
  notes?: string;
}

export interface Studio {
  id: string;
  name: string;
  ownerEmail: string;
  status: "Pending" | "Approved";
  dateRegistered: string;
  packageLimitGb: number;
  packageUsedGb: number;
  googleDriveRequestStatus: "None" | "Pending" | "Approved";
  oneDriveRequestStatus: "None" | "Pending" | "Approved";
  activeStorageProvider: "Platform" | "GoogleDrive" | "OneDrive";
  // SaaS Billing & Storage
  currentPlan: "Launch Offer" | "Pro" | "Enterprise";
  extraStorageGb: number; // For admin grants
  graceStorageActive: boolean; // Managed by Super Admin
  isBlockedByStorage?: boolean; // When 100% and no grace
}

export interface StorageRequest {
  id: string;
  studioId: string;
  studioName: string;
  requestedGb: number;
  reason: string;
  expectedUsage: string;
  status: "Pending" | "Approved" | "Rejected";
  dateCreated: string;
}

export interface StorageAuditLog {
  id: string;
  studioId: string;
  adminEmail: string;
  action: "Grant" | "Reset" | "Grace Enable" | "Grace Disable";
  amountGb?: number;
  expiryDate?: string;
  timestamp: string;
}

export interface Event {
  id: string;
  name: string;
  clientName: string;
  clientEmail: string;
  eventType: string;
  date: string;
  location: string;
  package: string;
  assignedTeam: {
    photographerId?: string;
    editorId?: string;
    designerId?: string;
  };
  status: "Booking" | "RAW Upload" | "Editing" | "Review" | "Delivered" | "Archived";
  studioId: string;
}

export type FolderType =
  | "RAW Photos"
  | "RAW Videos"
  | "Edited Photos"
  | "Edited Videos"
  | "Album Design"
  | "Client Selection"
  | "Delivery"
  | "Archive";

export interface MediaFile {
  id: string;
  eventId: string;
  folderType: FolderType;
  name: string;
  url: string;
  sizeMb: number;
  uploadedBy: string;
  uploadedAt: string;
  isFavorite?: boolean;
  // AI Metadata
  aiTags?: string[];
  isBlurry?: boolean;
  duplicateGroup?: string;
  faceClustered?: string; // name or id of detected face
  score?: number; // quality score 0-1
}

export interface TeamMember {
  id: string;
  name: string;
  role: Role;
  email: string;
  phone: string;
}

export interface QuotationItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Quotation {
  id: string;
  leadId?: string;
  clientName: string;
  clientEmail: string;
  dateCreated: string;
  validUntil: string;
  items: QuotationItem[];
  discount: number;
  taxRate: number; // percentage
  status: "Draft" | "Sent" | "Accepted" | "Expired";
}

export interface Payment {
  id: string;
  eventId: string;
  clientName: string;
  totalAmount: number;
  advancePaid: number;
  pendingAmount: number;
  dueDate: string;
  status: "Pending" | "Partial" | "Paid";
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  role: string;
  userEmail: string;
  action: string;
  details: string;
}

export interface SupportTicket {
  id: string;
  studioName: string;
  subject: string;
  issue: string;
  status: "Open" | "Resolved";
  dateCreated: string;
}
