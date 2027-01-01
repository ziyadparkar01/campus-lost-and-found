import type {
  AuthProvidersDto,
  CsrfTokenDto,
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
  UserProfileDto,
} from '../types/api';
import { apiRequest, clearCachedCsrfToken, ensureCsrfToken } from './apiClient';

export const authService = {
  fetchCsrf(): Promise<CsrfTokenDto> {
    return ensureCsrfToken(true);
  },

  getProviders(): Promise<AuthProvidersDto> {
    return apiRequest<AuthProvidersDto>('/api/auth/providers');
  },

  register(payload: RegisterRequest): Promise<UserProfileDto> {
    return apiRequest<UserProfileDto>('/api/auth/register', {
      method: 'POST',
      body: payload,
    });
  },

  async login(payload: LoginRequest): Promise<UserProfileDto> {
    const user = await apiRequest<UserProfileDto>('/api/auth/login', {
      method: 'POST',
      body: payload,
    });
    clearCachedCsrfToken();
    await ensureCsrfToken(true).catch(() => undefined);
    return user;
  },

  async logout(): Promise<{ message: string }> {
    const res = await apiRequest<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    });
    clearCachedCsrfToken();
    await ensureCsrfToken(true).catch(() => undefined);
    return res;
  },

  getMe(): Promise<UserProfileDto> {
    return apiRequest<UserProfileDto>('/api/auth/me');
  },

  getProfile(): Promise<UserProfileDto> {
    return apiRequest<UserProfileDto>('/api/users/me');
  },

  updateProfile(payload: UpdateProfileRequest): Promise<UserProfileDto> {
    return apiRequest<UserProfileDto>('/api/users/me', {
      method: 'PUT',
      body: payload,
    });
  },
};
