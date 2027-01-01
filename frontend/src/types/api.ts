export type UserRole = 'STUDENT' | 'ADMIN';
export type AuthProvider = 'LOCAL' | 'GOOGLE';
export type ReportType = 'LOST' | 'FOUND';
export type ItemStatus =
  | 'OPEN'
  | 'CLAIM_PENDING'
  | 'APPROVED_FOR_HANDOVER'
  | 'RECOVERED'
  | 'WITHDRAWN';
export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HANDED_OVER';

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  code?: string;
  message: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface CsrfTokenDto {
  token: string;
  headerName: string;
}

export interface AuthProvidersDto {
  googleEnabled: boolean;
  allowedEmailDomains: string[];
}

export interface UserProfileDto {
  id: number;
  email: string;
  fullName: string;
  studentId?: string | null;
  phone?: string | null;
  role: UserRole;
  authProvider: AuthProvider;
  emailVerified: boolean;
  createdAt: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  studentId?: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  studentId?: string;
  phone?: string;
}

export interface CategoryDto {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export interface LocationDto {
  id: number;
  name: string;
  buildingCode?: string | null;
  description?: string | null;
}

export interface HandoverSummaryDto {
  id?: number;
  status?: ClaimStatus;
  recipientName?: string | null;
  handoverLocation?: string | null;
  verificationNotes?: string | null;
  confirmedByName?: string | null;
  handedOverAt: string;
}

export interface HandoverDto {
  id: number;
  claimId: number;
  itemId: number;
  itemName?: string;
  confirmedById?: number;
  confirmedByName?: string;
  recipientName: string;
  handoverLocation: string;
  verificationNotes?: string | null;
  handedOverAt: string;
  createdAt?: string;
}

export interface ItemSummaryDto {
  id: number;
  reportType: ReportType;
  itemName: string;
  category: CategoryDto;
  colour: string;
  description: string;
  location: LocationDto;
  incidentAt: string;
  imageUrl?: string | null;
  status: ItemStatus;
  reporterId: number;
  reporterName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ItemDetailDto extends ItemSummaryDto {
  privateIdentifyingDetails: string | null;
  canEdit: boolean;
  canWithdraw: boolean;
  canClaim: boolean;
  activeClaimCount: number;
  handover: HandoverSummaryDto | null;
}

export interface ItemUpsertRequest {
  reportType: ReportType;
  itemName: string;
  categoryId: number;
  colour: string;
  description: string;
  locationId: number;
  incidentAt: string;
  privateIdentifyingDetails?: string;
}

export interface ItemFilterParams {
  q?: string;
  type?: ReportType | '';
  categoryId?: number | '';
  locationId?: number | '';
  status?: ItemStatus | '';
  fromDate?: string;
  toDate?: string;
  page?: number;
  size?: number;
  sort?: 'newest' | 'oldest';
}

export interface ClaimSubmitRequest {
  ownershipEvidence: string;
  contactNote?: string;
}

export interface ClaimDto {
  id: number;
  itemId: number;
  itemName?: string;
  itemImageUrl?: string | null;
  itemStatus?: ItemStatus;
  itemLocationName?: string;
  claimantId: number;
  claimantName?: string;
  claimantEmail?: string;
  claimantStudentId?: string | null;
  claimantPhone?: string | null;
  ownershipEvidence: string;
  contactNote?: string | null;
  status: ClaimStatus;
  adminNotes?: string | null;
  reviewedById?: number | null;
  reviewedByName?: string | null;
  reviewedAt?: string | null;
  handover?: HandoverDto | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClaimApproveRequest {
  adminNotes?: string;
}

export interface ClaimRejectRequest {
  adminNotes: string;
}

export interface HandoverConfirmRequest {
  recipientName: string;
  handoverLocation: string;
  verificationNotes?: string;
}

export interface AuditLogDto {
  id: number;
  actorId?: number | null;
  actorName?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  details?: string | null;
  createdAt: string;
}

export interface AdminDashboardDto {
  totalItems: number;
  lostItems: number;
  foundItems: number;
  openItems: number;
  recoveredItems: number;
  pendingClaims: number;
  approvedClaims: number;
  totalHandovers: number;
  recentAuditLogs: AuditLogDto[];
}
