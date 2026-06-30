import {
  Lead,
  LeadStatus,
  Studio,
  Event,
  MediaFile,
  TeamMember,
  Quotation,
  Payment,
  ActivityLog,
  Role,
  SupportTicket,
  StorageRequest,
  StorageAuditLog
} from "./types";

export const mockTeam: TeamMember[] = [
  { id: "team-1", name: "Rahul Sharma", role: Role.PHOTOGRAPHER, email: "rahul@snapvex.com", phone: "+91 98765 43210" },
  { id: "team-2", name: "Sarah Jenkins", role: Role.PHOTOGRAPHER, email: "sarah@snapvex.com", phone: "+91 87654 32109" },
  { id: "team-3", name: "Deepak Verma", role: Role.EDITOR, email: "deepak@snapvex.com", phone: "+91 76543 21098" },
  { id: "team-4", name: "Elena Rostova", role: Role.EDITOR, email: "elena@snapvex.com", phone: "+91 65432 10987" },
  { id: "team-5", name: "Arjun Mehta", role: Role.ALBUM_DESIGNER, email: "arjun@snapvex.com", phone: "+91 54321 09876" },
  { id: "team-6", name: "Meera Nair", role: Role.MANAGER, email: "meera.n@snapvex.com", phone: "+91 43210 98765" },
];

export const mockStudios: Studio[] = [
  {
    id: "studio-royal",
    name: "Royal Wedding Stories",
    ownerEmail: "owner@royalweddings.com",
    status: "Approved",
    dateRegistered: "2026-02-10",
    packageLimitGb: 50, // Updated to Launch Offer Baseline
    packageUsedGb: 42.1,
    googleDriveRequestStatus: "Approved",
    oneDriveRequestStatus: "Pending",
    activeStorageProvider: "GoogleDrive",
    currentPlan: "Launch Offer",
    extraStorageGb: 0,
    graceStorageActive: false
  },
  {
    id: "studio-vintage",
    name: "Vintage Reels Studio",
    ownerEmail: "admin@vintagereels.in",
    status: "Approved",
    dateRegistered: "2026-03-01",
    packageLimitGb: 50,
    packageUsedGb: 48.9, // Near 100%!
    googleDriveRequestStatus: "Pending",
    oneDriveRequestStatus: "None",
    activeStorageProvider: "Platform",
    currentPlan: "Launch Offer",
    extraStorageGb: 0,
    graceStorageActive: false
  },
  {
    id: "studio-pulse",
    name: "Echo Pulsing Events",
    ownerEmail: "register@echopulse.com",
    status: "Pending",
    dateRegistered: "2026-06-12",
    packageLimitGb: 50,
    packageUsedGb: 0,
    googleDriveRequestStatus: "None",
    oneDriveRequestStatus: "None",
    activeStorageProvider: "Platform",
    currentPlan: "Launch Offer",
    extraStorageGb: 0,
    graceStorageActive: false
  }
];

export const mockStorageRequests: StorageRequest[] = [
  {
    id: "sr-1",
    studioId: "studio-vintage",
    studioName: "Vintage Reels Studio",
    requestedGb: 100,
    reason: "Peak wedding week (5 upcoming events)",
    expectedUsage: "75GB/month",
    status: "Pending",
    dateCreated: "2026-06-14"
  }
];

export const mockStorageAuditLogs: StorageAuditLog[] = [
  {
    id: "al-1",
    studioId: "studio-royal",
    adminEmail: "poojithareddypoojitha475@gmail.com",
    action: "Grant",
    amountGb: 50,
    timestamp: "2026-06-15 10:00"
  }
];

export const mockLeads: Lead[] = [
  {
    id: "lead-1",
    clientName: "Aastha & Kabir",
    email: "aastha.sharma@example.com",
    phone: "+91 94412 34567",
    source: "Instagram",
    status: LeadStatus.BOOKED,
    dateCreated: "2026-05-10",
    budget: 150000,
    notes: "3-day high profile wedding in Udaipur. Prefers candid raw emotion over posed shots."
  },
  {
    id: "lead-2",
    clientName: "Vikram & Shashi Wedding",
    email: "viks88@example.com",
    phone: "+91 91522 68411",
    source: "WhatsApp",
    status: LeadStatus.QUOTATION_SENT,
    dateCreated: "2026-06-01",
    budget: 220000,
    notes: "Require heavy drone stabilization and cinematic edits. Sent quotation package gold."
  },
  {
    id: "lead-3",
    clientName: "Ritika Kapoor Ring Ceremony",
    email: "ritika.kapoor@example.com",
    phone: "+91 71203 15488",
    source: "Website",
    status: LeadStatus.INTERESTED,
    dateCreated: "2026-06-08",
    budget: 65000,
    notes: "Requires quick turnaround. Wants Album Design delivered within 2 weeks."
  },
  {
    id: "lead-4",
    clientName: "Nisha Sen Pre-Wedding",
    email: "nisha.sen@example.com",
    phone: "+91 80941 23091",
    source: "Facebook",
    status: LeadStatus.FOLLOW_UP,
    dateCreated: "2026-06-11",
    budget: 45000,
    notes: "Inquired about Shimla hillside pre-wedding shoot. Sent package sheet. Double check budget availability."
  },
  {
    id: "lead-5",
    clientName: "Rajiv Sangeet Night",
    email: "rajiv.m@example.com",
    phone: "+91 99014 55191",
    source: "Manual Entry",
    status: LeadStatus.NEW_LEAD,
    dateCreated: "2026-06-15",
    budget: 80000,
    notes: "Lead dropped by at physical studio. Very keen on cinematic lighting setup."
  }
];

export const mockEvents: Event[] = [
  {
    id: "event-aastha",
    name: "Aastha & Kabir Wedding",
    clientName: "Kabir Mehra",
    clientEmail: "aastha.sharma@example.com",
    eventType: "Wedding",
    date: "2026-06-20",
    location: "Udaipur Fort Palace, Rajasthan",
    package: "Royal Premium Plan - 150k INR",
    assignedTeam: {
      photographerId: "team-1",
      editorId: "team-3",
      designerId: "team-5"
    },
    status: "RAW Upload",
    studioId: "studio-royal"
  },
  {
    id: "event-vikram",
    name: "Vikram & Shashi Anniversary",
    clientName: "Vikram Malhotra",
    clientEmail: "viks88@example.com",
    eventType: "Anniversary",
    date: "2026-07-05",
    location: "Lalit Grand, New Delhi",
    package: "Standard Elite - 110k INR",
    assignedTeam: {
      photographerId: "team-2",
      editorId: "team-4"
    },
    status: "Booking",
    studioId: "studio-royal"
  },
  {
    id: "event-prewed",
    name: "Rohan & Priya Pre-Wedding",
    clientName: "Rohan Vora",
    clientEmail: "rohanvora@example.com",
    eventType: "Pre-Wedding",
    date: "2026-05-18",
    location: "Sula Vineyards, Nashik",
    package: "Golden Sunset Duo - 75k INR",
    assignedTeam: {
      photographerId: "team-1",
      editorId: "team-3",
      designerId: "team-5"
    },
    status: "Review",
    studioId: "studio-royal"
  }
];

// Rich set of photo placeholders representing various stages and folder types
export const mockMediaFiles: MediaFile[] = [
  // Rohan & Priya Pre-Wedding: "Edited Photos" and "Album Design" for client favorite interaction
  {
    id: "media-1",
    eventId: "event-prewed",
    folderType: "Edited Photos",
    name: "Rohan-Priya-Vineyard-01.jpg",
    url: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600&auto=format&fit=crop",
    sizeMb: 8.4,
    uploadedBy: "Deepak Verma",
    uploadedAt: "2026-05-20 18:30",
    isFavorite: true,
    aiTags: ["Couple", "Sunset", "Vineyard", "Portrait"],
    isBlurry: false,
    duplicateGroup: undefined,
    faceClustered: "Priya",
    score: 0.95
  },
  {
    id: "media-2",
    eventId: "event-prewed",
    folderType: "Edited Photos",
    name: "Rohan-Priya-Vineyard-02.jpg",
    url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600&auto=format&fit=crop",
    sizeMb: 7.9,
    uploadedBy: "Deepak Verma",
    uploadedAt: "2026-05-20 18:32",
    isFavorite: false,
    aiTags: ["Bride", "Outdoor", "Laughter"],
    isBlurry: false,
    duplicateGroup: "Group_A",
    faceClustered: "Priya",
    score: 0.88
  },
  {
    id: "media-3",
    eventId: "event-prewed",
    folderType: "Edited Photos",
    name: "Rohan-Priya-Vineyard-03.jpg",
    url: "https://images.unsplash.com/photo-1519225495810-7512c696505a?q=80&w=600&auto=format&fit=crop",
    sizeMb: 9.1,
    uploadedBy: "Deepak Verma",
    uploadedAt: "2026-05-20 18:33",
    isFavorite: true,
    aiTags: ["Couple", "Forest", "Holding Hands"],
    isBlurry: false,
    duplicateGroup: undefined,
    faceClustered: "Rohan",
    score: 0.92
  },
  {
    id: "media-4",
    eventId: "event-prewed",
    folderType: "Edited Photos",
    name: "Rohan-Priya-Vineyard-Blurry-Duplicate.jpg",
    url: "https://images.unsplash.com/photo-1549417229-aa67d3263c09?q=80&w=600&auto=format&fit=crop",
    sizeMb: 6.2,
    uploadedBy: "Deepak Verma",
    uploadedAt: "2026-05-20 18:33",
    isFavorite: false,
    aiTags: ["Couple", "Outdoor"],
    isBlurry: true, // Blur Flagged!
    duplicateGroup: "Group_A", // Duplicate Group Flagged!
    faceClustered: "Rohan",
    score: 0.41
  },
  {
    id: "media-5",
    eventId: "event-prewed",
    folderType: "Album Design",
    name: "Rohan-Priya-FinalLayout.pdf",
    url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop",
    sizeMb: 45.3,
    uploadedBy: "Arjun Mehta",
    uploadedAt: "2026-05-23 11:15",
    isFavorite: false,
    aiTags: ["Album Draft", "Book Cover", "Typography"],
    score: 0.99
  },

  // Aastha & Kabir Wedding: photographer uploaded "RAW Photos" which are waiting for editor
  {
    id: "media-6",
    eventId: "event-aastha",
    folderType: "RAW Photos",
    name: "DSC_9912_RAW.NEF",
    url: "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=600&auto=format&fit=crop",
    sizeMb: 24.5,
    uploadedBy: "Rahul Sharma",
    uploadedAt: "2026-06-20 22:10",
    aiTags: ["Sangeet", "Sari", "Glamour"],
    isBlurry: false,
    faceClustered: "Aastha",
    score: 0.91
  },
  {
    id: "media-7",
    eventId: "event-aastha",
    folderType: "RAW Photos",
    name: "DSC_9913_RAW.NEF",
    url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=600&auto=format&fit=crop",
    sizeMb: 22.1,
    uploadedBy: "Rahul Sharma",
    uploadedAt: "2026-06-20 22:15",
    aiTags: ["Dance", "Laughter", "Mandap"],
    isBlurry: false,
    faceClustered: "Kabir",
    score: 0.89
  },
  {
    id: "media-8",
    eventId: "event-aastha",
    folderType: "RAW Photos",
    name: "DSC_9914_BLURRY.NEF",
    url: "https://images.unsplash.com/photo-1510076857177-7470076d4098?q=80&w=600&auto=format&fit=crop",
    sizeMb: 23.4,
    uploadedBy: "Rahul Sharma",
    uploadedAt: "2026-06-20 22:18",
    aiTags: ["Decor", "Stage", "Bokeh"],
    isBlurry: true, // Blur Detection
    score: 0.33
  }
];

export const mockQuotations: Quotation[] = [
  {
    id: "quote-1",
    leadId: "lead-2",
    clientName: "Vikram Malhotra",
    clientEmail: "viks88@example.com",
    dateCreated: "2026-06-02",
    validUntil: "2026-06-30",
    items: [
      { id: "item-1", description: "Cinematography & 4K Drone Coverage (2 Days)", quantity: 1, unitPrice: 120000 },
      { id: "item-2", description: "Candid Photo Journalism Package (2 Photographers)", quantity: 1, unitPrice: 80000 },
      { id: "item-3", description: "Teaser video & 30-min edited movie", quantity: 1, unitPrice: 20000 }
    ],
    discount: 5000,
    taxRate: 18,
    status: "Sent"
  },
  {
    id: "quote-2",
    leadId: "lead-1",
    clientName: "Kabir Mehra",
    clientEmail: "aastha.sharma@example.com",
    dateCreated: "2026-05-12",
    validUntil: "2026-06-15",
    items: [
      { id: "item-4", description: "Royal Destination Theme Shoot (3 Days)", quantity: 1, unitPrice: 150000 },
      { id: "item-5", description: "Printed Premium Canvas Leather Album", quantity: 2, unitPrice: 15000 }
    ],
    discount: 10000,
    taxRate: 18,
    status: "Accepted"
  }
];

export const mockPayments: Payment[] = [
  {
    id: "pay-1",
    eventId: "event-aastha",
    clientName: "Kabir Mehra",
    totalAmount: 180000,
    advancePaid: 80000,
    pendingAmount: 100000,
    dueDate: "2026-06-30",
    status: "Partial"
  },
  {
    id: "pay-2",
    eventId: "event-prewed",
    clientName: "Rohan Vora",
    totalAmount: 75000,
    advancePaid: 75000,
    pendingAmount: 0,
    dueDate: "2026-05-18",
    status: "Paid"
  }
];

export const mockActivityLogs: ActivityLog[] = [
  {
    id: "log-1",
    timestamp: "2026-06-15 14:22",
    role: "Photographer",
    userEmail: "rahul@snapvex.com",
    action: "RAW Media Upload",
    details: "Uploaded 3 RAW Photos (.NEF) to Udaipur Fort Palace RAW folder."
  },
  {
    id: "log-2",
    timestamp: "2026-06-15 11:05",
    role: "Super Admin",
    userEmail: "poojithareddypoojitha475@gmail.com",
    action: "Request Approved",
    details: "Approved Google Drive integration request for 'Royal Wedding Stories'."
  },
  {
    id: "log-3",
    timestamp: "2026-06-14 16:40",
    role: "Client",
    userEmail: "rohanvora@example.com",
    action: "Mark Favorite",
    details: "Selected Rohan-Priya-Vineyard-01.jpg and -03.jpg as favorite album prints."
  },
  {
    id: "log-4",
    timestamp: "2026-06-14 09:12",
    role: "Studio Admin",
    userEmail: "owner@royalweddings.com",
    action: "Quotation Generated",
    details: "Generated luxury destination quotation #quote-1 for Vikram Malhotra."
  }
];

export const mockSupportTickets: SupportTicket[] = [
  {
    id: "t-1",
    studioName: "Vintage Reels Studio",
    subject: "Storage limit alert 90%",
    issue: "Our storage has reached 48.9GB of 50GB. Need additional 100GB custom storage allowance for our peak wedding event week.",
    status: "Open",
    dateCreated: "2026-06-14"
  },
  {
    id: "t-2",
    studioName: "Royal Wedding Stories",
    subject: "OneDrive callback issue",
    issue: "Need help getting OneDrive callback to pass through enterprise firewalls.",
    status: "Resolved",
    dateCreated: "2026-06-10"
  }
];
