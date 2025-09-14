// FIX: Removed self-import of 'Assignee' as it conflicts with the local declaration of 'Assignee' in this file.

export type UserRole = 'client' | 'admin' | 'team_member';

// NEW: Notification System Types
export enum NotificationType {
  NEW_INVOICE = 'NEW_INVOICE',
  NEW_APPROVAL_REQUEST = 'NEW_APPROVAL_REQUEST',
  NEW_CHAT_MESSAGE = 'NEW_CHAT_MESSAGE',
  NEW_RESOURCE = 'NEW_RESOURCE',
  CREATIVE_APPROVED = 'CREATIVE_APPROVED',
  INVOICE_PAID = 'INVOICE_PAID',
  CLIENT_ONBOARDED = 'CLIENT_ONBOARDED',
}

export interface Notification {
  id: string;
  type: NotificationType;
  text: string;
  timestamp: string; // ISO string
  isRead: boolean;
  linkTo: string; // View name, e.g., 'Invoices' or 'Chat/client_abc'
}

export interface UserSettings {
  theme: 'dark' | 'light';
  notifications: {
    email: boolean;
    push: boolean;
  };
  notificationPreferences: Record<NotificationType, {
    inApp: boolean;
    email: boolean;
  }>;
  chatNotifications: 'all' | 'mentions' | 'none';
  chatSound: boolean;
}

export interface User {
  firstName: string;
  lastName: string;
  agencyName?: string; // Optional, for agency users
  email: string;
  avatarUrl?: string;
  role: UserRole;
  settings: UserSettings;
}

// Types for Onboarding Flow
export interface FormQuestion {
  label: string;
  type?: 'text' | 'textarea';
  helperText?: string;
  // FIX: Added 'companyName' to the key's type to allow it in the onboarding form configuration, resolving a type error.
  key: keyof ClientProfile['insights'] | 'companyName'; 
}

export interface OnboardingStepConfig {
  title: string;
  videoId: string;
  customComponent?: 'multiStepForm' | 'bookingLink' | 'editableField';
  formQuestions?: FormQuestion[];
  editableFieldLabel?: string;
  thankYouMessage?: string;
  calendarUrlForDisplay?: string;
}

// Types for new CRM / Client Profile
export type ClientStatus = 'Active' | 'Onboarding' | 'Paused' | 'Archived';
export type OnboardingStage = 'Pending Form' | 'Form Submitted' | 'Strategy Call Booked' | 'Active';

export interface ClientContact {
  id: string;
  name: string;
  role: string;
  email: string;
  isPrimary: boolean;
}

export interface ClientProfile {
  id: string;
  company: {
    name: string;
    logoUrl: string;
  };
  contacts: ClientContact[];
  status: ClientStatus;
  onboardingStage: OnboardingStage;
  onboardedDate: string; // NEW: Added for Client Management page
  healthScore: number; // 0-100
  owner: Assignee;
  tags: string[];
  nextAction?: string; // e.g., "Follow up on invoice"
  plan?: string; // e.g., "Growth"

  // Onboarding data is now nested
  insights: {
    businessManagerId: string;
    funnelCredentials?: string;
    emailSystem?: string;
    assetFolderUrl: string;
    brandingGuidelines?: string;
    socialLinks?: string;
    explainerVideoUrl?: string;
    idealCustomer?: string;
    antiCustomer?: string;
    customerPatterns?: string;
    homeAddress?: string;
  };

  // Stubs for future data
  projects?: any[];
  billing?: any[];
  docs?: any[];
  activity?: any[];
}


// Types for Tasks Feature
export type AgencyTaskStatus = 'To Do' | 'Completed';
export type AgencyTaskPriority = 'High' | 'Medium' | 'Low';

export interface Assignee {
  name: string;
  avatarUrl: string;
}

export interface TeamMember {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface AgencyTask {
  id: string;
  name: string;
  dueDate: string | null;
  priority: AgencyTaskPriority;
  assignees: Assignee[];
  status: AgencyTaskStatus;
  group: string | null;
  flowClient: {
    name: string;
    icon: string;
    color?: string;
  } | null;
  createdAt: string;
  subtasks?: AgencyTask[];
}

// Types for Brain (Knowledge Base) Feature
export interface BrainNote {
  id: string;
  title: string;
  content: string; // HTML content
  clientID: string | null;
  clientName: string | null;
  tags: string[];
  lastUpdated: string;
}

// Types for Boards Feature
export interface BoardCardType {
  id: string;
  title: string;
  assignee: Assignee;
  dueDate: string;
  commentsCount: number;
  attachmentsCount: number;
}

export interface BoardColumnType {
  id: string;
  title: string;
  cards: BoardCardType[];
}

// Types for Chat Feature
// This is the universal message type for client-facing chat (both views)
export interface ClientChatMessage {
  messageID: string;
  senderName: string;
  senderRole: 'agency' | 'client';
  timestamp: string;
  text: string;
  attachment?: {
    fileName: string;
    fileUrl: string;
  };
}

// NEW: Type for the agency's conversation list panel
export interface ConversationListItem {
  clientID: string;
  clientName: string;
  clientLogoUrl: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
}

// Types for Bookings Feature
export interface BookingType {
  id: string;
  title: string;
  duration: number; // in minutes
  description: string;
}

export interface TimeSlot {
  time: string; // e.g., "09:00 AM"
  isBooked: boolean;
}

export interface Availability {
  [date: string]: TimeSlot[]; // date in "YYYY-MM-DD" format
}

// --- INVOICES SECTION (NEW) ---
export type InvoiceListStatus = 'Paid' | 'Draft' | 'Open' | 'Overdue';

export interface InvoiceListItem {
  invoiceID: string;
  invoiceNumber: string;
  dateIssued: string;
  amount: string;
  status: InvoiceListStatus;
  pdfLink: string;
  paymentLink?: string; // Optional, only for Due/Overdue
}

// NEW: Types for Agency Invoice View
export interface AgencyInvoiceListItem {
  invoiceID: string;
  invoiceNumber: string;
  client: {
    id: string;
    name: string;
    logoUrl: string;
  };
  dateIssued: string;
  dateCreated: string;
  dateDue: string;
  amount: string;
  status: InvoiceListStatus;
  pdfLink: string;
  paymentLink?: string;
}

export interface FinancialSummary {
  billedThisMonth: string;
  collectedThisMonth: string;
  totalOutstanding: string;
  totalOverdue: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // as a percentage, e.g., 20 for 20%
}

export interface InvoiceDetails {
  invoiceNumber: string;
  issueDate: string;
  customerID: string;
  paymentCondition: string; 
  dueDate: string;
  currency: 'USD' | 'EUR';
  reference: string;
  deliveryDate: string;
  object: string;
  operationService: string;
  vatApplicable: boolean;
  lineItems: Omit<InvoiceLineItem, 'id'>[];
  notes?: string;
}


// --- CAMPAIGNS SECTION ---
export type CampaignListItemStatus = 'Active' | 'Planning' | 'Completed';

export interface CampaignListItemData {
  campaignID: string;
  campaignName: string;
  status: CampaignListItemStatus;
  roas: string;
}

export interface Creative {
  id: string;
  name: string;
  thumbnailUrl: string;
}

export type ApprovalItemStatus = 'Pending' | 'Approved' | 'ChangesRequested';
export interface ApprovalItem {
  id: string;
  title: string;
  previewUrl: string;
  status: ApprovalItemStatus;
}

export interface CampaignDetailData {
  campaignID: string;
  campaignName: string;
  performance: {
    kpis: { title: string; value: string; trend: 'up' | 'down' }[];
    chartData: any[]; // Placeholder for chart library
  };
  creatives: Creative[];
  approvals: ApprovalItem[];
}

// --- RESOURCES SECTION (NEW) ---
export interface ResourceLink {
  title: string;
  url: string;
  type: 'pdf' | 'external-link';
}

export interface ResourceCollection {
  reports: ResourceLink[];
  contracts: ResourceLink[];
  keyLinks: ResourceLink[];
  strategy: ResourceLink[];
}

// NEW: Type for Agency Dashboard Client Watchlist
export interface ClientWatchlistItem {
  id: string;
  company: {
    name: string;
    logoUrl: string;
  };
  roas: string;
  unreadMessages: number;
  pendingApprovals: number;
}

// --- AI INTELLIGENCE SECTION (NEW) ---
export type AIDiagnosisTag = 'Creative Problem' | 'Website/Offer Problem' | 'Healthy Funnel' | 'High Traffic Cost';

export interface FunnelDataRow {
  id: string;
  name: string;
  type: 'campaign' | 'adSet' | 'ad';
  cpm: number;
  ctr: number;
  cpc: number;
  costPerAddToCart: number;
  cpa: number;
  roas: number;
  aiDiagnosis: AIDiagnosisTag[];
  historicalData: {
      date: string;
      roas: number;
      spend: number;
      cpa: number;
      ctr: number;
  }[];
  // Children
  adSets?: FunnelDataRow[];
  ads?: FunnelDataRow[];
}

// NEW: Types for Action Plan / Recommendations Tab
export enum ActionPriority {
    Urgent = 'Urgent',
    High = 'High',
    Medium = 'Medium',
}

export enum ActionType {
    Kill = 'Kill',
    Scale = 'Scale',
    Test = 'Test',
}

export enum ActionStatus {
    Pending = 'Pending',
    Completed = 'Completed',
}

export interface ActionPlanItem {
    id: string;
    priority: ActionPriority;
    type: ActionType;
    recommendation: string;
    reason: string;
    status: ActionStatus;
    relatedData: {
        name: string;
        cpm?: number;
        ctr?: number;
        cpa?: number;
        roas?: number;
        spend?: number;
    };
}

// NEW: Type for Gemini API Response
export interface GeminiInsightResponse {
    insights: {
        title: string;
        icon: string;
        findings: {
            icon: string;
            text: string;
        }[];
    }[];
}

// FIX: Added missing types for the Ad Intelligence feature
export interface TriageData {
  totalRoas: number;
  breakEvenRoas: number;
}

export interface Insight {
  icon: string;
  text: string;
}
export interface InsightGroup {
  title: string;
  icon: string;
  insights: {
      icon: string;
      text: string;
  }[];
}
export interface TopPerformerCreative {
  id: string;
  name: string;
  thumbnailUrl: string;
  metric: string;
  value: string;
}

export interface AIStrategy {
  diagnosisStrategy: string;
  treatmentStrategy: string;
}


// --- BACKEND DATA MODELS ---

// 1. Client Account Model
export type ClientAccountStatus = 'Onboarding' | 'Active' | 'Paused' | 'Archived';

export interface ClientAccount {
  clientID: string; // UUID
  companyName: string;
  contactFirstName: string;
  contactEmail: string;
  passwordHash: string;
  status: ClientAccountStatus;
  role: 'client'; // Permanently set
}

// 2. Campaign Model
export type CampaignStatus = 'Planning' | 'Active' | 'Completed';

export interface Campaign {
  campaignID: string;
  clientID: string; // Foreign Key to ClientAccount
  campaignName: string;
  status: CampaignStatus;
  keyMetrics: {
    roas: number;
    adSpend: number;
    revenue: number;
  };
}

// 3. Approval Model
export type ApprovalStatus = 'Pending' | 'Approved' | 'ChangesRequested';

export interface Approval {
  approvalID: string;
  clientID: string; // Foreign Key to ClientAccount
  campaignID: string; // Foreign Key to Campaign
  title: string;
  description: string;
  status: ApprovalStatus;
  attachments: string[]; // List of URLs
}

// 4. Invoice Model (Backend)
export type BackendInvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue';

export interface BackendInvoice {
  invoiceID: string;
  clientID: string; // Foreign Key to ClientAccount
  invoiceNumber: string;
  amount: number;
  status: BackendInvoiceStatus;
  dueDate: string; // Date string
  pdfLink: string;
}

// --- REPORTING DASHBOARD (INTERACTIVE) ---
export type AttributionModel = 'Last Click' | 'Linear' | 'Time Decay' | 'Position Based';
export interface AIFunnelInsight {
    title: string;
    insight: string;
    confidenceScore: number;
}

export interface ReportDataItem {
  [key: string]: string | number;
}

export interface Snapshot {
  mappings: Record<string, string>;
  workspace: string;
  clientId: string;
  lastEditedBy?: string;
  lastEditedAt?: string;
  filters?: {
    dateRange: { start: string | null; end: string | null };
    comparisonOption: ComparisonOption;
    attributionModel: AttributionModel;
    activeSegments: Record<string, string>;
  }
}

export interface ManagedFile {
  id: string;
  fileName: string;
  uploadTimestamp: string;
  data: ReportDataItem[];
  headers: string[];
  clientId: string;
}

export type ComparisonOption = 'none' | 'previous_period' | 'previous_year';

export interface ReportDataContextState {
  // FIX: Added missing isLoading property to track background worker status.
  isLoading: boolean;
  // Client management
  activeReportClientId: string | null;
  setActiveReportClientId: (clientId: string | null) => void;

  // File management (scoped to active client)
  managedFiles: ManagedFile[];
  activeFileId: string | null;
  // FIX: Changed addFiles signature to accept raw File objects, as parsing is now handled by a web worker.
  addFiles: (files: File[]) => void;
  deleteFile: (fileId: string) => void;
  renameFile: (fileId: string, newName: string) => void;
  setActiveFileId: (fileId: string | null) => void;

  // Data derived from active file
  rawData: ReportDataItem[];
  headers: string[];
  dateKey: string | null;
  
  // Mapping and interaction state
  mappings: Record<string, string>;
  snapshots: Record<string, Snapshot>;
  hoveredValue: number | string | null;
  addMapping: (slotId: string, dataName: string) => void;
  saveSnapshot: (name: string, workspace: string) => void;
  loadSnapshot: (name: string) => void;
  setHoveredValue: (value: number | string | null) => void;

  // Time Context State
  dateRange: { start: Date | null; end: Date | null };
  setDateRange: (range: { start: Date | null; end: Date | null }) => void;
  comparisonOption: ComparisonOption;
  setComparisonOption: (option: ComparisonOption) => void;
  attributionModel: AttributionModel;
  setAttributionModel: (model: AttributionModel) => void;
  resetFilters: () => void;


  // Filtered Data
  currentPeriodData: ReportDataItem[];
  previousPeriodData: ReportDataItem[];
  monthlyData: Record<string, ReportDataItem[]>;

  // Segment State
  availableSegments: { name: string; options: string[] }[];
  activeSegments: Record<string, string>;
  setSegmentFilter: (segmentName: string, value: string) => void;
  clearSegmentFilters: () => void;
}
