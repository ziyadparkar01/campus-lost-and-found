import type {
  ClaimDto,
  ClaimSubmitRequest,
  PagedResponse,
} from '../types/api';
import { apiRequest } from './apiClient';

export const claimService = {
  submitClaim(
    itemId: number | string,
    payload: ClaimSubmitRequest,
  ): Promise<ClaimDto> {
    return apiRequest<ClaimDto>(`/api/items/${itemId}/claims`, {
      method: 'POST',
      body: payload,
    });
  },

  getMyClaims(page = 0, size = 20): Promise<PagedResponse<ClaimDto>> {
    return apiRequest<PagedResponse<ClaimDto>>(
      `/api/claims/my?page=${page}&size=${size}`,
    );
  },

  getClaimById(id: number | string): Promise<ClaimDto> {
    return apiRequest<ClaimDto>(`/api/claims/${id}`);
  },
};
