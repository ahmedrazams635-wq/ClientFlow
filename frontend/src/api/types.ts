// Shared API types, mirroring backend/docs/API.md.
//
// NOTE on response shapes: API.md documents request bodies and the dashboard/page/error
// envelopes exactly, but does not print the full JSON shape returned by the Lead/Contact/
// Activity/User GET endpoints. The shapes below were inferred from the documented request
// fields plus the standard `id` + timestamps pattern used elsewhere in this API (see
// PageResponse / DashboardSummaryResponse for the documented envelope shapes). If the real
// response DTOs differ in field names, adjust the `*Response` interfaces in this file only
// -- every page consumes them through this single module.

export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'WON' | 'LOST';

export const LEAD_STATUSES: LeadStatus[] = [
  'NEW',
  'CONTACTED',
  'QUALIFIED',
  'PROPOSAL',
  'WON',
  'LOST',
];

export const CLOSED_LEAD_STATUSES: LeadStatus[] = ['WON', 'LOST'];

export type LeadPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export const LEAD_PRIORITIES: LeadPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

export type ActivityType = 'NOTE' | 'CALL' | 'MEETING' | 'EMAIL' | 'FOLLOW_UP';

export const ACTIVITY_TYPES: ActivityType[] = ['NOTE', 'CALL', 'MEETING', 'EMAIL', 'FOLLOW_UP'];

export type UserRole = 'USER' | 'ADMIN';

// ---- Auth ----

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CurrentUserResponse {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: CurrentUserResponse;
}

// ---- Users ----

export interface UserProfileResponse {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface UpdateProfileRequest {
  fullName: string;
}

// ---- Leads ----

export interface LeadRequest {
  name: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  source?: string | null;
  status: LeadStatus;
  priority: LeadPriority;
  estimatedValue?: number | null;
  notes?: string | null;
}

export interface LeadResponse {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  source: string | null;
  status: LeadStatus;
  priority: LeadPriority;
  estimatedValue: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LeadStatusUpdateRequest {
  status: LeadStatus;
}

export interface LeadListParams {
  status?: LeadStatus;
  priority?: LeadPriority;
  search?: string;
  page?: number;
  size?: number;
  sort?: string;
}

// ---- Contacts ----

export interface ContactRequest {
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  company?: string | null;
  leadId?: number | null;
  notes?: string | null;
}

export interface ContactResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  jobTitle: string | null;
  company: string | null;
  leadId: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactListParams {
  leadId?: number;
  search?: string;
  page?: number;
  size?: number;
  sort?: string;
}

// ---- Activities ----

export interface ActivityRequest {
  type: ActivityType;
  subject: string;
  description?: string | null;
  activityDate: string;
  followUpDate?: string | null;
  completed: boolean;
  leadId?: number | null;
  contactId?: number | null;
}

export interface ActivityResponse {
  id: number;
  type: ActivityType;
  subject: string;
  description: string | null;
  activityDate: string;
  followUpDate: string | null;
  completed: boolean;
  leadId: number | null;
  contactId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityListParams {
  leadId?: number;
  contactId?: number;
  type?: ActivityType;
  page?: number;
  size?: number;
  sort?: string;
}

// ---- Dashboard ----

export interface PipelineStageCount {
  status: LeadStatus;
  count: number;
}

export interface DashboardSummaryResponse {
  totalLeads: number;
  totalCustomers: number;
  newLeadsLast30Days: number;
  conversionRatePercent: number;
  pipelineDistribution: PipelineStageCount[];
  recentActivities: ActivityResponse[];
}

// ---- Shared envelopes (documented exactly in API.md) ----

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: ApiFieldError[];
}
