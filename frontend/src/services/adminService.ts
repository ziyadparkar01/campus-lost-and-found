import type {
  AdminDashboardDto,
  ClaimDto,
  ClaimStatus,
  HandoverConfirmRequest,
  HandoverDto,
  PagedResponse,
} from '../types/api';
import { apiRequest } from './apiClient';

export const adminService = {
  getDashboard(): Promise<AdminDashboardDto> {
    return apiRequest<AdminDashboardDto>('/api/admin/dashboard');
  },

  getClaims(
    status?: ClaimStatus | '',
    page = 0,
    size = 20,
  ): Promise<PagedResponse<ClaimDto>> {
    const search = new URLSearchParams({
      page: String(page),
      size: String(size),
    });
    if (status) {
      search.set('status', status);
    }
    return apiRequest<PagedResponse<ClaimDto>>(
      `/api/admin/claims?${search.toString()}`,
    );
  },

  approveClaim(id: number, adminNotes?: string): Promise<ClaimDto> {
    return apiRequest<ClaimDto>(`/api/admin/claims/${id}/approve`, {
      method: 'POST',
      body: { adminNotes: adminNotes?.trim() || undefined },
    });
  },

  rejectClaim(id: number, adminNotes: string): Promise<ClaimDto> {
    return apiRequest<ClaimDto>(`/api/admin/claims/${id}/reject`, {
      method: 'POST',
      body: { adminNotes: adminNotes.trim() },
    });
  },

  confirmHandover(
    claimId: number,
    payload: HandoverConfirmRequest,
  ): Promise<HandoverDto> {
    return apiRequest<HandoverDto>(`/api/admin/claims/${claimId}/handover`, {
      method: 'POST',
      body: payload,
    });
  },
};
